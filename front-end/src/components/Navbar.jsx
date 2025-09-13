import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { token, user, logout } = useAuth();
  return (
    <nav className="navbar navbar-expand-lg navbar-light bg-light">
      <div className="container">
        <Link className="navbar-brand" to="/">
          {user?.role === 'admin' ? 'CFT Admin' : 'CFT User'}
        </Link>
        <div className="collapse navbar-collapse">
          <ul className="navbar-nav me-auto"></ul>
          <ul className="navbar-nav">
            {token ? (
              <>
                <li className="nav-item me-2">
                  <span className="nav-link">
                    Hi, {user?.email} ({user?.role})
                  </span>
                </li>
                <li className="nav-item">
                  <button
                    className="btn btn-outline-danger btn-sm"
                    onClick={logout}
                  >
                    Logout
                  </button>
                </li>
              </>
            ) : (
              <li className="nav-item">
                <Link className="btn btn-primary" to="/login">
                  Login
                </Link>
              </li>
            )}
          </ul>
        </div>
      </div>
    </nav>
  );
}
