# GetFly TaskFlow

GetFly TaskFlow is a full-stack task management web application that I developed as part of my Full Stack Developer Internship application.

The main purpose of this project is to help users organize their daily tasks, manage deadlines, and track their progress.

## Features

- User registration and login.
- Secure password storage using bcrypt.
- Create, edit, and delete tasks.
- Mark tasks as completed or reopen them.
- Set task priority (Low, Medium, High).
- Add due dates and due times.
- Search and filter tasks.
- Dashboard showing pending, completed, overdue, and upcoming tasks.
- Calendar to view tasks by date.
- Update profile name.
- Change account password.
- Each user can access and manage only their own tasks.

## Technologies Used

**Frontend**
- React
- JavaScript
- Vite
- Tailwind CSS
- React Router
- Lucide React

**Backend**
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication
- bcrypt

**Testing**
- Vitest
- Supertest
- React Testing Library

## Project Structure

```text
getfly-todo-app/
│
├── frontend/
│   ├── src/
│   ├── .env.example
│   └── package.json
│
├── backend/
│   ├── src/
│   ├── tests/
│   ├── .env.example
│   └── package.json
│
├── .screenshots/
├── .gitignore
└── README.md
```

## How to Run the Project

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd getfly-todo-app
```

### 2. Install backend dependencies

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder and add:

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/getfly_taskflow
JWT_SECRET=your_jwt_secret_here
JWT_EXPIRES_IN=1h
CLIENT_ORIGIN=http://localhost:3000,http://127.0.0.1:3000
```

Replace the JWT secret with a strong random value of at least 32 characters.

Make sure MongoDB is running on your computer.

Start the backend:

```bash
npm run dev
```

### 3. Install frontend dependencies

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file inside the frontend folder:

```env
VITE_API_URL=http://localhost:5000
```

Start the frontend:

```bash
npm run dev
```

Open the application at:

http://localhost:3000

## Running Tests

Backend tests:

```bash
cd backend
npm test
```

Frontend tests:

```bash
cd frontend
npm test
```

## Screenshots

Screenshots of the application are available in the `.screenshots` folder.

- Dashboard
- My Tasks
- Calendar
- Profile
- Login
- Register
- Mobile Settings

## Data Privacy

Each task is associated with the user who created it. The backend checks task ownership when retrieving, updating, or deleting tasks.

Users cannot access or modify another user's tasks through the application.

## Note

This project was developed for learning and internship evaluation purposes. It helped me practise frontend development, backend API development, database operations, authentication, and testing.