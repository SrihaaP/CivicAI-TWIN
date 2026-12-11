import React from 'react';
import { Navbar } from './Navbar';

interface ShellProps {
  children: React.ReactNode;
  currentView: string;
  setCurrentView: (view: string) => void;
}

export const Shell: React.FC<ShellProps> = ({ children, currentView, setCurrentView }) => {
  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100">
      <Navbar currentView={currentView} setCurrentView={setCurrentView} />

      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8">
        {children}
      </main>

      <footer className="border-t border-slate-850 py-6 px-4 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <p>© 2026 CivicAI Twin — Reimagining Smart Cities with AI & Digital Twin Technology</p>
          <div className="flex items-center space-x-4">
            <span className="inline-flex items-center text-emerald-400 text-[11px]">
              <span className="w-2 h-2 rounded-full bg-emerald-400 mr-1.5 animate-pulse"></span>
              FastAPI Core Active
            </span>
            <span className="inline-flex items-center text-civic-400 text-[11px]">
              <span className="w-2 h-2 rounded-full bg-civic-400 mr-1.5"></span>
              Mock AI Provider
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
};
