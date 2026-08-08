package uz.siva.showcase.domain

import java.time.Instant

import cats.data.NonEmptyList
import io.circe.Decoder
import io.circe.Encoder
import io.circe.generic.semiauto.deriveDecoder
import io.circe.generic.semiauto.deriveEncoder

final case class CreateRoomTypeInput(
    name: String,
    baseOccupancy: Int,
    maxOccupancy: Int,
    maxAdults: Int,
    maxChildren: Int,
    nightlyRateUzs: UzsAmount
)

object CreateRoomTypeInput {
  implicit val decoder: Decoder[CreateRoomTypeInput] = deriveDecoder
  implicit val encoder: Encoder.AsObject[CreateRoomTypeInput] = deriveEncoder

  def validate(input: CreateRoomTypeInput): Either[NonEmptyList[ValidationIssue], RoomTypeDraft] = {
    val normalizedName = input.name.trim.replaceAll("\\s+", " ")
    val issues = List(
      Option.when(normalizedName.isEmpty)(ValidationIssue.NameRequired),
      Option.when(normalizedName.length > 100)(ValidationIssue.NameTooLong),
      Option
        .when(input.baseOccupancy <= 0 || input.maxOccupancy <= 0)(
          ValidationIssue.OccupancyMustBePositive
        ),
      Option.when(input.baseOccupancy > input.maxOccupancy)(ValidationIssue.BaseExceedsMaximum),
      Option
        .when(input.maxAdults <= 0 || input.maxAdults > input.maxOccupancy)(
          ValidationIssue.InvalidAdultCapacity
        ),
      Option
        .when(input.maxChildren < 0 || input.maxChildren > input.maxOccupancy)(
          ValidationIssue.InvalidChildCapacity
        ),
      Option.when(input.nightlyRateUzs.value <= 0)(ValidationIssue.RateMustBePositive)
    ).flatten

    NonEmptyList
      .fromList(issues)
      .toLeft(
        RoomTypeDraft(
          name = normalizedName,
          baseOccupancy = input.baseOccupancy,
          maxOccupancy = input.maxOccupancy,
          maxAdults = input.maxAdults,
          maxChildren = input.maxChildren,
          nightlyRateUzs = input.nightlyRateUzs
        )
      )
  }
}

final case class RoomTypeDraft private[domain] (
    name: String,
    baseOccupancy: Int,
    maxOccupancy: Int,
    maxAdults: Int,
    maxChildren: Int,
    nightlyRateUzs: UzsAmount
)

final case class RoomType(
    id: RoomTypeId,
    hotelId: HotelId,
    name: String,
    baseOccupancy: Int,
    maxOccupancy: Int,
    maxAdults: Int,
    maxChildren: Int,
    nightlyRateUzs: UzsAmount,
    isActive: Boolean,
    createdAt: Instant
)

object RoomType {
  implicit val decoder: Decoder[RoomType] = deriveDecoder
  implicit val encoder: Encoder.AsObject[RoomType] = deriveEncoder

  def create(
      id: RoomTypeId,
      hotelId: HotelId,
      draft: RoomTypeDraft,
      createdAt: Instant
  ): RoomType =
    RoomType(
      id = id,
      hotelId = hotelId,
      name = draft.name,
      baseOccupancy = draft.baseOccupancy,
      maxOccupancy = draft.maxOccupancy,
      maxAdults = draft.maxAdults,
      maxChildren = draft.maxChildren,
      nightlyRateUzs = draft.nightlyRateUzs,
      isActive = true,
      createdAt = createdAt
    )
}

sealed trait ValidationIssue extends Product with Serializable {
  def code: String
}

object ValidationIssue {
  case object NameRequired extends ValidationIssue {
    override val code: String = "name_required"
  }

  case object NameTooLong extends ValidationIssue {
    override val code: String = "name_too_long"
  }

  case object OccupancyMustBePositive extends ValidationIssue {
    override val code: String = "occupancy_must_be_positive"
  }

  case object BaseExceedsMaximum extends ValidationIssue {
    override val code: String = "base_occupancy_exceeds_maximum"
  }

  case object InvalidAdultCapacity extends ValidationIssue {
    override val code: String = "invalid_adult_capacity"
  }

  case object InvalidChildCapacity extends ValidationIssue {
    override val code: String = "invalid_child_capacity"
  }

  case object RateMustBePositive extends ValidationIssue {
    override val code: String = "rate_must_be_positive"
  }
}
