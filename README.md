<div align="center">
  <h1>
    <img
      src="client/public/images/logo.png"
      width="40"
      alt="StreakBase Logo"
      style="vertical-align: middle;"
    />
    <span style="vertical-align: middle;">StreakBase</span>
  </h1>

  <p>Turn your daily effort into progress.</p>
</div>

<p align="center">
  <strong>Build better habits. Stay consistent. Visualize every small win.</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-2026-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React" />
  <img src="https://img.shields.io/badge/TypeScript-Strict-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Node.js-Backend-339933?style=for-the-badge&logo=node.js&logoColor=white" alt="Node.js" />
  <img src="https://img.shields.io/badge/MongoDB-Database-47A248?style=for-the-badge&logo=mongodb&logoColor=white" alt="MongoDB" />
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Status-In%20Development-blue?style=flat-square" alt="Project Status" />
  <img src="https://img.shields.io/badge/License-MIT-green?style=flat-square" alt="License" />
  <img src="https://img.shields.io/badge/Responsive-Yes-success?style=flat-square" alt="Responsive" />
</p>

---

## Overview

**StreakBase** is a personal consistency and habit-tracking application inspired by GitHub's contribution graph.

It helps developers, students, and productivity enthusiasts track their daily goals, build streaks, and visualize their progress throughout the year.

Whether you're preparing for exams, practising DSA, learning new technologies, or building projects, StreakBase helps you stay accountable and consistent.

## Preview

### Landing Page

<p align="center">
  <img src="client/public/images/landing.png" width="100%" alt="StreakBase Landing Page" />
</p>

### Dashboard

<p align="center">
  <img src="./client/public/images/dashboard.png" width="100%" alt="StreakBase Dashboard" />
</p>

### Contribution Heatmap

<p align="center">
  <img src="./client/public/images/dashboard-contribution.png" width="100%" alt="StreakBase Contribution Heatmap" />
</p>

---

## Features

### Authentication
- Email and password registration.
- Secure password hashing.
- Google OAuth authentication.
- Persistent session management.
- Protected dashboard routes.
- User-specific data isolation.

### Custom Trackers
- Create multiple personal trackers.
- Custom tracker names and descriptions.
- Multiple tracker colour options.
- Edit tracker information.
- Pause and resume trackers.
- Delete trackers and their associated activity.

### Daily Activity Tracking
- Record daily progress.
- Mark activities as completed.
- Add optional notes.
- Review recent activity.
- Track individual goals independently.

### Contribution Heatmap
- GitHub-inspired yearly contribution graph.
- Colour-coded activity levels.
- Dynamic tracker-specific colours.
- Automatic current-day updates.
- Future dates remain hidden.
- Year navigation.

### Progress Analytics
- Total contributions.
- Current streak.
- Longest streak.
- Yearly activity overview.

### Responsive Experience
- Mobile-friendly interface.
- Responsive dashboard.
- Clean light-mode landing page.
- Smooth and minimal UI.

---

## Tech Stack

### Frontend

| Technology | Purpose |
|---|---|
| React | UI development |
| TypeScript | Type safety |
| Vite | Development and build tooling |
| Tailwind CSS v4 | Styling |
| React Router | Routing |
| TanStack Query | Server-state management |
| Axios | API communication |
| Lucide React | Icons |

### Backend

| Technology | Purpose |
|---|---|
| Node.js | Runtime |
| Express.js | REST API |
| TypeScript | Type safety |
| MongoDB | Database |
| Mongoose | ODM |
| Zod | Request validation |
| bcrypt | Password hashing |
| Express Session | Session management |
| connect-mongo | MongoDB session storage |
| Passport.js | Google OAuth |

---

## Project Structure

```text
StreakBase/
│
├── client/
│   ├── public/
│   │   └── images/
│   │       ├── logo.png
│   │       ├── landing.png
│   │       ├── dashboard.png
│   │       └── dashboard-contribution.png
│   │
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── lib/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── types/
│   │   ├── App.tsx
│   │   └── main.tsx
│   │
│   ├── .env.example
│   └── package.json
│
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── validators/
│   │   └── app.ts
│   │
│   ├── .env.example
│   └── package.json
│
├── .gitignore
└── README.md
```

---

## Getting Started

### Prerequisites

Make sure you have installed:

- Node.js
- npm
- MongoDB or MongoDB Atlas account
- Git

### 1. Clone the repository

```bash
git clone https://github.com/Codewithpabitra/StreakBase.git

cd StreakBase
```

### 2. Set up the backend

```bash
cd server
npm install
```

Create a `.env` file inside the `server` directory.

Configure the required environment variables using `.env.example`.

