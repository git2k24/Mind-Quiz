// frontend/src/components/Navigation.js
import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Navigation() {
  const { user, logout } = useAuth();

  return (
    <nav className="nav-bar">
      <Link to="/" className="logo">Mind Quest</Link>
      <ul>
        {!user && (
          <>
            <li><Link to="/login">Login</Link></li>
            <li><Link to="/register">Register</Link></li>
          </>
        )}

        {user && (
          <>
            <li><Link to="/dashboard">Dashboard</Link></li>

            {/* FIX 1: Only show "My Results" to students */}
            {user.role === "student" && (
              <li><Link to="/my-results">My Results</Link></li>
            )}

            {user.role === "teacher" && (
              <>
                <li><Link to="/create-quiz">Create Quiz</Link></li>
                {/* FIX 2: The "AI Quiz" link is removed */}
              </>
            )}

            <li>
              <button className="logout-btn" onClick={logout}>
                Logout
              </button>
            </li>
          </>
        )}
      </ul>
    </nav>
  );
}

export default Navigation;