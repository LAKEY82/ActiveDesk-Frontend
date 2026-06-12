import React, { useState, useEffect, useContext } from 'react';
import { GymContext } from '../context/GymContext';
import { 
  Plus, TrendingUp, Calendar, Clock, Megaphone, 
  Weight, AlertTriangle, CheckCircle, Sparkles 
} from 'lucide-react';

export default function MemberDashboard() {
  const { 
    currentUser, 
    gymTheme, 
    announcements, 
    addWeightRecord, 
    toggleWorkoutCompletion 
  } = useContext(GymContext);

  const [weight, setWeight] = useState('');
  const [height, setHeight] = useState(currentUser.height || '');
  const [advice, setAdvice] = useState('Loading daily fitness wisdom...');
  const [adviceId, setAdviceId] = useState(null);

  // Fetch advice from free API (Advice Slip API)
  const fetchAdvice = async () => {
    try {
      const res = await fetch('https://api.adviceslip.com/advice');
      const data = await res.json();
      if (data && data.slip) {
        setAdvice(data.slip.advice);
        setAdviceId(data.slip.id);
      }
    } catch (err) {
      // Fallback advice list if API fails or offline
      const fallbacks = [
        "Consistency is key. 30 minutes of daily activity is better than one massive session per week.",
        "Drink at least 3-4 liters of water daily, especially when performing heavy lifting.",
        "Prioritize protein intake and sleep: muscles grow during recovery, not in the gym.",
        "Form over weight. Make sure you master the technique before adding heavier plates.",
        "Do not skip warm-ups. A 5-10 minute dynamic stretch prepares your central nervous system."
      ];
      const randomAdvice = fallbacks[Math.floor(Math.random() * fallbacks.length)];
      setAdvice(randomAdvice);
    }
  };

  useEffect(() => {
    fetchAdvice();
  }, []);

  // Sync state height if currentUser updates (e.g. initial setup)
  useEffect(() => {
    if (currentUser.height) {
      setHeight(currentUser.height);
    }
  }, [currentUser.height]);

  const handleWeightSubmit = (e) => {
    e.preventDefault();
    if (!weight || !height) return;
    addWeightRecord(currentUser.id, weight, height);
    setWeight('');
  };

  // BMI calculations and helper categories
  const getBmiDetails = (bmi) => {
    if (!bmi) return { label: 'Unknown', color: 'var(--text-dim)' };
    if (bmi < 18.5) return { label: 'Underweight', color: '#60a5fa', tip: 'Focus on clean caloric surplus, compound lifts, and adequate recovery.' };
    if (bmi < 25) return { label: 'Normal Weight', color: 'var(--success-color)', tip: 'Maintain your balanced diet, continue progressive overload, and mix strength & cardio.' };
    if (bmi < 30) return { label: 'Overweight', color: 'var(--accent-color)', tip: 'Incorporate active cardiovascular sessions and aim for a mild, sustainable caloric deficit.' };
    return { label: 'Obese', color: 'var(--danger-color)', tip: 'Focus on low-impact resistance training, dietary rebalancing, and consult our coaches for a specialized plan.' };
  };

  const currentBmi = currentUser.weightHistory && currentUser.weightHistory.length > 0
    ? currentUser.weightHistory[currentUser.weightHistory.length - 1].bmi
    : null;

  const bmiDetails = getBmiDetails(currentBmi);

  // SVG Line Chart Drawer
  const renderWeightChart = () => {
    const history = currentUser.weightHistory || [];
    if (history.length < 2) {
      return (
        <div style={{
          height: '180px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'var(--text-dim)',
          fontSize: '0.85rem',
          border: '1px dashed var(--border-color)',
          borderRadius: '12px',
          padding: '20px',
          textAlign: 'center'
        }}>
          Add at least two weight entries to generate your weight tracking chart.
        </div>
      );
    }

    // Chart Dimensions
    const width = 450;
    const height = 180;
    const padding = 25;

    // Get max/min values to scale chart
    const weights = history.map(h => h.weight);
    const maxWeight = Math.max(...weights) + 2;
    const minWeight = Math.min(...weights) - 2;
    const yRange = maxWeight - minWeight;

    // Generate Points (x, y)
    const points = history.map((item, index) => {
      const x = padding + (index * (width - 2 * padding)) / (history.length - 1);
      const y = height - padding - ((item.weight - minWeight) * (height - 2 * padding)) / yRange;
      return { x, y, ...item };
    });

    // Create SVG Path String
    let d = `M ${points[0].x} ${points[0].y}`;
    for (let i = 1; i < points.length; i++) {
      // Draw standard line
      d += ` L ${points[i].x} ${points[i].y}`;
    }

    // Fill Path String for background gradient
    const fillD = `${d} L ${points[points.length - 1].x} ${height - padding} L ${points[0].x} ${height - padding} Z`;

    return (
      <div style={{ width: '100%', overflowX: 'auto' }}>
        <svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="xMidYMid meet">
          <defs>
            {/* Gradient under the line */}
            <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--primary-color)" stopOpacity="0.4" />
              <stop offset="100%" stopColor="var(--primary-color)" stopOpacity="0.0" />
            </linearGradient>
            
            {/* Glowing line shadow */}
            <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>

          {/* Grid lines (horizontal) */}
          <line x1={padding} y1={padding} x2={width - padding} y2={padding} stroke="rgba(255,255,255,0.04)" strokeDasharray="4 4" />
          <line x1={padding} y1={height / 2} x2={width - padding} y2={height / 2} stroke="rgba(255,255,255,0.04)" strokeDasharray="4 4" />
          <line x1={padding} y1={height - padding} x2={width - padding} y2={height - padding} stroke="rgba(255,255,255,0.07)" />

          {/* Area Fill */}
          <path d={fillD} fill="url(#chartGrad)" />

          {/* Line Path */}
          <path d={d} fill="none" stroke="var(--primary-color)" strokeWidth="3" filter="url(#glow)" strokeLinecap="round" strokeLinejoin="round" />

          {/* Data Circles & Text */}
          {points.map((pt, idx) => (
            <g key={idx}>
              <circle cx={pt.x} cy={pt.y} r="5" fill="#ffffff" stroke="var(--primary-color)" strokeWidth="2" />
              
              {/* Show weight text above every node */}
              <text x={pt.x} y={pt.y - 10} textAnchor="middle" fill="var(--text-main)" fontSize="9" fontWeight="bold">
                {pt.weight}kg
              </text>
              
              {/* Show date below nodes (only first, last, and middle to prevent clutter) */}
              {(idx === 0 || idx === points.length - 1 || (points.length > 2 && idx === Math.floor(points.length / 2))) && (
                <text x={pt.x} y={height - 8} textAnchor="middle" fill="var(--text-dim)" fontSize="8">
                  {pt.date.substring(5)} {/* MM-DD format */}
                </text>
              )}
            </g>
          ))}
        </svg>
      </div>
    );
  };

  return (
    <div className="main-content">
      {/* 1. Dynamic Customized Gym Hero */}
      <div 
        className="gym-hero animate-fade-in"
        style={{
          backgroundImage: `url('https://images.unsplash.com/photo-1540497077202-7c8a3999166f?w=1000&auto=format&fit=crop&q=60&ixlib=rb-4.0.3')`
        }}
      >
        <div className="gym-hero-content">
          <div className="badge badge-info" style={{ marginBottom: '12px' }}>
            Member Dashboard
          </div>
          <h1 className="gym-hero-title">
            Welcome back, {currentUser.name}!
          </h1>
          <p className="gym-hero-subtitle">
            Ready to break limits today? Log your workouts, update your metrics, and consult your customized advisory card below.
          </p>
          
          <div style={{ display: 'flex', gap: '15px' }}>
            <div style={{
              padding: '10px 18px',
              backgroundColor: 'rgba(0,0,0,0.4)',
              borderRadius: '10px',
              border: '1px solid var(--border-color)'
            }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-sub)', display: 'block' }}>Current Weight</span>
              <strong style={{ fontSize: '1.2rem', color: '#fff' }}>
                {currentUser.weight ? `${currentUser.weight} kg` : 'Not Set'}
              </strong>
            </div>
            <div style={{
              padding: '10px 18px',
              backgroundColor: 'rgba(0,0,0,0.4)',
              borderRadius: '10px',
              border: '1px solid var(--border-color)'
            }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-sub)', display: 'block' }}>Current BMI</span>
              <strong style={{ fontSize: '1.2rem', color: currentBmi ? bmiDetails.color : '#fff' }}>
                {currentBmi || 'Not Set'}
              </strong>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Urgent Fee Payment Notification */}
      {currentUser.feeStatus === 'unpaid' && (
        <div className="glass-panel animate-fade-in" style={{
          borderLeft: '4px solid var(--danger-color)',
          borderColor: 'var(--danger-color)',
          padding: '16px 24px',
          marginBottom: '24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '15px',
          boxShadow: '0 4px 15px rgba(239, 68, 68, 0.15)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{
              backgroundColor: 'rgba(239, 68, 68, 0.15)',
              color: 'var(--danger-color)',
              padding: '10px',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <AlertTriangle size={24} />
            </div>
            <div>
              <h4 style={{ color: '#fff', fontSize: '1.05rem', fontWeight: '700' }}>Membership Fee Due!</h4>
              <p style={{ color: 'var(--text-sub)', fontSize: '0.88rem', marginTop: '2px' }}>
                Your membership fees are pending. Due Date was: <strong>{currentUser.feeDueDate}</strong>. Please complete payment at the reception desk to prevent access restrictions.
              </p>
            </div>
          </div>
          <span className="badge badge-danger" style={{ padding: '6px 12px' }}>
            Unpaid Dues
          </span>
        </div>
      )}

      {/* Main Grid Panels */}
      <div className="dashboard-grid">
        
        {/* Left Column: Health Tracker & Advice API */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* Health Stats Recorder */}
          <div className="glass-panel" style={{ padding: '24px' }}>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px', fontSize: '1.2rem' }}>
              <Weight size={20} style={{ color: 'var(--primary-color)' }} /> 
              Metrics & Health Log
            </h3>
            
            <form onSubmit={handleWeightSubmit} style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr auto',
              gap: '12px',
              alignItems: 'end',
              marginBottom: '24px'
            }}>
              <div>
                <label className="form-label" style={{ fontSize: '0.75rem' }}>Weight (kg)</label>
                <input 
                  type="number" 
                  step="0.1" 
                  className="form-input" 
                  placeholder="e.g. 78.5"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                  style={{ padding: '8px 12px' }}
                  required
                />
              </div>
              <div>
                <label className="form-label" style={{ fontSize: '0.75rem' }}>Height (cm)</label>
                <input 
                  type="number" 
                  className="form-input" 
                  placeholder="e.g. 175"
                  value={height}
                  onChange={(e) => setHeight(e.target.value)}
                  style={{ padding: '8px 12px' }}
                  required
                />
              </div>
              <button type="submit" className="btn btn-primary" style={{ padding: '10px 14px' }}>
                <Plus size={16} /> Save
              </button>
            </form>

            {/* SVG Weight Progress Chart */}
            <div style={{ marginTop: '20px' }}>
              <h4 style={{ fontSize: '0.9rem', color: 'var(--text-sub)', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <TrendingUp size={16} /> Weight Progress Chart
              </h4>
              {renderWeightChart()}
            </div>
          </div>

          {/* Health Advice & Recommendations Panel */}
          <div className="glass-panel" style={{ 
            padding: '24px', 
            background: 'linear-gradient(135deg, rgba(22, 22, 30, 0.8) 0%, rgba(var(--primary-color-rgb, 128, 0, 0), 0.1) 100%)',
            position: 'relative',
            overflow: 'hidden'
          }}>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px', fontSize: '1.2rem' }}>
              <Sparkles size={20} style={{ color: 'var(--accent-color)' }} /> 
              Advisory Board & Recommendations
            </h3>

            {/* Custom Local Advisory based on BMI */}
            {currentBmi ? (
              <div style={{
                padding: '14px',
                borderRadius: '10px',
                backgroundColor: 'rgba(0,0,0,0.3)',
                borderLeft: `4px solid ${bmiDetails.color}`,
                marginBottom: '16px'
              }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)', textTransform: 'uppercase', fontWeight: 'bold' }}>
                  BMI Status: <span style={{ color: bmiDetails.color }}>{bmiDetails.label}</span> ({currentBmi})
                </span>
                <p style={{ fontSize: '0.88rem', color: 'var(--text-main)', marginTop: '4px', lineHeight: '1.4' }}>
                  {bmiDetails.tip}
                </p>
              </div>
            ) : (
              <div style={{
                padding: '14px',
                borderRadius: '10px',
                backgroundColor: 'rgba(0,0,0,0.2)',
                border: '1px dashed var(--border-color)',
                marginBottom: '16px',
                fontSize: '0.8rem',
                color: 'var(--text-dim)'
              }}>
                Enter your height/weight above to generate custom metabolic advice.
              </div>
            )}

            {/* API Fetch Tip Section */}
            <div>
              <span style={{ fontSize: '0.75rem', color: 'var(--accent-color)', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Daily Wellness Quote (Slip #{adviceId || '00'})
              </span>
              <p style={{ 
                fontStyle: 'italic', 
                fontSize: '0.92rem', 
                color: '#fff', 
                marginTop: '6px', 
                lineHeight: '1.5',
                borderLeft: '2px solid var(--border-color)',
                paddingLeft: '12px'
              }}>
                "{advice}"
              </p>
              <button 
                onClick={fetchAdvice}
                className="btn btn-secondary"
                style={{ marginTop: '14px', padding: '6px 12px', fontSize: '0.75rem', borderRadius: '6px' }}
              >
                Fetch Next Wisdom
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Workout Plans & Bulletins */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* Active Workout Schedule */}
          <div className="glass-panel" style={{ padding: '24px' }}>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px', fontSize: '1.2rem' }}>
              <Calendar size={20} style={{ color: 'var(--primary-color)' }} /> 
              My Assigned Workout Plans
            </h3>

            {currentUser.workouts && currentUser.workouts.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                {currentUser.workouts.map((dayPlan, dayIdx) => {
                  // Calculate workout completion percentage
                  const totalExercises = dayPlan.exercises.length;
                  const completedExercises = dayPlan.exercises.filter(e => e.completed).length;
                  const pct = totalExercises > 0 ? Math.round((completedExercises / totalExercises) * 100) : 0;

                  return (
                    <div key={dayIdx} style={{
                      padding: '16px',
                      borderRadius: '12px',
                      backgroundColor: 'rgba(0,0,0,0.2)',
                      border: '1px solid var(--border-color)'
                    }}>
                      <div style={{ 
                        display: 'flex', 
                        justifyContent: 'space-between', 
                        alignItems: 'center',
                        marginBottom: '10px'
                      }}>
                        <h4 style={{ color: '#fff', fontSize: '0.98rem' }}>{dayPlan.day}</h4>
                        <span className={`badge ${pct === 100 ? 'badge-success' : pct > 0 ? 'badge-info' : 'badge-warning'}`} style={{ fontSize: '0.65rem' }}>
                          {pct}% Done
                        </span>
                      </div>

                      {/* Completion Progress Bar */}
                      <div style={{ 
                        width: '100%', 
                        height: '6px', 
                        backgroundColor: 'rgba(255,255,255,0.05)', 
                        borderRadius: '3px',
                        marginBottom: '12px',
                        overflow: 'hidden'
                      }}>
                        <div style={{ 
                          width: `${pct}%`, 
                          height: '100%', 
                          backgroundColor: 'var(--primary-color)',
                          transition: 'width var(--transition-normal)'
                        }}></div>
                      </div>

                      {/* Exercises Check List */}
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {dayPlan.exercises.map((exercise, exIdx) => (
                          <label key={exIdx} style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '10px',
                            cursor: 'pointer',
                            fontSize: '0.88rem',
                            color: exercise.completed ? 'var(--text-dim)' : 'var(--text-main)',
                            textDecoration: exercise.completed ? 'line-through' : 'none',
                            padding: '4px 0'
                          }}>
                            <input 
                              type="checkbox" 
                              checked={exercise.completed} 
                              onChange={() => toggleWorkoutCompletion(currentUser.id, dayIdx, exIdx)}
                              style={{ 
                                accentColor: 'var(--primary-color)', 
                                width: '16px', 
                                height: '16px',
                                cursor: 'pointer'
                              }}
                            />
                            <div>
                              <span>{exercise.name}</span>
                              <span style={{ 
                                fontSize: '0.75rem', 
                                color: 'var(--text-dim)', 
                                marginLeft: '8px',
                                display: 'inline-block',
                                backgroundColor: 'rgba(255,255,255,0.03)',
                                padding: '1px 6px',
                                borderRadius: '4px'
                              }}>
                                {exercise.sets} sets x {exercise.reps}
                              </span>
                            </div>
                          </label>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p style={{ color: 'var(--text-dim)', fontSize: '0.85rem' }}>
                No workouts have been assigned to you by the trainers yet.
              </p>
            )}
          </div>

          {/* Active Diet Plan */}
          <div className="glass-panel" style={{ padding: '24px' }}>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px', fontSize: '1.2rem' }}>
              <Sparkles size={20} style={{ color: 'var(--accent-color)' }} /> 
              My Assigned Diet Plan
            </h3>

            {currentUser.dietPlan && currentUser.dietPlan.length > 0 ? (
              <div style={{
                padding: '16px',
                borderRadius: '12px',
                backgroundColor: 'rgba(0,0,0,0.2)',
                border: '1px solid var(--border-color)'
              }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem', textAlign: 'left' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-dim)' }}>
                      <th style={{ padding: '8px 0', width: '30%' }}>Time</th>
                      <th style={{ padding: '8px 0' }}>Meal Details</th>
                    </tr>
                  </thead>
                  <tbody>
                    {currentUser.dietPlan.map((item, idx) => (
                      <tr key={idx} style={{ borderBottom: '1px solid rgba(255,255,255,0.02)' }}>
                        <td style={{ padding: '10px 0', fontWeight: '700', color: 'var(--primary-color)' }}>{item.time}</td>
                        <td style={{ padding: '10px 0', color: 'var(--text-main)' }}>{item.meal}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p style={{ color: 'var(--text-dim)', fontSize: '0.85rem' }}>
                No custom nutritional diets have been assigned to you by the coaches yet.
              </p>
            )}
          </div>

          {/* Bulletin Board / Announcements */}
          <div className="glass-panel" style={{ padding: '24px' }}>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px', fontSize: '1.2rem' }}>
              <Megaphone size={20} style={{ color: 'var(--primary-color)' }} /> 
              Gym Announcements
            </h3>

            {announcements.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {announcements.map((ann) => (
                  <div key={ann.id} style={{
                    padding: '12px 16px',
                    borderRadius: '10px',
                    backgroundColor: 'rgba(255,255,255,0.01)',
                    border: '1px solid var(--border-color)'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                      <h4 style={{ color: '#fff', fontSize: '0.92rem', fontWeight: '700' }}>{ann.title}</h4>
                      <span style={{ fontSize: '0.72rem', color: 'var(--text-dim)' }}>{ann.date}</span>
                    </div>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-sub)', marginTop: '6px', lineHeight: '1.4' }}>
                      {ann.content}
                    </p>
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-dim)', display: 'block', marginTop: '6px', textAlign: 'right' }}>
                      Posted by: {ann.author}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ color: 'var(--text-dim)', fontSize: '0.85rem' }}>
                No active announcements at the moment.
              </p>
            )}
          </div>

          {/* Attendance History Log */}
          <div className="glass-panel" style={{ padding: '24px' }}>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px', fontSize: '1.2rem' }}>
              <Clock size={20} style={{ color: 'var(--primary-color)' }} /> 
              My Attendance Register
            </h3>

            {currentUser.attendance && currentUser.attendance.length > 0 ? (
              <div style={{ maxHeight: '160px', overflowY: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.82rem', textAlign: 'left' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-dim)' }}>
                      <th style={{ padding: '8px 0' }}>Date</th>
                      <th>Check In</th>
                      <th>Check Out</th>
                    </tr>
                  </thead>
                  <tbody>
                    {currentUser.attendance.slice().reverse().map((att, idx) => (
                      <tr key={idx} style={{ borderBottom: '1px solid rgba(255,255,255,0.02)' }}>
                        <td style={{ padding: '8px 0', color: 'var(--text-main)', fontWeight: '600' }}>{att.date}</td>
                        <td style={{ color: 'var(--success-color)' }}>{att.checkIn}</td>
                        <td style={{ color: att.checkOut ? 'var(--text-dim)' : 'var(--accent-color)' }}>
                          {att.checkOut || 'Active Session'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p style={{ color: 'var(--text-dim)', fontSize: '0.85rem' }}>
                No attendance logs found. Use the check-in button in the navigation bar to log your workout hours!
              </p>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
