# Preprod Deployment Guide for IIS

This document describes how to deploy the Ticketing application in a preproduction environment using IIS for the frontend and a separate Java runtime for the backend.

## 1. Target Architecture

- Frontend: Angular application hosted as static files on IIS.
- Backend: Spring Boot application running on Java 21.
- Database: PostgreSQL.
- Backend API port: `8081`.

## 2. Project-Specific Runtime Values

Current backend configuration is defined in `backend/src/main/resources/application.properties`:

- `server.port=8081`
- `spring.datasource.url=jdbc:postgresql://localhost:5432/t24_ticketing`
- `spring.datasource.username=postgres`
- `spring.datasource.password=postgres`

The frontend currently points to `http://localhost:8081`, so this must be changed for preprod before or during the build process.

## 3. Prerequisites

Install or prepare the following on the preprod server:

- Windows Server with IIS enabled.
- Java 21.
- PostgreSQL reachable from the server.
- Node.js and Angular CLI if the frontend build will be done on the server.
- IIS features:
  - Static Content
  - Default Document
  - URL Rewrite
  - Application Request Routing, if you want IIS to proxy API calls to the backend

## 4. Backend Deployment

1. Build the backend from the `backend` folder:

   ```powershell
   .\mvnw clean package -DskipTests
   ```

2. Copy the generated JAR from `backend/target/` to the preprod server.

3. Configure production values outside the source code when possible:
   - database URL
   - database username and password
   - JWT secret
   - server port if needed

4. Start the application on the server:

   ```powershell
   java -jar ticketing-0.0.1-SNAPSHOT.jar
   ```

5. If you want a Windows service, use a service wrapper such as NSSM or a similar tool.

## 5. Frontend Deployment on IIS

1. Update the API endpoints in the Angular code to point to the preprod backend URL, or place a reverse proxy in front of the backend.

   Files to review:
   - `frontend/src/app/services/auth.service.ts`
   - `frontend/src/app/services/incident.service.ts`

2. Build the frontend:

   ```powershell
   cd frontend
   npm ci
   npm run build
   ```

3. Copy the generated files from `frontend/dist/` to the IIS site folder.

4. Create an IIS site that points to the copied static files.

5. Add a `web.config` file to support Angular routing if you use client-side routes.

### Example `web.config`

```xml
<?xml version="1.0" encoding="utf-8"?>
<configuration>
  <system.webServer>
    <rewrite>
      <rules>
        <rule name="Angular Routes" stopProcessing="true">
          <match url=".*" />
          <conditions logicalGrouping="MatchAll">
            <add input="{REQUEST_FILENAME}" matchType="IsFile" negate="true" />
            <add input="{REQUEST_FILENAME}" matchType="IsDirectory" negate="true" />
          </conditions>
          <action type="Rewrite" url="/index.html" />
        </rule>
      </rules>
    </rewrite>
  </system.webServer>
</configuration>
```

## 6. Optional IIS Reverse Proxy

If you want IIS to expose a single public URL, configure ARR and URL Rewrite to forward API requests to the backend service running on port `8081`.

Typical approach:

- Frontend: `https://preprod.example.com/`
- Backend: `http://localhost:8081/`
- Proxy rule: forward `/api/*` to the backend

This avoids hardcoding backend hostnames in the frontend.

## 7. Preprod Verification Checklist

- Open the Angular app in the browser.
- Verify login works.
- Verify API calls return data.
- Verify routing refresh on deep links like `/login` or `/dashboard`.
- Verify database migrations run correctly.
- Verify logs for both IIS and the backend application.

## 8. Common Issues

- If the frontend still calls `localhost`, the browser will try to reach the user machine instead of the server.
- If the backend fails to start, check the PostgreSQL connection string and credentials.
- If Angular routes return 404, confirm the IIS rewrite rule is present.
- If API requests fail from the browser, check CORS or the reverse proxy configuration.

## 9. Recommended Preprod Flow

1. Build backend.
2. Deploy backend and verify `/actuator` or a basic health endpoint if available.
3. Build frontend with the correct API URL.
4. Deploy frontend to IIS.
5. Run smoke tests end to end.
