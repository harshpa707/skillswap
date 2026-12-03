# SkillSwap API

The API stores account profiles, skills, settings, connection requests, and
messages in MongoDB. Copy `.env.example` to `.env`, then configure `MONGO_URI`,
`JWT_SECRET`, `CLIENT_URL`, and `PORT` before starting the server with `npm run dev`.

Authentication uses an HttpOnly `token` cookie. The frontend must send
credentialed requests to the API, and `CLIENT_URL` must match the frontend
origin. The frontend API base URL can be set with `VITE_API_URL`; it defaults
to `http://localhost:5000/api`.

## Endpoints

- `POST /api/auth/student/signup`
- `POST /api/auth/teacher/signup`
- `POST /api/auth/login` — starts the cookie session
- `GET /api/auth/me` — returns the signed-in account
- `POST /api/auth/logout` — clears the cookie session
- `GET /api/users` — lists public profiles
- `GET /api/users/me` and `PATCH /api/users/me` — read/update the profile
- `PATCH /api/users/me/settings` — save notification preferences
- `GET` and `POST /api/requests`; `PATCH` and `DELETE /api/requests/:id`
- `GET` and `POST /api/messages`
- `POST /api/notifications/save-token` and `DELETE /api/notifications/remove-token`
- `POST /api/notifications/send-test`

Requests and messages require authentication. Messages can be sent only between
members with an accepted skill request.

## Firebase push notifications

Create a Firebase project, enable Cloud Messaging, and generate a Web Push
certificate key pair in Firebase Console. Set the Firebase Admin service
account values (`FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, and
`FIREBASE_PRIVATE_KEY`) in the backend `.env`. Set the matching Firebase Web app
configuration and `VITE_FIREBASE_VAPID_KEY` in `Frontend/.env` using
`Frontend/.env.example` as a template. Restart the frontend after changing its
Vite environment.

Users enable push notifications from Settings. The browser must grant
notification permission, and push requires HTTPS (localhost is allowed for
development). Push delivery is sent for new requests, accepted requests, and
messages; notification preferences are honored. The API remains available when
Firebase Admin credentials are not configured, but push delivery will not work.

The previous example environment file contained credentials. Rotate the exposed
database password, JWT secret, and Firebase service-account key, then keep real
credentials only in ignored local environment files or a secret manager.
