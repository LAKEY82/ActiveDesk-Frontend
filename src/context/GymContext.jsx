import React, { createContext, useState, useEffect } from 'react';

export const GymContext = createContext();

const DEFAULT_THEME = {
  name: "Olympus Gym & Fitness Center",
  logoUrl: "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=200&auto=format&fit=crop&q=60&ixlib=rb-4.0.3",
  primaryColor: "#800000", // Maroon
  secondaryColor: "#121212"  // Dark Slate
};

const DEFAULT_MEMBERS = [
  {
    id: "mem_1",
    mobile: "9876543210",
    password: "password",
    name: "John Doe",
    role: "member",
    height: 180,
    weight: 80,
    weightHistory: [
      { date: "2026-06-01", weight: 83.5, height: 180, bmi: 25.8 },
      { date: "2026-06-07", weight: 81.2, height: 180, bmi: 25.1 },
      { date: "2026-06-13", weight: 80.0, height: 180, bmi: 24.7 }
    ],
    feeStatus: "unpaid",
    feeDueDate: "2026-06-25",
    workouts: [
      {
        day: "Monday (Push Day)",
        exercises: [
          { name: "Flat Bench Press", sets: 4, reps: "8-12", completed: false },
          { name: "Incline Dumbbell Press", sets: 3, reps: "10-12", completed: false },
          { name: "Overhead Barbell Press", sets: 3, reps: "8-10", completed: false },
          { name: "Tricep Overhead Extension", sets: 3, reps: "12-15", completed: false }
        ]
      },
      {
        day: "Wednesday (Pull Day)",
        exercises: [
          { name: "Barbell Deadlifts", sets: 4, reps: "5", completed: false },
          { name: "Lat Pulldowns", sets: 3, reps: "10-12", completed: false },
          { name: "Seated Cable Rows", sets: 3, reps: "12", completed: false },
          { name: "Incline Hammer Curls", sets: 3, reps: "12-15", completed: false }
        ]
      },
      {
        day: "Friday (Leg Day)",
        exercises: [
          { name: "Barbell Back Squats", sets: 4, reps: "8-10", completed: false },
          { name: "Leg Press", sets: 3, reps: "12-15", completed: false },
          { name: "Lying Leg Curls", sets: 3, reps: "12", completed: false },
          { name: "Standing Calf Raises", sets: 4, reps: "15-20", completed: false }
        ]
      }
    ],
    dietPlan: [
      { time: "08:00 AM (Breakfast)", meal: "3 Egg whites, 1 whole egg scrambled, 1 cup oats with skim milk" },
      { time: "01:00 PM (Lunch)", meal: "150g Grilled chicken breast, 1 cup brown rice, cucumber salad" },
      { time: "04:30 PM (Pre-workout)", meal: "1 Apple, 30g almonds, 1 scoop Whey Protein" },
      { time: "08:00 PM (Dinner)", meal: "180g Baked salmon, 150g sweet potato, steamed asparagus" }
    ],
    attendance: [
      { date: "2026-06-10", checkIn: "08:15 AM", checkOut: "09:45 AM" },
      { date: "2026-06-12", checkIn: "08:00 AM", checkOut: "09:30 AM" }
    ]
  },
  {
    id: "mem_2",
    mobile: "9123456789",
    password: "password",
    name: "Sarah Connor",
    role: "member",
    height: 165,
    weight: 58,
    weightHistory: [
      { date: "2026-06-03", weight: 60.0, height: 165, bmi: 22.0 },
      { date: "2026-06-10", weight: 58.0, height: 165, bmi: 21.3 }
    ],
    feeStatus: "paid",
    feeDueDate: "2026-07-10",
    workouts: [
      {
        day: "Monday (HIIT & Core)",
        exercises: [
          { name: "Kettlebell Swings", sets: 4, reps: "20", completed: false },
          { name: "Plank Hold", sets: 3, reps: "60s", completed: false },
          { name: "Hanging Leg Raises", sets: 3, reps: "15", completed: false }
        ]
      }
    ],
    dietPlan: [
      { time: "07:30 AM (Breakfast)", meal: "Oats cooked in water with protein scoop and fresh blueberries" },
      { time: "12:30 PM (Lunch)", meal: "1 canned Tuna in brine salad bowl with avocado, lettuce, olive oil" },
      { time: "06:30 PM (Dinner)", meal: "150g Turkey breast stir-fry with mixed peppers, zucchini, and quinoa" }
    ],
    attendance: [
      { date: "2026-06-11", checkIn: "07:30 AM", checkOut: "08:45 AM" }
    ]
  },
  {
    id: "mem_3",
    mobile: "9000000000",
    password: "password",
    name: "Bruce Wayne",
    role: "member",
    height: 188,
    weight: 95,
    weightHistory: [
      { date: "2026-06-05", weight: 95.0, height: 188, bmi: 26.9 }
    ],
    feeStatus: "unpaid",
    feeDueDate: "2026-06-12", // Overdue!
    workouts: [
      {
        day: "Daily Routine (Intense)",
        exercises: [
          { name: "Weighted Pull-ups", sets: 5, reps: "10", completed: false },
          { name: "Weighted Dips", sets: 5, reps: "12", completed: false },
          { name: "Deadlifts (Heavy)", sets: 5, reps: "3", completed: false }
        ]
      }
    ],
    dietPlan: [
      { time: "06:00 AM (Breakfast)", meal: "250g ribeye steak, 4 whole scrambled eggs, spinach avocado smoothie" },
      { time: "01:00 PM (Lunch)", meal: "200g Grilled bison patty, sweet potato mash, steam beans" },
      { time: "05:00 PM (Snack)", meal: "Double protein shake, 2 tbsp organic peanut butter" },
      { time: "08:30 PM (Dinner)", meal: "200g pan-seared Salmon fillet, broccoli, large green salad bowl" }
    ],
    attendance: [
      { date: "2026-06-12", checkIn: "09:00 PM", checkOut: "11:00 PM" }
    ]
  }
];

