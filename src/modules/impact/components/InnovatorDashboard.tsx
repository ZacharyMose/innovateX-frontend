import React from 'react';
import type { Innovation } from '../../../shared/types/domain';
import { Rocket, MessageSquare, TrendingUp, ChevronRight, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';

export const InnovatorDashboard: React.FC<{ innovations: Innovation[] }> = ({ innovations }) => {
  const avgTrl = innovations.length > 0 
    ? (innovations.reduce((acc, i) => acc + i.trlLevel, 0) / innovations.length).toFixed(1)
    : "0.0";

  return (
    <div className="space-y-8">
      {/* Personal KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center text-primary mb-4">
            <Rocket className="w-6 h-6" />
          </div>
          <p className="text-sm font-medium text-gray-500 uppercase tracking-wider">My Innovations</p>
          <h3 className="text-2xl font-bold text-gray-900 mt-1">{innovations.length}</h3>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <div className="w-10 h-10 bg-green-50 rounded-lg flex items-center justify-center text-green-600 mb-4">
            <TrendingUp className="w-6 h-6" />
          </div>
          <p className="text-sm font-medium text-gray-500 uppercase tracking-wider">Average TRL</p>
          <h3 className="text-2xl font-bold text-gray-900 mt-1">{avgTrl}</h3>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <div className="w-10 h-10 bg-purple-50 rounded-lg flex items-center justify-center text-purple-600 mb-4">
            <MessageSquare className="w-6 h-6" />
          </div>
          <p className="text-sm font-medium text-gray-500 uppercase tracking-wider">Active Mentorships</p>
          <h3 className="text-2xl font-bold text-gray-900 mt-1">
            {innovations.filter(i => i.mentorId).length}
          </h3>
        </div>
      </div>

      {/* Quick Access Innovation List */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-50 flex justify-between items-center">
          <h2 className="font-bold text-gray-900">My Innovation Pipeline</h2>
          <Link to="/pipeline" className="text-xs font-bold text-primary hover:underline uppercase">View Full Pipeline</Link>
        </div>
        <div className="divide-y divide-gray-50">
          {innovations.length === 0 ? (
            <div className="p-20 text-center flex flex-col items-center justify-center">
              <div className="w-16 h-16 bg-gray-50 rounded-2xl flex items-center justify-center text-gray-300 mb-4 border-2 border-dashed border-gray-200">
                <Rocket className="w-8 h-8" />
              </div>
              <h3 className="text-gray-900 font-bold mb-1">No innovations registered</h3>
              <p className="text-gray-500 text-sm mb-6 max-w-xs">Start your journey by disclosing your first research project to the university.</p>
              <Link 
                to="/pipeline" 
                className="bg-primary text-white px-6 py-2.5 rounded-xl font-bold text-sm shadow-lg shadow-primary/20 hover:bg-blue-600 transition-all flex items-center"
              >
                <Plus className="w-4 h-4 mr-2" /> DISCLOSE NOW
              </Link>
            </div>
          ) : innovations.slice(0, 5).map((inn) => (
            <div key={inn.id} className="p-6 flex items-center justify-between hover:bg-gray-50/30 transition-colors group">
              <div className="flex items-center">
                <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center text-gray-400 mr-4 group-hover:bg-primary/10 group-hover:text-primary transition-all">
                  <Rocket className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-gray-900">{inn.title}</h4>
                  <p className="text-xs text-gray-500 mt-0.5">Stage {inn.trlLevel} • {inn.status}</p>
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <div className="w-32 h-1.5 bg-gray-100 rounded-full overflow-hidden hidden sm:block">
                  <div className="h-full bg-primary" style={{ width: `${(inn.trlLevel / 9) * 100}%` }} />
                </div>
                <ChevronRight className="w-5 h-5 text-gray-300 group-hover:text-primary transition-colors" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
