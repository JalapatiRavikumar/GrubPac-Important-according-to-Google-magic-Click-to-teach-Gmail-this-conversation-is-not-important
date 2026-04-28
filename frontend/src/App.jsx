import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import Login from './components/Login';
import TeacherDashboard from './components/TeacherDashboard';
import PrincipalDashboard from './components/PrincipalDashboard';
import LiveBroadcast from './components/LiveBroadcast';
import Navbar from './components/Navbar';

function App() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  return (
    <Router>
      {user && <Navbar user={user} onLogout={handleLogout} />}
      <div className="container">
        <Routes>
          <Route path="/" element={!user ? <Login setUser={setUser} /> : <Navigate to={user.role === 'principal' ? '/principal' : '/teacher'} />} />
          <Route path="/login" element={<Login setUser={setUser} />} />
          
          <Route path="/teacher" element={user?.role === 'teacher' ? <TeacherDashboard /> : <Navigate to="/login" />} />
          <Route path="/principal" element={user?.role === 'principal' ? <PrincipalDashboard /> : <Navigate to="/login" />} />
          
          {/* Public Route */}
          <Route path="/live/:teacherId" element={<LiveBroadcast />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
