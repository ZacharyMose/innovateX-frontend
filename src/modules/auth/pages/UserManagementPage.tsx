import React, { useState } from 'react';
import { useUsers } from '../hooks/useUsers';
import { Mail, Shield, ShieldCheck, UserPlus, Loader2, CheckCircle, Hash } from 'lucide-react';

import { ProvisionUserForm } from '../components/ProvisionUserForm';

export const UserManagementPage: React.FC = () => {
  const { data: users, isLoading, approveUser } = useUsers();
  const [isProvisionModalOpen, setIsProvisionModalOpen] = useState(false);
  const [selectedRoles, setSelectedRoles] = useState<Record<string, string>>({});
  const [selectedInvestorTypes, setSelectedInvestorTypes] = useState<Record<string, string>>({});

  const handleApprove = (userId: string) => {
    const role = selectedRoles[userId] || 'INNOVATOR';
    const investorType = role === 'INVESTOR' ? (selectedInvestorTypes[userId] || 'STRATEGIC') : undefined;
    approveUser({ userId, role, investorType });
  };

  return (
    <div className="space-y-8">
      {isProvisionModalOpen && <ProvisionUserForm onClose={() => setIsProvisionModalOpen(false)} />}
      
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-black text-gray-900">User Management</h1>
          <p className="text-gray-500 mt-1">Provision accounts and manage institutional permissions</p>
        </div>
        <button 
          onClick={() => setIsProvisionModalOpen(true)}
          className="bg-gray-900 hover:bg-black text-white px-6 py-3 rounded-2xl font-black shadow-xl shadow-gray-200 transition-all flex items-center"
        >
          <UserPlus className="w-5 h-5 mr-2 stroke-[3px]" />
          ADD USER
        </button>
      </div>

      <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50/50">
                <th className="px-8 py-5 text-[11px] font-black text-gray-400 uppercase tracking-widest">User Details</th>
                <th className="px-8 py-5 text-[11px] font-black text-gray-400 uppercase tracking-widest">Identities</th>
                <th className="px-8 py-5 text-[11px] font-black text-gray-400 uppercase tracking-widest">System Role</th>
                <th className="px-8 py-5 text-[11px] font-black text-gray-400 uppercase tracking-widest">Status</th>
                <th className="px-8 py-5 text-right"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="px-8 py-20 text-center text-gray-400">
                    <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4" />
                    <p className="font-bold uppercase tracking-tighter">Syncing User Directory...</p>
                  </td>
                </tr>
              ) : users?.map((user) => (
                <tr key={user.id} className="hover:bg-gray-50/50 transition-colors group">
                  <td className="px-8 py-6">
                    <div className="flex items-center">
                      <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center text-gray-400 mr-4 font-bold text-xs uppercase group-hover:bg-primary group-hover:text-white transition-all">
                        {user.fullName.substring(0, 2)}
                      </div>
                      <div>
                        <div className="font-black text-gray-900">{user.fullName}</div>
                        <div className="text-xs text-gray-500 font-bold flex items-center mt-0.5">
                          <Mail className="w-3 h-3 mr-1" /> {user.email}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <div className="text-xs text-gray-600 font-bold flex items-center">
                      <Hash className="w-3 h-3 mr-1" /> {user.registrationNumber || 'N/A'}
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <div className="flex flex-col gap-2">
                      {!user.isActive ? (
                        <>
                          <select 
                            className="text-[10px] font-black uppercase tracking-widest bg-gray-50 border border-gray-100 rounded-lg px-2 py-1 outline-none"
                            value={selectedRoles[user.id] || user.role}
                            onChange={(e) => setSelectedRoles({...selectedRoles, [user.id]: e.target.value})}
                          >
                            <option value="INNOVATOR">INNOVATOR</option>
                            <option value="MENTOR">MENTOR</option>
                            <option value="INVESTOR">INVESTOR</option>
                            <option value="ADMIN">ADMIN</option>
                          </select>
                          {(selectedRoles[user.id] === 'INVESTOR') && (
                            <select 
                              className="text-[9px] font-black uppercase tracking-widest bg-blue-50 border border-blue-100 text-primary rounded-lg px-2 py-1 outline-none"
                              value={selectedInvestorTypes[user.id] || 'STRATEGIC'}
                              onChange={(e) => setSelectedInvestorTypes({...selectedInvestorTypes, [user.id]: e.target.value})}
                            >
                              <option value="EQUITY">EQUITY</option>
                              <option value="REVENUE_BASED">REVENUE</option>
                              <option value="STRATEGIC">STRATEGIC</option>
                            </select>
                          )}
                        </>
                      ) : (
                        <>
                          {user.role === 'ADMIN' ? (
                            <ShieldCheck className="w-4 h-4 mr-2 text-primary" />
                          ) : (
                            <Shield className="w-4 h-4 mr-2 text-gray-400" />
                          )}
                          <span className={`text-[10px] font-black uppercase tracking-widest ${user.role === 'ADMIN' ? 'text-primary' : 'text-gray-600'}`}>
                            {user.role}
                          </span>
                        </>
                      )}
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <div className="flex flex-col gap-1.5">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[9px] font-black uppercase w-fit ${user.isVerified ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}>
                        {user.isVerified ? 'Verified' : 'Unverified'}
                      </span>
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[9px] font-black uppercase w-fit ${user.isActive ? 'bg-blue-50 text-blue-600' : 'bg-orange-50 text-orange-600'}`}>
                        {user.isActive ? 'Active' : 'Pending Approval'}
                      </span>
                    </div>
                  </td>
                  <td className="px-8 py-6 text-right">
                    {!user.isActive && user.isVerified ? (
                      <button 
                        onClick={() => handleApprove(user.id)}
                        className="bg-primary text-white text-[10px] font-black px-4 py-2 rounded-xl shadow-lg shadow-primary/20 hover:bg-blue-600 transition-all flex items-center justify-center uppercase tracking-widest"
                      >
                        <CheckCircle className="w-3.5 h-3.5 mr-1.5" /> Approve
                      </button>
                    ) : (
                      <button className="text-[10px] font-black text-gray-300 cursor-not-allowed uppercase tracking-widest">
                        Manage
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
