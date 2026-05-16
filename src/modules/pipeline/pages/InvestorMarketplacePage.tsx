import React, { useState } from 'react';
import { useMarketplace } from '../hooks/useMarketplace';
import { Search, Filter, TrendingUp, Users, DollarSign, Bookmark, ArrowRight, ShieldCheck, Star } from 'lucide-react';

const IP_STATUSES = ['DRAFT', 'FILED', 'PUBLISHED', 'GRANTED', 'EXPIRED'];
const INDUSTRIES = ['AgriTech', 'HealthTech', 'FinTech', 'CleanTech', 'EdTech', 'Other'];

export const InvestorMarketplacePage: React.FC = () => {
  const [filters, setFilters] = useState({
    industry: '',
    minRevenue: '',
    minGrowth: '',
    ipStatus: '',
    minTrl: ''
  });

  const { marketplace, recommendations, saved, isLoading, save, unsave, expressInterest } = useMarketplace(filters);

  const isSaved = (id: string) => saved.some(s => s.id === id);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Innovation Marketplace</h1>
        <p className="text-gray-500 mt-1">Discover high-potential university research and commercial ventures</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Filters Sidebar */}
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
            <div className="flex items-center gap-2 mb-6">
              <Filter className="w-5 h-5 text-primary" />
              <h3 className="font-bold text-gray-900">Market Filters</h3>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Industry</label>
                <select 
                  value={filters.industry}
                  onChange={e => setFilters({...filters, industry: e.target.value})}
                  className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/20"
                >
                  <option value="">All Industries</option>
                  {INDUSTRIES.map(i => <option key={i} value={i}>{i}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Min Revenue ($)</label>
                <input 
                  type="number"
                  placeholder="e.g. 1000"
                  value={filters.minRevenue}
                  onChange={e => setFilters({...filters, minRevenue: e.target.value})}
                  className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Min Growth (%)</label>
                <input 
                  type="number"
                  placeholder="e.g. 20"
                  value={filters.minGrowth}
                  onChange={e => setFilters({...filters, minGrowth: e.target.value})}
                  className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">IP Status</label>
                <select 
                  value={filters.ipStatus}
                  onChange={e => setFilters({...filters, ipStatus: e.target.value})}
                  className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/20"
                >
                  <option value="">Any Status</option>
                  {IP_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
            </div>
          </div>

          {/* Recommendations Card */}
          <div className="bg-primary p-6 rounded-2xl shadow-xl shadow-primary/20 text-white">
            <div className="flex items-center gap-2 mb-4">
              <Star className="w-5 h-5 fill-white text-white" />
              <h3 className="font-bold">Smart Matches</h3>
            </div>
            <p className="text-xs text-white/80 mb-6 leading-relaxed text-balance">
              Based on your investor profile, we recommend these high-growth innovations.
            </p>
            <div className="space-y-4">
              {recommendations.map(rec => (
                <div key={rec.id} className="p-3 bg-white/10 rounded-xl border border-white/10 hover:bg-white/20 transition-all cursor-pointer">
                  <p className="text-xs font-bold truncate">{rec.title}</p>
                  <div className="flex items-center justify-between mt-1">
                    <span className="text-[10px] text-white/60">{rec.sector}</span>
                    <ArrowRight className="w-3 h-3 text-white/60" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Marketplace Grid */}
        <div className="lg:col-span-3 space-y-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input 
                type="text" 
                placeholder="Search innovations, keywords, or researchers..." 
                className="w-full pl-12 pr-6 py-4 bg-white rounded-2xl border border-gray-100 shadow-sm outline-none focus:ring-2 focus:ring-primary/20 transition-all"
              />
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-500 font-medium">
              <span>{marketplace.length} innovations found</span>
            </div>
          </div>

          {isLoading ? (
            <div className="h-64 flex items-center justify-center text-gray-400 italic">Aggregating marketplace data...</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {marketplace.map((inn) => (
                <div key={inn.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden hover:shadow-xl hover:shadow-gray-200/20 transition-all group">
                  <div className="p-6">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <span className="text-[10px] font-black text-primary uppercase tracking-widest bg-blue-50 px-2 py-1 rounded-md mb-2 inline-block">
                          {inn.sector}
                        </span>
                        <h3 className="text-lg font-bold text-gray-900 group-hover:text-primary transition-colors">{inn.title}</h3>
                      </div>
                      <button 
                        onClick={() => isSaved(inn.id) ? unsave(inn.id) : save(inn.id)}
                        className={`p-2 rounded-xl border transition-all ${isSaved(inn.id) ? 'bg-amber-50 border-amber-200 text-amber-500' : 'bg-white border-gray-100 text-gray-400 hover:border-amber-200 hover:text-amber-500'}`}
                      >
                        <Bookmark className={`w-5 h-5 ${isSaved(inn.id) ? 'fill-amber-500' : ''}`} />
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-4 mb-6">
                      <div className="p-3 bg-gray-50 rounded-xl border border-gray-100">
                        <div className="flex items-center gap-2 mb-1">
                          <DollarSign className="w-3.5 h-3.5 text-green-600" />
                          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Revenue</span>
                        </div>
                        <p className="text-sm font-black text-gray-900">${inn.current_revenue.toLocaleString()}</p>
                      </div>
                      <div className="p-3 bg-gray-50 rounded-xl border border-gray-100">
                        <div className="flex items-center gap-2 mb-1">
                          <TrendingUp className="w-3.5 h-3.5 text-blue-600" />
                          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Growth</span>
                        </div>
                        <p className="text-sm font-black text-gray-900">+{inn.current_growth}%</p>
                      </div>
                      <div className="p-3 bg-gray-50 rounded-xl border border-gray-100">
                        <div className="flex items-center gap-2 mb-1">
                          <Users className="w-3.5 h-3.5 text-purple-600" />
                          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Users</span>
                        </div>
                        <p className="text-sm font-black text-gray-900">{inn.current_users.toLocaleString()}</p>
                      </div>
                      <div className="p-3 bg-gray-50 rounded-xl border border-gray-100">
                        <div className="flex items-center gap-2 mb-1">
                          <ShieldCheck className="w-3.5 h-3.5 text-amber-600" />
                          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">IP Status</span>
                        </div>
                        <p className="text-sm font-black text-gray-900">{inn.current_ip_status}</p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-6 border-t border-gray-50">
                      <div className="flex flex-col">
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Impact Score</span>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <div className="h-2 w-16 bg-gray-100 rounded-full overflow-hidden">
                            <div className="h-full bg-primary" style={{ width: `${Math.min(inn.impact_score / 10, 100)}%` }} />
                          </div>
                          <span className="text-xs font-black text-primary">{Math.round(inn.impact_score)}</span>
                        </div>
                      </div>
                      <button 
                        onClick={() => expressInterest(inn.id)}
                        className="bg-primary text-white px-6 py-2.5 rounded-xl font-bold text-xs shadow-lg shadow-primary/20 hover:bg-blue-600 transition-all uppercase tracking-widest"
                      >
                        Express Interest
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
