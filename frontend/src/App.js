// frontend/src/App.js
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Toaster } from 'react-hot-toast';

// Components
import Navigation from './components/Navigation';
import Login from './components/Login';
import Register from './components/Register';
import Dashboard from './components/Dashboard';
import CreateQuiz from './components/CreateQuiz';
import QuizTake from './components/QuizTake';
import MyResults from './components/MyResults';
import Result from './components/Result';
import QuizAnalytics from './components/QuizAnalytics'; // 1. Import the new component

function App() {
  return (
    <AuthProvider>
      <Router>
        <Toaster position="top-center" reverseOrder={false} />
        <div className="App">
          <Navigation />
          <main className="container mx-auto">
            <Routes>
              {/* Public Routes */}
              <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
              <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />

              {/* Private Routes */}
              <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
              <Route path="/quiz/:id" element={<PrivateRoute><QuizTake /></PrivateRoute>} />
              <Route path="/my-results" element={<PrivateRoute><MyResults /></PrivateRoute>} />
              <Route path="/result/:id" element={<PrivateRoute><Result /></PrivateRoute>} />

              {/* Teacher Only Routes */}
              <Route path="/create-quiz" element={<TeacherRoute><CreateQuiz /></TeacherRoute>} />
              {/* 2. Add the new route for analytics */}
              <Route path="/quiz/:id/analytics" element={<TeacherRoute><QuizAnalytics /></TeacherRoute>} />


              {/* Default Redirect */}
              <Route path="/" element={<Navigate to="/dashboard" />} />
              <Route path="*" element={<Navigate to="/dashboard" />} />
            </Routes>
          </main>
        </div>
      </Router>
    </AuthProvider>
  );
}

// Route Guards
function PrivateRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div>Loading...</div>;
  return user ? children : <Navigate to="/login" />;
}

function PublicRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div>Loading...</div>;
  return !user ? children : <Navigate to="/dashboard" />;
}

function TeacherRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div>Loading...</div>;
  return user && user.role === 'teacher' ? children : <Navigate to="/dashboard" />;
}

export default App;