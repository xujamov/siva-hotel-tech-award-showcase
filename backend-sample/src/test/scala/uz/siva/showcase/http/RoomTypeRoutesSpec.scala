package uz.siva.showcase.http

import java.util.UUID

import cats.effect.IO
import cats.syntax.all._
import org.http4s.AuthedRequest
import org.http4s.Header
import org.http4s.Method.GET
import org.http4s.Method.POST
import org.http4s.Request
import org.http4s.Response
import org.http4s.Status
import org.http4s.Uri
import org.http4s.circe.CirceEntityCodec._
import org.typelevel.ci.CIString

import munit.CatsEffectSuite
import uz.siva.showcase.core.RoomTypesAlgebra
import uz.siva.showcase.domain.AccessContext
import uz.siva.showcase.domain.CreateRoomTypeInput
import uz.siva.showcase.domain.HotelId
import uz.siva.showcase.domain.RoomType
import uz.siva.showcase.domain.UzsAmount
import uz.siva.showcase.repository.InMemoryRoomTypeRepository

final class RoomTypeRoutesSpec extends CatsEffectSuite {
  private val hotelA = HotelId(UUID.fromString("10000000-0000-0000-0000-000000000001"))
  private val hotelB = HotelId(UUID.fromString("20000000-0000-0000-0000-000000000002"))
  private val accessA = AccessContext("hotel-a-reviewer", Set(hotelA))

  private val validInput = CreateRoomTypeInput(
    name = "Standard King",
    baseOccupancy = 2,
    maxOccupancy = 3,
    maxAdults = 3,
    maxChildren = 2,
    nightlyRateUzs = UzsAmount(600000)
  )

  test("POST and GET expose the happy path through http4s") {
    for {
      repository <- InMemoryRoomTypeRepository.create[IO]
      algebra = RoomTypesAlgebra.make[IO](repository)
      routes = new RoomTypeRoutes[IO](algebra)
      createRequest = Request[IO](
        method = POST,
        uri = Uri.unsafeFromString(s"/hotels/${hotelA.value}/room-types")
      ).withEntity(validInput)
      createResponse <- run(routes, accessA, createRequest)
      created <- createResponse.as[RoomType]
      getRequest = Request[IO](
        method = GET,
        uri = Uri.unsafeFromString(
          s"/hotels/${hotelA.value}/room-types/${created.id.value}"
        )
      )
      getResponse <- run(routes, accessA, getRequest)
      fetched <- getResponse.as[RoomType]
    } yield {
      assertEquals(createResponse.status, Status.Created)
      assertEquals(getResponse.status, Status.Ok)
      assertEquals(fetched, created)
    }
  }

  test("route guard rejects a hotel outside the access context") {
    for {
      repository <- InMemoryRoomTypeRepository.create[IO]
      algebra = RoomTypesAlgebra.make[IO](repository)
      routes = new RoomTypeRoutes[IO](algebra)
      request = Request[IO](
        method = GET,
        uri = Uri.unsafeFromString(s"/hotels/${hotelB.value}/room-types")
      ).putHeaders(languageHeader("en"))
      response <- run(routes, accessA, request)
      error <- response.as[ErrorResponse]
    } yield {
      assertEquals(response.status, Status.Forbidden)
      assertEquals(error.code, "hotel_access_denied")
      assertEquals(error.message, "You do not have access to this hotel")
    }
  }

  test("validation errors are localized in Uzbek, English, and Russian") {
    val invalidInput = validInput.copy(name = "", nightlyRateUzs = UzsAmount(0))
    val expected = List(
      "uz" -> "Kiritilgan ma'lumotlarda xatolar bor",
      "en" -> "Some input values are invalid",
      "ru" -> "Некоторые введённые значения некорректны"
    )

    for {
      repository <- InMemoryRoomTypeRepository.create[IO]
      algebra = RoomTypesAlgebra.make[IO](repository)
      routes = new RoomTypeRoutes[IO](algebra)
      _ <- expected.traverse_ { case (language, expectedMessage) =>
        val request = Request[IO](
          method = POST,
          uri = Uri.unsafeFromString(s"/hotels/${hotelA.value}/room-types")
        ).putHeaders(languageHeader(language)).withEntity(invalidInput)

        for {
          response <- run(routes, accessA, request)
          error <- response.as[ErrorResponse]
        } yield {
          assertEquals(response.status, Status.BadRequest)
          assertEquals(error.code, "validation_failed")
          assertEquals(error.message, expectedMessage)
          assert(error.details.nonEmpty)
        }
      }
    } yield ()
  }

  private def run(
      routes: RoomTypeRoutes[IO],
      access: AccessContext,
      request: Request[IO]
  ): IO[Response[IO]] =
    routes.routes(AuthedRequest(access, request)).value.map {
      _.getOrElse(Response[IO](Status.NotFound))
    }

  private def languageHeader(value: String): Header.Raw =
    Header.Raw(CIString("Accept-Language"), value)
}
