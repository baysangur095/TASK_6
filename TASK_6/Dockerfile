FROM mcr.microsoft.com/dotnet/sdk:9.0 AS build

WORKDIR /src

COPY TASK_6/TASK_6.csproj TASK_6/

RUN dotnet restore TASK_6/TASK_6.csproj

COPY . .

RUN dotnet publish TASK_6/TASK_6.csproj \
    -c Release \
    -o /app/publish \
    --no-restore

FROM mcr.microsoft.com/dotnet/aspnet:9.0 AS runtime

WORKDIR /app

COPY --from=build /app/publish .

ENV ASPNETCORE_URLS=http://0.0.0.0:10000

EXPOSE 10000

ENTRYPOINT ["dotnet", "TASK_6.dll"]FROM mcr.microsoft.com/dotnet/sdk:9.0 AS build

WORKDIR /src

COPY TASK_6/TASK_6.csproj TASK_6/

RUN dotnet restore TASK_6/TASK_6.csproj

COPY . .

RUN dotnet publish TASK_6/TASK_6.csproj \
    -c Release \
    -o /app/publish \
    --no-restore

FROM mcr.microsoft.com/dotnet/aspnet:9.0 AS runtime

WORKDIR /app

COPY --from=build /app/publish .

ENV ASPNETCORE_URLS=http://0.0.0.0:10000

EXPOSE 10000

ENTRYPOINT ["dotnet", "TASK_6.dll"]