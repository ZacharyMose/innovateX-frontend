import React, { useState } from 'react';
import { useInnovations } from '../hooks/useInnovations';
import { useAuthStore } from '../../../shared/lib/authStore';
import { TRLStepper } from '../components/TRLStepper';
import { ProjectSandbox } from '../components/ProjectSandbox';
import { Plus, ChevronLeft, Activity, Beaker, UserPlus } from 'lucide-react';
import { CreateInnovationForm } from '../components/CreateInnovationForm';

export const PipelinePage: React.FC = () => {
  const { innovations, isLoading, advanceStage, updatePrototypeStatus } = useInnovations(undefined);
  const user = useAuthStore((state) => state.user);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);

  const selectedInnovation = innovations.find(i => i.id === selectedId) as any;

  const handleAdvance = async (id: string) => {
    try {
      await advanceStage(id);
    } catch (err: any) {
      console.error("Advancement failed", err);
    }
  };

  // Innovators get the Full Sandbox view when an innovation is selected
  if (selectedInnovation) {
    return (
      <div className="space-y-6">
        <button 
          onClick={() => setSelectedId(null)}
          className="flex items-center text-sm font-bold text-gray-500 hover:text-primary transition-colors"
        >
          <ChevronLeft className="w-4 h-4 mr-1" /> BACK TO PIPELINE
        </button>
        <ProjectSandbox 
          innovation={selectedInnovation} 
          onAdvance={() => handleAdvance(selectedInnovation.id)} 
          canAdvance={
            (user?.role === 'ADMIN') || 
            (user?.role === 'INNOVATOR' && selectedInnovation.primaryResearcherId === user.id) ||
            (user?.role === 'MENTOR' && selectedInnovation.mentorId === user.id && selectedInnovation.trlLevel !== 4)
          }
        />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {isFormOpen && <CreateInnovationForm onClose={() => setIsFormOpen(false)} />}
      
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-black text-gray-900">Innovation Pipeline</h1>
          <p className="text-gray-500 mt-1 font-medium italic">Mission Control for research lifecycle management</p>
        </div>
        {user?.role === 'INNOVATOR' && (
          <button 
            onClick={() => setIsFormOpen(true)}
            className="bg-primary hover:bg-blue-600 text-white px-6 py-3 rounded-2xl font-black shadow-xl shadow-primary/20 transition-all flex items-center"
          >
            <Plus className="w-5 h-5 mr-2 stroke-[3px]" />
            DISCLOSE INNOVATION
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="px-8 py-6 border-b border-gray-50 flex justify-between items-center bg-gray-50/30">
              <h2 className="font-black text-gray-900 tracking-tight uppercase text-sm">Active Repository</h2>
            </div>
            <div className="divide-y divide-gray-50">
              {isLoading ? (
                <div className="p-20 text-center text-gray-400 font-bold animate-pulse uppercase tracking-widest text-xs">Syncing with Mission Control...</div>
              ) : innovations.length === 0 ? (
                <div className="p-20 text-center text-gray-400 font-medium">No active innovations in the pipeline.</div>
              ) : innovations.map((innovation) => (
                <div 
                  key={innovation.id} 
                  onClick={() => setSelectedId(innovation.id)}
                  className={`p-8 cursor-pointer transition-all ${selectedId === innovation.id ? 'bg-primary/5 ring-2 ring-inset ring-primary/20' : 'hover:bg-gray-50/50'}`}
                >
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="font-black text-xl text-gray-900 group-hover:text-primary transition-colors">{innovation.title}</h3>
                      <p className="text-xs text-gray-500 mt-1 font-bold uppercase tracking-wider">{innovation.sector} • {innovation.isTeam ? 'Team Project' : 'Individual'}</p>
                    </div>
                    <span className="px-3 py-1 bg-white border-2 border-gray-100 text-gray-900 rounded-xl text-[10px] font-black uppercase tracking-tighter shadow-sm">
                      STAGE {innovation.trlLevel}
                    </span>
                  </div>
                  <div className="flex items-center mt-6">
                    <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden mr-6">
                      <div className="h-full bg-primary transition-all duration-1000" style={{ width: `${(innovation.trlLevel / 9) * 100}%` }} />
                    </div>
                    <span className="text-[10px] font-black text-primary whitespace-nowrap uppercase tracking-widest">{innovation.status}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          {selectedInnovation ? (
            <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-xl sticky top-24">
              <h3 className="text-2xl font-black text-gray-900 mb-2">{selectedInnovation.title}</h3>
              <p className="text-sm text-gray-500 mb-10 leading-relaxed font-medium">{selectedInnovation.description}</p>
              
              <div className="space-y-10">
                <div>
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-6 text-center italic">Lifecycle Evaluation</p>
                  <TRLStepper 
                    currentLevel={selectedInnovation.trlLevel} 
                    canAdvance={
                      (user?.role === 'ADMIN') || 
                      (user?.role === 'INNOVATOR' && selectedInnovation.primaryResearcherId === user.id) ||
                      (user?.role === 'MENTOR' && selectedInnovation.mentorId === user.id && selectedInnovation.trlLevel !== 4)
                    }
                    onAdvance={() => handleAdvance(selectedInnovation.id)}
                  />
                </div>

                {user?.role === 'MENTOR' && selectedInnovation.trlLevel === 4 && (
                  <div className="p-6 bg-amber-50 rounded-2xl border border-amber-100 shadow-inner">
                    <h4 className="text-sm font-black text-amber-900 mb-2 flex items-center uppercase tracking-wider">
                      <Beaker className="w-4 h-4 mr-2" />
                      Gate Validation
                    </h4>
                    <p className="text-xs text-amber-700 mb-6 font-medium">Verify prototype testing success to unlock Stage 5 (IP & Patenting).</p>
                    <div className="flex gap-3">
                      <button 
                        onClick={() => updatePrototypeStatus({ id: selectedInnovation.id, status: 'SUCCESS' })}
                        className="flex-1 py-3 bg-green-600 text-white text-[10px] font-black rounded-xl shadow-lg shadow-green-200 uppercase"
                      >
                        VALIDATE SUCCESS
                      </button>
                      <button 
                        onClick={() => updatePrototypeStatus({ id: selectedInnovation.id, status: 'FAILED' })}
                        className="flex-1 py-3 bg-red-600 text-white text-[10px] font-black rounded-xl shadow-lg shadow-red-200 uppercase"
                      >
                        MARK FAILED
                      </button>
                    </div>
                  </div>
                )}

                {user?.role === 'ADMIN' && !selectedInnovation.mentorId && (
                  <button className="w-full py-4 bg-gray-900 hover:bg-black text-white font-black rounded-2xl flex items-center justify-center uppercase tracking-widest text-xs transition-all shadow-xl shadow-gray-200">
                    <UserPlus className="w-5 h-5 mr-3 stroke-[3px]" />
                    Assign Mentor
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="bg-gray-50 border-4 border-dashed border-gray-100 rounded-[2.5rem] p-16 text-center text-gray-300 h-[500px] flex flex-col items-center justify-center">
              <Activity className="w-20 h-20 mb-6 opacity-10" />
              <p className="font-black uppercase tracking-widest text-xs">Select innovation for command access</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
