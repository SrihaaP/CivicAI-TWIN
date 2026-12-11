import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { UserRole } from '../../types';
import { Shield, Activity, LogOut, CheckCircle2 } from 'lucide-react';

interface NavbarProps {
  currentView: string;
  setCurrentView: (view: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentView, setCurrentView }) => {
  const { user, role, switchRoleDemo, logout, isAuthenticated } = useAuth();

  const handleRoleChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newRole = e.target.value as UserRole;
    await switchRoleDemo(newRole);
    if (newRole === 'citizen') setCurrentView('citizen');
    else if (newRole === 'municipal_authority') setCurrentView('municipality');
    else if (newRole === 'government_official') setCurrentView('government');
  };

  return (
    <header className="sticky top-0 z-50 glass-panel border-b border-slate-800/80 px-4 lg:px-8 py-3.5">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        {/* Brand */}
        <div
          className="flex items-center space-x-3 cursor-pointer select-none"
          onClick={() => setCurrentView('home')}
        >
          <div className="h-9 w-9 rounded-lg bg-gradient-to-tr from-civic-600 to-civic-400 flex items-center justify-center shadow-glow">
            <Activity className="w-5 h-5 text-slate-950 stroke-[2.5]" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="font-bold text-lg text-white tracking-tight">CIVIC<span className="text-civic-400">AI</span></span>
              <span className="text-xs uppercase px-1.5 py-0.5 rounded bg-civic-500/20 text-civic-300 font-semibold border border-civic-500/30">
                TWIN
              </span>
            </div>
            <p className="text-[10px] text-slate-400 tracking-wider">Smart City Digital Twin & AI Ecosystem</p>
          </div>
        </div>

        {/* View Navigation */}
        <nav className="hidden md:flex items-center space-x-1 bg-slate-900/60 p-1 rounded-lg border border-slate-800">
          <button
            onClick={() => setCurrentView('home')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${
              currentView === 'home' ? 'bg-civic-500 text-slate-950 font-semibold shadow-glow' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Overview
          </button>
          <button
            onClick={() => setCurrentView('citizen')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${
              currentView === 'citizen' ? 'bg-civic-500 text-slate-950 font-semibold shadow-glow' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Citizen Portal
          </button>
          <button
            onClick={() => setCurrentView('municipality')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${
              currentView === 'municipality' ? 'bg-civic-500 text-slate-950 font-semibold shadow-glow' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Municipality Dashboard
          </button>
          <button
            onClick={() => setCurrentView('government')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${
              currentView === 'government' ? 'bg-civic-500 text-slate-950 font-semibold shadow-glow' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Digital Twin & Simulation
          </button>
        </nav>

        {/* Role Switcher & User Pill */}
        <div className="flex items-center space-x-3">
          {/* Quick Demo Role Switcher */}
          <div className="flex items-center space-x-1.5 bg-slate-900/80 px-2.5 py-1 rounded-lg border border-slate-700/80">
            <Shield className="w-3.5 h-3.5 text-civic-400" />
            <span className="text-[11px] text-slate-400 hidden sm:inline">Role:</span>
            <select
              value={role}
              onChange={handleRoleChange}
              className="bg-transparent text-xs text-civic-300 font-medium focus:outline-none cursor-pointer"
            >
              <option value="citizen" className="bg-slate-900 text-slate-100">Citizen</option>
              <option value="municipal_authority" className="bg-slate-900 text-slate-100">Municipal Authority</option>
              <option value="government_official" className="bg-slate-900 text-slate-100">Government Official</option>
              <option value="admin" className="bg-slate-900 text-slate-100">Admin</option>
            </select>
          </div>

          {/* User Profile Badge */}
          {isAuthenticated && user && (
            <div className="hidden lg:flex items-center space-x-2 bg-slate-900/60 px-2.5 py-1 rounded-lg border border-slate-800">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-xs text-slate-300 font-medium truncate max-w-[120px]">{user.full_name}</span>
              <button
                onClick={logout}
                title="Logout"
                className="text-slate-500 hover:text-rose-400 transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
