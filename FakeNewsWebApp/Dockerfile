# syntax=docker/dockerfile:1

FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src

COPY FakeNewsWebApp.csproj ./
RUN dotnet restore FakeNewsWebApp.csproj

COPY . ./
RUN dotnet publish FakeNewsWebApp.csproj -c Release -o /app/publish --no-restore

FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS runtime
WORKDIR /app

COPY --from=build /app/publish ./

CMD ["sh", "-c", "dotnet FakeNewsWebApp.dll --urls http://0.0.0.0:${PORT:-10000}"]
