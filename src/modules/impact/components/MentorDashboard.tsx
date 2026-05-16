import React, { useState } from 'react';
import type { Innovation } from '../../../shared/types/domain';
import { Beaker, ListChecks, MessageSquare, AlertCircle, Send, Layout } from 'lucide-react';

export const MentorDashboard: React.FC<{ innovations: Innovation[] }> = ({ innovations }) => {
  const [activeInn, setActiveInn] = useState<Innovation | null>(null);
  const [score, setScore] = useState(5);
  const [comment, setComment] = useState('');

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
          <div className="w-10 h-10 bg-amber-50 rounded-xl flex items-center justify-center text-amber-600 mb-4">
            <ListChecks className="w-6 h-6" />
          </div>
          <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Active Review</p>
          <h3 className="text-3xl font-black text-gray-900 mt-1">{innovations.length}</h3>
          <p className="text-xs text-gray-500 mt-2 font-bold uppercase tracking-tighter">Assigned Innovations</p>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
          <div className="w-10 h-10 bg-red-50 rounded-xl flex items-center justify-center text-red-600 mb-4">
            <AlertCircle className="w-6 h-6" />
          </div>
          <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Critical Action</p>
          <h3 className="text-3xl font-black text-gray-900 mt-1">
            {innovations.filter(i => i.trlLevel === 4 && i.prototypeTestStatus === 'PENDING').length}
          </h3>
          <p className="text-xs text-gray-500 mt-2 font-bold uppercase tracking-tighter">Pending Validations</p>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
          <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center text-primary mb-4">
            <MessageSquare className="w-6 h-6" />
          </div>
          <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Feedback Loop</p>
          <h3 className="text-3xl font-black text-gray-900 mt-1">84%</h3>
          <p className="text-xs text-gray-500 mt-2 font-bold uppercase tracking-tighter">Engagement Rate</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Review List */}
        <div className="lg:col-span-2 bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-8 py-6 border-b border-gray-50 flex justify-between items-center bg-gray-50/30">
            <h2 className="font-black text-gray-900 uppercase tracking-tight text-sm flex items-center">
              <Layout className="w-4 h-4 mr-2 text-primary" /> Evaluation Queue
            </h2>
          </div>
          <div className="divide-y divide-gray-50">
            {innovations.length === 0 ? (
              <div className="p-20 text-center text-gray-400 font-bold uppercase tracking-widest text-xs italic">No active assignments.</div>
            ) : innovations.map((inn) => (
              <div 
                key={inn.id} 
                onClick={() => setActiveInn(inn)}
                className={`p-8 cursor-pointer transition-all ${activeInn?.id === inn.id ? 'bg-primary/5 ring-2 ring-inset ring-primary/20' : 'hover:bg-gray-50/30'}`}
              >
                <div className="flex justify-between items-center">
                  <div className="flex items-center">
                    <div className="w-12 h-12 rounded-2xl bg-gray-100 flex items-center justify-center text-gray-400 mr-4 font-black">
                      <Beaker className="w-6 h-6" />
                    </div>
                    <div>
                      <h4 className="font-black text-gray-900 text-lg">{inn.title}</h4>
                      <p className="text-xs text-gray-500 font-bold uppercase tracking-wider">Stage {inn.trlLevel} • Sector: {inn.sector}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    {inn.trlLevel === 4 && (
                      <span className="px-3 py-1 bg-red-50 text-red-600 text-[10px] font-black rounded-lg uppercase border border-red-100">GATEKEEPER</span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Quick Scoring Form */}
        <div className="space-y-6">
          {activeInn ? (
            <div className="bg-gray-900 p-8 rounded-[2rem] text-white shadow-2xl sticky top-24">
              <h3 className="text-xl font-black mb-2">{activeInn.title}</h3>
              <p className="text-xs text-gray-400 font-bold uppercase tracking-[0.2em] mb-8 italic text-primary">Viability Scoring</p>
              
              <div className="space-y-8">
                <div>
                  <div className="flex justify-between mb-4">
                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Technical Merit</label>
                    <span className="text-primary font-black">{score}/10</span>
                  </div>
                  <input 
                    type="range" min="1" max="10" 
                    value={score} 
                    onChange={(e) => setScore(parseInt(e.target.value))}
                    className="w-full h-1.5 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-primary" 
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-black uppercase tracking-widest text-gray-400 mb-4">Mentor Evaluation</label>
                  <textarea 
                    rows={4}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    className="w-full bg-gray-800 border-none rounded-2xl p-4 text-sm text-gray-200 focus:ring-2 focus:ring-primary/50 outline-none transition-all"
                    placeholder="Provide actionable feedback..."
                  />
                </div>

                <button className="w-full py-4 bg-primary hover:bg-blue-600 text-white font-black rounded-2xl flex items-center justify-center uppercase tracking-widest text-xs transition-all shadow-xl shadow-primary/20">
                  <Send className="w-4 h-4 mr-2" /> SUBMIT SCORE
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-gray-100 border-4 border-dashed border-gray-200 rounded-[2.5rem] p-12 text-center text-gray-400 h-[400px] flex flex-col items-center justify-center">
              <Beaker className="w-16 h-16 mb-4 opacity-10" />
              <p className="font-black uppercase tracking-widest text-[10px]">Select innovation to start scoring</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
