package uz.siva.showcase.http

import java.util.UUID

import cats.data.Kleisli
import cats.effect.IO
import cats.effect.IOApp
import cats.syntax.all._
import com.comcast.ip4s._
import io.circe.Json
import org.http4s.AuthedRequest
import org.http4s.HttpRoutes
import org.http4s.circe.CirceEntityCodec._
import org.http4s.dsl.io._
import org.http4s.ember.server.EmberServerBuilder

import uz.siva.showcase.core.RoomTypesAlgebra
import uz.siva.showcase.domain.AccessContext
import uz.siva.showcase.domain.HotelId
import uz.siva.showcase.repository.InMemoryRoomTypeRepository

object DemoServer extends IOApp.Simple {
  val DemoHotelId: HotelId =
    HotelId(UUID.fromString("00000000-0000-0000-0000-000000000001"))

  private val demoAccess = AccessContext(
    principal = "local-award-demo",
    allowedHotelIds = Set(DemoHotelId)
  )

  override val run: IO[Unit] =
    for {
      repository <- InMemoryRoomTypeRepository.create[IO]
      algebra = RoomTypesAlgebra.make[IO](repository)
      roomTypeRoutes = new RoomTypeRoutes[IO](algebra)
      privateRoutes: HttpRoutes[IO] = Kleisli { request =>
        roomTypeRoutes.routes(AuthedRequest(demoAccess, request))
      }
      healthRoutes = HttpRoutes.of[IO] { case GET -> Root / "health" =>
        Ok(Json.obj("status" -> Json.fromString("ok")))
      }
      httpApp = (healthRoutes <+> privateRoutes).orNotFound
      _ <- EmberServerBuilder
        .default[IO]
        .withHost(ipv4"127.0.0.1")
        .withPort(port"8080")
        .withHttpApp(httpApp)
        .build
        .useForever
    } yield ()
}