const DEFAULT_ADMINS = [
  {
    id: "admin_1",
    mobile: "1234567890",
    password: "admin",
    name: "Coach Alex",
    role: "admin"
  }
];

const DEFAULT_ANNOUNCEMENTS = [
  {
    id: "ann_1",
    title: "New Functional Training Zone Open!",
    content: "We have fully renovated our functional zone! New Kettlebells, Battle Ropes, and Medicine Balls are now available for your training. Come try them out!",
    date: "2026-06-12",
    author: "Coach Alex"
  },
  {
    id: "ann_2",
    title: "Upcoming Nutrition & Diet Seminar",
    content: "Join Coach Alex on Saturday, June 20th at 11:00 AM for an interactive talk on sports supplementation and macro calculations. Admission is free for members.",
    date: "2026-06-10",
    author: "Coach Alex"
  }
];

export const GymProvider = ({ children }) => {
  const [gymTheme, setGymTheme] = useState(() => {
    const saved = localStorage.getItem('gym_theme');
    return saved ? JSON.parse(saved) : DEFAULT_THEME;
  });

  const [members, setMembers] = useState(() => {
    const saved = localStorage.getItem('gym_members');
    return saved ? JSON.parse(saved) : DEFAULT_MEMBERS;
  });

  const [admins, setAdmins] = useState(() => {
    const saved = localStorage.getItem('gym_admins');
    return saved ? JSON.parse(saved) : DEFAULT_ADMINS;
  });

  const [announcements, setAnnouncements] = useState(() => {
    const saved = localStorage.getItem('gym_announcements');
    return saved ? JSON.parse(saved) : DEFAULT_ANNOUNCEMENTS;
  });

  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem('gym_current_user');
    return saved ? JSON.parse(saved) : null;
  });

  // Calculate stats for admin dashboard
  const [stats, setStats] = useState({
    totalMembers: 0,
    activeCheckins: 0,
    pendingPayments: 0,
  });

  // Apply theme to document styling variables
  useEffect(() => {
    localStorage.setItem('gym_theme', JSON.stringify(gymTheme));
    document.documentElement.style.setProperty('--primary-color', gymTheme.primaryColor);
    document.documentElement.style.setProperty('--secondary-color', gymTheme.secondaryColor);
    
    // Convert primary color hex to RGB for overlays/opacity
    const hexToRgb = (hex) => {
      const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
      return result ? `${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}` : null;
    };
    
    const rgb = hexToRgb(gymTheme.primaryColor);
    if (rgb) {
      document.documentElement.style.setProperty('--primary-color-rgb', rgb);
      document.documentElement.style.setProperty('--primary-glow', `rgba(${rgb}, 0.35)`);
    }
  }, [gymTheme]);

  // Sync state to LocalStorage
  useEffect(() => {
    localStorage.setItem('gym_members', JSON.stringify(members));
  }, [members]);

  useEffect(() => {
    localStorage.setItem('gym_admins', JSON.stringify(admins));
  }, [admins]);

  useEffect(() => {
    localStorage.setItem('gym_announcements', JSON.stringify(announcements));
  }, [announcements]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('gym_current_user', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('gym_current_user');
    }
  }, [currentUser]);

  // Update dynamic statistics based on changes
  useEffect(() => {
    const todayStr = new Date().toISOString().split('T')[0];
    const checkinsToday = members.filter(m => 
      m.attendance && m.attendance.some(a => a.date === todayStr && !a.checkOut)
    ).length;

    const unpaidCount = members.filter(m => m.feeStatus === 'unpaid').length;

    setStats({
      totalMembers: members.length,
      activeCheckins: checkinsToday,
      pendingPayments: unpaidCount
    });
  }, [members]);

  // Auth Operations
  const login = (mobile, password, role = 'member') => {
    if (role === 'admin') {
      const match = admins.find(a => a.mobile === mobile && a.password === password);
      if (match) {
        setCurrentUser(match);
        return { success: true, user: match };
      }
    } else {
      const match = members.find(m => m.mobile === mobile && m.password === password);
      if (match) {
        setCurrentUser(match);
        return { success: true, user: match };
      }
    }
    return { success: false, message: "Invalid mobile number or password." };
  };

  const register = (name, mobile, password) => {
    // Check duplicates
    if (members.some(m => m.mobile === mobile) || admins.some(a => a.mobile === mobile)) {
      return { success: false, message: "Mobile number is already registered." };
    }

    const newMember = {
      id: `mem_${Date.now()}`,
      mobile,
      password,
      name,
      role: 'member',
      height: 0,
      weight: 0,
      weightHistory: [],
      feeStatus: 'unpaid',
      feeDueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 30 days due
      workouts: [
        {
          day: "General Conditioning",
          exercises: [
            { name: "Bodyweight Squats", sets: 3, reps: "15", completed: false },
            { name: "Push Ups", sets: 3, reps: "10-12", completed: false },
            { name: "Dumbbell Rows", sets: 3, reps: "12", completed: false },
            { name: "Plank Hold", sets: 3, reps: "30s", completed: false }
          ]
        }
      ],
      dietPlan: [
        { time: "08:00 AM (Breakfast)", meal: "3 Egg whites, oats with almond milk and honey" },
        { time: "01:30 PM (Lunch)", meal: "150g Grilled chicken breast, white rice, green beans" },
        { time: "07:30 PM (Dinner)", meal: "150g Baked white fish, sweet potato, leafy greens salad" }
      ],
      attendance: []
    };

    setMembers(prev => [...prev, newMember]);
    return { success: true, user: newMember };
  };

  const registerStaff = (name, mobile, password, role) => {
    if (members.some(m => m.mobile === mobile) || admins.some(a => a.mobile === mobile)) {
      return { success: false, message: "Mobile number is already registered." };
    }

    const newStaff = {
      id: `staff_${Date.now()}`,
      mobile,
      password,
      name,
      role // 'admin' or 'coach'
    };

    setAdmins(prev => [...prev, newStaff]);
    return { success: true, user: newStaff };
  };

  const logout = () => {
    setCurrentUser(null);
  };

  // Profile Updates (Weight & Height)
  const addWeightRecord = (userId, weight, height) => {
    const numericWeight = parseFloat(weight);
    const numericHeight = parseFloat(height);
    if (isNaN(numericWeight) || isNaN(numericHeight) || numericHeight <= 0) return;

    // Calculate BMI: weight (kg) / [height (m)]^2
    const heightInMeters = numericHeight / 100;
    const bmiVal = (numericWeight / (heightInMeters * heightInMeters)).toFixed(1);

    const todayStr = new Date().toISOString().split('T')[0];
    const newRecord = {
      date: todayStr,
      weight: numericWeight,
      height: numericHeight,
      bmi: parseFloat(bmiVal)
    };

    setMembers(prev => prev.map(m => {
      if (m.id === userId) {
        // Filter out existing record for today to prevent duplicates, then add
        const filteredHistory = m.weightHistory.filter(h => h.date !== todayStr);
        const updatedHistory = [...filteredHistory, newRecord].sort((a,b) => new Date(a.date) - new Date(b.date));
        
        const updated = {
          ...m,
          weight: numericWeight,
          height: numericHeight,
          weightHistory: updatedHistory
        };

        // If this is the logged-in user, update currentUser state too
        if (currentUser && currentUser.id === userId) {
          setCurrentUser(updated);
        }

        return updated;
      }
      return m;
    }));
  };

  // Check-In and Check-Out Recorder
  const handleCheckIn = (userId) => {
    const todayStr = new Date().toISOString().split('T')[0];
    const nowTimeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    setMembers(prev => prev.map(m => {
      if (m.id === userId) {
        // Prevent double check-in today
        const hasOpenCheckin = m.attendance.some(a => a.date === todayStr && !a.checkOut);
        if (hasOpenCheckin) return m;

        const updatedAttendance = [
          ...m.attendance,
          { date: todayStr, checkIn: nowTimeStr, checkOut: "" }
        ];
        const updated = { ...m, attendance: updatedAttendance };

        if (currentUser && currentUser.id === userId) {
          setCurrentUser(updated);
        }
        return updated;
      }
      return m;
    }));
  };

  const handleCheckOut = (userId) => {
    const todayStr = new Date().toISOString().split('T')[0];
    const nowTimeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    setMembers(prev => prev.map(m => {
      if (m.id === userId) {
        const updatedAttendance = m.attendance.map(a => {
          if (a.date === todayStr && !a.checkOut) {
            return { ...a, checkOut: nowTimeStr };
          }
          return a;
        });

        const updated = { ...m, attendance: updatedAttendance };
        if (currentUser && currentUser.id === userId) {
          setCurrentUser(updated);
        }
        return updated;
      }
      return m;
    }));
  };

  // Admin Customizations
  const updateBranding = (name, logoUrl, primaryColor, secondaryColor) => {
    setGymTheme({ name, logoUrl, primaryColor, secondaryColor });
  };

  // Mark Fees paid/unpaid
  const updateFeeStatus = (userId, status, dueDate) => {
    setMembers(prev => prev.map(m => {
      if (m.id === userId) {
        const updated = { 
          ...m, 
          feeStatus: status, 
          feeDueDate: dueDate || m.feeDueDate 
        };
        if (currentUser && currentUser.id === userId) {
          setCurrentUser(updated);
        }
        return updated;
      }
      return m;
    }));
  };

  // Workout assignment and completion
  const assignSchedules = (userId, schedules) => {
    setMembers(prev => prev.map(m => {
      if (m.id === userId) {
        const updated = { ...m, workouts: schedules };
        if (currentUser && currentUser.id === userId) {
          setCurrentUser(updated);
        }
        return updated;
      }
      return m;
    }));
  };

  const assignDietPlan = (userId, diet) => {
    setMembers(prev => prev.map(m => {
      if (m.id === userId) {
        const updated = { ...m, dietPlan: diet };
        if (currentUser && currentUser.id === userId) {
          setCurrentUser(updated);
        }
        return updated;
      }
      return m;
    }));
  };

  const toggleWorkoutCompletion = (userId, dayIndex, exerciseIndex) => {
    setMembers(prev => prev.map(m => {
      if (m.id === userId) {
        const updatedWorkouts = m.workouts.map((w, dIdx) => {
          if (dIdx === dayIndex) {
            const updatedExercises = w.exercises.map((e, eIdx) => {
              if (eIdx === exerciseIndex) {
                return { ...e, completed: !e.completed };
              }
              return e;
            });
            return { ...w, exercises: updatedExercises };
          }
          return w;
        });
        const updated = { ...m, workouts: updatedWorkouts };
        if (currentUser && currentUser.id === userId) {
          setCurrentUser(updated);
        }
        return updated;
      }
      return m;
    }));
  };

  // Post announcement
  const addAnnouncement = (title, content) => {
    const newAnnouncement = {
      id: `ann_${Date.now()}`,
      title,
      content,
      date: new Date().toISOString().split('T')[0],
      author: currentUser ? currentUser.name : "System"
    };
    setAnnouncements(prev => [newAnnouncement, ...prev]);
  };

  // Delete announcement (Admin tool)
  const deleteAnnouncement = (id) => {
    setAnnouncements(prev => prev.filter(ann => ann.id !== id));
  };

  return (
    <GymContext.Provider value={{
      gymTheme,
      currentUser,
      members,
      admins,
      announcements,
      stats,
      login,
      register,
      registerStaff,
      logout,
      addWeightRecord,
      handleCheckIn,
      handleCheckOut,
      updateBranding,
      updateFeeStatus,
      assignSchedules,
      assignDietPlan,
      toggleWorkoutCompletion,
      addAnnouncement,
      deleteAnnouncement
    }}>
      {children}
    </GymContext.Provider>
  );
};
