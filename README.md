# AI-Based Timetable Optimizer

A minimal full-stack application for optimizing class timetables using a greedy algorithm.

## Project Structure
- `frontend/` - React + Vite frontend with Tailwind CSS
- `backend/` - Node.js Express backend
- `ml-service/` - Python Flask microservice for timetable generation

## Setup Instructions

### Backend
```
cd backend
npm install
npm start
```

### ML Service
```
cd ml-service
pip install -r requirements.txt
python app.py
```

### Frontend
```
cd frontend
npm install
npm run dev
```

## Features
- Login system (dummy authentication)
- Admin dashboard for timetable generation
- Student dashboard to view timetables
- Simple greedy algorithm for timetable optimization