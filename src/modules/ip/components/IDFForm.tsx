import React, { useState } from 'react';
import { X, Send, Info, Loader2, Camera, Video, Plus, FileCheck, ShieldAlert } from 'lucide-react';
import apiClient from '../../../shared/lib/apiClient';
import type { IPDisclosure } from '../../../shared/types/domain';

interface IDFFormProps {
  innovationId: string;
  onClose: () => void;
  onSuccess: () => void;
}

export const IDFForm: React.FC<IDFFormProps> = ({ innovationId, onClose, onSuccess }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [evidenceFiles, setEvidenceFiles] = useState<File[]>([]);
  const [docFile, setDocFile] = useState<File | null>(null);
  const [formData, setFormData] = useState({
    summary: '',
    novelty: '',
    commercialPotential: '',
    priorArt: '',
    ownership: 'University 100%'
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setEvidenceFiles(prev => [...prev, ...Array.from(e.target.files!)]);
    }
  };

  const handleDocChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setDocFile(e.target.files[0]);
    }
  };

  const removeFile = (index: number) => {
    setEvidenceFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!docFile) {
      setError('Technical document (PDF/Doc) is required for IP disclosure.');
      return;
    }

    if (evidenceFiles.length === 0) {
      setError('Proof of a working prototype (Images/Video) is required to initialize IP filing.');
      return;
    }

    setIsLoading(true);
    setError('');
    try {
      // 1. Upload Technical Document
      const docData = new FormData();
      docData.append('files', docFile);
      const docRes = await apiClient.post<string[]>('/files/upload/multi', docData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      const docUrl = docRes.data[0];

      // 2. Upload Evidence Files
      let evidenceUrls: string[] = [];
      const evidenceData = new FormData();
      evidenceFiles.forEach(file => evidenceData.append('files', file));
      const evidenceRes = await apiClient.post<string[]>('/files/upload/multi', evidenceData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      evidenceUrls = evidenceRes.data;

      // 3. Create IP disclosure with evidence URLs
      const { data: disclosure } = await apiClient.post<IPDisclosure>('/ip', {
        innovation_id: innovationId,
        ip_type: 'PATENT',
        ownership_details: formData.ownership,
        idf_data: { 
          ...formData, 
          evidenceUrls: evidenceUrls,
          evidenceCount: evidenceUrls.length 
        }
      });

      // 4. Link the uploaded document to the disclosure record
      await apiClient.patch(`/ip/${disclosure.id}/document?url=${encodeURIComponent(docUrl)}`);

      onSuccess();
    } catch (err: any) {
      console.error(err);
      setError('Failed to initialize IP filing. Ensure all files are valid and try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[110] flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-2xl rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="p-8 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
          <div>
            <h2 className="text-2xl font-black text-gray-900">Innovation Disclosure Form (IDF)</h2>
            <p className="text-xs text-gray-500 font-bold uppercase tracking-widest mt-1 italic text-primary">Pre-submission to KIPI</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-200 rounded-full transition-colors">
            <X className="w-6 h-6 text-gray-400" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-8 space-y-8 text-left">
          {error && (
            <div className="p-4 bg-red-50 border border-red-100 text-red-600 text-xs font-bold rounded-2xl flex items-center mb-4">
              <ShieldAlert className="w-4 h-4 mr-2" />
              {error}
            </div>
          )}
          <div className="bg-blue-50 p-4 rounded-2xl border border-blue-100 flex gap-3">
            <Info className="w-5 h-5 text-blue-600 shrink-0" />
            <p className="text-xs text-blue-700 font-medium leading-relaxed">
              This form will be used to generate the legal filing for the **Kenya Industrial Property Institute (KIPI)**. 
              Ensure all technical details are accurate.
            </p>
          </div>

          <div className="space-y-6">
            <div>
              <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Technical Summary</label>
              <textarea 
                required
                rows={3}
                className="w-full px-5 py-4 bg-gray-50 border-2 border-gray-100 rounded-2xl focus:border-primary outline-none transition-all text-sm font-medium"
                placeholder="Describe the technical essence of the innovation..."
                value={formData.summary}
                onChange={e => setFormData({...formData, summary: e.target.value})}
              />
            </div>

            <div>
              <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Novelty Statement</label>
              <textarea 
                required
                rows={2}
                className="w-full px-5 py-4 bg-gray-50 border-2 border-gray-100 rounded-2xl focus:border-primary outline-none transition-all text-sm font-medium"
                placeholder="What makes this unique compared to existing patents?"
                value={formData.novelty}
                onChange={e => setFormData({...formData, novelty: e.target.value})}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Ownership Declaration</label>
                <select 
                  className="w-full px-5 py-4 bg-gray-50 border-2 border-gray-100 rounded-2xl focus:border-primary outline-none text-sm font-bold"
                  value={formData.ownership}
                  onChange={e => setFormData({...formData, ownership: e.target.value})}
                >
                  <option>University 100%</option>
                  <option>Joint (University + Researcher)</option>
                  <option>Third Party Sponsored</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Commercial Intent</label>
                <input 
                  className="w-full px-5 py-4 bg-gray-50 border-2 border-gray-100 rounded-2xl focus:border-primary outline-none text-sm font-medium"
                  placeholder="Target market/sector"
                  value={formData.commercialPotential}
                  onChange={e => setFormData({...formData, commercialPotential: e.target.value})}
                />
              </div>
            </div>

            {/* Technical Document Section */}
            <div className="pt-6 border-t-2 border-gray-50">
              <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4">
                Master Technical Document (PDF/DOC)
              </label>
              <div className="relative group">
                <input
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={handleDocChange}
                  className="absolute inset-0 opacity-0 cursor-pointer z-10"
                />
                <div className={`border-2 border-dashed rounded-2xl p-6 transition-all flex items-center gap-4 ${docFile ? 'bg-green-50 border-green-200' : 'bg-gray-50 border-gray-100 group-hover:border-primary/50'}`}>
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center shadow-sm ${docFile ? 'bg-green-500 text-white' : 'bg-white text-gray-400'}`}>
                    <FileCheck className="w-6 h-6" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={`text-xs font-black uppercase tracking-widest ${docFile ? 'text-green-700' : 'text-gray-700'}`}>
                      {docFile ? docFile.name : 'Select Technical File'}
                    </p>
                    <p className="text-[10px] text-gray-400 mt-1">Upload the complete engineering/scientific disclosure</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Prototype Evidence Section */}
            <div className="pt-6 border-t-2 border-gray-50">
              <label className="block text-[10px] font-black text-primary uppercase tracking-widest mb-4">
                Evidence of Working Prototype (Required for IP)
              </label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="relative group">
                  <input
                    type="file"
                    multiple
                    accept="image/*,video/*"
                    onChange={handleFileChange}
                    className="absolute inset-0 opacity-0 cursor-pointer z-10"
                  />
                  <div className="bg-primary/5 border-2 border-dashed border-primary/20 group-hover:border-primary/50 rounded-2xl p-6 transition-all flex flex-col items-center justify-center text-center">
                    <div className="w-10 h-10 bg-white text-primary rounded-xl flex items-center justify-center mb-3 shadow-sm">
                      <Plus className="w-5 h-5" />
                    </div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-primary/70">Upload Media</p>
                  </div>
                </div>

                <div className="space-y-2 max-h-[120px] overflow-y-auto pr-2">
                  {evidenceFiles.map((file, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-white rounded-xl border border-gray-100 shadow-sm">
                      <div className="flex items-center min-w-0">
                        {file.type.startsWith('video/') ? (
                          <Video className="w-3.5 h-3.5 text-primary mr-2 shrink-0" />
                        ) : (
                          <Camera className="w-3.5 h-3.5 text-primary mr-2 shrink-0" />
                        )}
                        <span className="text-[10px] font-bold text-gray-700 truncate">{file.name}</span>
                      </div>
                      <button 
                        type="button"
                        onClick={() => removeFile(index)}
                        className="p-1 hover:bg-red-50 rounded-lg text-gray-400 hover:text-red-500 transition-colors"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                  {evidenceFiles.length === 0 && (
                    <div className="h-full flex flex-col items-center justify-center border-2 border-dashed border-gray-50 rounded-2xl py-8 bg-gray-50/30">
                      <FileCheck className="w-5 h-5 text-gray-200 mb-2" />
                      <p className="text-[9px] text-gray-400 font-medium italic">No evidence attached yet</p>
                    </div>
                  )}
                </div>
              </div>
              <p className="mt-4 text-[9px] text-gray-400 leading-relaxed italic">
                * KIPI requires visual demonstration of functionality for all patent-track innovations.
              </p>
            </div>
          </div>
        </form>

        <div className="p-8 border-t border-gray-100 bg-gray-50/50 flex justify-end gap-4">
          <button onClick={onClose} className="px-6 py-3 text-sm font-black text-gray-400 uppercase tracking-widest">Cancel</button>
          <button 
            onClick={handleSubmit}
            disabled={isLoading}
            className="bg-primary hover:bg-blue-600 text-white px-10 py-3 rounded-2xl font-black shadow-xl shadow-primary/20 flex items-center transition-all"
          >
            {isLoading ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <><Send className="w-4 h-4 mr-2" /> INITIALIZE IP FILING</>}
          </button>
        </div>
      </div>
    </div>
  );
};
