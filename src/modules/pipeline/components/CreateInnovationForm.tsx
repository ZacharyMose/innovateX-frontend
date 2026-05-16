import React, { useState } from 'react';
import { X, Plus, Users, User, Phone, Hash, Loader2, ShieldAlert, Camera, Video, FileCheck } from 'lucide-react';
import { useInnovations } from '../hooks/useInnovations';

interface CreateInnovationFormProps {
  onClose: () => void;
}

export const MMUST_SCHOOLS = [
  "SCI", "SeDU", "SEBE", "SOBE", "SONMAPS", "SOM", "SONAS", "SAVET", "SASS"
];

export const CreateInnovationForm: React.FC<CreateInnovationFormProps> = ({ onClose }) => {
  const { createInnovation } = useInnovations();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    title: '',
    problemStatement: '',
    proposedSolution: '',
    sector: 'Biotech',
    school: MMUST_SCHOOLS[0],
    isTeam: false
  });

  const [evidenceFiles, setEvidenceFiles] = useState<File[]>([]);
  const [teamMembers, setTeamMembers] = useState<Array<{ fullName: string, registrationNumber: string, phoneNumber: string }>>([]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setEvidenceFiles(prev => [...prev, ...Array.from(e.target.files!)]);
    }
  };

  const removeFile = (index: number) => {
    setEvidenceFiles(prev => prev.filter((_, i) => i !== index));
  };

  const addMember = () => {
    setTeamMembers([...teamMembers, { fullName: '', registrationNumber: '', phoneNumber: '' }]);
  };

  const removeMember = (index: number) => {
    setTeamMembers(teamMembers.filter((_, i) => i !== index));
  };

  const updateMember = (index: number, field: string, value: string) => {
    const newMembers = [...teamMembers];
    (newMembers[index] as any)[field] = value;
    setTeamMembers(newMembers);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (evidenceFiles.length === 0) {
      setError('Proof of a working prototype (Images/Video) is required to disclose an innovation.');
      return;
    }

    setIsLoading(true);
    setError('');
    try {
      console.log('Prototype evidence files attached:', evidenceFiles.map(f => f.name));
      
      // Create innovation and team members in one orchestrated flow via hook
      await createInnovation({ 
        innovation: formData, 
        teamMembers: formData.isTeam ? teamMembers : [] 
      });
      onClose();
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.error || 'Failed to submit innovation. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
          <h2 className="text-xl font-bold text-gray-900">Innovation Disclosure</h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-200 rounded-full transition-colors">
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
          {error && (
            <div className="p-4 bg-red-50 border border-red-100 text-red-600 text-xs font-bold rounded-xl flex items-center mb-4">
              <ShieldAlert className="w-4 h-4 mr-2" />
              {error}
            </div>
          )}
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-1.5">Project Title</label>
              <input 
                required
                value={formData.title}
                onChange={(e) => setFormData({...formData, title: e.target.value})}
                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                placeholder="e.g. Next-Gen Solar Harvesting"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-1.5">Sector / Category</label>
                <select 
                  value={formData.sector}
                  onChange={(e) => setFormData({...formData, sector: e.target.value})}
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl outline-none"
                >
                  <option>Biotech</option>
                  <option>AI & Software</option>
                  <option>Energy</option>
                  <option>Manufacturing</option>
                  <option>Agriculture</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-1.5">Your School</label>
                <select 
                  value={formData.school}
                  onChange={(e) => setFormData({...formData, school: e.target.value})}
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl outline-none"
                >
                  {MMUST_SCHOOLS.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
            </div>

            <div className="flex flex-col justify-end pt-2">
              <label className="flex items-center space-x-3 cursor-pointer p-2.5 bg-gray-50 rounded-xl border border-gray-200 w-fit">
                <input 
                  type="checkbox" 
                  checked={formData.isTeam}
                  onChange={(e) => setFormData({...formData, isTeam: e.target.checked})}
                  className="w-4 h-4 text-primary rounded border-gray-300" 
                />
                <span className="text-sm font-semibold text-gray-700">Team-based Project</span>
              </label>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-1.5">Problem Statement</label>
              <textarea 
                required
                rows={3}
                value={formData.problemStatement}
                onChange={(e) => setFormData({...formData, problemStatement: e.target.value})}
                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                placeholder="What challenge does this innovation address?"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-1.5">Proposed Solution</label>
              <textarea 
                required
                rows={3}
                value={formData.proposedSolution}
                onChange={(e) => setFormData({...formData, proposedSolution: e.target.value})}
                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                placeholder="How does your innovation solve this problem?"
              />
            </div>
          </div>

          {/* Prototype Evidence Section - Moved Higher & More Prominent */}
          <div className="p-6 bg-primary/5 rounded-[2rem] border-2 border-primary/10 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-black text-primary uppercase tracking-widest flex items-center">
                  <Camera className="w-4 h-4 mr-2" />
                  Prototype Evidence
                </h3>
                <p className="text-[9px] text-primary/60 font-bold uppercase mt-0.5">Visual proof of functional prototype (Required)</p>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="relative group">
                <input
                  type="file"
                  multiple
                  accept="image/*,video/*"
                  onChange={handleFileChange}
                  className="absolute inset-0 opacity-0 cursor-pointer z-10"
                />
                <div className="bg-white border-2 border-dashed border-primary/20 group-hover:border-primary/50 rounded-2xl p-6 transition-all flex flex-col items-center justify-center text-center shadow-sm">
                  <div className="w-10 h-10 bg-primary/10 text-primary rounded-xl flex items-center justify-center mb-3 transition-all">
                    <Plus className="w-5 h-5" />
                  </div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-gray-700">Add Media</p>
                </div>
              </div>

              <div className="space-y-2 max-h-[120px] overflow-y-auto pr-2">
                {evidenceFiles.map((file, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-white rounded-xl border border-primary/10 shadow-sm">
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
                  <div className="h-full flex flex-col items-center justify-center border-2 border-dashed border-gray-100 rounded-2xl py-8 bg-white/50">
                    <FileCheck className="w-5 h-5 text-gray-200 mb-2" />
                    <p className="text-[9px] text-gray-400 font-medium italic">No evidence attached yet</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {formData.isTeam && (
            <div className="space-y-4 pt-4 border-t border-gray-100">
              <div className="flex justify-between items-center">
                <h3 className="text-sm font-bold text-gray-900 flex items-center">
                  <Users className="w-4 h-4 mr-2 text-primary" />
                  Team Members
                </h3>
                <button 
                  type="button"
                  onClick={addMember}
                  className="text-xs font-bold text-primary flex items-center hover:underline"
                >
                  <Plus className="w-3 h-3 mr-1" /> ADD MEMBER
                </button>
              </div>

              <div className="space-y-3">
                {teamMembers.map((member, index) => (
                  <div key={index} className="p-4 bg-gray-50 rounded-xl border border-gray-100 relative group">
                    <button 
                      type="button"
                      onClick={() => removeMember(index)}
                      className="absolute top-2 right-2 p-1 text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X className="w-4 h-4" />
                    </button>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <div className="relative">
                        <User className="w-3 h-3 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input 
                          placeholder="Full Name"
                          className="w-full pl-8 pr-3 py-2 text-xs border-none rounded-lg bg-white outline-none"
                          value={member.fullName}
                          onChange={(e) => updateMember(index, 'fullName', e.target.value)}
                        />
                      </div>
                      <div className="relative">
                        <Hash className="w-3 h-3 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input 
                          placeholder="Reg Number"
                          className="w-full pl-8 pr-3 py-2 text-xs border-none rounded-lg bg-white outline-none"
                          value={member.registrationNumber}
                          onChange={(e) => updateMember(index, 'registrationNumber', e.target.value)}
                        />
                      </div>
                      <div className="relative">
                        <Phone className="w-3 h-3 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input 
                          placeholder="Phone"
                          className="w-full pl-8 pr-3 py-2 text-xs border-none rounded-lg bg-white outline-none"
                          value={member.phoneNumber}
                          onChange={(e) => updateMember(index, 'phoneNumber', e.target.value)}
                        />
                      </div>
                    </div>
                  </div>
                ))}
                {teamMembers.length === 0 && (
                  <p className="text-xs text-gray-400 italic text-center py-4">No team members added yet.</p>
                )}
              </div>
            </div>
          )}
        </form>

        <div className="p-6 border-t border-gray-100 bg-gray-50/50 flex justify-end gap-3">
          <button 
            type="button"
            onClick={onClose}
            className="px-6 py-2.5 text-sm font-bold text-gray-500 hover:text-gray-700"
          >
            Cancel
          </button>
          <button 
            onClick={handleSubmit}
            disabled={isLoading}
            className="px-8 py-2.5 bg-primary text-white text-sm font-bold rounded-xl shadow-lg shadow-primary/20 hover:bg-blue-600 transition-all flex items-center"
          >
            {isLoading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : 'Submit Disclosure'}
          </button>
        </div>
      </div>
    </div>
  );
};
