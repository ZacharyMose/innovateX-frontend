import React, { useState } from 'react';
import type { Innovation } from '../../../shared/types/domain';
import { Search, Filter, Heart, ArrowUpDown, Rocket, Database, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export const InvestorDashboard: React.FC<{ innovations: Innovation[] }> = ({ innovations }) => {
  const [searchTerm, setSearchBase] = useState('');
  const [sectorFilter, setSectorFilter] = useState('ALL');

  const filtered = innovations.filter(inn => {
    const matchesSearch = inn.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         inn.sector.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSector = sectorFilter === 'ALL' || inn.sector === sectorFilter;
    return matchesSearch && matchesSector;
  });

  const sectors = ['ALL', ...new Set(innovations.map(i => i.sector))];

  return (
    <div className="space-y-8">
      {/* Search & Filter Bar */}
      <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex flex-col md:flex-row gap-6 items-center justify-between">
        <div className="relative w-full md:w-96">
          <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
          <input 
            type="text" 
            placeholder="Search high-potential research..." 
            value={searchTerm}
            onChange={(e) => setSearchBase(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-gray-50 border-none rounded-2xl text-sm outline-none ring-1 ring-inset ring-gray-100 focus:ring-2 focus:ring-primary/20 transition-all font-medium"
          />
        </div>
        <div className="flex items-center gap-4 w-full md:w-auto">
          <div className="flex items-center gap-2 bg-gray-50 px-4 py-2 rounded-2xl ring-1 ring-inset ring-gray-100">
            <Filter className="w-4 h-4 text-gray-400" />
            <select 
              value={sectorFilter}
              onChange={(e) => setSectorFilter(e.target.value)}
              className="bg-transparent border-none text-xs font-black uppercase outline-none text-gray-600 cursor-pointer"
            >
              {sectors.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <button className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-2xl text-[10px] font-black uppercase text-gray-500 hover:bg-gray-50 transition-all">
            <ArrowUpDown className="w-3 h-3" /> Sort: Stage
          </button>
        </div>
      </div>

      {/* 🚀 Market Innovation Pipeline */}
      <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-8 py-6 border-b border-gray-50 flex justify-between items-center bg-gray-50/30">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-white">
              <Rocket className="w-4 h-4" />
            </div>
            <h2 className="font-black text-gray-900 tracking-tight uppercase text-sm">Market Innovation Pipeline</h2>
          </div>
          <Link to="/marketplace" className="text-[10px] font-black text-primary uppercase tracking-[0.2em] hover:underline">Explore Full Marketplace</Link>
        </div>
        <div className="divide-y divide-gray-50">
          {filtered.slice(0, 5).map((inn) => (
            <div key={inn.id} className="p-6 flex items-center justify-between hover:bg-gray-50/50 transition-colors group">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center text-gray-400 group-hover:bg-primary/10 group-hover:text-primary transition-all">
                  <Database className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-gray-900">{inn.title}</h4>
                  <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">{inn.sector} • Market Ready (TRL {inn.trlLevel})</p>
                </div>
              </div>
              <div className="flex items-center gap-6">
                <div className="hidden md:block">
                  <div className="w-32 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <div className="h-full bg-primary" style={{ width: `${(inn.trlLevel / 9) * 100}%` }} />
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-gray-300 group-hover:text-primary transition-colors" />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {filtered.length === 0 ? (
          <div className="col-span-full py-20 text-center text-gray-400">
            <Search className="w-12 h-12 mx-auto mb-4 opacity-10" />
            <p className="font-bold uppercase tracking-widest text-xs">No innovations match your criteria</p>
          </div>
        ) : filtered.map((inn) => (
          <div key={inn.id} className="bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden hover:shadow-2xl hover:shadow-gray-200/50 transition-all group flex flex-col">
            <div className="p-8 flex-1 flex flex-col">
              <div className="flex justify-between items-start mb-6">
                <span className="px-3 py-1 bg-primary/5 text-primary rounded-xl text-[10px] font-black uppercase tracking-widest border border-primary/10">
                  {inn.sector}
                </span>
                <button className="text-gray-200 hover:text-red-500 transition-colors">
                  <Heart className="w-6 h-6 fill-current" />
                </button>
              </div>
              <h4 className="text-xl font-black text-gray-900 group-hover:text-primary transition-colors leading-tight mb-3">
                {inn.title}
              </h4>
              <p className="text-sm text-gray-500 font-medium line-clamp-3 leading-relaxed mb-8 flex-1">
                {inn.description || inn.problemStatement}
              </p>
              
              <div className="pt-6 border-t border-gray-50 flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Market Readiness</p>
                  <div className="flex items-center gap-2 mt-1">
                    <div className="w-20 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                      <div className="h-full bg-primary" style={{ width: `${(inn.trlLevel / 9) * 100}%` }} />
                    </div>
                    <span className="text-[10px] font-black text-gray-900 uppercase italic">TRL {inn.trlLevel}</span>
                  </div>
                </div>
                <button className="px-5 py-2.5 bg-gray-900 text-white text-[10px] font-black rounded-xl hover:bg-black transition-all shadow-lg shadow-gray-200 uppercase tracking-widest">
                  Invest
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
