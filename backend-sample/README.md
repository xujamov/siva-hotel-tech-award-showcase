# SIVA Hotel backend sample

This standalone Scala 2.13 project demonstrates a sanitized Room Types vertical slice from SIVA
Hotel PMS. It was reimplemented for public review and contains no production source history,
credentials, customer data, deployment configuration, authentication code, integrations, or
database schema.

## What it demonstrates

The dependency direction is intentionally one-way:

```text
domain -> repository port + adapters -> algebra/service -> http4s routes
```

- Pure domain values, including typed `HotelId`, `RoomTypeId`, and `UzsAmount` values.
- Validation before persistence with structured error codes.
- A tagless-final repository port and concurrency-safe in-memory adapter.
- Hotel-scoped repository methods only; there is no unscoped `find(id)` or `listAll` method.
- Fail-closed tenant checks at both the HTTP route and algebra/service boundaries.
- Typed, parameterized Doobie query examples with a tenant predicate on every query.
- Circe JSON codecs and localized error responses in Uzbek, English, and Russian.
- MUnit tests for happy paths, validation, localization, duplicates, and tenant isolation.

`DemoServer` injects a fixed local access context so the sample can run without publishing SIVA's
real authentication implementation. It is demonstration wiring, not an authentication mechanism
and must not be used in production.

## Run locally

Requirements: JDK 17+ and sbt.

```bash
sbt compile
sbt test
sbt fmtCheck
sbt run
```

The server binds to `127.0.0.1:8080`. Its fixed demo identity can access only this hotel:

```text
00000000-0000-0000-0000-000000000001
```

Check readiness:

```bash
curl http://127.0.0.1:8080/health
```

Create a room type:

```bash
curl -i \
  -X POST \
  -H 'Content-Type: application/json' \
  -H 'Accept-Language: uz' \
  http://127.0.0.1:8080/hotels/00000000-0000-0000-0000-000000000001/room-types \
  -d '{
    "name": "Deluxe Twin",
    "baseOccupancy": 2,
    "maxOccupancy": 3,
    "maxAdults": 3,
    "maxChildren": 2,
    "nightlyRateUzs": 850000
  }'
```

List room types:

```bash
curl \
  -H 'Accept-Language: en' \
  http://127.0.0.1:8080/hotels/00000000-0000-0000-0000-000000000001/room-types
```

Using any other hotel ID returns `403 hotel_access_denied`. Looking up an unknown room type inside
the allowed hotel returns `404 room_type_not_found`, so an identifier from a different tenant is
never resolved through the selected tenant scope.

## Public-sample boundary

The runnable path uses only the in-memory adapter. `RoomTypeSqlExample` exists to show safe Doobie
parameter binding and mandatory `hotel_id` predicates; it deliberately does not include DDL,
migrations, connection settings, or a production repository adapter.
