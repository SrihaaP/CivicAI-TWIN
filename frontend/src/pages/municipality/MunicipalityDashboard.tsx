import React, { useState, useEffect } from 'react';
import { AlertOctagon, CheckCircle2, UserCheck, Filter, RefreshCw } from 'lucide-react';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Spinner } from '../../components/common/Spinner';
import { EmptyState } from '../../components/common/EmptyState';
import { complaintsApi } from '../../services/api';
import { Complaint } from '../../types';

export const MunicipalityDashboard: React.FC = () => {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  const fetchComplaints = async () => {
    setIsLoading(true);
    try {
      const data = await complaintsApi.list();
      setComplaints(data);
    } catch (e) {
      console.error('Failed to load municipality queue', e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, []);

  const handleUpdateStatus = async (id: number, newStatus: string) => {
    setUpdatingId(id);
    try {
      await complaintsApi.updateStatus(id, newStatus);
      await fetchComplaints();
    } catch (e) {
      alert('Failed to update complaint status');
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredComplaints = complaints.filter((c) => {
    if (selectedStatus !== 'all' && c.status !== selectedStatus) return false;
    return true;
  });

  const criticalAlerts = complaints.filter((c) => c.priority === 'critical' || c.priority === 'high');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider">Role 2: Municipal Authority</span>
          <h2 className="text-2xl sm:text-3xl font-bold text-white">Operations & Triage Dashboard</h2>
          <p className="text-xs text-slate-400 mt-1">
            Review AI-prioritized complaints, automatic department routing, and engineer field assignments.
          </p>
        </div>

        <Button size="sm" variant="outline" onClick={fetchComplaints}>
          <RefreshCw className="w-3.5 h-3.5 mr-1.5" />
          Refresh Queue
        </Button>
      </div>

      {/* Emergency High Priority Banner */}
      {criticalAlerts.length > 0 && (
        <div className="p-4 rounded-xl bg-rose-950/40 border border-rose-500/30 flex items-start sm:items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-rose-900/60 rounded-lg text-rose-400">
              <AlertOctagon className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-rose-300">
                {criticalAlerts.length} High-Urgency Incident(s) Detected by AI
              </h4>
              <p className="text-xs text-rose-300/80">
                Infrastructure safety risk or high public disruption requires expedited engineer dispatch.
              </p>
            </div>
          </div>
          <span className="text-xs font-mono font-bold text-rose-400 uppercase px-2.5 py-1 bg-rose-900/50 rounded-full border border-rose-700/50">
            Urgent Triage
          </span>
        </div>
      )}

      {/* KPI Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card className="p-4">
          <span className="text-[11px] text-slate-400 uppercase font-semibold">Active Queue</span>
          <p className="text-2xl font-bold text-white mt-1">{complaints.length}</p>
        </Card>
        <Card className="p-4">
          <span className="text-[11px] text-emerald-400 uppercase font-semibold">Resolved</span>
          <p className="text-2xl font-bold text-emerald-400 mt-1">
            {complaints.filter((c) => c.status === 'resolved').length}
          </p>
        </Card>
        <Card className="p-4">
          <span className="text-[11px] text-cyan-400 uppercase font-semibold">In Progress</span>
          <p className="text-2xl font-bold text-cyan-400 mt-1">
            {complaints.filter((c) => c.status === 'in_progress' || c.status === 'assigned').length}
          </p>
        </Card>
        <Card className="p-4">
          <span className="text-[11px] text-purple-400 uppercase font-semibold">Duplicates Filtered</span>
          <p className="text-2xl font-bold text-purple-400 mt-1">
            {complaints.filter((c) => c.status === 'duplicate').length}
          </p>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 bg-slate-900/60 rounded-xl border border-slate-800">
        <div className="flex items-center space-x-2">
          <Filter className="w-4 h-4 text-slate-400" />
          <span className="text-xs font-semibold text-slate-300">Filter Queue:</span>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="bg-slate-800 border border-slate-700 text-slate-200 rounded-lg px-3 py-1.5 focus:outline-none focus:border-cyan-500"
          >
            <option value="all">All Statuses</option>
            <option value="verified">Verified (Pending Assign)</option>
            <option value="assigned">Assigned to Engineer</option>
            <option value="in_progress">In Progress</option>
            <option value="resolved">Resolved</option>
            <option value="duplicate">Duplicates</option>
            <option value="rejected">Rejected / Fake</option>
          </select>
        </div>
      </div>

      {/* Complaints Table/Cards */}
      {isLoading ? (
        <Spinner label="Loading municipal queue..." />
      ) : filteredComplaints.length === 0 ? (
        <EmptyState
          title="No complaints in this queue"
          description="Try changing your filter criteria or check back once citizens submit new reports."
        />
      ) : (
        <div className="space-y-3">
          {filteredComplaints.map((c) => (
            <Card key={c.id} className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1.5 max-w-2xl">
                <div className="flex items-center space-x-2">
                  <span className="font-mono text-xs font-bold text-cyan-400">{c.tracking_id}</span>
                  <Badge priority={c.priority} />
                  <Badge status={c.status} />
                  {c.category && (
                    <span className="text-[11px] px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-medium">
                      {c.category.replace('_', ' ')}
                    </span>
                  )}
                </div>

                <h4 className="text-base font-semibold text-white">{c.title}</h4>
                <p className="text-xs text-slate-400 line-clamp-2">{c.description}</p>

                <div className="flex items-center space-x-4 text-[11px] text-slate-500 pt-1">
                  <span>Location: {c.address || c.ward}</span>
                  <span>•</span>
                  <span>Reported: {new Date(c.created_at).toLocaleString()}</span>
                </div>
              </div>

              {/* Triage Actions */}
              <div className="flex flex-wrap items-center gap-2">
                {c.status === 'verified' && (
                  <Button
                    size="sm"
                    variant="primary"
                    isLoading={updatingId === c.id}
                    onClick={() => handleUpdateStatus(c.id, 'assigned')}
                  >
                    <UserCheck className="w-3.5 h-3.5 mr-1" />
                    Dispatch Engineer
                  </Button>
                )}

                {c.status === 'assigned' && (
                  <Button
                    size="sm"
                    variant="outline"
                    isLoading={updatingId === c.id}
                    onClick={() => handleUpdateStatus(c.id, 'in_progress')}
                  >
                    Mark In Progress
                  </Button>
                )}

                {c.status === 'in_progress' && (
                  <Button
                    size="sm"
                    variant="primary"
                    className="bg-emerald-600 hover:bg-emerald-700 text-white"
                    isLoading={updatingId === c.id}
                    onClick={() => handleUpdateStatus(c.id, 'resolved')}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
                    Mark Resolved
                  </Button>
                )}

                {c.status === 'resolved' && (
                  <span className="inline-flex items-center text-emerald-400 text-xs font-semibold px-2.5 py-1 rounded bg-emerald-950/60 border border-emerald-500/30">
                    <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
                    Closed & Audited
                  </span>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
