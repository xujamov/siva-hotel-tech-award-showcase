package uz.siva.showcase.http

import cats.effect.Async
import cats.syntax.all._
import io.circe.syntax._
import org.http4s.AuthedRoutes
import org.http4s.Request
import org.http4s.Response
import org.http4s.Status
import org.http4s.circe.CirceEntityCodec._
import org.http4s.dsl.Http4sDsl

import uz.siva.showcase.core.RoomTypesAlgebra
import uz.siva.showcase.domain.AccessContext
import uz.siva.showcase.domain.AppError
import uz.siva.showcase.domain.CreateRoomTypeInput
import uz.siva.showcase.domain.HotelId
import uz.siva.showcase.domain.Language
import uz.siva.showcase.domain.RoomTypeId

final class RoomTypeRoutes[F[_]: Async](roomTypes: RoomTypesAlgebra[F]) extends Http4sDsl[F] {

  val routes: AuthedRoutes[AccessContext, F] = AuthedRoutes.of {
    case authed @ GET -> Root / "hotels" / UUIDVar(rawHotelId) / "room-types" as access =>
      val hotelId = HotelId(rawHotelId)
      val language = requestLanguage(authed.req)

      withHotelAccess(access, hotelId, language) {
        roomTypes.list(access, hotelId).flatMap {
          case Right(values) => Ok(values.asJson)
          case Left(error)   => errorResponse(error, language)
        }
      }

    case authed @ POST -> Root / "hotels" / UUIDVar(rawHotelId) / "room-types" as access =>
      val hotelId = HotelId(rawHotelId)
      val language = requestLanguage(authed.req)

      withHotelAccess(access, hotelId, language) {
        authed.req.attemptAs[CreateRoomTypeInput].value.flatMap {
          case Left(_) => errorResponse(AppError.MalformedRequest, language)
          case Right(input) =>
            roomTypes.create(access, hotelId, input).flatMap {
              case Right(created) => Created(created.asJson)
              case Left(error)    => errorResponse(error, language)
            }
        }
      }

    case authed @ GET ->
        Root / "hotels" / UUIDVar(rawHotelId) / "room-types" / UUIDVar(rawRoomTypeId) as access =>
      val hotelId = HotelId(rawHotelId)
      val roomTypeId = RoomTypeId(rawRoomTypeId)
      val language = requestLanguage(authed.req)

      withHotelAccess(access, hotelId, language) {
        roomTypes.get(access, hotelId, roomTypeId).flatMap {
          case Right(value) => Ok(value.asJson)
          case Left(error)  => errorResponse(error, language)
        }
      }
  }

  /** Route guard plus the same check in the algebra gives a fail-closed boundary on both layers. */
  private def withHotelAccess(
      access: AccessContext,
      hotelId: HotelId,
      language: Language
  )(
      response: => F[Response[F]]
  ): F[Response[F]] =
    if (access.canAccess(hotelId)) response
    else errorResponse(AppError.HotelAccessDenied, language)

  private def requestLanguage(request: Request[F]): Language = {
    val raw = request.headers.headers.collectFirst {
      case header if header.name.toString.equalsIgnoreCase("Accept-Language") => header.value
    }
    Language.fromAcceptLanguage(raw)
  }

  private def errorResponse(error: AppError, language: Language): F[Response[F]] = {
    val status = error match {
      case AppError.HotelAccessDenied     => Status.Forbidden
      case AppError.RoomTypeNotFound      => Status.NotFound
      case AppError.DuplicateRoomTypeName => Status.Conflict
      case AppError.MalformedRequest      => Status.BadRequest
      case _: AppError.ValidationFailed   => Status.BadRequest
    }

    Response[F](status)
      .withEntity(I18nMessages.localize(error, language).asJson)
      .pure[F]
  }
}
