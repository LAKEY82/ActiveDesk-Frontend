import React, { useState, useContext } from 'react';
import { GymContext } from '../context/GymContext';
import { User, Phone, Lock, Eye, EyeOff } from 'lucide-react';

export default function Register({ onNavigate }) {
  const { register, gymTheme } = useContext(GymContext);
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!name || !mobile || !password) {
      setError('Please fill in all fields.');
      return;
    }

    if (mobile.length < 10) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }

    if (password.length < 4) {
      setError('Password must be at least 4 characters long.');
      return;
    }

    const result = register(name, mobile, password);
    if (result.success) {
      setSuccess(true);
      setTimeout(() => {
        onNavigate('login');
      }, 2000);
    } else {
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
      {/* Decorative background glows */}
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
        {/* Header */}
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
            Join the Gym
          </h1>
          <p style={{ color: 'var(--text-sub)', fontSize: '0.9rem', marginTop: '6px' }}>
            Register below to start tracking your workouts and health progress.
          </p>
        </div>

        {success ? (
          <div className="badge badge-success" style={{
            display: 'block',
            width: '100%',
            padding: '16px',
            borderRadius: '10px',
            marginBottom: '20px',
            fontSize: '0.95rem',
            textAlign: 'center',
            textTransform: 'none',
            letterSpacing: 'normal'
          }}>
            Registration Successful! Redirecting to login...
          </div>
        ) : (
          <>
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
              {/* Full Name Input */}
              <div className="form-group">
                <label className="form-label">Full Name</label>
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
                    <User size={18} />
                  </span>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Enter full name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    style={{ paddingLeft: '48px' }}
                    required
                  />
                </div>
              </div>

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
                    placeholder="Enter mobile number"
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value.replace(/\D/g, ''))}
                    maxLength="15"
                    style={{ paddingLeft: '48px' }}
                    required
                  />
                </div>
              </div>

              {/* Password Input */}
              <div className="form-group">
                <label className="form-label">Create Password</label>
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
                    placeholder="Enter password (min 4 characters)"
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

              {/* Sign Up Button */}
              <button
                type="submit"
                className="btn btn-primary"
                style={{ width: '100%', padding: '14px', borderRadius: '12px', fontSize: '1rem', height: '48px', marginTop: '10px' }}
              >
                Register Account
              </button>
            </form>
          </>
        )}

        {/* Navigation to Login */}
        <div style={{ textAlign: 'center', marginTop: '24px', fontSize: '0.85rem', color: 'var(--text-sub)' }}>
          Already have an account?{' '}
          <button
            onClick={() => onNavigate('login')}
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
            Sign In
          </button>
        </div>
      </div>
    </div>
  );
}
