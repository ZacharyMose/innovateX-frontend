import React, { useState } from 'react';
import { useIP } from '../hooks/useIP';
import { useInnovations } from '../../pipeline/hooks/useInnovations';
import { useAuthStore } from '../../../shared/lib/authStore';
import { IDFForm } from '../components/IDFForm';
import { IDFReviewModal } from '../components/IDFReviewModal';
import { 
  ShieldCheck, FileText, Clock, 
  Send, Milestone, Award, CheckCircle2, AlertTriangle, Plus, ExternalLink
} from 'lucide-react';
import apiClient from '../../../shared/lib/apiClient';

const getFullUrl = (url?: string) => {
  if (!url) return '';
  if (url.startsWith('http')) return url;
  return `http://localhost:8080${url}`;
};

const StatusBadge = ({ status }: { status: string }) => {
  const styles: Record<string, string> = {
    IDF_DRAFT: 'bg-gray-100 text-gray-600',
    IDF_SUBMITTED: 'bg-blue-50 text-blue-600 border-blue-100',
    IDF_APPROVED: 'bg-indigo-50 text-indigo-600 border-indigo-100',
    READY_FOR_KIPI: 'bg-cyan-50 text-cyan-600 border-cyan-100',
    SUBMITTED_TO_KIPI: 'bg-purple-50 text-purple-600 border-purple-100',
    REVISION_REQUIRED: 'bg-red-50 text-red-600 border-red-100',
    EXAMINATION_IN_PROGRESS: 'bg-amber-50 text-amber-600 border-amber-100',
    CERTIFIED: 'bg-green-50 text-green-600 border-green-100',
    REJECTED: 'bg-red-50 text-red-600',
  };
  return (
    <span className={`px-3 py-1 rounded-xl text-[10px] font-black uppercase tracking-widest border ${styles[status] || styles.IDF_DRAFT}`}>
      {status.replace(/_/g, ' ')}
    </span>
  );
};

