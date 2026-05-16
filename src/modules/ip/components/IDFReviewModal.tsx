import React, { useState } from 'react';
import { X, FileText, ExternalLink, ShieldCheck, Info, MessageSquare, Send, Loader2, Camera } from 'lucide-react';
import type { IPDisclosure, Innovation } from '../../../shared/types/domain';
import apiClient from '../../../shared/lib/apiClient';

interface IDFReviewModalProps {
  disclosure: IPDisclosure;
  innovation?: Innovation;
  onClose: () => void;
  onApprove: () => void;
}

export const IDFReviewModal: React.FC<IDFReviewModalProps> = ({ disclosure, innovation, onClose, onApprove }) => {
  const [comment, setComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const idf = disclosure.idfData || {};

  const getFullUrl = (url?: string) => {
    if (!url) return '';
    if (url.startsWith('http')) return url;
    return `http://localhost:8080${url}`;
  };

  const handleRequestRevision = async () => {
    if (!comment) {
      alert("Please provide feedback for the innovator.");
      return;
    }
    setIsSubmitting(true);
    try {
      await apiClient.patch(`/ip/${disclosure.id}/revision`, comment, {
        headers: { 'Content-Type': 'text/plain' }
      });
      window.location.reload();
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-md z-[120] flex items-center justify-center p-6">
      <div className="bg-white w-full max-w-5xl rounded-[3rem] shadow-2xl overflow-hidden flex flex-col max-h-[95vh]">
        {/* Header */}
        <div className="p-8 border-b border-gray-100 flex justify-between items-center bg-gray-900 text-white">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2 py-0.5 bg-primary/20 text-primary rounded text-[8px] font-black uppercase tracking-widest border border-primary/30">
                Administrative Review
              </span>
            </div>
            <h2 className="text-2xl font-black uppercase tracking-tight">Legal Disclosure Review</h2>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-all">
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto grid grid-cols-1 lg:grid-cols-3">
          {/* Left: Technical Data */}
          <div className="lg:col-span-2 p-10 border-r border-gray-100 space-y-10">
            <section>
              <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-6 flex items-center gap-2">
                <Info className="w-4 h-4 text-primary" /> Innovation Essence
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-6">
                  <div>
                    <p className="text-[10px] font-bold text-gray-400 uppercase mb-2">Project Title</p>
                    <p className="text-lg font-black text-gray-900 leading-tight">{innovation?.title}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-gray-400 uppercase mb-2">Novelty Claim</p>
                    <p className="text-sm text-gray-700 font-bold leading-relaxed">{idf.novelty || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-gray-400 uppercase mb-2">Prototype Evidence</p>
                    <div className="flex items-center gap-2 text-primary">
                      <Camera className="w-4 h-4" />
                      <span className="text-sm font-black uppercase tracking-widest">
                        {idf.evidenceCount || 0} Media Assets Attached
                      </span>
                    </div>
                  </div>
                </div>
                <div>
                  <p className="text-[10px] font-bold text-gray-400 uppercase mb-2">Technical Summary</p>
                  <p className="text-sm text-gray-600 leading-relaxed font-medium bg-gray-50 p-5 rounded-3xl border border-gray-100 italic">
                    "{idf.summary || 'No summary provided.'}"
                  </p>
                </div>
              </div>

              {/* Displaying evidence media */}
              {idf.evidenceUrls && idf.evidenceUrls.length > 0 && (
                <div className="pt-8 space-y-4">
                  <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                    <Camera className="w-4 h-4" /> Visual Evidence Gallery
                  </h4>
                  <div className="grid grid-cols-2 gap-4">
                    {idf.evidenceUrls.map((url: string, index: number) => {
                      const fullUrl = getFullUrl(url);
                      const isVideo = url.toLowerCase().match(/\.(mp4|webm|ogg)$/);
                      
                      return (
                        <div key={index} className="relative group rounded-2xl overflow-hidden border-2 border-gray-100 aspect-video bg-black flex items-center justify-center">
                          {isVideo ? (
                            <video controls className="w-full h-full object-contain">
                              <source src={fullUrl} />
                            </video>
                          ) : (
                            <img src={fullUrl} alt={`Evidence ${index + 1}`} className="w-full h-full object-cover" />
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </section>

            <section className="pt-10 border-t border-gray-100">
              <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-6 flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-primary" /> Revision Feedback
              </h3>
              <div className="space-y-4">
                <textarea 
                  rows={4}
                  className="w-full px-6 py-5 bg-gray-50 border-2 border-gray-100 rounded-3xl focus:border-primary outline-none transition-all text-sm font-medium"
                  placeholder="Suggest specific changes or data additions needed before KIPI submission..."
                  value={comment}
                  onChange={e => setComment(e.target.value)}
                />
                <button 
                  onClick={handleRequestRevision}
                  disabled={isSubmitting || !comment}
                  className="px-8 py-3 bg-gray-900 text-white text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-black transition-all flex items-center gap-2 disabled:opacity-30"
                >
                  {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Send className="w-4 h-4" /> Request Document Revision</>}
                </button>
              </div>
            </section>
          </div>

          {/* Right: Assets & Validation */}
          <div className="p-10 bg-gray-50/50 space-y-10">
            <section>
              <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-6 flex items-center gap-2">
                <FileText className="w-4 h-4 text-primary" /> Technical Proof
              </h3>
              {disclosure.documentUrl ? (
                <div className="bg-white p-6 rounded-3xl border-2 border-primary/10 shadow-xl shadow-primary/5 flex flex-col items-center text-center">
                  <div className="w-16 h-16 bg-gray-900 text-white rounded-2xl flex items-center justify-center mb-4 text-primary">
                    <FileText className="w-8 h-8" />
                  </div>
                  <h4 className="font-black text-gray-900 uppercase text-xs tracking-tight">Main Technical Data</h4>
                  <a 
                    href={getFullUrl(disclosure.documentUrl)} 
                    target="_blank" 
                    rel="noreferrer"
                    className="mt-6 w-full py-3 bg-gray-900 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-black transition-all flex items-center justify-center gap-2"
                  >
                    Open Document <ExternalLink className="w-3 h-3 text-primary" />
                  </a>
                </div>
              ) : (
                <div className="p-10 border-2 border-dashed border-gray-200 rounded-3xl text-center">
                  <p className="text-xs text-gray-400 font-black uppercase tracking-widest italic leading-relaxed">Innovator has not yet attached the master technical file.</p>
                </div>
              )}
            </section>

            <section className="bg-blue-600 p-6 rounded-3xl text-white shadow-2xl">
              <div className="flex items-center gap-3 mb-4">
                <ShieldCheck className="w-6 h-6 opacity-80" />
                <p className="text-[10px] font-black uppercase tracking-widest">Pre-KIPI Verification</p>
              </div>
              <p className="text-[10px] text-blue-100 font-medium leading-relaxed">
                Reviewing the document here allows the university to ensure legal compliance and novelty before paying KIPI filing fees.
              </p>
            </section>
          </div>
        </div>

        {/* Footer */}
        <div className="p-8 border-t border-gray-100 flex justify-end gap-4 bg-gray-50/50">
          <button onClick={onClose} className="px-8 py-3 text-sm font-black text-gray-400 uppercase tracking-widest">Close</button>
          <button 
            disabled={!disclosure.documentUrl || isSubmitting}
            onClick={onApprove}
            className="bg-primary hover:bg-blue-600 disabled:opacity-30 disabled:grayscale text-white px-12 py-3 rounded-2xl font-black shadow-xl shadow-primary/20 flex items-center transition-all text-xs uppercase tracking-[0.2em]"
          >
            Approve & Submit to KIPI
          </button>
        </div>
      </div>
    </div>
  );
};
