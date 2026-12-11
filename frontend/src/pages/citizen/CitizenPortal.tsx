import React, { useState, useEffect } from 'react';
import { Camera, Mic, MapPin, Sparkles, Send, RefreshCw, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { Badge } from '../../components/common/Badge';
import { Spinner } from '../../components/common/Spinner';
import { EmptyState } from '../../components/common/EmptyState';
import { complaintsApi, aiApi } from '../../services/api';
import { Complaint, AIAnalysisResult } from '../../types';

export const CitizenPortal: React.FC = () => {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [isPreviewingAI, setIsPreviewingAI] = useState<boolean>(false);
  const [aiPreview, setAiPreview] = useState<AIAnalysisResult | null>(null);

  // Form State
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('pothole');
  const [latitude, setLatitude] = useState(12.9716);
  const [longitude, setLongitude] = useState(77.5946);
  const [address, setAddress] = useState('100 Feet Rd, Indiranagar, Ward 12');
  const [mediaUrl, setMediaUrl] = useState('https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=600');
  const [voiceSimulated, setVoiceSimulated] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const fetchComplaints = async () => {
    setIsLoading(true);
    try {
      const data = await complaintsApi.list();
      setComplaints(data);
    } catch (e) {
      console.error('Failed to fetch complaints', e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, []);

  // AI preview trigger
  const handlePreviewAI = async () => {
    if (!title && !description) return;
    setIsPreviewingAI(true);
    try {
      const result = await aiApi.preview({
        title,
        description,
        latitude,
        longitude,
        category,
        media_urls: mediaUrl ? [mediaUrl] : [],
      });
      setAiPreview(result);
    } catch (e) {
      console.error('AI preview failed', e);
    } finally {
      setIsPreviewingAI(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !description) return;
    setIsSubmitting(true);
    setSuccessMessage(null);

    try {
      const newComplaint = await complaintsApi.create({
        title,
        description,
        category,
        latitude,
        longitude,
        address,
        ward: 'Ward 12',
        media_urls: mediaUrl ? [mediaUrl] : [],
        voice_recording_url: voiceSimulated ? 's3://civicai-audio/sample-voice-note.wav' : undefined,
      });

      setSuccessMessage(`Complaint logged successfully! Tracking ID: ${newComplaint.tracking_id}`);
      setTitle('');
      setDescription('');
      setAiPreview(null);
      setVoiceSimulated(false);
      fetchComplaints();
    } catch (err: any) {
      alert(err.response?.data?.detail || 'Failed to submit complaint');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleQuickPreset = (preset: 'pothole' | 'water' | 'garbage' | 'multiparent') => {
    if (preset === 'pothole') {
      setTitle('Massive Pothole near Indiranagar Junction');
      setDescription('Large asphalt crater around 3 feet wide causing severe vehicle damage and accident hazard on the main carriageway.');
      setCategory('pothole');
      setAddress('100 Feet Rd, Indiranagar, Ward 12');
      setLatitude(12.9716);
      setLongitude(77.5946);
      setMediaUrl('https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=600');
    } else if (preset === 'water') {
      setTitle('Underground Water Pipe Leakage Overflowing');
      setDescription('Clean drinking water pipe burst causing water gushing continuously onto the road and flooding the pedestrian walkway.');
      setCategory('water_leakage');
      setAddress('12th Main, HAL 2nd Stage, Ward 12');
      setLatitude(12.9730);
      setLongitude(77.5930);
      setMediaUrl('https://images.unsplash.com/photo-1584467735815-f778f274e296?w=600');
    } else if (preset === 'multiparent') {
      setTitle('Clogged Drain & Fallen Streetlight after Storm');
      setDescription('The storm drain is completely clogged with garbage and overflowing sewage, while an adjacent streetlight pole has fallen across the road with exposed wires.');
      setCategory('drainage_blockage');
      setAddress('Canal Road, Ward 12');
      setLatitude(12.9750);
      setLongitude(77.5980);
      setMediaUrl('https://images.unsplash.com/photo-1528190336454-13cd56b45b5a?w=600');
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold text-civic-400 uppercase tracking-wider">Role 1: Citizen</span>
          <h2 className="text-2xl sm:text-3xl font-bold text-white">Civic Issue Reporting Portal</h2>
          <p className="text-xs text-slate-400 mt-1">Submit complaints via photo, text, or voice. AI verifies validity, checks duplicates, and decomposes compound problems.</p>
        </div>

        {/* Quick fill presets */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-slate-400 mr-1">Sample Presets:</span>
          <Button size="sm" variant="outline" onClick={() => handleQuickPreset('pothole')}>
            Pothole
          </Button>
          <Button size="sm" variant="outline" onClick={() => handleQuickPreset('water')}>
            Water Leak
          </Button>
          <Button size="sm" variant="outline" onClick={() => handleQuickPreset('multiparent')}>
            Multi-Problem
          </Button>
        </div>
      </div>

      {successMessage && (
        <div className="p-4 rounded-xl bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 text-sm flex items-center space-x-3">
          <CheckCircle2 className="w-5 h-5 flex-shrink-0 text-emerald-400" />
          <span>{successMessage}</span>
        </div>
      )}

      {/* Grid: Form on Left, AI Preview on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Submission Form */}
        <Card className="lg:col-span-7">
          <form onSubmit={handleSubmit} className="space-y-4">
            <h3 className="text-base font-semibold text-white flex items-center">
              <Camera className="w-4 h-4 mr-2 text-civic-400" />
              Report an Issue
            </h3>

            <Input
              label="Issue Title"
              placeholder="e.g. Broken streetlight on 5th cross"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
                Description (Provide details)
              </label>
              <textarea
                className="w-full bg-slate-900/80 border border-slate-700/80 rounded-lg px-3.5 py-2 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-civic-500 focus:ring-2 focus:ring-civic-500/20 transition-all min-h-[90px]"
                placeholder="Describe the severity, exact location landmarks, and safety concerns..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
                  Primary Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full bg-slate-900/80 border border-slate-700/80 rounded-lg px-3.5 py-2 text-sm text-slate-100 focus:outline-none focus:border-civic-500 focus:ring-2 focus:ring-civic-500/20"
                >
                  <option value="pothole">Potholes & Road Damage</option>
                  <option value="broken_streetlight">Broken Streetlights & Electrical</option>
                  <option value="garbage_accumulation">Garbage Accumulation & Waste</option>
                  <option value="water_leakage">Water Leakage & Pipe Bursts</option>
                  <option value="drainage_blockage">Drainage Blockage & Flooding</option>
                </select>
              </div>

              <Input
                label="Location Address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Street address or ward"
              />
            </div>

            {/* Media & Voice simulator buttons */}
            <div className="p-3 bg-slate-900/50 rounded-lg border border-slate-800 space-y-3">
              <span className="text-xs font-semibold text-slate-300 block">Multimodal Inputs (Photo & Voice)</span>
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex-1 min-w-[200px]">
                  <Input
                    label="Photo Evidence URL"
                    value={mediaUrl}
                    onChange={(e) => setMediaUrl(e.target.value)}
                    placeholder="https://... photo link"
                  />
                </div>

                <div className="pt-5">
                  <Button
                    type="button"
                    variant={voiceSimulated ? 'primary' : 'secondary'}
                    size="sm"
                    onClick={() => setVoiceSimulated(!voiceSimulated)}
                  >
                    <Mic className="w-3.5 h-3.5 mr-1.5" />
                    {voiceSimulated ? 'Voice Note Attached (0:14)' : 'Simulate Voice Note'}
                  </Button>
                </div>
              </div>
            </div>

            {/* Coordinates */}
            <div className="grid grid-cols-2 gap-4">
              <Input
                label="Latitude"
                type="number"
                step="0.0001"
                value={latitude}
                onChange={(e) => setLatitude(parseFloat(e.target.value))}
              />
              <Input
                label="Longitude"
                type="number"
                step="0.0001"
                value={longitude}
                onChange={(e) => setLongitude(parseFloat(e.target.value))}
              />
            </div>

            {/* Action Buttons */}
            <div className="flex items-center justify-between pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handlePreviewAI}
                isLoading={isPreviewingAI}
              >
                <Sparkles className="w-3.5 h-3.5 mr-1.5 text-civic-400" />
                Run AI Preview
              </Button>

              <Button
                type="submit"
                isLoading={isSubmitting}
                disabled={!title || !description}
              >
                <Send className="w-3.5 h-3.5 mr-1.5" />
                Submit Complaint
              </Button>
            </div>
          </form>
        </Card>

        {/* AI Cognitive Assistant Preview Panel */}
        <div className="lg:col-span-5 space-y-4">
          <Card className="border-civic-500/30">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-white flex items-center">
                <Sparkles className="w-4 h-4 mr-2 text-civic-400" />
                AI Triage & Verification Preview
              </h3>
              <span className="text-[10px] px-2 py-0.5 rounded bg-civic-500/10 text-civic-300 border border-civic-500/30 font-semibold">
                Autonomous
              </span>
            </div>

            {isPreviewingAI ? (
              <Spinner label="AI running multimodal inference & duplicate clustering..." />
            ) : aiPreview ? (
              <div className="space-y-3.5 text-xs">
                {/* Confidence & Fake check */}
                <div className="grid grid-cols-2 gap-2">
                  <div className="p-2.5 bg-slate-900/80 rounded-lg border border-slate-800">
                    <span className="text-slate-400 block text-[10px] uppercase">Confidence</span>
                    <span className="text-base font-bold text-emerald-400">
                      {(aiPreview.confidence_score * 100).toFixed(0)}%
                    </span>
                  </div>
                  <div className="p-2.5 bg-slate-900/80 rounded-lg border border-slate-800">
                    <span className="text-slate-400 block text-[10px] uppercase">Fake Probability</span>
                    <span className={`text-base font-bold ${aiPreview.is_fake ? 'text-rose-400' : 'text-slate-200'}`}>
                      {(aiPreview.fake_probability * 100).toFixed(0)}%
                    </span>
                  </div>
                </div>

                {/* Duplicate check */}
                <div className="p-2.5 bg-slate-900/80 rounded-lg border border-slate-800">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400 text-[10px] uppercase">Duplicate Detection</span>
                    <Badge variant={aiPreview.is_duplicate ? 'danger' : 'success'}>
                      {aiPreview.is_duplicate ? 'Duplicate Detected' : 'Unique Report'}
                    </Badge>
                  </div>
                  {aiPreview.is_duplicate && (
                    <p className="mt-1 text-rose-300 text-[11px]">
                      Matches active complaint #{aiPreview.duplicate_complaint_id} within 75m radius.
                    </p>
                  )}
                </div>

                {/* Suggested Department & Priority */}
                <div className="p-2.5 bg-slate-900/80 rounded-lg border border-slate-800 flex items-center justify-between">
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase">Routing Target</span>
                    <span className="font-semibold text-slate-100">{aiPreview.suggested_department_name}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase text-right">Priority</span>
                    <Badge priority={aiPreview.suggested_priority} />
                  </div>
                </div>

                {/* Multi-Problem Detection */}
                {aiPreview.sub_problems && aiPreview.sub_problems.length > 1 && (
                  <div className="p-3 bg-amber-950/40 border border-amber-500/30 rounded-lg space-y-2">
                    <div className="flex items-center text-amber-300 font-semibold text-[11px]">
                      <AlertTriangle className="w-3.5 h-3.5 mr-1.5" />
                      Multi-Problem Detected ({aiPreview.sub_problems.length} Sub-issues)
                    </div>
                    {aiPreview.sub_problems.map((sub, i) => (
                      <div key={i} className="p-2 bg-slate-900/80 rounded border border-slate-800 text-[11px]">
                        <div className="flex justify-between font-medium text-slate-200">
                          <span>{sub.title}</span>
                          <span className="text-civic-400">Dept: {sub.suggested_department_code}</span>
                        </div>
                        <p className="text-slate-400 text-[10px] mt-0.5">{sub.description}</p>
                      </div>
                    ))}
                  </div>
                )}

                {/* Reasoning */}
                <div className="p-2.5 bg-slate-900/40 rounded border border-slate-800/60 text-slate-400 text-[11px]">
                  <span className="font-semibold text-slate-300">AI Triage Notes:</span> {aiPreview.reasoning}
                </div>
              </div>
            ) : (
              <div className="py-8 text-center text-slate-500 text-xs">
                <Sparkles className="w-8 h-8 mx-auto mb-2 text-slate-600" />
                Fill in the complaint details and click <br />
                <span className="text-civic-400 font-medium">"Run AI Preview"</span> to inspect real-time inference.
              </div>
            )}
          </Card>
        </div>
      </div>

      {/* Citizen's Complaint History & Timeline */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-white flex items-center">
            <MapPin className="w-4 h-4 mr-2 text-civic-400" />
            My Reported Complaints ({complaints.length})
          </h3>
          <Button size="sm" variant="ghost" onClick={fetchComplaints}>
            <RefreshCw className="w-3.5 h-3.5 mr-1" />
            Refresh
          </Button>
        </div>

        {isLoading ? (
          <Spinner label="Loading complaint history..." />
        ) : complaints.length === 0 ? (
          <EmptyState
            title="No complaints reported yet"
            description="Use the form above to submit your first civic issue report with photos and location."
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {complaints.map((c) => (
              <Card key={c.id} className="space-y-3 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-mono text-civic-400 text-[11px] font-semibold">{c.tracking_id}</span>
                    <Badge status={c.status} />
                  </div>
                  <h4 className="text-sm font-semibold text-white leading-snug">{c.title}</h4>
                  <p className="text-xs text-slate-400 mt-1 line-clamp-2">{c.description}</p>
                </div>

                <div className="pt-2 border-t border-slate-850 space-y-1.5 text-[11px] text-slate-400">
                  <div className="flex justify-between">
                    <span>Priority:</span>
                    <Badge priority={c.priority} />
                  </div>
                  <div className="flex justify-between">
                    <span>Ward / Address:</span>
                    <span className="text-slate-300 truncate max-w-[160px]">{c.address || c.ward}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Reported:</span>
                    <span>{new Date(c.created_at).toLocaleDateString()}</span>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
