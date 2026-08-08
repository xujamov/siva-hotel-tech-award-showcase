package uz.siva.showcase.domain

/** Authorization output consumed by this sample. The real identity provider is intentionally
  * outside the public showcase; callers only receive an already-established access context.
  */
final case class AccessContext(
    principal: String,
    allowedHotelIds: Set[HotelId]
) {
  def canAccess(hotelId: HotelId): Boolean =
    allowedHotelIds.contains(hotelId)
}
