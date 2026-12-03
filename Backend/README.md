# SkillSwap API

The API stores account profiles, skills, settings, connection requests, and
messages in MongoDB. Configure `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL`, and
`PORT` in the backend environment before starting the server with `npm run dev`.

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

Requests and messages require authentication. Messages can be sent only between
members with an accepted skill request.
