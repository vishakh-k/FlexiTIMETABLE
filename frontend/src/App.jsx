import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth, AuthProvider } from './context/AuthContext';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Homepage from './pages/Homepage';
import AdminDashboard from './pages/AdminDashboard';
import StudentDashboard from './pages/StudentDashboard';
import CalendarView from './pages/CalendarView';
import ManualEdit from './pages/ManualEdit';
import Navbar from './components/Navbar';
import { ThemeProvider } from './context/ThemeContext';

// Protected route component
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user } = useAuth();
  
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }
  
  return children;
};

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <Routes>
          <Route path="/" element={<Homepage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/demo" element={<Homepage />} /> {/* Placeholder for demo page */}
          <Route 
            path="/admin" 
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <div className="flex w-full">
                  <Navbar />
                  <div className="flex-1 overflow-x-hidden overflow-y-auto">
                    <AdminDashboard />
                  </div>
                </div>
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/student" 
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <div className="flex w-full">
                  <Navbar />
                  <div className="flex-1 overflow-x-hidden overflow-y-auto">
                    <StudentDashboard />
                  </div>
                </div>
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/calendar" 
            element={
              <ProtectedRoute allowedRoles={['admin', 'student']}>
                <div className="flex w-full">
                  <Navbar />
                  <div className="flex-1 overflow-x-hidden overflow-y-auto">
                    <CalendarView />
                  </div>
                </div>
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/manual-edit" 
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <div className="flex w-full">
                  <Navbar />
                  <div className="flex-1 overflow-x-hidden overflow-y-auto">
                    <ManualEdit />
                  </div>
                </div>
              </ProtectedRoute>
            } 
          />
        </Routes>
      </div>
    </Router>
  );
}

export default function AppWithAuth() {
  return (
    <AuthProvider>
      <ThemeProvider>
        <App />
      </ThemeProvider>
    </AuthProvider>
  );
}