import React from 'react';
import { Link } from 'react-router-dom';
import { LogOut, MonitorPlay } from 'lucide-react';

export default function Navbar({ user, onLogout }) {
  return (
    <nav className="navbar fade-in">
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <MonitorPlay color="var(--primary-color)" size={32} />
        <h1>EduBroadcast</h1>
      </div>
      <div className="nav-links">
        <span>Welcome, {user.name} ({user.role})</span>
        <button onClick={onLogout} className="btn btn-danger">
          <LogOut size={16} /> Logout
        </button>
      </div>
    </nav>
  );
}
