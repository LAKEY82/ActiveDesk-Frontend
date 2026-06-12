import React, { useState, useContext } from 'react';
import { GymContext } from '../context/GymContext';
import { Phone, Lock, Eye, EyeOff, Shield, User } from 'lucide-react';

export default function Login({ onNavigate }) {
  const { login, gymTheme } = useContext(GymContext);
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('member'); // 'member' or 'admin'
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!mobile || !password) {
      setError('Please fill in all fields.');
      return;
    }

    const result = login(mobile, password, role);
    if (!result.success) {
      setError(result.message);
    }
  };

  return (
    <div style={{
      display: 'flex',
      minHeight: '100vh',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px',
      background: `linear-gradient(135deg, var(--secondary-color) 0%, rgba(20, 20, 20, 0.95) 100%)`,
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Decorative background glow */}
      <div style={{
        position: 'absolute',
        top: '-10%',
        right: '-10%',
        width: '500px',
        height: '500px',
        borderRadius: '50%',
        background: 'radial-gradient(circle, var(--primary-glow) 0%, transparent 70%)',
        filter: 'blur(50px)',
        zIndex: 0
      }}></div>
      <div style={{
        position: 'absolute',
        bottom: '-10%',
        left: '-10%',
        width: '500px',
        height: '500px',
        borderRadius: '50%',
        background: 'radial-gradient(circle, var(--primary-glow) 0%, transparent 70%)',
        filter: 'blur(50px)',
        zIndex: 0
      }}></div>

      <div className="glass-panel animate-fade-in" style={{
        width: '100%',
        maxWidth: '450px',
        padding: '40px',
        zIndex: 1,
        borderRadius: '24px',
        boxShadow: 'var(--shadow-lg)'
      }}>
        {/* Gym Logo / Icon Header */}
        <div style={{ textAlign: 'center', marginBottom: '30px' }}>
          {gymTheme.logoUrl ? (
            <img 
              src={gymTheme.logoUrl} 
              alt={gymTheme.name} 
              style={{
                width: '70px',
                height: '70px',
                borderRadius: '16px',
                objectFit: 'cover',
                marginBottom: '16px',
                border: '3px solid var(--primary-color)',
                boxShadow: '0 4px 15px rgba(0,0,0,0.4)'
              }}
            />
          ) : (
            <div style={{
              width: '70px',
              height: '70px',
              borderRadius: '16px',
              backgroundColor: 'var(--primary-color)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 'bold',
              fontSize: '2rem',
              marginBottom: '16px',
              boxShadow: '0 4px 15px rgba(0,0,0,0.4)'
            }}>
              {gymTheme.name.charAt(0)}
            </div>
          )}
          <h1 style={{ fontSize: '1.75rem', fontWeight: '800', fontFamily: 'var(--font-display)', color: '#fff' }}>
            Welcome Back
          </h1>
          <p style={{ color: 'var(--text-sub)', fontSize: '0.9rem', marginTop: '6px' }}>
            Enter your credentials to access {gymTheme.name}
          </p>
        </div>

        {/* Role Toggle Tab */}
        <div style={{
          display: 'flex',
          backgroundColor: 'rgba(0,0,0,0.25)',
          padding: '4px',
          borderRadius: '10px',
          marginBottom: '24px',
          border: '1px solid var(--border-color)'
        }}>
          <button
            type="button"
            onClick={() => { setRole('member'); setError(''); }}
            style={{
              flex: 1,
              padding: '10px',
              borderRadius: '8px',
              border: 'none',
              backgroundColor: role === 'member' ? 'var(--primary-color)' : 'transparent',
              color: role === 'member' ? '#fff' : 'var(--text-sub)',
              fontWeight: '600',
              fontSize: '0.85rem',
              cursor: 'pointer',
              transition: 'all var(--transition-fast)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px'
            }}
          >
            <User size={14} /> Member Portal
          </button>
          <button
            type="button"
            onClick={() => { setRole('admin'); setError(''); }}
            style={{
              flex: 1,
              padding: '10px',
              borderRadius: '8px',
              border: 'none',
              backgroundColor: role === 'admin' ? 'var(--primary-color)' : 'transparent',
              color: role === 'admin' ? '#fff' : 'var(--text-sub)',
              fontWeight: '600',
              fontSize: '0.85rem',
              cursor: 'pointer',
              transition: 'all var(--transition-fast)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px'
            }}
          >
            <Shield size={14} /> Gym Staff / Admin
          </button>
        </div>

        {error && (
          <div className="badge badge-danger" style={{
            display: 'block',
            width: '100%',
            padding: '12px',
            borderRadius: '10px',
            marginBottom: '20px',
            fontSize: '0.85rem',
            textAlign: 'center',
            textTransform: 'none',
            letterSpacing: 'normal'
          }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {/* Mobile Number Input */}
          <div className="form-group">
            <label className="form-label">Mobile Number</label>
            <div style={{ position: 'relative' }}>
              <span style={{
                position: 'absolute',
                left: '16px',
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--text-dim)',
                display: 'flex',
                alignItems: 'center'
              }}>
                <Phone size={18} />
              </span>
              <input
                type="tel"
                className="form-input"
                placeholder="e.g. 9876543210"
                value={mobile}
                onChange={(e) => setMobile(e.target.value.replace(/\D/g, ''))}
                style={{ paddingLeft: '48px' }}
                required
              />
            </div>
          </div>

          {/* Password Input */}
          <div className="form-group">
            <label className="form-label">Password</label>
            <div style={{ position: 'relative' }}>
              <span style={{
                position: 'absolute',
                left: '16px',
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--text-dim)',
                display: 'flex',
                alignItems: 'center'
              }}>
                <Lock size={18} />
              </span>
              <input
                type={showPassword ? "text" : "password"}
                className="form-input"
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={{ paddingLeft: '48px', paddingRight: '48px' }}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: 'absolute',
                  right: '16px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  color: 'var(--text-dim)',
                  cursor: 'pointer',
                  padding: '4px',
                  display: 'flex',
                  alignItems: 'center'
                }}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {/* Demo Info Help Box */}
          <div style={{
            fontSize: '0.75rem',
            color: 'var(--text-dim)',
            padding: '10px 14px',
            backgroundColor: 'rgba(255,255,255,0.02)',
            borderRadius: '8px',
            border: '1px solid var(--border-color)',
            marginBottom: '24px',
            lineHeight: '1.4'
          }}>
            <strong>Demo Credentials:</strong><br />
            • Member: <code>9876543210</code> / <code>password</code><br />
            • Staff/Admin: <code>1234567890</code> / <code>admin</code>
          </div>

          {/* Sign In Button */}
          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', padding: '14px', borderRadius: '12px', fontSize: '1rem', height: '48px' }}
          >
            Sign In
          </button>
        </form>

        {/* Navigation to Register */}
        {role === 'member' && (
          <div style={{ textAlign: 'center', marginTop: '24px', fontSize: '0.85rem', color: 'var(--text-sub)' }}>
            New to the gym?{' '}
            <button
              onClick={() => onNavigate('register')}
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--primary-color)',
                fontWeight: '700',
                cursor: 'pointer',
                padding: '2px 4px',
                fontSize: '0.85rem'
              }}
            >
              Register Account
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
