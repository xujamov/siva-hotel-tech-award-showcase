package uz.siva.showcase.repository

import uz.siva.showcase.domain.HotelId
import uz.siva.showcase.domain.RoomType
import uz.siva.showcase.domain.RoomTypeId

/** Every operation requires HotelId; the port intentionally exposes no cross-tenant method. */
trait RoomTypeRepository[F[_]] {
  def listByHotel(hotelId: HotelId): F[List[RoomType]]

  def findByHotelAndId(hotelId: HotelId, roomTypeId: RoomTypeId): F[Option[RoomType]]

  def insert(roomType: RoomType): F[RoomTypeRepository.InsertResult]
}

object RoomTypeRepository {
  sealed trait InsertResult extends Product with Serializable

  object InsertResult {
    case object Inserted extends InsertResult
    case object DuplicateName extends InsertResult
  }
}
