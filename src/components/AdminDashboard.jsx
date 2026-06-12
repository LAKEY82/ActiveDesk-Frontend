import React, { useState, useContext } from 'react';
import { GymContext } from '../context/GymContext';
import { 
  Users, UserPlus, Calendar, Megaphone, Settings, 
  Trash2, Plus, Check, CreditCard, Clock, Sparkles
} from 'lucide-react';

export default function AdminDashboard() {
  const { 
    gymTheme, 
    currentUser,
    members, 
    admins,
    announcements, 
    stats,
    register, 
    registerStaff,
    updateFeeStatus, 
    assignSchedules, 
    assignDietPlan,
    addAnnouncement, 
    deleteAnnouncement,
    handleCheckIn,
    handleCheckOut
  } = useContext(GymContext);

  const [activeTab, setActiveTab] = useState('overview'); // overview, members, schedules, diets, announcements

  // Form states - Registration
  const [regName, setRegName] = useState('');
  const [regMobile, setRegMobile] = useState('');
  const [regPassword, setRegPassword] = useState('password'); // default
  const [regError, setRegError] = useState('');
  const [regSuccess, setRegSuccess] = useState('');

  // Form states - Diet Planner
  const [dietMealsList, setDietMealsList] = useState([
    { time: '', meal: '' }
  ]);
  const [dietSuccess, setDietSuccess] = useState('');

  // Form states - Staff Registration
  const [staffName, setStaffName] = useState('');
  const [staffMobile, setStaffMobile] = useState('');
  const [staffPassword, setStaffPassword] = useState('password');
  const [staffRole, setStaffRole] = useState('coach'); // default coach
  const [staffError, setStaffError] = useState('');
  const [staffSuccess, setStaffSuccess] = useState('');

  // Form states - Schedule Assigner
  const [selectedMemberId, setSelectedMemberId] = useState('');
  const [workoutDay, setWorkoutDay] = useState('Monday (Push Day)');
  const [exercisesList, setExercisesList] = useState([
    { name: '', sets: '', reps: '', completed: false }
  ]);
  const [schedSuccess, setSchedSuccess] = useState('');

  // Form states - Announcement
  const [annTitle, setAnnTitle] = useState('');
  const [annContent, setAnnContent] = useState('');

  // Form states - Fees
  const [dueDates, setDueDates] = useState({});

  // 1. Handlers - Member Register
  const handleRegisterSubmit = (e) => {
    e.preventDefault();
    setRegError('');
    setRegSuccess('');

    if (!regName || !regMobile || !regPassword) {
      setRegError('All fields are required.');
      return;
    }

    const res = register(regName, regMobile, regPassword);
    if (res.success) {
      setRegSuccess(`Member "${regName}" registered successfully!`);
      setRegName('');
      setRegMobile('');
    } else {
      setRegError(res.message);
    }
  };

  // 2. Handlers - Diet Planner
  const handleAddDietRow = () => {
    setDietMealsList(prev => [...prev, { time: '', meal: '' }]);
  };

  const handleDietMealChange = (idx, field, val) => {
    setDietMealsList(prev => prev.map((item, i) => {
      if (i === idx) {
        return { ...item, [field]: val };
      }
      return item;
    }));
  };

  const handleRemoveDietRow = (idx) => {
    setDietMealsList(prev => prev.filter((_, i) => i !== idx));
  };

  const handleDietSubmit = (e) => {
    e.preventDefault();
    setDietSuccess('');

    if (!selectedMemberId) {
      alert('Please select a member.');
      return;
    }

    const validMeals = dietMealsList.filter(item => item.meal.trim() !== '' && item.time.trim() !== '');
    if (validMeals.length === 0) {
      alert('Please add at least one meal.');
      return;
    }

    const member = members.find(m => m.id === selectedMemberId);
    if (!member) return;

    assignDietPlan(selectedMemberId, validMeals);
    setDietSuccess(`Diet plan successfully assigned to ${member.name}!`);
    setDietMealsList([{ time: '', meal: '' }]);
  };

  // Handlers - Staff Registration
  const handleStaffRegisterSubmit = (e) => {
    e.preventDefault();
    setStaffError('');
    setStaffSuccess('');

    if (!staffName || !staffMobile || !staffPassword || !staffRole) {
      setStaffError('All fields are required.');
      return;
    }

    const res = registerStaff(staffName, staffMobile, staffPassword, staffRole);
    if (res.success) {
      setStaffSuccess(`Staff member "${staffName}" (${staffRole}) registered successfully!`);
      setStaffName('');
      setStaffMobile('');
    } else {
      setStaffError(res.message);
    }
  };

  // 3. Handlers - Exercise Planner
  const handleAddExerciseRow = () => {
    setExercisesList(prev => [...prev, { name: '', sets: '', reps: '', completed: false }]);
  };

  const handleExerciseChange = (idx, field, val) => {
    setExercisesList(prev => prev.map((ex, i) => {
      if (i === idx) {
        return { ...ex, [field]: val };
      }
      return ex;
    }));
  };

  const handleRemoveExerciseRow = (idx) => {
    setExercisesList(prev => prev.filter((_, i) => i !== idx));
  };

  const handleScheduleSubmit = (e) => {
    e.preventDefault();
    setSchedSuccess('');

    if (!selectedMemberId) {
      alert('Please select a member.');
      return;
    }

    // Filter blank exercises
    const validExercises = exercisesList.filter(ex => ex.name.trim() !== '');
    if (validExercises.length === 0) {
      alert('Please add at least one exercise.');
      return;
    }

    // Get current schedules of the member
    const member = members.find(m => m.id === selectedMemberId);
    if (!member) return;

    let updatedWorkouts = [...(member.workouts || [])];
    
    // Check if day already exists, overwrite it. Else add it.
    const dayIndex = updatedWorkouts.findIndex(w => w.day.toLowerCase() === workoutDay.toLowerCase());
    if (dayIndex >= 0) {
      updatedWorkouts[dayIndex] = { day: workoutDay, exercises: validExercises };
    } else {
      updatedWorkouts.push({ day: workoutDay, exercises: validExercises });
    }

    assignSchedules(selectedMemberId, updatedWorkouts);
    setSchedSuccess(`Schedule assigned successfully to ${member.name}!`);
    setExercisesList([{ name: '', sets: '', reps: '', completed: false }]);
  };

  // 4. Handlers - Announcement Publisher
  const handleAnnounceSubmit = (e) => {
    e.preventDefault();
    if (!annTitle || !annContent) return;
    addAnnouncement(annTitle, annContent);
    setAnnTitle('');
    setAnnContent('');
  };

  // 5. Handlers - Fee Updates
  const handleFeeToggle = (userId, currentStatus) => {
    const nextStatus = currentStatus === 'paid' ? 'unpaid' : 'paid';
    const chosenDate = dueDates[userId] || new Date(Date.now() + 30*24*60*60*1000).toISOString().split('T')[0];
    updateFeeStatus(userId, nextStatus, chosenDate);
  };

  const handleDueDateChange = (userId, val) => {
    setDueDates(prev => ({ ...prev, [userId]: val }));
    // Automatically write to member profile
    const member = members.find(m => m.id === userId);
    if (member) {
      updateFeeStatus(userId, member.feeStatus, val);
    }
  };

  return (
    <div className="main-content">
      {/* 1. Header & Quick stats */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '15px' }}>
        <div>
          <h1 style={{ fontSize: '1.85rem', fontWeight: '800', fontFamily: 'var(--font-display)', color: '#fff' }}>
            Gym Control Center
          </h1>
          <p style={{ color: 'var(--text-sub)', fontSize: '0.9rem' }}>
            Manage members, track payments, update workouts, and customize your brand appearance.
          </p>
        </div>

        {/* Tab Selection */}
        <div style={{
          display: 'flex',
          backgroundColor: 'rgba(0,0,0,0.25)',
          padding: '4px',
          borderRadius: '12px',
          border: '1px solid var(--border-color)',
          flexWrap: 'wrap'
        }}>
          {(() => {
            const tabs = ['overview', 'members', 'schedules', 'diets', 'announcements'];
            if (currentUser && currentUser.role === 'admin') {
              tabs.push('staff');
            }
            const labelMap = {
              overview: 'Overview',
              members: 'Members',
              schedules: 'Workouts',
              diets: 'Diet Plans',
              announcements: 'Bulletins',
              staff: 'Staff Management'
            };
            return tabs.map((t) => (
              <button
                key={t}
                onClick={() => { setActiveTab(t); setSchedSuccess(''); setDietSuccess(''); setStaffSuccess(''); }}
                style={{
                  padding: '8px 16px',
                  borderRadius: '8px',
                  border: 'none',
                  backgroundColor: activeTab === t ? 'var(--primary-color)' : 'transparent',
                  color: activeTab === t ? '#fff' : 'var(--text-sub)',
                  fontWeight: '600',
                  fontSize: '0.82rem',
                  cursor: 'pointer',
                  transition: 'all var(--transition-fast)'
                }}
              >
                {labelMap[t]}
              </button>
            ));
          })()}
        </div>
      </div>

      {/* Stats Cards Dashboard Banner */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: '20px',
        marginBottom: '30px'
      }}>
        <div className="glass-panel" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ backgroundColor: 'rgba(59, 130, 246, 0.1)', color: 'var(--info-color)', padding: '12px', borderRadius: '12px' }}>
            <Users size={24} />
          </div>
          <div>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)', textTransform: 'uppercase', fontWeight: 'bold' }}>Total Gym Clients</span>
            <h3 style={{ fontSize: '1.6rem', color: '#fff', marginTop: '2px' }}>{stats.totalMembers}</h3>
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ backgroundColor: 'rgba(16, 185, 129, 0.1)', color: 'var(--success-color)', padding: '12px', borderRadius: '12px' }}>
            <Clock size={24} />
          </div>
          <div>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)', textTransform: 'uppercase', fontWeight: 'bold' }}>Currently Working Out</span>
            <h3 style={{ fontSize: '1.6rem', color: '#fff', marginTop: '2px' }}>{stats.activeCheckins}</h3>
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger-color)', padding: '12px', borderRadius: '12px' }}>
            <CreditCard size={24} />
          </div>
          <div>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)', textTransform: 'uppercase', fontWeight: 'bold' }}>Pending Payments</span>
            <h3 style={{ fontSize: '1.6rem', color: '#fff', marginTop: '2px' }}>{stats.pendingPayments}</h3>
          </div>
        </div>
      </div>

      {/* 2. Tabs Contents */}
      <div className="animate-fade-in">

        {/* Tab A: Overview & Front Desk Check-in Register */}
        {activeTab === 'overview' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', flexWrap: 'wrap' }}>
            {/* Live Front Desk Attendance Register */}
            <div className="glass-panel" style={{ padding: '24px' }}>
              <h3 style={{ fontSize: '1.15rem', color: '#fff', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
                <Clock size={18} style={{ color: 'var(--primary-color)' }} /> 
                Reception Register (Today's Attendances)
              </h3>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {members.map(m => {
                  const todayStr = new Date().toISOString().split('T')[0];
                  const attendanceToday = m.attendance ? m.attendance.find(a => a.date === todayStr) : null;
                  const isCheckedIn = attendanceToday && !attendanceToday.checkOut;

                  return (
                    <div key={m.id} style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '12px 16px',
                      backgroundColor: 'rgba(255,255,255,0.01)',
                      border: '1px solid var(--border-color)',
                      borderRadius: '10px'
                    }}>
                      <div>
                        <h4 style={{ color: '#fff', fontSize: '0.92rem' }}>{m.name}</h4>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>Mobile: {m.mobile}</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        {isCheckedIn ? (
                          <>
                            <span style={{ fontSize: '0.75rem', color: 'var(--success-color)' }}>
                              In: {attendanceToday.checkIn}
                            </span>
                            <button 
                              onClick={() => handleCheckOut(m.id)}
                              className="btn btn-secondary"
                              style={{ padding: '5px 10px', fontSize: '0.75rem', borderColor: 'var(--danger-color)', color: 'var(--danger-color)' }}
                            >
                              Check Out
                            </button>
                          </>
                        ) : (
                          <>
                            {attendanceToday ? (
                              <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>
                                Session Done ({attendanceToday.checkIn} - {attendanceToday.checkOut})
                              </span>
                            ) : (
                              <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>Not Checked In</span>
                            )}
                            <button 
                              onClick={() => handleCheckIn(m.id)}
                              className="btn btn-primary"
                              style={{ padding: '5px 10px', fontSize: '0.75rem', backgroundColor: 'var(--success-color)', boxShadow: 'none' }}
                            >
                              Check In
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Quick Add Client form & branding preview */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              <div className="glass-panel" style={{ padding: '24px' }}>
                <h3 style={{ fontSize: '1.15rem', color: '#fff', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
                  <UserPlus size={18} style={{ color: 'var(--primary-color)' }} /> 
                  Quick Register Client
                </h3>

                {regSuccess && <div className="badge badge-success" style={{ display: 'block', width: '100%', padding: '10px', borderRadius: '6px', marginBottom: '15px', textTransform: 'none', letterSpacing: 'normal', textAlign: 'center' }}>{regSuccess}</div>}
                {regError && <div className="badge badge-danger" style={{ display: 'block', width: '100%', padding: '10px', borderRadius: '6px', marginBottom: '15px', textTransform: 'none', letterSpacing: 'normal', textAlign: 'center' }}>{regError}</div>}

                <form onSubmit={handleRegisterSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div>
                    <label className="form-label" style={{ fontSize: '0.75rem' }}>Full Name</label>
                    <input 
                      type="text" 
                      className="form-input" 
                      placeholder="e.g. Robert Downey"
                      value={regName}
                      onChange={(e) => setRegName(e.target.value)}
                      style={{ padding: '10px' }}
                      required
                    />
                  </div>
                  <div>
                    <label className="form-label" style={{ fontSize: '0.75rem' }}>Mobile Number</label>
                    <input 
                      type="tel" 
                      className="form-input" 
                      placeholder="10-digit number"
                      value={regMobile}
                      onChange={(e) => setRegMobile(e.target.value.replace(/\D/g, ''))}
                      style={{ padding: '10px' }}
                      required
                    />
                  </div>
                  <div>
                    <label className="form-label" style={{ fontSize: '0.75rem' }}>Password (default is 'password')</label>
                    <input 
                      type="password" 
                      className="form-input" 
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      style={{ padding: '10px' }}
                      required
                    />
                  </div>
                  <button type="submit" className="btn btn-primary" style={{ marginTop: '8px', padding: '12px' }}>
                    Register Member
                  </button>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* Tab B: Member Directories & Payments Management */}
        {activeTab === 'members' && (
          <div className="glass-panel" style={{ padding: '24px', overflowX: 'auto' }}>
            <h3 style={{ fontSize: '1.15rem', color: '#fff', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
              <Users size={18} style={{ color: 'var(--primary-color)' }} /> 
              Active Gym Member List & Accounts
            </h3>
            
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '700px' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-dim)', fontSize: '0.8rem', textTransform: 'uppercase' }}>
                  <th style={{ padding: '12px 6px' }}>Name</th>
                  <th>Contact Info</th>
                  <th>Weight / Height</th>
                  <th>Current BMI</th>
                  <th>Fee Due Date</th>
                  <th>Payment Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {members.map(m => {
                  const latestWeight = m.weight ? `${m.weight} kg` : 'N/A';
                  const latestHeight = m.height ? `${m.height} cm` : 'N/A';
                  
                  // Compute BMI color badge
                  const latestBmi = m.weightHistory && m.weightHistory.length > 0
                    ? m.weightHistory[m.weightHistory.length - 1].bmi
                    : null;
                  
                  let bmiBadgeClass = 'badge-info';
                  if (latestBmi) {
                    if (latestBmi < 18.5) bmiBadgeClass = 'badge-info';
                    else if (latestBmi < 25) bmiBadgeClass = 'badge-success';
                    else if (latestBmi < 30) bmiBadgeClass = 'badge-warning';
                    else bmiBadgeClass = 'badge-danger';
                  }

                  return (
                    <tr key={m.id} style={{ borderBottom: '1px solid var(--border-color)', fontSize: '0.88rem' }}>
                      <td style={{ padding: '14px 6px', fontWeight: '700', color: '#fff' }}>{m.name}</td>
                      <td style={{ color: 'var(--text-sub)' }}>{m.mobile}</td>
                      <td style={{ color: 'var(--text-sub)' }}>{latestWeight} / {latestHeight}</td>
                      <td>
                        {latestBmi ? (
                          <span className={`badge ${bmiBadgeClass}`} style={{ fontSize: '0.7rem' }}>
                            {latestBmi}
                          </span>
                        ) : (
                          <span style={{ color: 'var(--text-dim)', fontSize: '0.8rem' }}>No records</span>
                        )}
                      </td>
                      <td>
                        <input 
                          type="date"
                          value={dueDates[m.id] || m.feeDueDate}
                          onChange={(e) => handleDueDateChange(m.id, e.target.value)}
                          style={{
                            backgroundColor: 'rgba(0,0,0,0.3)',
                            border: '1px solid var(--border-color)',
                            borderRadius: '6px',
                            color: 'var(--text-main)',
                            padding: '4px 8px',
                            fontSize: '0.78rem',
                            fontFamily: 'var(--font-sans)'
                          }}
                        />
                      </td>
                      <td>
                        <span className={`badge ${m.feeStatus === 'paid' ? 'badge-success' : 'badge-danger'}`} style={{ fontSize: '0.72rem' }}>
                          {m.feeStatus}
                        </span>
                      </td>
                      <td>
                        <button 
                          onClick={() => handleFeeToggle(m.id, m.feeStatus)}
                          className="btn btn-secondary"
                          style={{ 
                            padding: '6px 12px', 
                            fontSize: '0.75rem',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                            borderColor: m.feeStatus === 'paid' ? 'var(--danger-color)' : 'var(--success-color)',
                            color: m.feeStatus === 'paid' ? 'var(--danger-color)' : 'var(--success-color)'
                          }}
                        >
                          <CreditCard size={12} />
                          Mark {m.feeStatus === 'paid' ? 'Unpaid' : 'Paid'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab C: Workout Planner & Schedule Assigner */}
        {activeTab === 'schedules' && (
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 3fr', gap: '24px' }}>
            {/* Selected Client Workouts Review */}
            <div className="glass-panel" style={{ padding: '24px' }}>
              <h3 style={{ fontSize: '1.15rem', color: '#fff', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
                <Calendar size={18} style={{ color: 'var(--primary-color)' }} /> 
                Workout Creator
              </h3>

              {schedSuccess && <div className="badge badge-success" style={{ display: 'block', width: '100%', padding: '10px', borderRadius: '6px', marginBottom: '15px', textTransform: 'none', letterSpacing: 'normal', textAlign: 'center' }}>{schedSuccess}</div>}

              <form onSubmit={handleScheduleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div>
                  <label className="form-label">Select Gym Client</label>
                  <select
                    className="form-input"
                    value={selectedMemberId}
                    onChange={(e) => { setSelectedMemberId(e.target.value); setSchedSuccess(''); }}
                    style={{ cursor: 'pointer' }}
                    required
                  >
                    <option value="">-- Choose Member --</option>
                    {members.map(m => (
                      <option key={m.id} value={m.id}>{m.name} ({m.mobile})</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="form-label">Schedule Day / Group Name</label>
                  <select
                    className="form-input"
                    value={workoutDay}
                    onChange={(e) => setWorkoutDay(e.target.value)}
                    style={{ cursor: 'pointer' }}
                  >
                    <option value="Monday (Push Day)">Monday (Push Day)</option>
                    <option value="Wednesday (Pull Day)">Wednesday (Pull Day)</option>
                    <option value="Friday (Leg Day)">Friday (Leg Day)</option>
                    <option value="Saturday (Cardio/Abs)">Saturday (Cardio/Abs)</option>
                    <option value="General Conditioning">General Conditioning</option>
                  </select>
                </div>

                {/* Exercises Dynamic Rows */}
                <div>
                  <label className="form-label" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span>Exercises & Reps</span>
                    <button 
                      type="button" 
                      onClick={handleAddExerciseRow}
                      className="btn btn-secondary" 
                      style={{ padding: '4px 8px', fontSize: '0.7rem', borderRadius: '6px' }}
                    >
                      + Add Row
                    </button>
                  </label>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '8px' }}>
                    {exercisesList.map((ex, idx) => (
                      <div key={idx} style={{ display: 'grid', gridTemplateColumns: '3fr 1.2fr 1.2fr auto', gap: '8px', alignItems: 'center' }}>
                        <input
                          type="text"
                          className="form-input"
                          placeholder="e.g. Incline Bench Press"
                          value={ex.name}
                          onChange={(e) => handleExerciseChange(idx, 'name', e.target.value)}
                          style={{ padding: '8px 12px', fontSize: '0.85rem' }}
                          required
                        />
                        <input
                          type="text"
                          className="form-input"
                          placeholder="Sets (e.g. 4)"
                          value={ex.sets}
                          onChange={(e) => handleExerciseChange(idx, 'sets', e.target.value)}
                          style={{ padding: '8px 12px', fontSize: '0.85rem' }}
                          required
                        />
                        <input
                          type="text"
                          className="form-input"
                          placeholder="Reps (e.g. 10)"
                          value={ex.reps}
                          onChange={(e) => handleExerciseChange(idx, 'reps', e.target.value)}
                          style={{ padding: '8px 12px', fontSize: '0.85rem' }}
                          required
                        />
                        <button
                          type="button"
                          disabled={exercisesList.length === 1}
                          onClick={() => handleRemoveExerciseRow(idx)}
                          className="btn btn-danger"
                          style={{ 
                            padding: '8px', 
                            borderRadius: '8px',
                            opacity: exercisesList.length === 1 ? 0.3 : 1
                          }}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <button type="submit" className="btn btn-primary" style={{ padding: '12px', marginTop: '10px' }}>
                  Assign Workout Plan
                </button>
              </form>
            </div>

            {/* List Active Schedules of Selected Member */}
            <div className="glass-panel" style={{ padding: '24px' }}>
              <h3 style={{ fontSize: '1.15rem', color: '#fff', marginBottom: '16px' }}>
                Assigned Workout Profiles
              </h3>
              
              {selectedMemberId ? (
                (() => {
                  const m = members.find(mem => mem.id === selectedMemberId);
                  if (!m || !m.workouts || m.workouts.length === 0) {
                    return <p style={{ color: 'var(--text-dim)', fontSize: '0.88rem' }}>No workout routines assigned to {m?.name} yet.</p>;
                  }

                  return (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                      <h4 style={{ color: 'var(--primary-color)', fontSize: '0.92rem' }}>Currently active for {m.name}:</h4>
                      {m.workouts.map((sched, sIdx) => (
                        <div key={sIdx} style={{
                          padding: '12px 16px',
                          backgroundColor: 'rgba(255,255,255,0.01)',
                          border: '1px solid var(--border-color)',
                          borderRadius: '10px'
                        }}>
                          <strong style={{ color: '#fff', fontSize: '0.88rem', display: 'block', marginBottom: '8px' }}>
                            {sched.day}
                          </strong>
                          <ul style={{ paddingLeft: '16px', fontSize: '0.82rem', color: 'var(--text-sub)' }}>
                            {sched.exercises.map((ex, eIdx) => (
                              <li key={eIdx} style={{ margin: '4px 0' }}>
                                {ex.name} — <span style={{ color: 'var(--text-dim)' }}>{ex.sets} sets x {ex.reps}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  );
                })()
              ) : (
                <p style={{ color: 'var(--text-dim)', fontSize: '0.88rem' }}>Select a gym member on the left panel to inspect their workouts.</p>
              )}
            </div>
          </div>
        )}

        {/* Tab D: News & Announcements Broadcaster */}
        {activeTab === 'announcements' && (
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 3fr', gap: '24px' }}>
            {/* Create announcement Form */}
            <div className="glass-panel" style={{ padding: '24px' }}>
              <h3 style={{ fontSize: '1.15rem', color: '#fff', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
                <Megaphone size={18} style={{ color: 'var(--primary-color)' }} /> 
                Broadcast Gym Announcement
              </h3>
              
              <form onSubmit={handleAnnounceSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div>
                  <label className="form-label" style={{ fontSize: '0.75rem' }}>Announcement Title</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    placeholder="e.g. Gym Holiday Hours"
                    value={annTitle}
                    onChange={(e) => setAnnTitle(e.target.value)}
                    style={{ padding: '10px' }}
                    required
                  />
                </div>
                <div>
                  <label className="form-label" style={{ fontSize: '0.75rem' }}>Details / Message Body</label>
                  <textarea 
                    className="form-input" 
                    placeholder="Enter details for the gym members to see on their dashboards..."
                    value={annContent}
                    onChange={(e) => setAnnContent(e.target.value)}
                    style={{ padding: '12px', minHeight: '120px', resize: 'vertical' }}
                    required
                  />
                </div>
                <button type="submit" className="btn btn-primary" style={{ padding: '12px', marginTop: '6px' }}>
                  Post to Bulletin Board
                </button>
              </form>
            </div>

            {/* List announcements */}
            <div className="glass-panel" style={{ padding: '24px' }}>
              <h3 style={{ fontSize: '1.15rem', color: '#fff', marginBottom: '16px' }}>
                Live Gym Bulletin Board
              </h3>

              {announcements.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {announcements.map((ann) => (
                    <div key={ann.id} style={{
                      padding: '14px',
                      borderRadius: '10px',
                      backgroundColor: 'rgba(255,255,255,0.01)',
                      border: '1px solid var(--border-color)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start'
                    }}>
                      <div style={{ flex: 1, paddingRight: '10px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                          <h4 style={{ color: '#fff', fontSize: '0.9rem', fontWeight: '700' }}>{ann.title}</h4>
                          <span style={{ fontSize: '0.7rem', color: 'var(--text-dim)' }}>{ann.date}</span>
                        </div>
                        <p style={{ fontSize: '0.82rem', color: 'var(--text-sub)', marginTop: '4px', lineHeight: '1.4' }}>
                          {ann.content}
                        </p>
                      </div>
                      
                      <button
                        onClick={() => deleteAnnouncement(ann.id)}
                        className="btn btn-danger"
                        style={{ padding: '6px', borderRadius: '6px' }}
                        title="Delete Announcement"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <p style={{ color: 'var(--text-dim)', fontSize: '0.88rem' }}>No announcements have been published.</p>
              )}
            </div>
          </div>
        )}

        {/* Tab E: Diet Planner */}
        {activeTab === 'diets' && (
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 3fr', gap: '24px' }}>
            {/* Create Diet Form */}
            <div className="glass-panel" style={{ padding: '24px' }}>
              <h3 style={{ fontSize: '1.15rem', color: '#fff', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
                <Sparkles size={18} style={{ color: 'var(--accent-color)' }} /> 
                Diet Planner & Meal Creator
              </h3>

              {dietSuccess && <div className="badge badge-success" style={{ display: 'block', width: '100%', padding: '10px', borderRadius: '6px', marginBottom: '15px', textTransform: 'none', letterSpacing: 'normal', textAlign: 'center' }}>{dietSuccess}</div>}

              <form onSubmit={handleDietSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div>
                  <label className="form-label">Select Gym Client</label>
                  <select
                    className="form-input"
                    value={selectedMemberId}
                    onChange={(e) => { setSelectedMemberId(e.target.value); setDietSuccess(''); }}
                    style={{ cursor: 'pointer' }}
                    required
                  >
                    <option value="">-- Choose Member --</option>
                    {members.map(m => (
                      <option key={m.id} value={m.id}>{m.name} ({m.mobile})</option>
                    ))}
                  </select>
                </div>

                {/* Meals Dynamic Rows */}
                <div>
                  <label className="form-label" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span>Daily Meals & Times</span>
                    <button 
                      type="button" 
                      onClick={handleAddDietRow}
                      className="btn btn-secondary" 
                      style={{ padding: '4px 8px', fontSize: '0.7rem', borderRadius: '6px' }}
                    >
                      + Add Meal
                    </button>
                  </label>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '8px' }}>
                    {dietMealsList.map((item, idx) => (
                      <div key={idx} style={{ display: 'grid', gridTemplateColumns: '1.5fr 3fr auto', gap: '8px', alignItems: 'center' }}>
                        <input
                          type="text"
                          className="form-input"
                          placeholder="e.g. 08:30 AM"
                          value={item.time}
                          onChange={(e) => handleDietMealChange(idx, 'time', e.target.value)}
                          style={{ padding: '8px 12px', fontSize: '0.85rem' }}
                          required
                        />
                        <input
                          type="text"
                          className="form-input"
                          placeholder="e.g. 3 Boiled Eggs & Oatmeal"
                          value={item.meal}
                          onChange={(e) => handleDietMealChange(idx, 'meal', e.target.value)}
                          style={{ padding: '8px 12px', fontSize: '0.85rem' }}
                          required
                        />
                        <button
                          type="button"
                          disabled={dietMealsList.length === 1}
                          onClick={() => handleRemoveDietRow(idx)}
                          className="btn btn-danger"
                          style={{ 
                            padding: '8px', 
                            borderRadius: '8px',
                            opacity: dietMealsList.length === 1 ? 0.3 : 1
                          }}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <button type="submit" className="btn btn-primary" style={{ padding: '12px', marginTop: '10px' }}>
                  Assign Diet Plan
                </button>
              </form>
            </div>

            {/* List Active Diet of Selected Member */}
            <div className="glass-panel" style={{ padding: '24px' }}>
              <h3 style={{ fontSize: '1.15rem', color: '#fff', marginBottom: '16px' }}>
                Assigned Nutritional Profiles
              </h3>
              
              {selectedMemberId ? (
                (() => {
                  const m = members.find(mem => mem.id === selectedMemberId);
                  if (!m || !m.dietPlan || m.dietPlan.length === 0) {
                    return <p style={{ color: 'var(--text-dim)', fontSize: '0.88rem' }}>No diet plans assigned to {m?.name} yet.</p>;
                  }

                  return (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                      <h4 style={{ color: 'var(--primary-color)', fontSize: '0.92rem' }}>Currently active diet for {m.name}:</h4>
                      <div style={{
                        padding: '16px',
                        backgroundColor: 'rgba(255,255,255,0.01)',
                        border: '1px solid var(--border-color)',
                        borderRadius: '10px'
                      }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem', textAlign: 'left' }}>
                          <thead>
                            <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-dim)' }}>
                              <th style={{ padding: '8px 0', width: '35%' }}>Time</th>
                              <th style={{ padding: '8px 0' }}>Meal Details</th>
                            </tr>
                          </thead>
                          <tbody>
                            {m.dietPlan.map((item, idx) => (
                              <tr key={idx} style={{ borderBottom: '1px solid rgba(255,255,255,0.02)' }}>
                                <td style={{ padding: '10px 0', fontWeight: '700', color: 'var(--primary-color)' }}>{item.time}</td>
                                <td style={{ padding: '10px 0', color: 'var(--text-main)' }}>{item.meal}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  );
                })()
              ) : (
                <p style={{ color: 'var(--text-dim)', fontSize: '0.88rem' }}>Select a gym member on the left panel to inspect their diets.</p>
              )}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
