import React, { useState, useEffect } from 'react';
import { Activity, Play, Zap, ShieldAlert, TrendingUp, RefreshCw } from 'lucide-react';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Spinner } from '../../components/common/Spinner';
import { digitalTwinApi, analyticsApi } from '../../services/api';
import { InfrastructureNode, CityAnalytics } from '../../types';

export const GovernmentDashboard: React.FC = () => {
  const [nodes, setNodes] = useState<InfrastructureNode[]>([]);
  const [analytics, setAnalytics] = useState<CityAnalytics | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSimulating, setIsSimulating] = useState<boolean>(false);

  // Simulation parameters
  const [rainfallMm, setRainfallMm] = useState<number>(45);
  const [drainageBlockage, setDrainageBlockage] = useState<number>(0.65);
  const [gridLoadPct, setGridLoadPct] = useState<number>(75);
  const [simulationResult, setSimulationResult] = useState<any | null>(null);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [nodesData, analyticsData] = await Promise.all([
        digitalTwinApi.getNodes(),
        analyticsApi.getOverview(),
      ]);
      setNodes(nodesData);
      setAnalytics(analyticsData);
    } catch (e) {
      console.error('Failed to load Digital Twin data', e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleRunSimulation = async () => {
    setIsSimulating(true);
    try {
      const result = await digitalTwinApi.simulate({
        rainfall_mm: rainfallMm,
        drainage_blockage_severity: drainageBlockage,
        power_grid_load_pct: gridLoadPct,
      });
      setSimulationResult(result);
    } catch (e) {
      alert('Failed to run simulation');
    } finally {
      setIsSimulating(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold text-purple-400 uppercase tracking-wider">Role 3: Government Official</span>
          <h2 className="text-2xl sm:text-3xl font-bold text-white">Smart City Digital Twin & Simulator</h2>
          <p className="text-xs text-slate-400 mt-1">
            Real-time urban infrastructure health, predictive maintenance, and catastrophe cascade simulation.
          </p>
        </div>

        <Button size="sm" variant="outline" onClick={loadData}>
          <RefreshCw className="w-3.5 h-3.5 mr-1.5" />
          Sync Twin
        </Button>
      </div>

      {/* Macro City KPIs */}
      {analytics && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <Card className="p-4 border-purple-500/20">
            <span className="text-[11px] text-slate-400 uppercase font-semibold">City Resolution Rate</span>
            <p className="text-2xl font-bold text-purple-400 mt-1">{analytics.summary.resolution_rate_pct}%</p>
            <span className="text-[10px] text-emerald-400 flex items-center mt-1">
              <TrendingUp className="w-3 h-3 mr-1" /> +4.2% this month
            </span>
          </Card>
          <Card className="p-4 border-purple-500/20">
            <span className="text-[11px] text-slate-400 uppercase font-semibold">AI Triage Accuracy</span>
            <p className="text-2xl font-bold text-cyan-400 mt-1">{analytics.summary.ai_triage_accuracy_pct}%</p>
            <span className="text-[10px] text-slate-400 mt-1 block">Multimodal verification</span>
          </Card>
          <Card className="p-4 border-purple-500/20">
            <span className="text-[11px] text-slate-400 uppercase font-semibold">Avg Turnaround SLA</span>
            <p className="text-2xl font-bold text-emerald-400 mt-1">{analytics.summary.avg_resolution_hours}h</p>
            <span className="text-[10px] text-slate-400 mt-1 block">From intake to resolution</span>
          </Card>
          <Card className="p-4 border-purple-500/20">
            <span className="text-[11px] text-slate-400 uppercase font-semibold">Fakes & Duplicates Screened</span>
            <p className="text-2xl font-bold text-amber-400 mt-1">
              {analytics.summary.duplicates_filtered + analytics.summary.fakes_blocked}
            </p>
            <span className="text-[10px] text-slate-400 mt-1 block">Zero manual triage effort</span>
          </Card>
        </div>
      )}

      {/* Digital Twin Infrastructure Graph & Simulator Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Physical Infrastructure Assets */}
        <div className="lg:col-span-7 space-y-4">
          <Card>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-bold text-white flex items-center">
                  <Activity className="w-4 h-4 mr-2 text-purple-400" />
                  Digital Twin Physical Infrastructure Mesh
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">Anchored telemetry nodes and dynamic health scores</p>
              </div>
              <span className="text-[11px] px-2 py-0.5 rounded bg-purple-950 text-purple-300 border border-purple-700/50 font-semibold">
                Live Twin Sync
              </span>
            </div>

            {isLoading ? (
              <Spinner label="Loading Digital Twin mesh..." />
            ) : (
              <div className="space-y-3">
                {nodes.map((node) => (
                  <div
                    key={node.id}
                    className="p-3.5 rounded-lg bg-slate-900/80 border border-slate-800 hover:border-purple-500/40 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="font-mono text-xs text-purple-400 font-bold">{node.asset_id}</span>
                        <span className="text-xs text-white font-semibold">{node.name}</span>
                        <Badge
                          variant={
                            node.status === 'operational'
                              ? 'success'
                              : node.status === 'degraded'
                              ? 'warning'
                              : 'danger'
                          }
                        >
                          {node.status}
                        </Badge>
                      </div>
                      <div className="flex items-center space-x-3 text-[11px] text-slate-400 mt-1.5">
                        <span>Ward: {node.ward || 'Central'}</span>
                        <span>•</span>
                        <span>Type: {node.type.replace('_', ' ')}</span>
                        <span>•</span>
                        <span>Impact Radius: {node.estimated_population_impact.toLocaleString()} residents</span>
                      </div>
                    </div>

                    <div className="text-right flex-shrink-0">
                      <span className="text-[10px] text-slate-400 block uppercase">Health Score</span>
                      <span
                        className={`text-lg font-bold ${
                          node.health_score > 75
                            ? 'text-emerald-400'
                            : node.health_score > 50
                            ? 'text-amber-400'
                            : 'text-rose-400'
                        }`}
                      >
                        {node.health_score}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        {/* Innovation Simulator ("What-If" Analysis) */}
        <div className="lg:col-span-5 space-y-4">
          <Card className="border-purple-500/30">
            <h3 className="text-base font-bold text-white flex items-center mb-1">
              <Zap className="w-4 h-4 mr-2 text-purple-400" />
              Innovation & Cascade Simulator
            </h3>
            <p className="text-xs text-slate-400 mb-4">
              Simulate systemic stress (monsoon rainfall, drainage failures, power overloads) to forecast cascade disruption.
            </p>

            <div className="space-y-4 text-xs">
              {/* Rainfall Slider */}
              <div>
                <div className="flex justify-between font-semibold text-slate-300 mb-1">
                  <span>Projected Rainfall</span>
                  <span className="text-purple-400">{rainfallMm} mm / hr</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="120"
                  value={rainfallMm}
                  onChange={(e) => setRainfallMm(parseFloat(e.target.value))}
                  className="w-full accent-purple-500 bg-slate-800 rounded-lg cursor-pointer"
                />
              </div>

              {/* Drain Blockage Slider */}
              <div>
                <div className="flex justify-between font-semibold text-slate-300 mb-1">
                  <span>Canal & Drain Blockage</span>
                  <span className="text-purple-400">{(drainageBlockage * 100).toFixed(0)}% severity</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={drainageBlockage}
                  onChange={(e) => setDrainageBlockage(parseFloat(e.target.value))}
                  className="w-full accent-purple-500 bg-slate-800 rounded-lg cursor-pointer"
                />
              </div>

              {/* Grid Load */}
              <div>
                <div className="flex justify-between font-semibold text-slate-300 mb-1">
                  <span>Power Substation Load</span>
                  <span className="text-purple-400">{gridLoadPct}%</span>
                </div>
                <input
                  type="range"
                  min="20"
                  max="100"
                  value={gridLoadPct}
                  onChange={(e) => setGridLoadPct(parseFloat(e.target.value))}
                  className="w-full accent-purple-500 bg-slate-800 rounded-lg cursor-pointer"
                />
              </div>

              <Button
                className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-semibold"
                isLoading={isSimulating}
                onClick={handleRunSimulation}
              >
                <Play className="w-3.5 h-3.5 mr-1.5" />
                Run Innovation Simulation
              </Button>
            </div>

            {/* Simulation Results Output */}
            {simulationResult && (
              <div className="mt-5 pt-4 border-t border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white">Systemic Criticality:</span>
                  <Badge
                    variant={
                      simulationResult.criticality === 'HIGH_ALERT'
                        ? 'danger'
                        : simulationResult.criticality === 'MODERATE'
                        ? 'warning'
                        : 'success'
                    }
                  >
                    {simulationResult.criticality}
                  </Badge>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="p-2.5 bg-slate-900 rounded-lg border border-slate-800">
                    <span className="text-slate-400 block text-[10px]">Calculated Flood Risk</span>
                    <span className="text-base font-bold text-rose-400">
                      {simulationResult.calculated_flood_risk_pct}%
                    </span>
                  </div>
                  <div className="p-2.5 bg-slate-900 rounded-lg border border-slate-800">
                    <span className="text-slate-400 block text-[10px]">Projected Economic Impact</span>
                    <span className="text-base font-bold text-amber-300">
                      ${simulationResult.projected_economic_impact_usd.toLocaleString()}
                    </span>
                  </div>
                </div>

                <div className="p-3 bg-purple-950/40 rounded-lg border border-purple-500/30 text-xs">
                  <span className="font-semibold text-purple-300 block mb-1 flex items-center">
                    <ShieldAlert className="w-3.5 h-3.5 mr-1" />
                    AI Urban Policy Recommendation:
                  </span>
                  <p className="text-slate-300 text-[11px] leading-relaxed">
                    {simulationResult.recommended_policy_action}
                  </p>
                </div>
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
};
