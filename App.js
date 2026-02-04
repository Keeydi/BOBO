import React, { useState, useCallback } from 'react';
import LoadingScreen from './components/LoadingScreen';
import LandingPage from './components/LandingPage';
import Dashboard from './components/Dashboard';

export default function App() {
  const [isLoading, setIsLoading] = useState(true);
  const [currentScreen, setCurrentScreen] = useState('landing');

  const handleLoadingComplete = useCallback(() => {
    setIsLoading(false);
  }, []);

  const handleNavigateToDashboard = useCallback(() => {
    setCurrentScreen('dashboard');
  }, []);

  const handleBackToLanding = useCallback(() => {
    setCurrentScreen('landing');
  }, []);

  if (isLoading) {
    return <LoadingScreen onComplete={handleLoadingComplete} />;
  }

  if (currentScreen === 'dashboard') {
    return <Dashboard onBack={handleBackToLanding} />;
  }

  return <LandingPage onNavigateToDashboard={handleNavigateToDashboard} />;
}

