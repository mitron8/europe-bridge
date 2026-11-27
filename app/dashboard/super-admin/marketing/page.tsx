"use client";

import React, { useState } from 'react';
import { ShieldAlert, Search, Plus, X, UserCheck, AlertCircle, Loader2 } from 'lucide-react';
import { usePaginatedList } from '../../../../hooks/usePaginatedList';

const NEXT_PUBLIC_API_URL = process.env.NEXT_PUBLIC_API_URL || '/api/backend';

type MarketingUser = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
};

export default function SuperAdminMarketingPage() {
  const {
    data: users,
    isLoading,
    isFetchingNextPage,
    error,
    searchQuery,
    setSearchQuery,
    bottomSentinelRef,
    hasMore,
    refetch,
  } = usePaginatedList<MarketingUser>('/admin/marketing', 25);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ firstName: '', lastName: '', email: '', password: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitError('');

    try {
      const response = await fetch(`${NEXT_PUBLIC_API_URL}/admin/marketing`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
        credentials: 'include',
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        let errorMsg = data.message;
        if (Array.isArray(data.message)) {
          errorMsg = data.message.join(', ');
        }
        throw new Error(errorMsg || 'Failed to create marketing user');
      }

      setIsModalOpen(false);
      setFormData({ firstName: '', lastName: '', email: '', password: '' });
      refetch();
    } catch (err: any) {
      setSubmitError(err.message || 'An error occurred');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Main Content */}
      <div className="neu-card p-5 sm:p-6 bg-white dark:bg-[#111622] border border-gray-200/80 dark:border-gray-800 space-y-4">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
          <div className="w-full md:w-96 relative">
            <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-gray-400" />
            <input
              type="text"
              placeholder="Search marketing users..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200/80 dark:border-gray-800 bg-white dark:bg-[#0A0D14] text-xs font-bold text-germany-black dark:text-white focus:outline-none focus:border-germany-red"
            />
          </div>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="neu-btn-primary py-2.5 px-4 text-xs font-extrabold flex items-center justify-center gap-2 shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Marketing User</span>
          </button>
        </div>

        {error && (
          <div className="p-4 bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-300 rounded-xl text-xs font-bold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {isLoading ? (
          <div className="p-8 border-2 border-dashed border-[#EBE7E0] dark:border-gray-800 rounded-2xl text-center text-gray-400 text-xs font-bold">
            Loading marketing team members...
          </div>
        ) : users.length === 0 ? (
          <div className="p-8 border-2 border-dashed border-[#EBE7E0] dark:border-gray-800 rounded-2xl text-center text-gray-400 text-xs font-bold flex flex-col items-center gap-2">
            <UserCheck className="w-8 h-8 text-gray-300 dark:text-gray-600" />
            <span>No marketing team members found.</span>
          </div>
        ) : (
          <div className="overflow-x-auto pt-2 pb-4">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#EBE7E0] dark:border-gray-800 text-gray-400 font-extrabold uppercase text-[10px]">
                  <th className="pb-3">Name</th>
                  <th className="pb-3">Email</th>
                  <th className="pb-3">Role</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EBE7E0] dark:divide-gray-800 font-bold text-germany-black dark:text-white">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-[#FDFBF7] dark:hover:bg-white/5 relative">
                    <td className="py-3.5">{u.firstName} {u.lastName}</td>
                    <td className="py-3.5 text-gray-500 dark:text-gray-400">{u.email}</td>
                    <td className="py-3.5">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] bg-orange-100 dark:bg-orange-950/60 text-orange-800 dark:text-orange-300 capitalize">
                        {u.role}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {hasMore && (
              <div ref={bottomSentinelRef} className="py-6 flex justify-center">
                <Loader2 className="w-5 h-5 animate-spin text-gray-400" />
              </div>
            )}
          </div>
        )}
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/45 backdrop-blur-sm overflow-y-auto">
          <div className="my-auto bg-[#FDFBF7] dark:bg-[#111622] rounded-3xl shadow-2xl w-full max-w-md max-h-[92vh] overflow-y-auto p-5 sm:p-6 relative border border-gray-200/80 dark:border-gray-800 animate-in fade-in duration-200">
            <button 
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 p-2 text-gray-400 hover:text-germany-black dark:hover:text-white hover:bg-[#EBE7E0] dark:hover:bg-gray-800 rounded-full transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            
            <h2 className="text-xl font-display font-extrabold text-germany-black dark:text-white mb-5">Create Marketing User</h2>
            
            {submitError && (
              <div className="mb-4 p-3 bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-300 rounded-xl text-xs font-bold flex items-center gap-2 border border-red-200 dark:border-red-900">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{submitError}</span>
              </div>
            )}
            
            <form onSubmit={handleCreateUser} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-extrabold text-gray-500 dark:text-gray-400 uppercase tracking-wider ml-1">First Name</label>
                  <input
                    required
                    type="text"
                    value={formData.firstName}
                    onChange={(e) => setFormData({...formData, firstName: e.target.value})}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-[#0A0D14] text-xs font-bold text-germany-black dark:text-white focus:outline-none focus:border-germany-red"
                    placeholder="John"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-extrabold text-gray-500 dark:text-gray-400 uppercase tracking-wider ml-1">Last Name</label>
                  <input
                    required
                    type="text"
                    value={formData.lastName}
                    onChange={(e) => setFormData({...formData, lastName: e.target.value})}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-[#0A0D14] text-xs font-bold text-germany-black dark:text-white focus:outline-none focus:border-germany-red"
                    placeholder="Doe"
                  />
                </div>
              </div>
              
              <div className="space-y-1.5">
                <label className="text-xs font-extrabold text-gray-500 dark:text-gray-400 uppercase tracking-wider ml-1">Email</label>
                <input
                  required
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-[#0A0D14] text-xs font-bold text-germany-black dark:text-white focus:outline-none focus:border-germany-red"
                  placeholder="john.doe@example.com"
                />
              </div>
              
              <div className="space-y-1.5">
                <label className="text-xs font-extrabold text-gray-500 dark:text-gray-400 uppercase tracking-wider ml-1">Password</label>
                <input
                  required
                  minLength={6}
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData({...formData, password: e.target.value})}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-[#0A0D14] text-xs font-bold text-germany-black dark:text-white focus:outline-none focus:border-germany-red"
                  placeholder="••••••••"
                />
              </div>
              
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full neu-btn-primary py-3 text-sm font-extrabold disabled:opacity-50 cursor-pointer"
                >
                  {isSubmitting ? 'Creating...' : 'Create Marketing User'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
