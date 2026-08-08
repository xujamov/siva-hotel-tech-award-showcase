package uz.siva.showcase.domain

import java.util.UUID

import scala.util.Try

import io.circe.Decoder
import io.circe.Encoder

final case class HotelId(value: UUID) extends AnyVal

object HotelId {
  implicit val encoder: Encoder[HotelId] =
    Encoder.encodeString.contramap(_.value.toString)

  implicit val decoder: Decoder[HotelId] =
    Decoder.decodeString.emap { raw =>
      Try(UUID.fromString(raw)).toEither.left.map(_ => "hotelId must be a UUID").map(HotelId(_))
    }
}

final case class RoomTypeId(value: UUID) extends AnyVal

object RoomTypeId {
  implicit val encoder: Encoder[RoomTypeId] =
    Encoder.encodeString.contramap(_.value.toString)

  implicit val decoder: Decoder[RoomTypeId] =
    Decoder.decodeString.emap { raw =>
      Try(UUID.fromString(raw)).toEither.left
        .map(_ => "roomTypeId must be a UUID")
        .map(RoomTypeId(_))
    }
}