Example:

```env
NODE_ENV=development
PORT=5000

MONGODB_URI=your_mongodb_connection_string

SESSION_SECRET=your_secure_session_secret

CLIENT_URL=http://localhost:5173

GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
GOOGLE_CALLBACK_URL=http://localhost:5000/api/auth/google/callback
```

Start the backend:

```bash
npm run dev
```

### 3. Set up the frontend

Open another terminal:

```bash
cd client
npm install
```

Create a `.env` file inside the `client` directory:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

### 4. Open the application

Visit:

```text
http://localhost:5173
```

You should now be able to access StreakBase locally.

---

## API Overview

Base URL:

```text
/api
```

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/register` | Register a user |
| POST | `/auth/login` | Log in |
| POST | `/auth/logout` | Log out |
| GET | `/auth/me` | Get current user |
| GET | `/auth/google` | Start Google OAuth |
| GET | `/auth/google/callback` | Google OAuth callback |

### Trackers

| Method | Endpoint | Description |
|---|---|---|
| GET | `/trackers` | Get user trackers |
| POST | `/trackers` | Create tracker |
| PATCH | `/trackers/:id` | Update tracker |
| DELETE | `/trackers/:id` | Delete tracker |

### Daily Activity

| Method | Endpoint | Description |
|---|---|---|
| GET | `/entries?trackerId=:id` | Get daily entries |
| PUT | `/entries/:trackerId` | Create or update daily entry |

### Statistics

| Method | Endpoint | Description |
|---|---|---|
| GET | `/stats/:trackerId?year=:year` | Get yearly contribution statistics |

All protected endpoints require an authenticated session.

---

## Environment Variables

Never commit your actual `.env` files or production secrets.

| Variable | Description |
|---|---|
| `NODE_ENV` | Application environment |
| `PORT` | Backend server port |
| `MONGODB_URI` | MongoDB connection string |
| `SESSION_SECRET` | Session signing secret |
| `CLIENT_URL` | Frontend application URL |
| `GOOGLE_CLIENT_ID` | Google OAuth client ID |
| `GOOGLE_CLIENT_SECRET` | Google OAuth client secret |
| `GOOGLE_CALLBACK_URL` | Google OAuth callback URL |
| `VITE_API_URL` | Frontend API base URL |

Use the actual variable names defined in your backend environment configuration when setting up deployment.

---

## Deployment

The intended production deployment architecture is:

| Service | Platform |
|---|---|
| Frontend | Vercel |
| Backend API | Render |
| Database | MongoDB Atlas |

### Production Checklist

- [x] Configure MongoDB Atlas.
- [x] Set production environment variables.
- [x] Deploy the backend API.
- [x] Deploy the frontend.
- [x] Configure production CORS origins.
- [x] Configure Google OAuth production callback URLs.
- [x] Enable secure production cookies.
- [x] Verify authentication flows.
- [x] Test tracker and activity APIs.
- [x] Test mobile responsiveness.
- [x] Verify user data isolation.
- [x] Add PWA Installation for Desktop and Mobile.

---

## Security

StreakBase is designed with the following security practices:

- Password hashing with bcrypt.
- Server-side authentication.
- HTTP-only session cookies.
- Session persistence through MongoDB.
- Protected API routes.
- User-scoped database queries.
- Request validation using Zod.
- Environment-based secrets.

---

## Future Improvements

- [ ] Email verification.
- [ ] Password reset functionality.
- [ ] Advanced analytics and insights.
- [ ] Social progress sharing.
- [ ] Public user profiles.
- [ ] Export contribution history.
- [ ] More productivity integrations.
- [ ] Notifications and reminders.

---

## Contributing

Contributions, suggestions, and bug reports are welcome.

1. Fork the repository.
2. Create a feature branch.

```bash
git checkout -b feature/your-feature
```

3. Commit your changes.

```bash
git commit -m "feat: add your feature"
```

4. Push your branch.

```bash
git push origin feature/your-feature
```

5. Open a Pull Request.

---

## Author

**Pabitra Maity**

Software Developer | Full-Stack Developer

- GitHub: [@Codewithpabitra](https://github.com/Codewithpabitra)
- LinkedIn: [Pabitra Maity](https://www.linkedin.com/in/pabitra-maity-72ba04323/)
- Portfolio: [codewithpabitradev.vercel.app](https://codewithpabitradev.vercel.app)

---

## License

This project is licensed under the MIT License.

See the `LICENSE` file for details.

---

<p align="center">
  Made with ❤️ by <strong>Pabitra Maity</strong>
</p>

<p align="center">
  <strong>Small steps. Consistent progress.</strong>
</p>
