import React from 'react';
import { Users, Building2, Landmark, Sparkles, MapPin, Cpu, ArrowRight } from 'lucide-react';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { useAuth } from '../context/AuthContext';

interface HomeProps {
  onSelectView: (view: string) => void;
}

export const Home: React.FC<HomeProps> = ({ onSelectView }) => {
  const { switchRoleDemo } = useAuth();

  const handleRoleLaunch = async (roleKey: 'citizen' | 'municipal_authority' | 'government_official', viewName: string) => {
    await switchRoleDemo(roleKey);
    onSelectView(viewName);
  };

  return (
    <div className="space-y-10 py-4">
      {/* Hero Section */}
      <div className="relative text-center max-w-3xl mx-auto space-y-4">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-civic-500/10 border border-civic-500/30 text-civic-300 text-xs font-semibold">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Next-Generation Urban Governance Hackathon Platform</span>
        </div>

        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-white">
          Reimagining Smart Cities with <span className="bg-gradient-to-r from-civic-400 via-teal-300 to-cyan-400 bg-clip-text text-transparent">AI & Digital Twin</span>
        </h1>

        <p className="text-slate-400 text-sm sm:text-base leading-relaxed">
          One unified intelligent ecosystem connecting citizens, municipal triage crews, and government city planners. Powered by multimodal AI verification, automatic duplicate detection, and real-time infrastructure simulation.
        </p>
      </div>

      {/* Role Launch Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Role 1: Citizen */}
        <Card hoverable className="flex flex-col justify-between border-civic-500/20 hover:border-civic-400">
          <div className="space-y-4">
            <div className="w-12 h-12 rounded-xl bg-civic-950 border border-civic-700/50 flex items-center justify-center text-civic-400 shadow-glow">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[11px] font-bold text-civic-400 uppercase tracking-wider">Role 1</span>
              <h3 className="text-xl font-bold text-white mt-0.5">Citizen Portal</h3>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Report civic issues (potholes, streetlights, garbage, water leaks, drainage blockages) via photo, text, or voice. AI automatically detects multi-problems and prevents duplicates.
            </p>
            <ul className="text-xs text-slate-300 space-y-1.5 pt-1">
              <li className="flex items-center"><span className="w-1.5 h-1.5 rounded-full bg-civic-400 mr-2"></span>Multimodal reporting (Photo, Voice, Text)</li>
              <li className="flex items-center"><span className="w-1.5 h-1.5 rounded-full bg-civic-400 mr-2"></span>Live complaint tracking timeline</li>
              <li className="flex items-center"><span className="w-1.5 h-1.5 rounded-full bg-civic-400 mr-2"></span>AI real-time verification feedback</li>
            </ul>
          </div>

          <div className="pt-6">
            <Button
              className="w-full"
              onClick={() => handleRoleLaunch('citizen', 'citizen')}
            >
              <span>Launch Citizen Portal</span>
              <ArrowRight className="w-4 h-4 ml-1.5" />
            </Button>
          </div>
        </Card>

        {/* Role 2: Municipal Authority */}
        <Card hoverable className="flex flex-col justify-between border-cyan-500/20 hover:border-cyan-400">
          <div className="space-y-4">
            <div className="w-12 h-12 rounded-xl bg-cyan-950 border border-cyan-700/50 flex items-center justify-center text-cyan-400">
              <Building2 className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[11px] font-bold text-cyan-400 uppercase tracking-wider">Role 2</span>
              <h3 className="text-xl font-bold text-white mt-0.5">Municipality Dashboard</h3>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              AI-prioritized queue categorized by department. Municipal officers triage incoming complaints, filter detected fakes and duplicates, and assign field engineers.
            </p>
            <ul className="text-xs text-slate-300 space-y-1.5 pt-1">
              <li className="flex items-center"><span className="w-1.5 h-1.5 rounded-full bg-cyan-400 mr-2"></span>Automatic department routing</li>
              <li className="flex items-center"><span className="w-1.5 h-1.5 rounded-full bg-cyan-400 mr-2"></span>Engineer assignment & dispatch</li>
              <li className="flex items-center"><span className="w-1.5 h-1.5 rounded-full bg-cyan-400 mr-2"></span>High-priority & emergency alerts</li>
            </ul>
          </div>

          <div className="pt-6">
            <Button
              variant="secondary"
              className="w-full hover:border-cyan-400"
              onClick={() => handleRoleLaunch('municipal_authority', 'municipality')}
            >
              <span>Open Municipal Queue</span>
              <ArrowRight className="w-4 h-4 ml-1.5" />
            </Button>
          </div>
        </Card>

        {/* Role 3: Government Official */}
        <Card hoverable className="flex flex-col justify-between border-purple-500/20 hover:border-purple-400">
          <div className="space-y-4">
            <div className="w-12 h-12 rounded-xl bg-purple-950 border border-purple-700/50 flex items-center justify-center text-purple-400">
              <Landmark className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[11px] font-bold text-purple-400 uppercase tracking-wider">Role 3</span>
              <h3 className="text-xl font-bold text-white mt-0.5">Government Digital Twin</h3>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Executive command center visualizing city infrastructure nodes, future risk predictions, and a "What-If" innovation simulator for policy and emergency impact planning.
            </p>
            <ul className="text-xs text-slate-300 space-y-1.5 pt-1">
              <li className="flex items-center"><span className="w-1.5 h-1.5 rounded-full bg-purple-400 mr-2"></span>Interactive Digital Twin asset graph</li>
              <li className="flex items-center"><span className="w-1.5 h-1.5 rounded-full bg-purple-400 mr-2"></span>Cascade flood & power failure simulation</li>
              <li className="flex items-center"><span className="w-1.5 h-1.5 rounded-full bg-purple-400 mr-2"></span>Predictive maintenance & SLA metrics</li>
            </ul>
          </div>

          <div className="pt-6">
            <Button
              variant="secondary"
              className="w-full hover:border-purple-400"
              onClick={() => handleRoleLaunch('government_official', 'government')}
            >
              <span>Access Digital Twin</span>
              <ArrowRight className="w-4 h-4 ml-1.5" />
            </Button>
          </div>
        </Card>
      </div>

      {/* Architecture Highlights */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4">
        <div className="p-4 rounded-xl glass-panel border border-slate-800 flex items-start space-x-3">
          <div className="p-2 rounded-lg bg-slate-900 text-civic-400 border border-slate-800">
            <Cpu className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-sm font-semibold text-white">Modular AI Layer</h4>
            <p className="text-xs text-slate-400 mt-1">
              Swappable provider abstraction (Mock / Gemini / OpenAI) with multi-issue decomposition and duplicate clustering.
            </p>
          </div>
        </div>

        <div className="p-4 rounded-xl glass-panel border border-slate-800 flex items-start space-x-3">
          <div className="p-2 rounded-lg bg-slate-900 text-cyan-400 border border-slate-800">
            <MapPin className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-sm font-semibold text-white">Geospatial Asset Anchoring</h4>
            <p className="text-xs text-slate-400 mt-1">
              Civic complaints link directly to physical road segments, culverts, and power nodes for cascade impact modeling.
            </p>
          </div>
        </div>

        <div className="p-4 rounded-xl glass-panel border border-slate-800 flex items-start space-x-3">
          <div className="p-2 rounded-lg bg-slate-900 text-emerald-400 border border-slate-800">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-sm font-semibold text-white">Production Security & RBAC</h4>
            <p className="text-xs text-slate-400 mt-1">
              JWT access & refresh tokens, bcrypt password hashing, immutable audit logging, and strict role guards.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
