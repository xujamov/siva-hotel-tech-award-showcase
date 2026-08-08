package uz.siva.showcase.http

import io.circe.Decoder
import io.circe.Encoder
import io.circe.generic.semiauto.deriveDecoder
import io.circe.generic.semiauto.deriveEncoder

import uz.siva.showcase.domain.AppError
import uz.siva.showcase.domain.Language
import uz.siva.showcase.domain.ValidationIssue

final case class ErrorDetail(code: String, message: String)

object ErrorDetail {
  implicit val decoder: Decoder[ErrorDetail] = deriveDecoder
  implicit val encoder: Encoder.AsObject[ErrorDetail] = deriveEncoder
}

final case class ErrorResponse(
    code: String,
    message: String,
    details: List[ErrorDetail]
)

object ErrorResponse {
  implicit val decoder: Decoder[ErrorResponse] = deriveDecoder
  implicit val encoder: Encoder.AsObject[ErrorResponse] = deriveEncoder
}

object I18nMessages {
  final private case class Text(uz: String, en: String, ru: String) {
    def in(language: Language): String = language match {
      case Language.Uz => uz
      case Language.En => en
      case Language.Ru => ru
    }
  }

  private val hotelAccessDenied = Text(
    uz = "Bu mehmonxona ma'lumotlariga kirish ruxsati yo'q",
    en = "You do not have access to this hotel",
    ru = "У вас нет доступа к данным этой гостиницы"
  )

  private val roomTypeNotFound = Text(
    uz = "Xona turi topilmadi",
    en = "Room type was not found",
    ru = "Тип номера не найден"
  )

  private val duplicateRoomTypeName = Text(
    uz = "Bu nomdagi xona turi allaqachon mavjud",
    en = "A room type with this name already exists",
    ru = "Тип номера с таким названием уже существует"
  )

  private val malformedRequest = Text(
    uz = "So'rov JSON formati noto'g'ri",
    en = "The request JSON is malformed",
    ru = "Некорректный формат JSON-запроса"
  )

  private val validationFailed = Text(
    uz = "Kiritilgan ma'lumotlarda xatolar bor",
    en = "Some input values are invalid",
    ru = "Некоторые введённые значения некорректны"
  )

  def localize(error: AppError, language: Language): ErrorResponse =
    error match {
      case AppError.HotelAccessDenied =>
        simple(error, hotelAccessDenied.in(language))
      case AppError.RoomTypeNotFound =>
        simple(error, roomTypeNotFound.in(language))
      case AppError.DuplicateRoomTypeName =>
        simple(error, duplicateRoomTypeName.in(language))
      case AppError.MalformedRequest =>
        simple(error, malformedRequest.in(language))
      case AppError.ValidationFailed(issues) =>
        ErrorResponse(
          code = error.code,
          message = validationFailed.in(language),
          details =
            issues.toList.map(issue => ErrorDetail(issue.code, issueText(issue).in(language)))
        )
    }

  private def simple(error: AppError, message: String): ErrorResponse =
    ErrorResponse(error.code, message, details = Nil)

  private def issueText(issue: ValidationIssue): Text =
    issue match {
      case ValidationIssue.NameRequired =>
        Text(
          uz = "Xona turi nomini kiriting",
          en = "Enter a room type name",
          ru = "Введите название типа номера"
        )
      case ValidationIssue.NameTooLong =>
        Text(
          uz = "Xona turi nomi 100 belgidan oshmasligi kerak",
          en = "The room type name must be at most 100 characters",
          ru = "Название типа номера не должно превышать 100 символов"
        )
      case ValidationIssue.OccupancyMustBePositive =>
        Text(
          uz = "Joylashish sig'imi musbat bo'lishi kerak",
          en = "Occupancy values must be positive",
          ru = "Вместимость должна быть положительной"
        )
      case ValidationIssue.BaseExceedsMaximum =>
        Text(
          uz = "Asosiy sig'im maksimal sig'imdan oshmasligi kerak",
          en = "Base occupancy cannot exceed maximum occupancy",
          ru = "Базовая вместимость не может превышать максимальную"
        )
      case ValidationIssue.InvalidAdultCapacity =>
        Text(
          uz = "Kattalar sig'imi 1 dan maksimal sig'imgacha bo'lishi kerak",
          en = "Adult capacity must be between 1 and maximum occupancy",
          ru = "Вместимость взрослых должна быть от 1 до максимальной вместимости"
        )
      case ValidationIssue.InvalidChildCapacity =>
        Text(
          uz = "Bolalar sig'imi 0 dan maksimal sig'imgacha bo'lishi kerak",
          en = "Child capacity must be between 0 and maximum occupancy",
          ru = "Вместимость детей должна быть от 0 до максимальной вместимости"
        )
      case ValidationIssue.RateMustBePositive =>
        Text(
          uz = "Bir kechalik narx musbat bo'lishi kerak",
          en = "The nightly rate must be positive",
          ru = "Стоимость за ночь должна быть положительной"
        )
    }
}
