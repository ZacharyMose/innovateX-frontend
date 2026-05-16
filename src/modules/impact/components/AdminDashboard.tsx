import React, { useState, useMemo } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, Legend
} from 'recharts';
import type { ImpactDashboardData } from '../api/impactApi';
import { TrendingUp, Users, Rocket, ShieldCheck, Database, Loader2, Filter, GraduationCap, PlusCircle, CheckCircle } from 'lucide-react';
import { useInnovations } from '../../pipeline/hooks/useInnovations';
import { useUsers } from '../../auth/hooks/useUsers';
import { useRecordImpact } from '../hooks/useImpact';
import { MMUST_SCHOOLS } from '../../pipeline/components/CreateInnovationForm';

const COLORS = ['#0070f3', '#10b981', '#f59e0b', '#8b5cf6', '#ef4444', '#ec4899', '#f97316', '#06b6d4', '#84cc16'];

export const AdminDashboard: React.FC<{ data: ImpactDashboardData }> = ({ data }) => {
  const [selectedSchool, setSelectedSchool] = useState<string>('');
  const { innovations, isLoading: loadingInns } = useInnovations(selectedSchool || undefined);
  const { data: users, isLoading: loadingUsers, isError } = useUsers();

  // Impact Form State
  const [impactForm, setImpactForm] = useState({
    innovationId: '',
    metricType: 'REVENUE_GENERATED' as any,
    metricValue: ''
  });
  const { mutate: recordImpact, isPending: recording } = useRecordImpact();

  const handleRecordImpact = (e: React.FormEvent) => {
    e.preventDefault();
    if (!impactForm.innovationId || !impactForm.metricValue) return;
    
    recordImpact({
      innovationId: impactForm.innovationId,
      metricType: impactForm.metricType,
      metricValue: parseFloat(impactForm.metricValue)
    }, {
      onSuccess: () => {
        setImpactForm({ ...impactForm, metricValue: '' });
        alert('Impact metric recorded successfully!');
      }
    });
  };

  const commercializedInns = useMemo(() => 
    innovations.filter(i => i.trlLevel >= 8),
  [innovations]);

  const schoolStats = useMemo(() => {
    const stats = MMUST_SCHOOLS.map(school => {
      const schoolInns = innovations.filter(i => i.school === school);
      return {
        name: school,
        count: schoolInns.length,
        avgTrl: schoolInns.length > 0 
          ? schoolInns.reduce((acc, i) => acc + i.trlLevel, 0) / schoolInns.length 
          : 0
      };
    }).sort((a, b) => b.count - a.count);
    return stats;
  }, [innovations]);

  return (
    <div className="space-y-8">
      {/* 🔍 Global Filters & 📝 Record Impact */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        <div className="xl:col-span-2 bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gray-900 rounded-xl flex items-center justify-center text-white">
              <Filter className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-black text-gray-900 uppercase tracking-tight text-sm">Institutional Filters</h2>
              <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Scope: {selectedSchool || 'Global University Network'}</p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <GraduationCap className="w-4 h-4 text-gray-400" />
            <select 
              value={selectedSchool}
              onChange={(e) => setSelectedSchool(e.target.value)}
              className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-xs font-black uppercase tracking-widest outline-none focus:ring-2 focus:ring-primary/20 transition-all"
            >
              <option value="">All Schools (Global)</option>
              {MMUST_SCHOOLS.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
        </div>

        <div className="bg-primary p-6 rounded-3xl shadow-xl shadow-primary/20 text-white">
          <form onSubmit={handleRecordImpact} className="space-y-4">
            <div className="flex items-center gap-2 mb-2">
              <PlusCircle className="w-5 h-5" />
              <h3 className="font-black text-xs uppercase tracking-widest">Log Market Impact</h3>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <select 
                required
                value={impactForm.innovationId}
                onChange={e => setImpactForm({...impactForm, innovationId: e.target.value})}
                className="col-span-2 bg-white/10 border border-white/20 rounded-xl px-3 py-2 text-[10px] font-bold uppercase outline-none focus:bg-white/20 transition-all text-white placeholder-white/50"
              >
                <option value="" className="text-gray-900">Select Innovation...</option>
                {commercializedInns.map(inn => (
                  <option key={inn.id} value={inn.id} className="text-gray-900">{inn.title}</option>
                ))}
              </select>
              <select 
                value={impactForm.metricType}
                onChange={e => setImpactForm({...impactForm, metricType: e.target.value as any})}
                className="bg-white/10 border border-white/20 rounded-xl px-3 py-2 text-[10px] font-bold uppercase outline-none focus:bg-white/20 transition-all text-white"
              >
                <option value="REVENUE_GENERATED" className="text-gray-900">Revenue ($)</option>
                <option value="JOBS_CREATED" className="text-gray-900">Jobs Created</option>
                <option value="FUNDING_SECURED" className="text-gray-900">Funding ($)</option>
                <option value="STARTUPS_FORMED" className="text-gray-900">Startups</option>
              </select>
              <input 
                type="number"
                required
                placeholder="Value"
                value={impactForm.metricValue}
                onChange={e => setImpactForm({...impactForm, metricValue: e.target.value})}
                className="bg-white/10 border border-white/20 rounded-xl px-3 py-2 text-[10px] font-bold uppercase outline-none focus:bg-white/20 transition-all text-white placeholder-white/60"
              />
            </div>
            <button 
              disabled={recording || !impactForm.innovationId}
              className="w-full py-2 bg-white text-primary rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-blue-50 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {recording ? <Loader2 className="w-3 h-3 animate-spin" /> : <CheckCircle className="w-3 h-3" />}
              Save Impact Metric
            </button>
          </form>
        </div>
      </div>

      {/* 🚀 Institutional KPI Matrix */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm hover:shadow-xl hover:shadow-gray-200/20 transition-all">
          <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center text-primary mb-4">
            <Rocket className="w-7 h-7" />
          </div>
          <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Global Pipeline</p>
          <h3 className="text-3xl font-black text-gray-900 mt-1 flex items-center gap-2">
            {loadingInns ? <Loader2 className="w-6 h-6 animate-spin text-primary" /> : innovations.length}
          </h3>
          <p className="text-xs text-gray-500 mt-2 font-bold uppercase tracking-tighter">Total Innovations</p>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm hover:shadow-xl hover:shadow-gray-200/20 transition-all">
          <div className="w-12 h-12 bg-green-50 rounded-2xl flex items-center justify-center text-green-600 mb-4">
            <Users className="w-7 h-7" />
          </div>
          <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Network Size</p>
          <h3 className="text-3xl font-black text-gray-900 mt-1 flex items-center gap-2">
            {loadingUsers ? <Loader2 className="w-6 h-6 animate-spin text-green-600" /> : 
             isError ? <span className="text-xs text-red-500 font-bold uppercase tracking-tighter">Access Denied</span> : 
             (users?.length || 0)}
          </h3>
          <p className="text-xs text-gray-500 mt-2 font-bold uppercase tracking-tighter">Registered Users</p>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm hover:shadow-xl hover:shadow-gray-200/20 transition-all">
          <div className="w-12 h-12 bg-amber-50 rounded-2xl flex items-center justify-center text-amber-600 mb-4">
            <ShieldCheck className="w-7 h-7" />
          </div>
          <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Legal Assets</p>
          <h3 className="text-3xl font-black text-gray-900 mt-1">{data.topInnovations.length}</h3>
          <p className="text-xs text-gray-500 mt-2 font-bold uppercase tracking-tighter">Active Patents</p>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm hover:shadow-xl hover:shadow-gray-200/20 transition-all">
          <div className="w-12 h-12 bg-purple-50 rounded-2xl flex items-center justify-center text-purple-600 mb-4">
            <TrendingUp className="w-7 h-7" />
          </div>
          <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Market Pull</p>
          <h3 className="text-3xl font-black text-gray-900 mt-1">{data.commercializationRate.toFixed(1)}%</h3>
          <p className="text-xs text-gray-500 mt-2 font-bold uppercase tracking-tighter">Comm. Rate</p>
        </div>
      </div>

      {/* 🛠️ Global Innovation Pipeline */}
      <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-8 py-6 border-b border-gray-50 flex justify-between items-center bg-gray-50/30">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-white">
              <Rocket className="w-4 h-4" />
            </div>
            <h2 className="font-black text-gray-900 tracking-tight uppercase text-sm">Global Innovation Pipeline</h2>
          </div>
          <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{innovations.length} Active Projects</span>
        </div>
        <div className="divide-y divide-gray-50">
          {innovations.slice(0, 5).map((inn) => (
            <div key={inn.id} className="p-6 flex items-center justify-between hover:bg-gray-50/50 transition-colors group">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center text-gray-400 group-hover:bg-primary/10 group-hover:text-primary transition-all">
                  <Database className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-gray-900">{inn.title}</h4>
                  <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">{inn.sector} • TRL {inn.trlLevel}</p>
                </div>
              </div>
              <div className="flex items-center gap-6">
                <div className="hidden md:block">
                  <div className="w-32 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <div className="h-full bg-primary" style={{ width: `${(inn.trlLevel / 9) * 100}%` }} />
                  </div>
                </div>
                <div className="p-2">
                  <TrendingUp className="w-4 h-4 text-gray-400" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* 📊 TRL Distribution (Institutional Level) */}
        <div className="bg-white p-8 rounded-[2rem] border border-gray-100 shadow-sm">
          <h3 className="text-sm font-black text-gray-900 uppercase tracking-[0.2em] mb-8">TRL Progression Funnel</h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.trlFunnel}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                <XAxis dataKey="trl_level" axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeight: 900, fill: '#9ca3af'}} />
                <YAxis axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeight: 900, fill: '#9ca3af'}} />
                <Tooltip 
                  cursor={{fill: '#f9fafb'}}
                  contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)'}}
                />
                <Bar dataKey="count" fill="#0070f3" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 🏢 Departmental Performance */}
        <div className="bg-white p-8 rounded-[2rem] border border-gray-100 shadow-sm">
          <h3 className="text-sm font-black text-gray-900 uppercase tracking-[0.2em] mb-8">Departmental Performance</h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data.sectorPerformance}
                  cx="50%"
                  cy="50%"
                  innerRadius={70}
                  outerRadius={110}
                  paddingAngle={8}
                  dataKey="total_impact"
                  nameKey="sector"
                >
                  {data.sectorPerformance.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)'}}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* 🏫 School Innovation Index */}
      <div className="bg-white p-8 rounded-[2rem] border border-gray-100 shadow-sm">
        <h3 className="text-sm font-black text-gray-900 uppercase tracking-[0.2em] mb-8 flex items-center gap-2">
          <GraduationCap className="w-5 h-5 text-primary" />
          MMUST School Innovation Index
        </h3>
        <div className="h-[400px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={schoolStats} layout="vertical" margin={{ left: 100 }}>
              <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#f3f4f6" />
              <XAxis type="number" axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeight: 900, fill: '#9ca3af'}} />
              <YAxis 
                type="category" 
                dataKey="name" 
                axisLine={false} 
                tickLine={false} 
                width={150}
                tick={{fontSize: 10, fontWeight: 900, fill: '#374151'}} 
              />
              <Tooltip 
                cursor={{fill: '#f9fafb'}}
                contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)'}}
              />
              <Legend iconType="circle" />
              <Bar name="Number of Innovations" dataKey="count" fill="#0070f3" radius={[0, 8, 8, 0]} barSize={20} />
              <Bar name="Avg TRL Level" dataKey="avgTrl" fill="#10b981" radius={[0, 8, 8, 0]} barSize={20} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* 📁 Global Innovation Repository */}
        <div className="lg:col-span-2 bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-8 py-6 border-b border-gray-50 flex justify-between items-center bg-gray-50/30">
            <div className="flex items-center gap-3">
              <Database className="w-5 h-5 text-primary" />
              <h2 className="font-black text-gray-900 uppercase tracking-tight text-sm">Institutional Innovation Repository</h2>
            </div>
            <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{innovations.length} Active Records</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-gray-50/20">
                  <th className="px-8 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Innovation</th>
                  <th className="px-8 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Lead Researcher</th>
                  <th className="px-8 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {innovations.map((inn) => (
                  <tr key={inn.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-8 py-5">
                      <p className="font-bold text-gray-900">{inn.title}</p>
                      <p className="text-[10px] text-gray-400 font-bold uppercase tracking-tighter">TRL Stage {inn.trlLevel} • {inn.sector} • {inn.school}</p>
                    </td>
                    <td className="px-8 py-5">
                      <span className="text-xs font-bold text-gray-600">ID: {inn.primaryResearcherId.substring(0, 8)}</span>
                    </td>
                    <td className="px-8 py-5">
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-[10px] font-black bg-blue-50 text-blue-600 uppercase">
                        {inn.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* ⚖️ Legal Action Queue */}
        <div className="bg-gray-900 rounded-[2rem] border border-gray-800 shadow-xl overflow-hidden flex flex-col">
          <div className="px-8 py-6 border-b border-gray-800 flex justify-between items-center bg-white/5 text-white">
            <div className="flex items-center gap-3">
              <ShieldCheck className="w-5 h-5 text-primary" />
              <h2 className="font-black uppercase tracking-tight text-sm">Legal Action Queue</h2>
            </div>
          </div>
          <div className="flex-1 p-6 space-y-4">
            {innovations.filter(i => i.trlLevel === 5).length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-gray-500 italic text-xs text-center p-8">
                No innovations awaiting legal review.
              </div>
            ) : innovations.filter(i => i.trlLevel === 5).map((inn) => (
              <div key={inn.id} className="p-4 bg-white/5 rounded-2xl border border-white/5 hover:bg-white/10 transition-all group">
                <div className="flex justify-between items-start mb-3">
                  <h4 className="text-xs font-black text-white leading-tight pr-4">{inn.title}</h4>
                  <span className="shrink-0 px-2 py-0.5 bg-amber-500/20 text-amber-400 rounded text-[8px] font-black uppercase border border-amber-500/30">PENDING IDF</span>
                </div>
                <button 
                  onClick={() => window.location.href = '/ip'}
                  className="w-full py-2 bg-primary hover:bg-blue-600 text-white text-[8px] font-black uppercase tracking-widest rounded-lg transition-all"
                >
                  Inspect & Review
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
