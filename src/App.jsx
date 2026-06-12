import React, { useState, useContext } from 'react'
import { GymProvider, GymContext } from './context/GymContext'
import Navbar from './components/Navbar'
import Login from './pages/Login'
import Register from './pages/Register'
import MemberDashboard from './components/MemberDashboard'
import AdminDashboard from './components/AdminDashboard'

function MainAppContent() {
  const { currentUser } = useContext(GymContext);
  const [authPage, setAuthPage] = useState('login'); // 'login' or 'register'

  if (!currentUser) {
    if (authPage === 'register') {
      return <Register onNavigate={setAuthPage} />;
    }
    return <Login onNavigate={setAuthPage} />;
  }

  return (
    <div style={{ 
      display: 'flex', 
      flexDirection: 'column', 
      minHeight: '100vh', 
      backgroundColor: 'var(--bg-dark)' 
    }}>
      <Navbar />
      <div style={{ 
        flex: 1, 
        padding: '10px 20px 40px 20px',
        animation: 'fadeIn 0.3s ease-out'
      }}>
        {currentUser.role === 'admin' ? (
          <AdminDashboard />
        ) : (
          <MemberDashboard />
        )}
      </div>
    </div>
  );
}

export default function App() {
  return (
    <GymProvider>
      <MainAppContent />
    </GymProvider>
  )
}
