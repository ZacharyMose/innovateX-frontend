import React, { useState } from 'react';
import { useInnovations } from '../../pipeline/hooks/useInnovations';
import { useCommercialization } from '../hooks/useCommercialization';
import { useAuthStore } from '../../../shared/lib/authStore';
import { Handshake, DollarSign, Briefcase, Loader2, CheckCircle } from 'lucide-react';

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}

export const CommercializationPage: React.FC = () => {
  const user = useAuthStore(state => state.user);
  const { innovations } = useInnovations(undefined);
  const [selectedInnId, setSelectedInnId] = useState<string | null>(null);
  const { deals, isLoading: loadingDeals, approveDeal } = useCommercialization(selectedInnId || undefined);

  const selectedInn = innovations.find(i => i.id === selectedInnId);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Commercialization Hub</h1>
        <p className="text-gray-500 mt-1">Convert protected research into market-ready ventures and licensing deals</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Select Innovation to View Deals</label>
            <select 
              className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-primary/20 font-medium"
              value={selectedInnId || ''}
              onChange={(e) => setSelectedInnId(e.target.value)}
            >
              <option value="">Choose an innovation...</option>
              {innovations.map(inn => (
                <option key={inn.id} value={inn.id}>{inn.title}</option>
              ))}
            </select>
          </div>

          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-50">
              <h2 className="font-bold text-gray-900 text-lg">Commercialization Deals</h2>
            </div>
            <div className="divide-y divide-gray-50">
              {loadingDeals ? (
                <div className="p-12 text-center text-gray-400"><Loader2 className="w-6 h-6 animate-spin mx-auto mb-2" /> Loading deals...</div>
              ) : !selectedInnId ? (
                <div className="p-12 text-center text-gray-400 font-medium italic">Select an innovation to see deal progress.</div>
              ) : deals.length === 0 ? (
                <div className="p-16 text-center">
                  <Handshake className="w-12 h-12 text-gray-200 mx-auto mb-4" />
                  <p className="text-gray-500 font-medium">No deals for this innovation yet.</p>
                  <button className="mt-4 text-primary font-bold text-sm hover:underline">Initiate New Deal</button>
                </div>
              ) : deals.map((deal) => (
                <div key={deal.id} className="p-6 hover:bg-gray-50/50 transition-colors">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center">
                      <div className="w-10 h-10 bg-purple-50 rounded-xl flex items-center justify-center text-purple-600 mr-4">
                        <Briefcase className="w-6 h-6" />
                      </div>
                      <div>
                        <h3 className="font-bold text-gray-900">{deal.partnerName}</h3>
                        <p className="text-xs text-gray-500 font-medium uppercase tracking-wider">{deal.dealType}</p>
                      </div>
                    </div>
                    <span className={cn(
                      "px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider",
                      deal.status === 'APPROVED' ? "bg-green-50 text-green-600" : "bg-orange-50 text-orange-600"
                    )}>
                      {deal.status}
                    </span>
                  </div>

                  {user?.role === 'ADMIN' && deal.status !== 'APPROVED' && (
                    <button 
                      onClick={() => approveDeal(deal.id)}
                      className="mb-4 w-full py-2 bg-green-600 hover:bg-green-700 text-white text-[10px] font-bold rounded-lg transition-colors flex items-center justify-center uppercase tracking-wider"
                    >
                      <CheckCircle className="w-3.5 h-3.5 mr-2" /> Approve This Deal
                    </button>
                  )}
                  
                  <div className="grid grid-cols-3 gap-4">
                    <div className="bg-gray-50 p-3 rounded-xl">
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Revenue Share</p>
                      <p className="text-sm font-bold text-gray-700">{deal.revenueShare ? `${deal.revenueShare}%` : 'N/A'}</p>
                    </div>
                    <div className="bg-gray-50 p-3 rounded-xl">
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Equity</p>
                      <p className="text-sm font-bold text-gray-700">{deal.equityPercentage ? `${deal.equityPercentage}%` : 'N/A'}</p>
                    </div>
                    <div className="bg-gray-50 p-3 rounded-xl">
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Funding</p>
                      <p className="text-sm font-bold text-gray-700">{deal.fundingAmount ? `$${deal.fundingAmount.toLocaleString()}` : 'N/A'}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
            <h3 className="font-bold text-gray-900 mb-4">Market Readiness</h3>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-[10px] font-bold text-gray-400 uppercase mb-1.5">
                  <span>TRL Evaluation</span>
                  <span className="text-primary">{selectedInn ? (selectedInn.trlLevel / 9 * 100).toFixed(0) : 0}%</span>
                </div>
                <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                  <div className="h-full bg-primary" style={{ width: `${selectedInn ? (selectedInn.trlLevel / 9 * 100) : 0}%` }} />
                </div>
              </div>
              <p className="text-xs text-gray-500 leading-relaxed italic">
                Only innovations at **TRL 7 or higher** are typically eligible for full commercial licensing.
              </p>
            </div>
          </div>

          <div className="bg-purple-600 p-6 rounded-2xl shadow-lg shadow-purple-200 text-white">
            <DollarSign className="w-8 h-8 mb-4 opacity-80" />
            <h3 className="font-bold text-lg mb-2">Revenue Tracking</h3>
            <p className="text-white/80 text-sm mb-6 leading-relaxed">
              Automated tracking of royalty payments and equity growth for licensed research.
            </p>
            <button className="w-full py-3 bg-white text-purple-600 font-bold rounded-xl text-sm hover:bg-purple-50 transition-colors">
              Open Data Room
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
