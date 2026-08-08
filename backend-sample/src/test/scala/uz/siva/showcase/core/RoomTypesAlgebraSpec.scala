package uz.siva.showcase.core

import java.util.UUID

import cats.effect.IO
import munit.CatsEffectSuite

import uz.siva.showcase.domain.AccessContext
import uz.siva.showcase.domain.AppError
import uz.siva.showcase.domain.CreateRoomTypeInput
import uz.siva.showcase.domain.HotelId
import uz.siva.showcase.domain.UzsAmount
import uz.siva.showcase.domain.ValidationIssue
import uz.siva.showcase.repository.InMemoryRoomTypeRepository

final class RoomTypesAlgebraSpec extends CatsEffectSuite {
  private val hotelA = HotelId(UUID.fromString("10000000-0000-0000-0000-000000000001"))
  private val hotelB = HotelId(UUID.fromString("20000000-0000-0000-0000-000000000002"))
  private val accessA = AccessContext("hotel-a-reviewer", Set(hotelA))
  private val accessB = AccessContext("hotel-b-reviewer", Set(hotelB))

  private val validInput = CreateRoomTypeInput(
    name = "Deluxe Twin",
    baseOccupancy = 2,
    maxOccupancy = 3,
    maxAdults = 3,
    maxChildren = 2,
    nightlyRateUzs = UzsAmount(850000)
  )

  test("creates and lists a valid room type in the selected hotel") {
    for {
      repository <- InMemoryRoomTypeRepository.create[IO]
      algebra = RoomTypesAlgebra.make[IO](repository)
      createdResult <- algebra.create(
        accessA,
        hotelA,
        validInput.copy(name = "  Deluxe   Twin\t")
      )
      created = valueOrFail(createdResult)
      listedResult <- algebra.list(accessA, hotelA)
      listed = valueOrFail(listedResult)
    } yield {
      assertEquals(created.hotelId, hotelA)
      assertEquals(created.name, "Deluxe Twin")
      assertEquals(listed, List(created))
    }
  }

  test("returns typed validation errors before persistence") {
    val invalid = validInput.copy(
      name = "   ",
      baseOccupancy = 4,
      maxOccupancy = 2,
      nightlyRateUzs = UzsAmount(0)
    )

    for {
      repository <- InMemoryRoomTypeRepository.create[IO]
      algebra = RoomTypesAlgebra.make[IO](repository)
      result <- algebra.create(accessA, hotelA, invalid)
      stored <- repository.listByHotel(hotelA)
    } yield {
      result match {
        case Left(AppError.ValidationFailed(issues)) =>
          assert(issues.toList.contains(ValidationIssue.NameRequired))
          assert(issues.toList.contains(ValidationIssue.BaseExceedsMaximum))
          assert(issues.toList.contains(ValidationIssue.RateMustBePositive))
        case other => fail(s"Expected validation failure, received $other")
      }
      assertEquals(stored, Nil)
    }
  }

  test("fails closed and never resolves an id through another tenant scope") {
    for {
      repository <- InMemoryRoomTypeRepository.create[IO]
      algebra = RoomTypesAlgebra.make[IO](repository)
      createdInBResult <- algebra.create(accessB, hotelB, validInput)
      createdInB = valueOrFail(createdInBResult)
      forbidden <- algebra.list(accessA, hotelB)
      crossTenantLookup <- algebra.get(accessA, hotelA, createdInB.id)
      stillVisibleInB <- algebra.get(accessB, hotelB, createdInB.id)
    } yield {
      assertEquals(forbidden, Left(AppError.HotelAccessDenied))
      assertEquals(crossTenantLookup, Left(AppError.RoomTypeNotFound))
      assertEquals(stillVisibleInB, Right(createdInB))
    }
  }

  test("enforces room type name uniqueness per hotel, not globally") {
    for {
      repository <- InMemoryRoomTypeRepository.create[IO]
      algebra = RoomTypesAlgebra.make[IO](repository)
      first <- algebra.create(accessA, hotelA, validInput)
      duplicate <- algebra.create(accessA, hotelA, validInput.copy(name = " deluxe twin "))
      sameNameOtherHotel <- algebra.create(accessB, hotelB, validInput)
    } yield {
      assert(first.isRight)
      assertEquals(duplicate, Left(AppError.DuplicateRoomTypeName))
      assert(sameNameOtherHotel.isRight)
    }
  }

  private def valueOrFail[A](result: Either[AppError, A]): A =
    result.fold(error => fail(s"Expected Right, received $error"), identity)
}
