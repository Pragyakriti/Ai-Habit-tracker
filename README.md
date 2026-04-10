# Orbit - AI-Powered Habit Tracker

Orbit is a fully functional, premium full-stack habit tracking application. It features a modern, glassmorphism-inspired React frontend and a lightweight Express/Node.js backend. The application logs your habits and utilizes simulated AI heuristics to predict the probability of completing your daily goals based on past performance.

## Tech Stack
- **Frontend**: React (Vite), Lucide-React for icons, Vanilla CSS for styling.
- **Backend**: Node.js, Express, strict local JSON for robust persistence without binary requirements.

## How to Run Locally

### 1. Start the Backend Server
Open a terminal, navigate into the backend folder, install dependencies, and run the server:

```bash
cd backend
npm install
npm start
```
The backend server will run on `http://localhost:5000`.

### 2. Start the Frontend Application
Open a second terminal, navigate into the frontend folder, install dependencies, and run the development server:

```bash
cd frontend
npm install
npm run dev
```
Access the application in your browser at `http://localhost:5173`.

## Features
- **Dynamic Dashboard**: Beautiful UI prioritizing smooth transitions, micro-animations, and hover states.
- **Cortex AI Insights**: An AI sidebar that analyzes your last 7 days of history to provide personalized completion odds and real-time motivational prompts.
- **Local Database**: All data is efficiently persisted into a local JSON file (`backend/database.json`), keeping the application lightweight and exceptionally portable.
