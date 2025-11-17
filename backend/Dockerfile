# syntax=docker/dockerfile:1

FROM gradle:8.10.1-jdk21 AS build
WORKDIR /workspace
COPY . .
RUN gradle build -x test

FROM eclipse-temurin:21-jre
WORKDIR /app
RUN apt-get update && apt-get install -y curl && rm -rf /var/lib/apt/lists/*
COPY --from=build /workspace/build/libs/*.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
