ThisBuild / organization := "uz.siva.showcase"
ThisBuild / version := "0.1.0"
ThisBuild / scalaVersion := "2.13.15"

lazy val Versions = new {
  val catsEffect = "3.6.3"
  val circe = "0.14.8"
  val doobie = "1.0.0-RC5"
  val http4s = "0.23.30"
  val munitCatsEffect = "2.0.0"
}

lazy val root = project
  .in(file("."))
  .settings(
    name := "siva-hotel-backend-showcase",
    Compile / mainClass := Some("uz.siva.showcase.http.DemoServer"),
    Compile / run / fork := true,
    Test / parallelExecution := false,
    scalacOptions ++= Seq(
      "-deprecation",
      "-encoding",
      "UTF-8",
      "-feature",
      "-unchecked",
      "-Xlint"
    ),
    libraryDependencies ++= Seq(
      "org.typelevel" %% "cats-effect" % Versions.catsEffect,
      "io.circe" %% "circe-core" % Versions.circe,
      "io.circe" %% "circe-generic" % Versions.circe,
      "org.http4s" %% "http4s-circe" % Versions.http4s,
      "org.http4s" %% "http4s-dsl" % Versions.http4s,
      "org.http4s" %% "http4s-ember-server" % Versions.http4s,
      "org.tpolecat" %% "doobie-core" % Versions.doobie,
      "org.slf4j" % "slf4j-simple" % "1.7.36" % Runtime,
      "org.typelevel" %% "munit-cats-effect" % Versions.munitCatsEffect % Test
    )
  )

addCommandAlias("fmtCheck", "; scalafmtSbtCheck; scalafmtCheckAll")
