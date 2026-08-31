# MERN Authentication Backend

Express and MongoDB authentication API using short-lived JWT access tokens, rotating refresh tokens, HTTP-only cookies, and database-backed sessions.

## Setup

```bash
cd backend
cp .env.example .env
npm install
npm run dev
```

Set `MONGODB_URI`, `JWT_ACCESS_SECRET`, and `JWT_REFRESH_SECRET` in `.env`. Both JWT secrets must be at least 32 characters and must be different. MongoDB must be running before starting the server.

## Environment variables

`PORT` controls the HTTP port. `ACCESS_TOKEN_EXPIRY` and `REFRESH_TOKEN_EXPIRY` accept values such as `15m` and `7d`. `CLIENT_URL` is the permitted browser origin. `COOKIE_SECURE=true` should be used with HTTPS in production; `COOKIE_SAMESITE` defaults to `lax`.

## API

All responses use `{ status, data, message }` where applicable. The refresh token is stored in the `refreshToken` HTTP-only cookie.

### Register User

**POST** `/api/v1/auth/register`

```json
{
  "email": "user@example.com",
  "password": "SecurePass123!",
  "firstName": "John",
  "lastName": "Doe"
}
```

Returns `201` with `data.accessToken` and `data.user`.

### Login

**POST** `/api/v1/auth/login`

```json
{ "email": "user@example.com", "password": "SecurePass123!" }
```

Returns `200` with an access token and user details.

### Refresh Token

**POST** `/api/v1/auth/refresh`

Send the refresh cookie. Returns `200` with a new access token and rotated refresh cookie.

### Logout

**POST** `/api/v1/auth/logout`

Revokes the refresh-token session and clears the cookie.

### Logout All Devices

**POST** `/api/v1/auth/logout-all`

Requires `Authorization: Bearer <accessToken>`.

### List Sessions

**GET** `/api/v1/auth/sessions`

Requires a bearer access token. Returns active sessions with device information and `isCurrent`.

### Revoke Session

**DELETE** `/api/v1/auth/sessions/:sessionId`

Requires a bearer access token belonging to the session owner.

## Production

Run `npm start` with `NODE_ENV=production`, HTTPS, a managed MongoDB instance, strong secrets, and a specific `CLIENT_URL`. Logs are written to the console and `logs/application.log`.
