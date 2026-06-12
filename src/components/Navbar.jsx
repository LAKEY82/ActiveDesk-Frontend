import React, { useContext } from 'react';
import { GymContext } from '../context/GymContext';
import { LogOut, User, Activity, Clock, Shield } from 'lucide-react';

export default function Navbar() {
  const { currentUser, gymTheme, logout, handleCheckIn, handleCheckOut } = useContext(GymContext);

  if (!currentUser) return null;

  const isAdmin = currentUser.role === 'admin';

  // Get current check-in status of member for today
  const todayStr = new Date().toISOString().split('T')[0];
  const attendanceToday = !isAdmin && currentUser.attendance 
    ? currentUser.attendance.find(a => a.date === todayStr) 
    : null;

  const isCheckedIn = attendanceToday && !attendanceToday.checkOut;

  return (
    <nav className="glass-panel" style={{
      margin: '20px 20px 0 20px',
      padding: '12px 24px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      borderBottom: '1px solid var(--border-color)',
      borderRadius: '16px'
    }}>
      {/* Gym Branding Logo + Name */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        {gymTheme.logoUrl ? (
          <img 
            src={gymTheme.logoUrl} 
            alt={gymTheme.name} 
            style={{ 
              width: '40px', 
              height: '40px', 
              borderRadius: '8px', 
              objectFit: 'cover',
              border: '2px solid var(--primary-color)'
            }} 
            onError={(e) => {
              // Fallback if image fails to load
              e.target.style.display = 'none';
            }}
          />
        ) : (
          <div style={{
            width: '40px',
            height: '40px',
            borderRadius: '8px',
            backgroundColor: 'var(--primary-color)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 'bold',
            fontSize: '1.2rem'
          }}>
            {gymTheme.name.charAt(0)}
          </div>
        )}
        <div>
          <h2 style={{ fontSize: '1.15rem', color: '#fff', fontFamily: 'var(--font-display)' }}>
            {gymTheme.name}
          </h2>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)', letterSpacing: '0.05em' }}>
            GYM MANAGER PRO
          </span>
        </div>
      </div>

      {/* User Information & Session Log */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
        
        {/* Attendance Toggle for Member */}
        {!isAdmin && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            {isCheckedIn ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={{ fontSize: '0.85rem', color: 'var(--success-color)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Clock size={14} /> Checked In: {attendanceToday.checkIn}
                </span>
                <button 
                  onClick={() => handleCheckOut(currentUser.id)}
                  className="btn btn-secondary"
                  style={{ padding: '6px 12px', fontSize: '0.8rem', borderColor: 'var(--danger-color)', color: 'var(--danger-color)' }}
                >
                  Check Out
                </button>
              </div>
            ) : (
              <button 
                onClick={() => handleCheckIn(currentUser.id)}
                className="btn btn-primary"
                style={{ padding: '6px 12px', fontSize: '0.8rem', backgroundColor: 'var(--success-color)', boxShadow: 'none' }}
              >
                Check In Now
              </button>
            )}
          </div>
        )}

        {/* User Card */}
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          gap: '10px',
          paddingLeft: '15px',
          borderLeft: '1px solid var(--border-color)'
        }}>
          <div style={{
            width: '32px',
            height: '32px',
            borderRadius: '50%',
            backgroundColor: isAdmin ? 'var(--primary-color)' : 'rgba(255,255,255,0.08)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            border: '1px solid var(--border-color)'
          }}>
            {isAdmin ? <Shield size={16} /> : <User size={16} />}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', textAlign: 'left' }}>
            <span style={{ fontSize: '0.9rem', fontWeight: '600', color: 'var(--text-main)' }}>
              {currentUser.name}
            </span>
            <span className={`badge ${isAdmin ? 'badge-danger' : 'badge-success'}`} style={{ alignSelf: 'flex-start', fontSize: '0.6rem', padding: '2px 6px', marginTop: '2px' }}>
              {currentUser.role}
            </span>
          </div>
        </div>

        {/* Logout Button */}
        <button 
          onClick={logout}
          className="btn btn-secondary"
          title="Logout"
          style={{ padding: '8px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
        >
          <LogOut size={16} />
        </button>
      </div>
    </nav>
  );
}
