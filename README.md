### Real-Time Kanban Board

A real-time collaborative task management system built using React, Vite, Node.js, Express, and Socket.io.

This application allows multiple users to create, update, delete, and move tasks with instant synchronization across all connected clients.

## 🚀 Features

# Create new tasks

Rename / update tasks

Delete tasks

Drag & drop between columns

Change task priority

Change task category

Upload attachments (PNG, JPG, PDF)

Real-time synchronization

Unit, Integration, and E2E tested

### 🛠 Tech Stack
Frontend

React

Vite

Socket.io Client

@hello-pangea/dnd

Vitest + React Testing Library

Playwright

Backend

Node.js

Express

Socket.io

UUID

### 📁 Project Structure
websocket-kanban/
│
├── backend/
│   └── server.js
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   └── KanbanBoard.jsx
│   │   ├── tests/
│   │   │   ├── unit/
│   │   │   ├── integration/
│   │   │   └── e2e/
│   │   └── main.jsx
│   │
│   ├── playwright.config.js
│   └── package.json

### ⚙️ Installation & Setup
## 1️⃣ Clone Repository
git clone <your-repository-url>
cd websocket-kanban

## 2️⃣ Backend Setup (Port 5000)
cd backend
npm install
node server.js


Backend runs on:

http://localhost:5000

## 3️⃣ Frontend Setup (Port 3000)
cd frontend
npm install
npm run dev


# Frontend runs on:

http://localhost:3000

### 🔌 WebSocket Events
Event	Description
task:create	Create new task
task:update	Update task
task:move	Move task
task:delete	Delete task
sync:tasks	Send all tasks to new client
task:created	Broadcast created task
task:updated	Broadcast updated task
task:moved	Broadcast moved task
task:deleted	Broadcast deleted task
🧪 Running Tests
Run Unit + Integration Tests
cd frontend
npm test

Run End-to-End Tests
npx playwright test

# 🔄 Backend Reset Endpoint

For stable E2E tests, the backend includes:

POST /reset


This clears all in-memory tasks before each Playwright test.

### 🧠 Architecture Overview

Multiple clients connect to the Socket.io server.
Any action performed by one user is broadcast instantly to all other connected users.

Client → WebSocket → Server → Broadcast → All Clients

## 📦 Production Build
npm run build
npm run preview

### 🎯 Learning Outcomes

Real-time communication with WebSockets

State synchronization across users

Drag and Drop implementation

File upload handling

Unit and Integration testing with mocks

End-to-End testing with Playwright

Clean project architecture
