package uz.siva.showcase.domain

sealed trait Language extends Product with Serializable

object Language {
  case object Uz extends Language
  case object En extends Language
  case object Ru extends Language

  val default: Language = Uz

  /** Reads the first supported language from a standard Accept-Language value. Unsupported or
    * missing values deliberately fall back to Uzbek.
    */
  def fromAcceptLanguage(raw: Option[String]): Language =
    raw.toList
      .flatMap(_.split(',').toList)
      .map(_.trim.toLowerCase)
      .collectFirst {
        case value if value.startsWith("uz") => Uz
        case value if value.startsWith("en") => En
        case value if value.startsWith("ru") => Ru
      }
      .getOrElse(default)
}
