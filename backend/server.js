const express = require('express');
const cors = require('cors');
const axios = require('axios');
const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Sample data
const data = {
  students: [
    { id: "S1", name: "Aisha" },
    { id: "S2", name: "Vikram" },
    { id: "S3", name: "John" },
    { id: "S4", name: "Maria" }
  ],
  faculty: [
    { id: "F1", name: "Dr. Meera" },
    { id: "F2", name: "Prof. Arun" },
    { id: "F3", name: "Dr. Smith" }
  ],
  courses: [
    { id: "C1", title: "Intro to Programming", facultyId: "F1" },
    { id: "C2", title: "Discrete Math", facultyId: "F2" },
    { id: "C3", title: "Data Structures", facultyId: "F1" },
    { id: "C4", title: "Algorithms", facultyId: "F3" }
  ],
  rooms: [
    { id: "R1", name: "Room A" },
    { id: "R2", name: "Room B" },
    { id: "R3", name: "Room C" }
  ],
  timeslots: [
    { id: "T1", day: "Mon", time: "9-10" },
    { id: "T2", day: "Mon", time: "10-11" },
    { id: "T3", day: "Tue", time: "9-10" },
    { id: "T4", day: "Tue", time: "10-11" },
    { id: "T5", day: "Wed", time: "9-10" }
  ]
};

// Store generated schedule in memory
let currentSchedule = null;

// Routes
app.get('/api/courses', (req, res) => {
  res.json(data.courses);
});

app.get('/api/faculty', (req, res) => {
  res.json(data.faculty);
});

app.get('/api/schedule', (req, res) => {
  if (!currentSchedule) {
    return res.status(404).json({ message: "No schedule has been generated yet" });
  }
  res.json(currentSchedule);
});

app.post('/api/schedule/generate', async (req, res) => {
  try {
    // Call Flask ML service
    const response = await axios.post('http://localhost:5000/ml/generate', data);
    currentSchedule = response.data;
    res.json(currentSchedule);
  } catch (error) {
    console.error('Error generating schedule:', error.message);
    res.status(500).json({ message: "Failed to generate schedule" });
  }
});

// Authentication endpoints (dummy)
app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body;
  
  // Simple dummy authentication
  if (username && password) {
    // Check if username contains "admin" to determine role
    const isAdmin = username.toLowerCase().includes('admin');
    
    res.json({
      success: true,
      user: {
        username,
        role: isAdmin ? 'admin' : 'student'
      }
    });
  } else {
    res.status(401).json({ success: false, message: 'Invalid credentials' });
  }
});

app.post('/api/auth/signup', (req, res) => {
  const { username, password, role } = req.body;
  
  // Simple dummy signup - just accept any valid data
  if (username && password && role) {
    // Store user in memory (in a real app, you'd use a database)
    // For now, just return success
    res.json({
      success: true,
      user: {
        username,
        role: role || 'student'
      }
    });
  } else {
    res.status(400).json({ success: false, message: 'All fields are required' });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
});