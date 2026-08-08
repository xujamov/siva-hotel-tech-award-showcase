package uz.siva.showcase.domain

import cats.data.NonEmptyList

sealed trait AppError extends Product with Serializable {
  def code: String
}

object AppError {
  case object HotelAccessDenied extends AppError {
    override val code: String = "hotel_access_denied"
  }

  case object RoomTypeNotFound extends AppError {
    override val code: String = "room_type_not_found"
  }

  case object DuplicateRoomTypeName extends AppError {
    override val code: String = "room_type_name_exists"
  }

  case object MalformedRequest extends AppError {
    override val code: String = "malformed_request"
  }

  final case class ValidationFailed(issues: NonEmptyList[ValidationIssue]) extends AppError {
    override val code: String = "validation_failed"
  }
}
