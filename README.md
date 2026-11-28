# SmarterSoln – Task Management System

A full-stack task management platform designed to streamline task organization, team collaboration, task assignments, and progress tracking.

The application consists of two independent components:

- **Frontend:** React-based user interface.
- **Backend:** REST API built with Node.js and Express.js, connected to PostgreSQL.

---

## 1. Live Application

| Component | URL |
|---|---|
| Frontend Application | https://smartertaskmanagement.netlify.app/ |
| Backend API | https://smartersoln-backend.onrender.com |

## 2. Technology Stack

### Frontend

- React.js
- Vite
- JavaScript
- React Router
- Cloudflare Kumo UI
- Phosphor Icons
- CSS

### Backend

- Node.js
- Express.js
- PostgreSQL
- JWT Authentication
- bcrypt
- CORS
- REST API

### Deployment and Infrastructure

- Netlify – Frontend Hosting
- Render – Backend Hosting
- PostgreSQL – Database

---

# 3. Project Structure

```text
SmarterSoln/
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── api/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── context/
│   │   ├── layouts/
│   │   ├── pages/
│   │   └── utils/
│   ├── .env
│   ├── package.json
│   └── vite.config.js
│
└── backend/
    ├── src/
    │   ├── config/
    │   ├── controllers/
    │   ├── middleware/
    │   ├── routes/
    │   ├── services/
    │   └── server.js
    ├── .env
    └── package.json
```

The directory structure represents the application organization; individual folders may vary depending on the implementation.

---

# 4. Prerequisites

Install the following software before running the project:

- Node.js (LTS version)
- npm
- PostgreSQL
- Git
- Visual Studio Code (recommended)

Verify the installations:

```bash
node -v
npm -v
git --version
```

---

# 5. Backend Setup

### Step 1: Navigate to the Backend Directory

```bash
cd backend
```

### Step 2: Install Dependencies

```bash
npm install
```

### Step 3: Configure Environment Variables

Create a `.env` file in the backend root directory.

```env
PORT=5000
NODE_ENV=development
CORS_ORIGIN=http://localhost:5173
DATABASE_URL=your_postgresql_connection_string
JWT_SECRET=your_secret_key
```

Replace the database URL and JWT secret with your actual configuration.

### Step 4: Start the Backend Server

```bash
npm run start
```

The backend API will be available at:

```text
http://localhost:5000/api
```

---

# 6. Frontend Setup

### Step 1: Navigate to the Frontend Directory

Open another terminal:

```bash
cd frontend
```

### Step 2: Install Dependencies

```bash
npm install
```

### Step 3: Configure Environment Variables

Create a `.env` file in the frontend root directory.

```env
VITE_API_URL=http://localhost:5000/api
```

### Step 4: Start the Development Server

```bash
npm run dev
```

The frontend application will be available at:

```text
http://localhost:5173
```

---

# 7. Application Features

### Dashboard
- Overview of task statistics.
- Task progress tracking.
- Summary of task statuses and priorities.

### Task Management
- Create new tasks.
- Update existing tasks.
- Delete tasks.
- Assign tasks to team members.
- Manage task status and priority.
- Set task due dates.

### Team Management
- Add team members.
- View member information.
- Manage team assignments.

### Search and Filtering
- Search tasks.
- Filter by status and priority.
- Sort task records.
- Pagination support.

### Account Management
- Manage user profile information.
- Update account details.
- Manage password securely.

### Authentication
- User login and authentication.
- JWT-based authorization.
- Protected application routes.

---

# 8. Admin Account

The following administrator account is provided for application access.

| Field | Details |
|---|---|
| Email | asif@gmail.com |
| Password | Provided separately |

Keep administrator credentials confidential. Do not store active passwords in the public repository.

---

# 9. Production Deployment

### Frontend Deployment

Platform: Netlify

Production URL:

https://smartertaskmanagement.netlify.app/

Frontend environment variable:

```env
VITE_API_URL=https://smartersoln-backend.onrender.com/api
```

### Backend Deployment

Platform: Render

Production URL:

https://smartersoln-backend.onrender.com

Production environment variables:

```env
NODE_ENV=production
CORS_ORIGIN=https://smartertaskmanagement.netlify.app
DATABASE_URL=your_production_database_url
JWT_SECRET=your_production_secret
```

Render automatically provides the `PORT` environment variable.

---

# 10. Important Configuration Notes

- Ensure PostgreSQL is configured and accessible.
- Configure the correct database connection string.
- Keep environment variables out of version control.
- Configure CORS to allow the frontend production domain.
- Ensure the frontend API URL points to the deployed backend.
- Never expose database credentials or JWT secrets.

---

# 11. Git Configuration

To clone the project:

```bash
git clone YOUR_REPOSITORY_URL
```

To push changes:

```bash
git add .
git commit -m "Update project"
git push origin main
```

---

## Project Information

**Project Name:** SmarterSoln – Task Management System

**Architecture:** Full-Stack Web Application

**Frontend:** React.js and Vite

**Backend:** Node.js and Express.js

**Database:** PostgreSQL

**Deployment:** Netlify and Render
