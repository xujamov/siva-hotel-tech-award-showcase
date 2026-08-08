package uz.siva.showcase.repository

import doobie.Query0
import doobie.Meta
import doobie.implicits._

import uz.siva.showcase.domain.HotelId
import uz.siva.showcase.domain.RoomTypeId
import uz.siva.showcase.domain.UzsAmount

/** Typed, parameterized Doobie query examples only.
  *
  * This is not a production schema or adapter. UUIDs are passed as bound parameters and cast by
  * PostgreSQL; importantly, every resource query carries the tenant predicate.
  */
object RoomTypeSqlExample {
  implicit private val uzsAmountMeta: Meta[UzsAmount] =
    Meta[Long].timap(UzsAmount(_))(_.value)

  final case class Row(
      id: String,
      hotelId: String,
      name: String,
      baseOccupancy: Int,
      maxOccupancy: Int,
      maxAdults: Int,
      maxChildren: Int,
      nightlyRateUzs: UzsAmount,
      isActive: Boolean,
      createdAt: String
  )

  def listByHotel(hotelId: HotelId): Query0[Row] =
    sql"""SELECT id::text,
                  hotel_id::text,
                  name,
                  base_occupancy,
                  max_occupancy,
                  max_adults,
                  max_children,
                  nightly_rate_uzs,
                  is_active,
                  created_at::text
           FROM room_types
           WHERE hotel_id = CAST(${hotelId.value.toString} AS uuid)
           ORDER BY name""".query[Row]

  def findByHotelAndId(hotelId: HotelId, roomTypeId: RoomTypeId): Query0[Row] =
    sql"""SELECT id::text,
                  hotel_id::text,
                  name,
                  base_occupancy,
                  max_occupancy,
                  max_adults,
                  max_children,
                  nightly_rate_uzs,
                  is_active,
                  created_at::text
           FROM room_types
           WHERE hotel_id = CAST(${hotelId.value.toString} AS uuid)
             AND id = CAST(${roomTypeId.value.toString} AS uuid)
           LIMIT 1""".query[Row]
}
