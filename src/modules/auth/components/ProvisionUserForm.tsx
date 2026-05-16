import React, { useState } from 'react';
import { X, Mail, User, Loader2, Key, Rocket, Users, Plus, Hash, Phone, Trash2 } from 'lucide-react';
import { useUsers } from '../hooks/useUsers';
import { useInnovations } from '../../pipeline/hooks/useInnovations';

interface ProvisionUserFormProps {
  onClose: () => void;
}

export const ProvisionUserForm: React.FC<ProvisionUserFormProps> = ({ onClose }) => {
  const { provisionUser } = useUsers();
  const { createInnovation } = useInnovations();
  const [isLoading, setIsLoading] = useState(false);
  const [onboardType, setOnboardType] = useState<'SOLO' | 'TEAM'>('SOLO');
  
  const [leadUser, setLeadUser] = useState({
    fullName: '',
    email: '',
    role: 'INNOVATOR',
    password: Math.random().toString(36).slice(-8)
  });

  const [innData, setInnData] = useState({
    title: '',
    problemStatement: '',
    proposedSolution: '',
    sector: 'Biotech'
  });

  const [teamMembers, setTeamMembers] = useState<Array<{ fullName: string, registrationNumber: string, phoneNumber: string }>>([]);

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
    setIsLoading(true);
    try {
      // 1. Create the Lead Account
      const newUser = await provisionUser(leadUser);
      
      // 2. Register the Innovation & Team via orchestrated hook
      await createInnovation({
        innovation: { 
          ...innData, 
          isTeam: onboardType === 'TEAM',
          primaryResearcherId: (newUser as any).id 
        },
        teamMembers: onboardType === 'TEAM' ? teamMembers : []
      });

      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[110] flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-4xl rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col max-h-[95vh]">
        <div className="p-8 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
          <div>
            <h2 className="text-2xl font-black text-gray-900 uppercase tracking-tight">Institutional Onboarding</h2>
            <div className="flex gap-4 mt-4">
              <button 
                type="button"
                onClick={() => { setOnboardType('SOLO'); setTeamMembers([]); }}
                className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-black text-[10px] uppercase tracking-widest border-2 transition-all ${onboardType === 'SOLO' ? 'border-primary bg-primary/5 text-primary' : 'border-gray-100 text-gray-400 hover:bg-gray-50'}`}
              >
                <User className="w-4 h-4" /> Solo Innovator
              </button>
              <button 
                type="button"
                onClick={() => setOnboardType('TEAM')}
                className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-black text-[10px] uppercase tracking-widest border-2 transition-all ${onboardType === 'TEAM' ? 'border-primary bg-primary/5 text-primary' : 'border-gray-100 text-gray-400 hover:bg-gray-50'}`}
              >
                <Users className="w-4 h-4" /> Team Provisioning
              </button>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-200 rounded-full transition-colors">
            <X className="w-6 h-6 text-gray-400" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-10 space-y-12">
          {/* Step 1: Lead Account */}
          <section className="space-y-8">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-gray-900 text-white flex items-center justify-center font-black text-xs">1</div>
              <h3 className="text-xs font-black text-gray-900 uppercase tracking-[0.2em]">Primary Contact / Lead Innovator</h3>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Full Name</label>
                <div className="relative">
                  <User className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input required className="w-full pl-12 pr-4 py-3.5 bg-gray-50 border-2 border-gray-100 rounded-2xl focus:border-primary outline-none font-bold text-sm"
                    value={leadUser.fullName} onChange={e => setLeadUser({...leadUser, fullName: e.target.value})} placeholder="e.g. Dr. Isaac Newton" />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Institutional Email</label>
                <div className="relative">
                  <Mail className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input required type="email" className="w-full pl-12 pr-4 py-3.5 bg-gray-50 border-2 border-gray-100 rounded-2xl focus:border-primary outline-none font-bold text-sm"
                    value={leadUser.email} onChange={e => setLeadUser({...leadUser, email: e.target.value})} placeholder="isaac@university.edu" />
                </div>
              </div>
            </div>
            
            <div className="p-5 bg-amber-50 rounded-2xl border-2 border-amber-100/50 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Key className="w-5 h-5 text-amber-600" />
                <span className="text-xs font-black text-amber-900 uppercase tracking-widest">Login: {leadUser.password}</span>
              </div>
              <span className="text-[8px] font-black text-amber-600 uppercase border border-amber-200 px-2 py-1 rounded-lg">Auto-Generated</span>
            </div>
          </section>

          {/* Step 2: Innovation Record */}
          <section className="space-y-8 pt-10 border-t border-gray-100">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center font-black text-xs">2</div>
              <h3 className="text-xs font-black text-primary uppercase tracking-[0.2em]">Project Disclosure Records</h3>
            </div>

            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Innovation Title</label>
                  <input required className="w-full px-5 py-3.5 bg-gray-50 border-2 border-gray-100 rounded-2xl focus:border-primary outline-none font-bold text-sm"
                    value={innData.title} onChange={e => setInnData({...innData, title: e.target.value})} placeholder="Title of the research/project" />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Department / Sector</label>
                  <select className="w-full px-5 py-3.5 bg-gray-50 border-2 border-gray-100 rounded-2xl outline-none font-bold text-sm appearance-none"
                    value={innData.sector} onChange={e => setInnData({...innData, sector: e.target.value})}>
                    <option>Biotech</option><option>AI & Software</option><option>Energy</option><option>Manufacturing</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Problem Statement</label>
                  <textarea required rows={3} className="w-full px-5 py-4 bg-gray-50 border-2 border-gray-100 rounded-2xl focus:border-primary outline-none font-medium text-xs leading-relaxed"
                    value={innData.problemStatement} onChange={e => setInnData({...innData, problemStatement: e.target.value})} placeholder="What is the gap?" />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Proposed Solution</label>
                  <textarea required rows={3} className="w-full px-5 py-4 bg-gray-50 border-2 border-gray-100 rounded-2xl focus:border-primary outline-none font-medium text-xs leading-relaxed"
                    value={innData.proposedSolution} onChange={e => setInnData({...innData, proposedSolution: e.target.value})} placeholder="How does it solve the gap?" />
                </div>
              </div>
            </div>
          </section>

          {/* Step 3: Team Provisioning (Only for TEAM mode) */}
          {onboardType === 'TEAM' && (
            <section className="space-y-8 pt-10 border-t border-gray-100 animate-in fade-in slide-in-from-top-4 duration-500">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-purple-600 text-white flex items-center justify-center font-black text-xs">3</div>
                  <h3 className="text-xs font-black text-purple-600 uppercase tracking-[0.2em]">Project Co-Authors & Team</h3>
                </div>
                <button type="button" onClick={addMember} className="bg-purple-50 text-purple-600 px-4 py-2 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-purple-100 transition-all flex items-center gap-2">
                  <Plus className="w-4 h-4" /> Add Member
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {teamMembers.map((m, idx) => (
                  <div key={idx} className="p-6 bg-gray-50 border-2 border-gray-100 rounded-3xl relative group">
                    <button type="button" onClick={() => removeMember(idx)} className="absolute -top-2 -right-2 p-2 bg-red-100 text-red-600 rounded-full opacity-0 group-hover:opacity-100 transition-all shadow-lg hover:bg-red-200">
                      <Trash2 className="w-4 h-4" />
                    </button>
                    <div className="space-y-4">
                      <div className="relative">
                        <User className="w-3 h-3 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input required placeholder="Full Name" className="w-full pl-9 pr-3 py-2 text-xs font-bold border-none rounded-xl bg-white outline-none ring-1 ring-inset ring-gray-100 focus:ring-2 focus:ring-purple-200" 
                          value={m.fullName} onChange={e => updateMember(idx, 'fullName', e.target.value)} />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div className="relative">
                          <Hash className="w-3 h-3 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                          <input required placeholder="Reg #" className="w-full pl-9 pr-3 py-2 text-xs font-bold border-none rounded-xl bg-white outline-none ring-1 ring-inset ring-gray-100 focus:ring-2 focus:ring-purple-200" 
                            value={m.registrationNumber} onChange={e => updateMember(idx, 'registrationNumber', e.target.value)} />
                        </div>
                        <div className="relative">
                          <Phone className="w-3 h-3 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                          <input required placeholder="Phone" className="w-full pl-9 pr-3 py-2 text-xs font-bold border-none rounded-xl bg-white outline-none ring-1 ring-inset ring-gray-100 focus:ring-2 focus:ring-purple-200" 
                            value={m.phoneNumber} onChange={e => updateMember(idx, 'phoneNumber', e.target.value)} />
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
                {teamMembers.length === 0 && (
                  <div className="col-span-full py-12 border-4 border-dashed border-gray-50 rounded-[2.5rem] flex flex-col items-center justify-center text-gray-300">
                    <Users className="w-12 h-12 mb-3 opacity-20" />
                    <p className="text-[10px] font-black uppercase tracking-widest">No team members registered yet</p>
                  </div>
                )}
              </div>
            </section>
          )}
        </form>

        <div className="p-10 border-t border-gray-100 bg-gray-50/50 flex justify-end items-center gap-6">
          <button type="button" onClick={onClose} className="text-xs font-black text-gray-400 uppercase tracking-widest hover:text-gray-600 transition-colors">Cancel Session</button>
          <button onClick={handleSubmit} disabled={isLoading} className="bg-gray-900 hover:bg-black text-white px-12 py-5 rounded-[2rem] font-black shadow-2xl shadow-gray-300 flex items-center transition-all disabled:opacity-50 text-xs uppercase tracking-[0.2em]">
            {isLoading ? <Loader2 className="w-5 h-5 animate-spin mr-3" /> : <><Rocket className="w-5 h-5 mr-3 text-primary stroke-[3px]" /> Deploy Onboarding</>}
          </button>
        </div>
      </div>
    </div>
  );
};
