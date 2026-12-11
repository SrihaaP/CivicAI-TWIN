import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Shell } from './components/layout/Shell';
import { Home } from './pages/Home';
import { CitizenPortal } from './pages/citizen/CitizenPortal';
import { MunicipalityDashboard } from './pages/municipality/MunicipalityDashboard';
import { GovernmentDashboard } from './pages/government/GovernmentDashboard';
import { Spinner } from './components/common/Spinner';

const MainContent: React.FC = () => {
  const [currentView, setCurrentView] = useState<string>('home');
  const { isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <Spinner size="lg" label="Initializing CivicAI Twin Environment..." />
      </div>
    );
  }

  return (
    <Shell currentView={currentView} setCurrentView={setCurrentView}>
      {currentView === 'home' && <Home onSelectView={setCurrentView} />}
      {currentView === 'citizen' && <CitizenPortal />}
      {currentView === 'municipality' && <MunicipalityDashboard />}
      {currentView === 'government' && <GovernmentDashboard />}
    </Shell>
  );
};

export function App() {
  return (
    <AuthProvider>
      <MainContent />
    </AuthProvider>
  );
}

export default App;
