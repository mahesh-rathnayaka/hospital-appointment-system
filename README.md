# Hospital Appointment System (MedBook)

A full-stack hospital appointment booking application (React + Vite front-end, Node/Express + MongoDB back-end).

## Features
- Patient & Doctor user roles (register, login)
- Doctor profiles with specialization, hospital, consultation fee
- Search and filter doctors by specialization
- Book, view, update, and cancel appointments
- Admin dashboard to verify doctors and view stats
- Real-time notifications via Socket.IO

## Project structure
- `client/` — React front-end (Vite, Tailwind CSS, zustand)
- `server/` — Express API, Mongoose models, controllers, middleware
- `.gitignore`, `README.md` at repo root

## Requirements
- Node.js (16+ recommended)
- npm or yarn
- MongoDB Atlas or local MongoDB

## Environment variables
Create a `.env` file inside `server/` with the following values:

```
PORT=5000
MONGO_URI=<your MongoDB connection string>
JWT_SECRET=<your_jwt_secret>
JWT_EXPIRE=7d

EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=<your_email>
EMAIL_PASS=<your_email_password_or_app_password>

CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

CLIENT_URL=http://localhost:5173
```

Important: Do NOT commit `.env` to version control. The included `.gitignore` already excludes it.

## Setup & Run

1. Server

```bash
cd server
npm install
# populate sample data (optional)
npm run seed
# start in dev mode
npm run dev
```

Server runs on `http://localhost:5000` by default.

2. Client

```bash
cd client
npm install
npm run dev
```

Client runs on `http://localhost:5173` by default (see `server/.env` `CLIENT_URL`).

## API Endpoints (summary)
- `POST /api/auth/register` — register user (role patient/doctor)
- `POST /api/auth/login` — login
- `GET /api/auth/me` — get current user (protected)
- `GET /api/doctors` — list doctors (filter by `specialization` query)
- `GET /api/doctors/:id/slots?date=YYYY-MM-DD` — available slots for a doctor
- `POST /api/appointments` — create appointment (protected)
- `GET /api/appointments/my` — patient appointments (protected)
- Admin routes under `/api/admin` for stats and verifying doctors

## Notes & Tips
- Newly registered doctors include `specialization`, `consultationFee`, and `hospital` fields — the frontend prompts for them when selecting role `doctor`.
- By default doctor profiles may include an `isVerified` flag; the admin can verify them in the admin dashboard. The doctor listing currently returns all doctors (change filter in `server/controllers/doctorController.js` if you want only verified doctors).
- If you see `getaddrinfo ENOTFOUND` when connecting to MongoDB, check your `MONGO_URI` and MongoDB Atlas cluster status and IP whitelist / network access.

## Troubleshooting
- If environment variables change, restart the server.
- If sensitive data was committed accidentally, rotate secrets and remove the commit from history.

## Contributing
Pull requests welcome. Please open issues for bugs or feature requests.

## License
MIT

## CV blurb
Built a full-stack Hospital Appointment System using React (Vite), Tailwind, Express, and MongoDB; implemented JWT authentication, role-based dashboards (admin/doctor/patient), real-time notifications with Socket.IO, email alerts, and Cloudinary image uploads.
