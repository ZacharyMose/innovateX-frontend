import React from 'react';
import { useAuthStore } from '../../../shared/lib/authStore';
import { useImpact } from '../hooks/useImpact';
import { useInnovations } from '../../pipeline/hooks/useInnovations';
import { AdminDashboard } from '../components/AdminDashboard';
import { InnovatorDashboard } from '../components/InnovatorDashboard';
import { MentorDashboard } from '../components/MentorDashboard';
import { InvestorDashboard } from '../components/InvestorDashboard';
import { Loader2 } from 'lucide-react';

export const DashboardPage: React.FC = () => {
  const user = useAuthStore((state) => state.user);
  const { data: impactData, isLoading: loadingImpact } = useImpact();
  const { innovations, isLoading: loadingInnovations } = useInnovations(undefined);

  const isLoading = loadingImpact || loadingInnovations;

  if (isLoading) {
    return (
      <div className="h-[60vh] flex flex-col items-center justify-center text-gray-500">
        <Loader2 className="w-10 h-10 animate-spin text-primary mb-4" />
        <p className="font-medium italic">Establishing connection to Command Center...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-2">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 capitalize">
            {user?.role?.toLowerCase().replace('_', ' ')} Dashboard
          </h1>
          <p className="text-gray-500 mt-1">
            {user?.role === 'ADMIN' && "Full institutional visibility and system control"}
            {user?.role === 'INNOVATOR' && "Track your research progression and impact"}
            {user?.role === 'MENTOR' && "Review and evaluate assigned innovations"}
            {user?.role === 'INVESTOR' && "Discover high-potential university technologies"}
          </p>
        </div>
        <div className="flex items-center space-x-3 text-sm text-gray-500 bg-white px-4 py-2 rounded-xl border border-gray-100 shadow-sm">
          <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
          <span className="font-medium uppercase tracking-tighter text-[10px]">Security Context: ENFORCED</span>
        </div>
      </div>

      {(user?.role === 'ADMIN') && impactData && <AdminDashboard data={impactData} />}
      {(user?.role === 'INNOVATOR') && <InnovatorDashboard innovations={innovations} />}
      {(user?.role === 'MENTOR') && <MentorDashboard innovations={innovations} />}
      {(user?.role === 'INVESTOR') && <InvestorDashboard innovations={innovations} />}
    </div>
  );
};
