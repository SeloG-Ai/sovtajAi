import React, { useState, useEffect } from 'react';
import LoginScreen from './components/LoginScreen';
import DemoLanding from './components/DemoLanding';
import MainDashboard from './components/MainDashboard';

export default function App() {
  // Initialize user from localStorage to persist login across page reloads
  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem('sovtaj_user');
      return savedUser ? JSON.parse(savedUser) : null;
    } catch (e) {
      return null;
    }
  });

  // Persist demo state in localStorage
  const [demoCompleted, setDemoCompleted] = useState(() => {
    try {
      const savedDemo = localStorage.getItem('sovtaj_demo_completed');
      return savedDemo === 'true';
    } catch (e) {
      return false;
    }
  });

  const [selectedVehicle, setSelectedVehicle] = useState(null);

  const handleLoginSuccess = (userData) => {
    try {
      localStorage.setItem('sovtaj_user', JSON.stringify(userData || { username: 'demo_user' }));
      localStorage.setItem('sovtaj_demo_completed', 'false');
    } catch (e) {
      console.error('LocalStorage write error:', e);
    }
    setUser(userData || { username: 'demo_user' });
    setDemoCompleted(false);
  };

  const handleDemoComplete = () => {
    try {
      localStorage.setItem('sovtaj_demo_completed', 'true');
    } catch (e) {
      console.error('LocalStorage write error:', e);
    }
    setDemoCompleted(true);
  };

  const handleLogout = () => {
    try {
      localStorage.removeItem('sovtaj_user');
      localStorage.removeItem('sovtaj_demo_completed');
    } catch (e) {
      console.error('LocalStorage remove error:', e);
    }
    setUser(null);
    setDemoCompleted(false);
    setSelectedVehicle(null);
  };

  const handleSelectDetail = (vehicle) => {
    setSelectedVehicle(vehicle);
  };

  return (
    <div className="w-screen min-h-screen h-auto overflow-x-hidden bg-[#f4f6f9] text-slate-800 font-sans select-none">
      {!user ? (
        <LoginScreen onLoginSuccess={handleLoginSuccess} />
      ) : !demoCompleted ? (
        <DemoLanding onComplete={handleDemoComplete} />
      ) : (
        <MainDashboard 
          onLogout={handleLogout} 
          onSelectDetail={handleSelectDetail} 
        />
      )}
    </div>
  );
}
