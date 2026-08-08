package uz.siva.showcase.core

import java.util.UUID

import cats.effect.Clock
import cats.effect.Sync
import cats.syntax.all._

import uz.siva.showcase.domain.AccessContext
import uz.siva.showcase.domain.AppError
import uz.siva.showcase.domain.CreateRoomTypeInput
import uz.siva.showcase.domain.HotelId
import uz.siva.showcase.domain.RoomType
import uz.siva.showcase.domain.RoomTypeId
import uz.siva.showcase.repository.RoomTypeRepository
import uz.siva.showcase.repository.RoomTypeRepository.InsertResult

trait RoomTypesAlgebra[F[_]] {
  def create(
      access: AccessContext,
      hotelId: HotelId,
      input: CreateRoomTypeInput
  ): F[Either[AppError, RoomType]]

  def list(
      access: AccessContext,
      hotelId: HotelId
  ): F[Either[AppError, List[RoomType]]]

  def get(
      access: AccessContext,
      hotelId: HotelId,
      roomTypeId: RoomTypeId
  ): F[Either[AppError, RoomType]]
}

object RoomTypesAlgebra {
  def make[F[_]: Clock: Sync](repository: RoomTypeRepository[F]): RoomTypesAlgebra[F] =
    new LiveRoomTypesAlgebra[F](repository)

  final private class LiveRoomTypesAlgebra[F[_]: Clock: Sync](
      repository: RoomTypeRepository[F]
  ) extends RoomTypesAlgebra[F] {

    override def create(
        access: AccessContext,
        hotelId: HotelId,
        input: CreateRoomTypeInput
    ): F[Either[AppError, RoomType]] =
      authorize(access, hotelId)
        .flatMap(_ =>
          CreateRoomTypeInput.validate(input).leftMap(AppError.ValidationFailed)
        ) match {
        case Left(error) => error.asLeft[RoomType].pure[F]
        case Right(draft) =>
          for {
            id <- Sync[F].delay(RoomTypeId(UUID.randomUUID()))
            createdAt <- Clock[F].realTimeInstant
            roomType = RoomType.create(id, hotelId, draft, createdAt)
            inserted <- repository.insert(roomType)
          } yield inserted match {
            case InsertResult.Inserted      => roomType.asRight[AppError]
            case InsertResult.DuplicateName => AppError.DuplicateRoomTypeName.asLeft[RoomType]
          }
      }

    override def list(
        access: AccessContext,
        hotelId: HotelId
    ): F[Either[AppError, List[RoomType]]] =
      authorize(access, hotelId).fold(
        _.asLeft[List[RoomType]].pure[F],
        _ => repository.listByHotel(hotelId).map(_.asRight[AppError])
      )

    override def get(
        access: AccessContext,
        hotelId: HotelId,
        roomTypeId: RoomTypeId
    ): F[Either[AppError, RoomType]] =
      authorize(access, hotelId).fold(
        _.asLeft[RoomType].pure[F],
        _ =>
          repository
            .findByHotelAndId(hotelId, roomTypeId)
            .map(_.toRight(AppError.RoomTypeNotFound))
      )

    private def authorize(
        access: AccessContext,
        hotelId: HotelId
    ): Either[AppError, Unit] =
      Either.cond(
        access.canAccess(hotelId),
        (),
        AppError.HotelAccessDenied
      )
  }
}
