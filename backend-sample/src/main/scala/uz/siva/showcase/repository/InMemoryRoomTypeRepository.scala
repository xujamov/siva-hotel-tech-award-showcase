package uz.siva.showcase.repository

import java.util.Locale

import cats.effect.Ref
import cats.effect.Sync
import cats.syntax.all._

import uz.siva.showcase.domain.HotelId
import uz.siva.showcase.domain.RoomType
import uz.siva.showcase.domain.RoomTypeId
import uz.siva.showcase.repository.RoomTypeRepository.InsertResult

final class InMemoryRoomTypeRepository[F[_]: Sync] private (
    state: Ref[F, Map[(HotelId, RoomTypeId), RoomType]]
) extends RoomTypeRepository[F] {

  override def listByHotel(hotelId: HotelId): F[List[RoomType]] =
    state.get.map(
      _.valuesIterator
        .filter(_.hotelId == hotelId)
        .toList
        .sortBy(roomType => canonicalName(roomType.name))
    )

  override def findByHotelAndId(
      hotelId: HotelId,
      roomTypeId: RoomTypeId
  ): F[Option[RoomType]] =
    state.get.map(_.get((hotelId, roomTypeId)))

  override def insert(roomType: RoomType): F[InsertResult] =
    state.modify { current =>
      val duplicateName = current.valuesIterator.exists(existing =>
        existing.hotelId == roomType.hotelId &&
          canonicalName(existing.name) == canonicalName(roomType.name)
      )

      if (duplicateName) current -> InsertResult.DuplicateName
      else current.updated((roomType.hotelId, roomType.id), roomType) -> InsertResult.Inserted
    }

  private def canonicalName(value: String): String =
    value.trim.toLowerCase(Locale.ROOT)
}

object InMemoryRoomTypeRepository {
  def create[F[_]: Sync]: F[InMemoryRoomTypeRepository[F]] =
    Ref
      .of[F, Map[(HotelId, RoomTypeId), RoomType]](Map.empty)
      .map(new InMemoryRoomTypeRepository[F](_))
}
