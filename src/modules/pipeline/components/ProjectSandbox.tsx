import React, { useState, useRef } from 'react';
import { TRLStepper, TRL_REQUIREMENTS } from './TRLStepper';
import { 
  Milestone, LayoutGrid, FileCode, History, 
  Plus, MessageSquare, Shield, Loader2, CheckCircle2, FileUp, AlertCircle
} from 'lucide-react';
import type { Innovation } from '../../../shared/types/domain';
import { useIP } from '../../ip/hooks/useIP';
import { useEvents } from '../../../shared/hooks/useEvents';
import apiClient from '../../../shared/lib/apiClient';

interface ProjectSandboxProps {
  innovation: Innovation;
  onAdvance: () => void;
  canAdvance: boolean;
}

export const ProjectSandbox: React.FC<ProjectSandboxProps> = ({ innovation, onAdvance, canAdvance }) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'milestones' | 'collaboration'>('overview');
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Fetch IP details and Event history for feedback
  const { disclosures } = useIP(innovation.id);
  const activeDisclosure = disclosures[0];
  const { data: events } = useEvents(innovation.id);

  // Find the latest revision comment from the event log
  const latestRevisionEvent = events?.find(e => e.event_type === 'ip.revision.requested');
  const revisionFeedback = latestRevisionEvent?.payload?.comment;

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !activeDisclosure) return;

    setIsUploading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      await apiClient.post(`/files/upload/ip/${activeDisclosure.id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      window.location.reload(); 
    } catch (err) {
      alert("Upload failed. Ensure an IP record (IDF) exists for this project.");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-gray-100 shadow-xl overflow-hidden min-h-[600px] flex flex-col">
      {/* Hidden File Input */}
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileUpload} 
        className="hidden" 
        accept=".pdf,.doc,.docx,.zip"
      />

      {/* Sandbox Header */}
      <div className="bg-gray-900 p-8 text-white">
        <div className="flex justify-between items-start mb-6">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <span className="px-3 py-1 bg-primary/20 text-primary border border-primary/30 rounded-lg text-[10px] font-black uppercase tracking-widest">
                Project Sandbox
              </span>
              <span className="text-gray-400 text-[10px] font-bold uppercase tracking-widest flex items-center">
                <Shield className="w-3 h-3 mr-1" /> Secure Session
              </span>
            </div>
            <h2 className="text-3xl font-black">{innovation.title}</h2>
            <p className="text-gray-400 mt-2 max-w-xl text-sm leading-relaxed">{innovation.description || innovation.problemStatement}</p>
          </div>
          <div className="text-right">
            <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1">Current Readiness</p>
            <div className="text-4xl font-black text-primary italic">TRL {innovation.trlLevel}</div>
          </div>
        </div>

        {/* 🚨 Revision Alert Panel - VISIBLE TO INNOVATOR */}
        {activeDisclosure?.status === 'REVISION_REQUIRED' && revisionFeedback && (
          <div className="mt-6 p-6 bg-red-500/10 border-2 border-red-500/20 rounded-2xl animate-in fade-in slide-in-from-top-2 duration-500">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-8 h-8 bg-red-500 rounded-lg flex items-center justify-center shadow-lg shadow-red-500/20">
                <AlertCircle className="w-5 h-5 text-white" />
              </div>
              <h4 className="text-xs font-black uppercase tracking-widest text-red-400">Director's Revision Requirements</h4>
            </div>
            <p className="text-sm font-bold text-white leading-relaxed italic">
              "{revisionFeedback}"
            </p>
            <p className="text-[10px] text-red-400 mt-4 font-medium uppercase tracking-tighter italic">
              * Please update the technical data in the sidebar to address these changes.
            </p>
          </div>
        )}

        {/* Tab Navigation */}
        <div className="flex gap-6 mt-8">
          {[
            { id: 'overview', label: 'Development View', icon: LayoutGrid },
            { id: 'milestones', label: 'Milestones', icon: Milestone },
            { id: 'collaboration', label: 'Mentor Feedback', icon: MessageSquare },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 pb-2 text-sm font-bold transition-all border-b-2 ${
                activeTab === tab.id ? 'border-primary text-primary' : 'border-transparent text-gray-500 hover:text-gray-300'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Sandbox Content */}
      <div className="flex-1 p-8 overflow-y-auto">
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
            <div className="lg:col-span-2 space-y-10">
              <section>
                <h3 className="text-sm font-black text-gray-900 uppercase tracking-widest mb-6 flex items-center">
                  <FileCode className="w-4 h-4 mr-2 text-primary" />
                  Readiness Lifecycle
                </h3>
                <TRLStepper 
                  currentLevel={innovation.trlLevel} 
                  onAdvance={onAdvance} 
                  canAdvance={canAdvance} 
                />              </section>

              <div className="grid grid-cols-2 gap-6">
                <div className="bg-gray-50 p-6 rounded-2xl border border-gray-100">
                  <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">Problem Statement</h4>
                  <p className="text-sm text-gray-700 leading-relaxed font-medium">{innovation.problemStatement || 'No problem statement recorded.'}</p>
                </div>
                <div className="bg-gray-50 p-6 rounded-2xl border border-gray-100">
                  <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">Proposed Solution</h4>
                  <p className="text-sm text-gray-700 leading-relaxed font-medium">{innovation.proposedSolution || 'No solution recorded.'}</p>
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <div className="bg-blue-50 p-6 rounded-2xl border border-blue-100 shadow-inner">
                <h4 className="font-black text-[10px] text-blue-900 uppercase tracking-[0.2em] mb-4 flex items-center">
                  <FileUp className="w-4 h-4 mr-2" /> Technical Assets
                </h4>
                
                {activeDisclosure?.documentUrl ? (
                  <div className="bg-white p-4 rounded-xl border border-blue-200 flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2 text-green-600">
                      <CheckCircle2 className="w-4 h-4" />
                      <span className="text-[10px] font-black uppercase">Data Synchronized</span>
                    </div>
                    <a href={activeDisclosure.documentUrl} target="_blank" rel="noreferrer" className="text-[10px] font-black text-primary hover:underline">VIEW</a>
                  </div>
                ) : (
                  <p className="text-xs text-blue-700 mb-6 font-medium leading-relaxed italic opacity-70">
                    Upload your technical disclosure (PDF/ZIP) to address feedback and initialize the legal review.
                  </p>
                )}

                <button 
                  disabled={isUploading || !activeDisclosure}
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full py-4 bg-primary text-white font-black rounded-2xl text-[10px] uppercase tracking-widest shadow-xl shadow-primary/20 flex items-center justify-center gap-2 hover:bg-blue-600 transition-all disabled:opacity-50"
                >
                  {isUploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Plus className="w-4 h-4" /> {activeDisclosure?.documentUrl ? 'Update Data / Re-upload' : 'Upload Document'}</>}
                </button>
                
                {!activeDisclosure && (
                  <p className="mt-2 text-[8px] text-red-500 font-black uppercase text-center">Must initialize IDF in IP Repository first</p>
                )}
              </div>

              <div className="bg-gray-900 p-6 rounded-2xl text-white">
                <h4 className="font-bold mb-4 flex items-center text-sm">
                  <History className="w-4 h-4 mr-2 text-primary" />
                  Activity Log
                </h4>
                <div className="space-y-4">
                  <div className="flex gap-3">
                    <div className="w-1 h-full bg-primary/30 rounded-full" />
                    <div>
                      <p className="text-[10px] font-bold text-primary uppercase">Stage Advanced</p>
                      <p className="text-xs text-gray-400 mt-0.5">Moved to Stage {innovation.trlLevel}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'milestones' && (
          <div className="space-y-6 max-w-3xl mx-auto">
            <div className="flex justify-between items-center mb-8">
              <h3 className="text-xl font-bold text-gray-900 uppercase">Project Milestones</h3>
            </div>
            {TRL_REQUIREMENTS.map((req, idx) => (
              <div key={idx} className={`p-6 rounded-2xl border flex items-center justify-between ${
                idx + 1 < innovation.trlLevel ? 'bg-green-50 border-green-100' : 
                idx + 1 === innovation.trlLevel ? 'bg-white border-primary border-2 shadow-lg' : 
                'bg-gray-50 border-gray-100 opacity-50'
              }`}>
                <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                    idx + 1 <= innovation.trlLevel ? 'bg-primary text-white' : 'bg-gray-200 text-gray-400'
                  }`}>
                    {idx + 1}
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-900">{req.stage}</h4>
                    <p className="text-xs text-gray-500">{req.req}</p>
                  </div>
                </div>
                {idx + 1 < innovation.trlLevel && <span className="text-[10px] font-black text-green-600 uppercase tracking-widest">Achieved</span>}
              </div>
            ))}
          </div>
        )}

        {activeTab === 'collaboration' && (
          <div className="p-12 text-center text-gray-400">
            <MessageSquare className="w-16 h-12 mx-auto mb-4 opacity-20" />
            <p className="font-medium italic">Evaluations from your Mentor will appear here after the next stage review.</p>
          </div>
        )}
      </div>
    </div>
  );
};
