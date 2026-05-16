import React from 'react';
import { 
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, Cell, PieChart, Pie
} from 'recharts';
import { Globe, Users, DollarSign, Rocket, Loader2, AlertCircle } from 'lucide-react';
import { useImpact } from '../hooks/useImpact';

const COLORS = ['#0070f3', '#10b981', '#f59e0b', '#8b5cf6', '#ef4444'];

export const ImpactPage: React.FC = () => {
  const { data, isLoading, isError } = useImpact();

  if (isLoading) {
    return (
      <div className="h-[60vh] flex flex-col items-center justify-center text-gray-500">
        <Loader2 className="w-10 h-10 animate-spin text-primary mb-4" />
        <p className="font-medium">Aggregating Impact Metrics...</p>
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="h-[60vh] flex flex-col items-center justify-center text-red-500">
        <AlertCircle className="w-10 h-10 mb-4" />
        <p className="font-medium">Failed to load analytics engine.</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Economic Impact</h1>
        <p className="text-gray-500 mt-1">Real-time visualization of commercialization success</p>
      </div>

      {/* Dynamic KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center mb-4">
            <Rocket className="w-7 h-7" />
          </div>
          <p className="text-sm font-bold text-gray-400 uppercase tracking-widest">Comm. Rate</p>
          <h3 className="text-3xl font-bold text-gray-900 mt-1">{data.commercializationRate.toFixed(1)}%</h3>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <div className="w-12 h-12 bg-green-50 text-green-600 rounded-xl flex items-center justify-center mb-4">
            <DollarSign className="w-7 h-7" />
          </div>
          <p className="text-sm font-bold text-gray-400 uppercase tracking-widest">Avg Time to Deal</p>
          <h3 className="text-3xl font-bold text-gray-900 mt-1">{Math.round(data.avgTimeToCommercializeDays)} Days</h3>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <div className="w-12 h-12 bg-purple-50 text-purple-600 rounded-xl flex items-center justify-center mb-4">
            <Users className="w-7 h-7" />
          </div>
          <p className="text-sm font-bold text-gray-400 uppercase tracking-widest">Top Innovations</p>
          <h3 className="text-3xl font-bold text-gray-900 mt-1">{data.topInnovations.length}</h3>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <div className="w-12 h-12 bg-amber-50 text-amber-600 rounded-xl flex items-center justify-center mb-4">
            <Globe className="w-7 h-7" />
          </div>
          <p className="text-sm font-bold text-gray-400 uppercase tracking-widest">Sectors Tracked</p>
          <h3 className="text-3xl font-bold text-gray-900 mt-1">{data.sectorPerformance.length}</h3>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* TRL Progression (Real Data) */}
        <div className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm">
          <h3 className="font-bold text-gray-900 text-lg mb-8">TRL Progression Funnel</h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.trlFunnel}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                <XAxis dataKey="trl_level" label={{ value: 'TRL Level', position: 'insideBottom', offset: -5 }} axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#9ca3af'}} />
                <YAxis axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#9ca3af'}} />
                <Tooltip 
                  cursor={{fill: '#f9fafb'}}
                  contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}}
                />
                <Bar dataKey="count" fill="#0070f3" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Sector Performance (Real Data) */}
        <div className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm">
          <h3 className="font-bold text-gray-900 text-lg mb-8">Impact by Sector</h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data.sectorPerformance}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="total_impact"
                  nameKey="sector"
                >
                  {data.sectorPerformance.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Top Performing Innovations (Real Data) */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-gray-50">
          <h3 className="font-bold text-gray-900">Leaderboard: Top Impact Innovations</h3>
        </div>
        <div className="divide-y divide-gray-50">
          {data.topInnovations.length === 0 ? (
            <div className="p-12 text-center text-gray-400">No impact data logged yet.</div>
          ) : data.topInnovations.map((inn, i) => (
            <div key={i} className="px-6 py-4 flex items-center justify-between hover:bg-gray-50/50 transition-colors">
              <div className="flex items-center">
                <div className={`w-8 h-8 rounded-full ${i === 0 ? 'bg-amber-100 text-amber-600' : 'bg-blue-50 text-blue-600'} flex items-center justify-center mr-4 font-bold text-xs`}>
                  #{i + 1}
                </div>
                <div>
                  <p className="text-sm font-bold text-gray-900">{inn.title}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm font-bold text-primary">Score: {inn.total_impact}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