export const IPPage: React.FC = () => {
  const user = useAuthStore(state => state.user);
  const { innovations } = useInnovations(undefined);
  const [selectedInnId, setSelectedInnId] = useState<string | null>(null);
  const { disclosures } = useIP(selectedInnId || undefined);
  const [isIDFOpen, setIsIDFOpen] = useState(false);
  const [isReviewOpen, setIsReviewOpen] = useState(false);

  const selectedInn = innovations.find(i => i.id === selectedInnId);
  const activeDisclosure = disclosures[0]; 

  const handleKipiSubmission = async () => {
    if (!activeDisclosure) return;
    try {
      await apiClient.post(`/ip/${activeDisclosure.id}/submit-kipi`);
      setIsReviewOpen(false);
      window.location.reload();
    } catch (err) {
      alert("Submission failed. Ensure backend is running and KIPI service is active.");
    }
  };

  const handleDocumentUpload = async () => {
    if (!activeDisclosure) return;
    const url = prompt("Enter Technical Document URL (e.g. Google Drive, Dropbox, SharePoint):");
    if (url) {
      try {
        await apiClient.patch(`/ip/${activeDisclosure.id}/document?url=${encodeURIComponent(url)}`);
        window.location.reload();
      } catch (err) {
        alert("Failed to link document.");
      }
    }
  };

  return (
    <div className="space-y-8">
      {isIDFOpen && selectedInnId && (
        <IDFForm 
          innovationId={selectedInnId} 
          onClose={() => setIsIDFOpen(false)} 
          onSuccess={() => {
            setIsIDFOpen(false);
            window.location.reload();
          }}
        />
      )}

      {isReviewOpen && activeDisclosure && (
        <IDFReviewModal 
          disclosure={activeDisclosure}
          innovation={selectedInn}
          onClose={() => setIsReviewOpen(false)}
          onApprove={handleKipiSubmission}
        />
      )}

      <div>
        <h1 className="text-3xl font-black text-gray-900 tracking-tight">IP Repository</h1>
        <p className="text-gray-500 mt-1 font-medium">Institutional legal assets and KIPI patent management</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm flex items-center justify-between">
            <div className="flex-1">
              <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">Institutional Record Selector</label>
              <select 
                className="w-full max-w-md bg-gray-50 border-2 border-gray-100 rounded-2xl px-5 py-3 outline-none focus:border-primary font-bold text-gray-700"
                value={selectedInnId || ''}
                onChange={(e) => setSelectedInnId(e.target.value)}
              >
                <option value="">Choose innovation to manage IP...</option>
                {innovations.map(inn => (
                  <option key={inn.id} value={inn.id}>{inn.title}</option>
                ))}
              </select>
            </div>
            {selectedInn && !activeDisclosure && user?.role === 'INNOVATOR' && selectedInn.trlLevel >= 5 && (
              <button onClick={() => setIsIDFOpen(true)} className="bg-primary hover:bg-blue-600 text-white px-8 py-3 rounded-2xl font-black shadow-lg shadow-primary/20 flex items-center transition-all">
                <FileText className="w-5 h-5 mr-2" /> INITIALIZE IDF
              </button>
            )}
          </div>

          {activeDisclosure ? (
            <div className="space-y-8">
              <div className="bg-white p-10 rounded-[2.5rem] border border-gray-100 shadow-sm">
                <div className="flex justify-between items-center mb-12">
                  <h3 className="text-lg font-black text-gray-900 uppercase tracking-tight flex items-center">
                    <Milestone className="w-5 h-5 mr-3 text-primary" /> Lifecycle Progression
                  </h3>
                  <StatusBadge status={activeDisclosure.status} />
                </div>

                <div className="space-y-12 relative">
                  <div className="absolute top-0 left-[19px] w-0.5 h-full bg-gray-100 -z-0" />
                  {[
                    { step: 'IDF_DRAFT', label: 'IDF Drafting', desc: 'Innovator preparing internal disclosure.', icon: FileText },
                    { step: 'IDF_SUBMITTED', label: 'IDF Submitted', desc: 'Awaiting Mentor review and evaluation.', icon: Clock },
                    { step: 'IDF_APPROVED', label: 'IDF Approved', desc: 'Cleared by Mentor for Admin processing.', icon: CheckCircle2 },
                    { step: 'READY_FOR_KIPI', label: 'Ready for KIPI', desc: 'Final technical data verified by Admin.', icon: ShieldCheck },
                    { step: 'SUBMITTED_TO_KIPI', label: 'Submitted to KIPI', desc: 'Formal filing initiated with national authority.', icon: Send },
                    { step: 'UNDER_EXAMINATION', label: 'KIPI Examination', desc: 'Legal and technical patent audit (8-12 months).', icon: Clock },
                    { step: 'PROVISIONAL_GRANTED', label: 'Provisional Patent', desc: 'Temporary protection granted by KIPI.', icon: Milestone },
                    { step: 'PATENT_GRANTED', label: 'Patent Granted', desc: 'Full legal protection secured.', icon: Award },
                    { step: 'PATENT_REJECTED', label: 'Patent Rejected', desc: 'KIPI has declined the application.', icon: AlertTriangle }
                  ].map((item, idx) => {
                    const statusOrder = [
                      'IDF_DRAFT', 'IDF_SUBMITTED', 'IDF_APPROVED', 'READY_FOR_KIPI', 
                      'SUBMITTED_TO_KIPI', 'UNDER_EXAMINATION', 'PROVISIONAL_GRANTED', 
                      'PATENT_GRANTED', 'PATENT_REJECTED'
                    ];
                    
                    const currentStatusIdx = statusOrder.indexOf(activeDisclosure.status);
                    const itemIdx = statusOrder.indexOf(item.step);
                    
                    const isCompleted = itemIdx < currentStatusIdx || activeDisclosure.status === 'PATENT_GRANTED';
                    const isCurrent = activeDisclosure.status === item.step;
                    const isFailed = item.step === 'PATENT_REJECTED' && activeDisclosure.status === 'PATENT_REJECTED';

                    return (
                      <div key={idx} className={`flex gap-8 relative z-10 ${(!isCompleted && !isCurrent && !isFailed) ? 'opacity-30' : ''}`}>
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center border-4 ${
                          isFailed ? 'bg-red-500 border-red-100 text-white' :
                          isCompleted ? 'bg-primary border-blue-50 text-white' : 
                          isCurrent ? 'bg-white border-primary text-primary shadow-lg animate-pulse' : 
                          'bg-white border-gray-100 text-gray-300'
                        }`}>
                          <item.icon className="w-5 h-5" />
                        </div>
                        <div className="flex-1 pt-1">
                          <h4 className={`font-black text-sm uppercase tracking-wider ${isFailed ? 'text-red-600' : isCurrent ? 'text-primary' : 'text-gray-900'}`}>
                            {item.label}
                          </h4>
                          <p className="text-xs text-gray-500 mt-1 font-medium leading-relaxed">{item.desc}</p>
                          
                          {isCurrent && (item.step === 'IDF_DRAFT' || activeDisclosure.status === 'REVISION_REQUIRED') && user?.role === 'INNOVATOR' && (
                            <div className="mt-6 flex flex-col gap-4">
                              {activeDisclosure.status === 'REVISION_REQUIRED' && (
                                <div className="p-4 bg-red-50 border border-red-100 rounded-2xl flex flex-col gap-2">
                                  <div className="flex items-center gap-2 text-red-600">
                                    <AlertTriangle className="w-4 h-4" />
                                    <span className="text-[10px] font-black uppercase">Revision Requested by Director</span>
                                  </div>
                                  <p className="text-xs text-red-700 font-medium italic">"Check the activity log for specific feedback."</p>
                                </div>
                              )}
                              <button onClick={handleDocumentUpload} className="w-fit px-6 py-3 bg-gray-900 text-white text-[10px] font-black rounded-xl uppercase tracking-widest flex items-center gap-2 hover:bg-black transition-all shadow-xl shadow-gray-200">
                                <Plus className="w-4 h-4 text-primary" /> {activeDisclosure.documentUrl ? 'Re-upload / Update Data' : 'Upload Technical Data'}
                              </button>
                              {activeDisclosure.documentUrl && (
                                <div className="p-4 bg-primary/5 rounded-2xl border border-primary/10 flex items-center justify-between max-w-sm">
                                  <div className="flex items-center gap-2">
                                    <CheckCircle2 className="w-4 h-4 text-primary" />
                                    <span className="text-[10px] font-black text-primary uppercase">Data Linked Successfully</span>
                                  </div>
                                  <a href={getFullUrl(activeDisclosure.documentUrl)} target="_blank" rel="noreferrer" className="text-[10px] font-black text-gray-900 hover:underline flex items-center gap-1">
                                    VIEW <ExternalLink className="w-3 h-3" />
                                  </a>
                                </div>
                              )}
                            </div>
                          )}

                          {activeDisclosure.documentUrl && item.step !== 'IDF_DRAFT' && (
                            <div className="mt-4 p-3 bg-gray-50 rounded-xl border border-gray-100 w-fit flex items-center gap-3">
                              <span className="text-[10px] font-bold text-gray-400 uppercase">Master Technical Document:</span>
                              <a href={getFullUrl(activeDisclosure.documentUrl)} target="_blank" rel="noreferrer" className="text-[10px] font-black text-primary hover:underline">OPEN FILE</a>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {user?.role === 'ADMIN' && (
                <div className="bg-gray-900 p-8 rounded-[2.5rem] text-white shadow-2xl">
                  <div className="flex justify-between items-start mb-8">
                    <div>
                      <h3 className="text-lg font-black flex items-center text-primary uppercase italic tracking-tighter">
                        <ShieldCheck className="w-5 h-5 mr-2" /> TTO Clearing House
                      </h3>
                      <p className="text-[10px] text-gray-400 font-bold uppercase mt-1 tracking-widest">Administrative Legal Controls</p>
                    </div>
                    {activeDisclosure.documentUrl ? (
                      <span className="px-3 py-1 bg-green-500/20 text-green-400 rounded-lg text-[8px] font-black border border-green-500/30 uppercase tracking-widest">Data Ready</span>
                    ) : (
                      <span className="px-3 py-1 bg-amber-500/20 text-amber-400 rounded-lg text-[8px] font-black border border-amber-500/30 uppercase tracking-widest">Awaiting File</span>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <p className="text-[10px] text-gray-500 font-black uppercase tracking-widest mb-2">Primary Workflow</p>
                      {(activeDisclosure.status === 'IDF_DRAFT' || activeDisclosure.status === 'IDF_SUBMITTED' || activeDisclosure.status === 'REVISION_REQUIRED') && (
                        <div className="flex flex-col gap-2">
                          <button 
                            onClick={() => setIsReviewOpen(true)}
                            className="w-full py-4 bg-primary text-white font-black rounded-2xl text-[10px] uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-blue-600 transition-all shadow-xl shadow-primary/20"
                          >
                            <Send className="w-4 h-4" /> 
                            {activeDisclosure.status === 'IDF_SUBMITTED' ? 'Review Submission for KIPI' : 
                             activeDisclosure.status === 'REVISION_REQUIRED' ? 'Review Revised Submission' : 'Review & Prepare KIPI Submission'}
                          </button>
                        </div>
                      )}
                    </div>
                    <div className="space-y-4 text-right flex flex-col justify-end">
                      <p className="text-[10px] text-gray-500 font-black uppercase tracking-widest mb-2">Finalization</p>
                      <button 
                        disabled={activeDisclosure.status !== 'EXAMINATION_IN_PROGRESS'}
                        className="w-full py-4 bg-white text-gray-900 font-black rounded-2xl text-[10px] uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-gray-100 disabled:opacity-20 transition-all"
                        onClick={() => {
                          const num = prompt("Enter Final Certification Number:");
                          if (num) apiClient.patch(`/ip/${activeDisclosure.id}/certify?number=${num}`).then(() => window.location.reload());
                        }}
                      >
                        <CheckCircle2 className="w-4 h-4" /> Grant Certification
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-gray-50 border-4 border-dashed border-gray-100 rounded-[3rem] p-24 text-center flex flex-col items-center justify-center min-h-[400px]">
              <ShieldCheck className="w-20 h-20 text-gray-200 mb-6 opacity-20" />
              <h3 className="text-xl font-black text-gray-400 uppercase tracking-[0.3em] italic">No Legal Records</h3>
              <p className="text-gray-400 mt-4 font-medium max-w-sm text-sm">Select an active institutional project to initialize the legal disclosure and patenting process.</p>
            </div>
          )}
        </div>

        <div className="space-y-8">
          <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm relative overflow-hidden">
            <AlertTriangle className="w-20 h-20 absolute -right-4 -top-4 opacity-5" />
            <h4 className="font-black text-gray-900 uppercase tracking-widest text-[10px] mb-6 flex items-center">
              <AlertTriangle className="w-4 h-4 mr-2 text-amber-500 font-black" /> Legal Compliance
            </h4>
            <ul className="space-y-6">
              {[
                { title: "Testing Verification", desc: "Prototype must be validated physically before IDF becomes available." },
                { title: "KIPI Latency", desc: "Initial examination phase usually takes 8 - 12 months." },
                { title: "Gate Enforcement", desc: "Certification is required to unlock TRL Stage 6 and beyond." }
              ].map((item, i) => (
                <li key={i} className="flex gap-4">
                  <div className="w-1.5 h-1.5 bg-primary rounded-full mt-1.5 shrink-0" />
                  <div>
                    <p className="text-[10px] font-black text-gray-900 uppercase tracking-wider">{item.title}</p>
                    <p className="text-xs text-gray-500 font-medium leading-relaxed mt-1">{item.desc}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-blue-600 p-10 rounded-[2.5rem] text-white shadow-2xl shadow-blue-100 relative overflow-hidden group">
            <Milestone className="w-32 h-32 absolute -right-8 -bottom-8 opacity-10 rotate-12 group-hover:rotate-45 transition-transform duration-1000" />
            <h3 className="text-2xl font-black mb-2 tracking-tighter">KIPI Direct</h3>
            <p className="text-blue-100 text-xs font-medium leading-relaxed mb-10">
              Your innovation data is directly synchronized with the Kenya Industrial Property Institute repository.
            </p>
            <button className="w-full py-4 bg-white text-blue-600 font-black rounded-2xl text-[10px] uppercase tracking-[0.2em] shadow-xl hover:shadow-white/20 transition-all">
              Guidelines Library
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
