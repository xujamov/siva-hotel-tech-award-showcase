package uz.siva.showcase.domain

import io.circe.Decoder
import io.circe.Encoder

/** UZS is represented in whole so'm units. The value type prevents accidental mixing with counts,
  * identifiers, or amounts in another currency while keeping the public sample dependency-light.
  */
final case class UzsAmount(value: Long) extends AnyVal

object UzsAmount {
  implicit val decoder: Decoder[UzsAmount] =
    Decoder.decodeLong.map(UzsAmount(_))

  implicit val encoder: Encoder[UzsAmount] =
    Encoder.encodeLong.contramap(_.value)
}
