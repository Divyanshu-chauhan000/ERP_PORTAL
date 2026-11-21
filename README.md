# School ERP Portal

A full-stack school management system with separate dashboards and permissions for administrators, teachers, and students.

## Overview

The ERP Portal centralizes common school operations such as student and teacher records, classes, subjects, attendance, examinations, fees, assignments, notices, timetables, and student documents. It uses a React single-page application for the interface and an Express REST API backed by MySQL.

## Key Features

### Administrator
- Dashboard and school-wide statistics
- Create, view, update, and delete students, teachers, classes, and subjects
- Manage attendance and examination records
- Track fees and balances
- Manage notices and assignments
- View users and role-based records

### Teacher
- Dedicated dashboard and profile
- View assigned classes and subjects
- Record attendance
- Manage exams and assignments
- View timetables
- Create notices for relevant audiences

### Student
- Dedicated dashboard and profile
- View attendance, exams, fees, and assignments
- Access assigned documents and notices

## Technology Stack

| Area | Technology |
| --- | --- |
| Frontend | React 19, React Router 7, Axios, Vite 8 |
| Styling | CSS |
| Backend | Node.js, Express 5 |
| Database | MySQL |
| Authentication | JWT and bcrypt |
| Validation and Security | express-validator, CORS, rate limiting |
| File and Media Support | Multer and Cloudinary |

## Project Structure

```text
ERP Portal/
|-- client/
|   |-- public/
|   `-- src/
|       |-- api/
|       |-- components/
|       |-- pages/
|       |-- style/
|       |-- App.jsx
|       `-- main.jsx
`-- server/
    |-- configs/
    |-- controllers/
    |-- database/
    |   `-- schema.sql
    |-- middlewares/
    |-- routes/
    |-- services/
    |-- validators/
    `-- server.js
```

## Prerequisites

- Node.js 20 or later
- npm
- MySQL 8 or later

## Installation

### 1. Clone the repository

```bash
git clone https://github.com/Divyanshu-chauhan000/ERP_PORTAL.git
cd ERP_PORTAL
```

### 2. Create the MySQL database

Connect to MySQL and create the database:

```sql
CREATE DATABASE erp_portal CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

Then import the schema:

```bash
mysql -u root -p erp_portal < server/database/schema.sql
```

On Windows, if `mysql` is not available in `PATH`, run the command in the MySQL bin directory or use MySQL Workbench to execute [server/database/schema.sql](server/database/schema.sql).

### 3. Configure the backend

Create `server/.env`:

```env
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=erp_portal
JWT_SECRET=replace_with_a_long_random_secret_at_least_32_characters
NODE_ENV=development
CLIENT_URL=http://localhost:5173
```

Keep `.env` private. Never commit database passwords or JWT secrets.

### 4. Install and start the backend

```bash
cd server
npm install
npm start
```

The API will be available at `http://localhost:5000`. The health-check endpoint is `GET http://localhost:5000/health`.

### 5. Install and start the frontend

Open a second terminal:

```bash
cd client
npm install
npm run dev
```

Vite will print the frontend URL, normally `http://localhost:5173`.

## Frontend Configuration

The frontend uses `http://localhost:5000` by default. To point it to another API server, create `client/.env`:

```env
VITE_API_URL=http://localhost:5000
```

Restart the Vite development server after changing this value.

## Available Scripts

### Frontend

```bash
npm run dev      # Start development server
npm run build    # Create production build
npm run lint     # Run Oxlint
npm run preview  # Preview the production build
```

### Backend

```bash
npm start        # Start the Express server
```

## API Overview

The backend exposes REST resources for authentication and school operations.

| Resource | Main base paths |
| --- | --- |
| Authentication | `/auth/login`, `/login` |
| Users | `/users` |
| Students | `/students` |
| Teachers | `/teachers` |
| Classes | `/classes` |
| Subjects | `/subjects` |
| Attendance | `/attendence`, `/attendance` |
| Exams | `/exam`, `/exams` |
| Fees | `/fees` |
| Notices | `/notices` |
| Assignments | `/assignments` |
| Teacher-subject mappings | `/teacher_subject` |

Protected routes require:

```http
Authorization: Bearer <jwt-token>
```

The login response contains a JWT token. The frontend stores it in `localStorage` and sends it with API requests.

## Database Overview

The schema is defined in [server/database/schema.sql](server/database/schema.sql). It includes core entities and relationships for:

- Users and role-based access
- Academic sessions and class enrollments
- Students, guardians, teachers, subjects, and teaching assignments
- Attendance
- Exams and assessment results
- Fees, charges, payments, and allocations
- Assignments and notices
- Timetables
- Student documents

## Development Notes

- The frontend and backend run on separate development servers.
- Add the frontend origin to `CLIENT_URL` when running Vite on a non-default port.
- The backend enables CORS for configured origins and permits development origins when `NODE_ENV=development`.
- The JWT secret must contain at least 32 characters.
- A database password is optional in code but may be required by your local MySQL configuration.

## Production Build

Build the frontend:

```bash
cd client
npm run build
```

The generated static files will be in `client/dist`. Deploy those files to a static host or configure Express to serve them, and deploy the backend to a Node.js host with access to MySQL.
