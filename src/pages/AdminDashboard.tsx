/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { mockService } from '../lib/mockService';
import { Track, UserProfile, Purchase, Collaboration } from '../types';
import { 
  ShieldCheck, Users, Music, DollarSign, 
  CheckCircle, AlertCircle, Trash2, ExternalLink, 
  Search, Filter, MoreVertical, Flag, Clock
} from 'lucide-react';

export default function AdminDashboard() {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [tracks, setTracks] = useState<Track[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'users' | 'tracks' | 'disputes'>('users');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const userData = await mockService.getAllUsers();
      setUsers(userData || []);

      const trackData = await mockService.getAllTracks();
      setTracks(trackData || []);
    } catch (err) {
      console.error('Error fetching admin data:', err);
    } finally {
      setLoading(false);
    }
  };

  const toggleVerification = async (userId: string, currentStatus: boolean) => {
    try {
      await mockService.toggleVerification(userId);
      fetchData();
    } catch (err) {
      console.error('Error toggling verification:', err);
    }
  };

  return (
    <div className="space-y-10">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-bold tracking-tight mb-2 flex items-center gap-3">
            <ShieldCheck className="text-[#FF6321]" />
            <span>Admin Control Panel</span>
          </h1>
          <p className="text-gray-500 font-medium">Manage users, oversee transactions, and resolve disputes.</p>
        </div>
        <div className="flex gap-4">
          <div className="bg-white px-6 py-3 rounded-2xl border border-[#E5E0D8] text-center">
            <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Total Users</p>
            <p className="text-xl font-bold">{users.length}</p>
          </div>
          <div className="bg-white px-6 py-3 rounded-2xl border border-[#E5E0D8] text-center">
            <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Total Tracks</p>
            <p className="text-xl font-bold">{tracks.length}</p>
          </div>
        </div>
      </header>

      <div className="bg-white rounded-3xl border border-[#E5E0D8] overflow-hidden shadow-2xl shadow-[#FF6321]/5">
        <div className="flex border-b border-[#F5F2ED]">
          <button 
            onClick={() => setActiveTab('users')}
            className={`flex-1 py-6 text-sm font-bold transition-all flex items-center justify-center gap-2 ${activeTab === 'users' ? 'text-[#FF6321] border-b-2 border-[#FF6321] bg-[#FF6321]/5' : 'text-gray-400 hover:text-gray-600'}`}
          >
            <Users size={18} />
            <span>User Management</span>
          </button>
          <button 
            onClick={() => setActiveTab('tracks')}
            className={`flex-1 py-6 text-sm font-bold transition-all flex items-center justify-center gap-2 ${activeTab === 'tracks' ? 'text-[#FF6321] border-b-2 border-[#FF6321] bg-[#FF6321]/5' : 'text-gray-400 hover:text-gray-600'}`}
          >
            <Music size={18} />
            <span>Track Catalog</span>
          </button>
          <button 
            onClick={() => setActiveTab('disputes')}
            className={`flex-1 py-6 text-sm font-bold transition-all flex items-center justify-center gap-2 ${activeTab === 'disputes' ? 'text-[#FF6321] border-b-2 border-[#FF6321] bg-[#FF6321]/5' : 'text-gray-400 hover:text-gray-600'}`}
          >
            <Flag size={18} />
            <span>Disputes & Reports</span>
          </button>
        </div>

        <div className="p-8">
          {activeTab === 'users' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <div className="relative w-64">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                  <input 
                    type="text" 
                    placeholder="Search users..."
                    className="w-full bg-[#F5F2ED] border-none rounded-xl py-3 pl-10 pr-4 text-xs font-medium focus:ring-2 focus:ring-[#FF6321]"
                  />
                </div>
                <button className="flex items-center gap-2 text-xs font-bold text-gray-500 hover:text-[#FF6321] transition-colors">
                  <Filter size={16} />
                  <span>Filter by Role</span>
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="text-left border-b border-[#F5F2ED]">
                      <th className="pb-4 text-[10px] font-bold uppercase tracking-widest text-gray-400">User</th>
                      <th className="pb-4 text-[10px] font-bold uppercase tracking-widest text-gray-400">Role</th>
                      <th className="pb-4 text-[10px] font-bold uppercase tracking-widest text-gray-400">Status</th>
                      <th className="pb-4 text-[10px] font-bold uppercase tracking-widest text-gray-400">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F5F2ED]">
                    {users.map(user => (
                      <tr key={user.id} className="group hover:bg-[#F5F2ED]/30 transition-all">
                        <td className="py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-[#5A5A40] rounded-xl flex items-center justify-center text-white text-xs font-bold">
                              {user.full_name.charAt(0)}
                            </div>
                            <div>
                              <p className="text-sm font-bold">{user.full_name}</p>
                              <p className="text-[10px] text-gray-400">{user.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-4">
                          <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                            user.role === 'creator' ? 'bg-blue-100 text-blue-700' : 
                            user.role === 'admin' ? 'bg-purple-100 text-purple-700' : 'bg-orange-100 text-orange-700'
                          }`}>
                            {user.role}
                          </span>
                        </td>
                        <td className="py-4">
                          <div className="flex items-center gap-2">
                            {user.verified ? (
                              <div className="flex items-center gap-1 text-green-600 font-bold text-[10px]">
                                <CheckCircle size={14} />
                                <span>VERIFIED</span>
                              </div>
                            ) : (
                              <div className="flex items-center gap-1 text-gray-400 font-bold text-[10px]">
                                <Clock size={14} />
                                <span>PENDING</span>
                              </div>
                            )}
                          </div>
                        </td>
                        <td className="py-4">
                          <div className="flex gap-2">
                            <button 
                              onClick={() => toggleVerification(user.id, user.verified)}
                              className={`px-4 py-2 rounded-xl text-[10px] font-bold transition-all ${
                                user.verified ? 'bg-gray-100 text-gray-500 hover:bg-red-50 hover:text-red-600' : 'bg-[#FF6321] text-white hover:bg-[#E5551B]'
                              }`}
                            >
                              {user.verified ? 'Unverify' : 'Verify'}
                            </button>
                            <button className="p-2 text-gray-400 hover:text-gray-600">
                              <MoreVertical size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'tracks' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {tracks.map(track => (
                  <div key={track.id} className="bg-[#F5F2ED]/50 rounded-2xl p-4 border border-[#E5E0D8] space-y-4">
                    <div className="flex justify-between items-start">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-[#FF6321]">
                          <Music size={20} />
                        </div>
                        <div>
                          <h4 className="text-sm font-bold truncate w-32">{track.title}</h4>
                          <p className="text-[10px] text-gray-400">ID: {track.id.substring(0, 8)}</p>
                        </div>
                      </div>
                      <button className="p-1 hover:bg-white rounded-lg text-gray-400">
                        <MoreVertical size={16} />
                      </button>
                    </div>
                    <div className="flex justify-between items-center text-[10px] font-bold">
                      <span className="text-gray-500 uppercase tracking-widest">{track.genre}</span>
                      <span className={`px-2 py-1 rounded-lg ${
                        track.status === 'available' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                      }`}>
                        {track.status}
                      </span>
                    </div>
                    <div className="pt-3 border-t border-[#E5E0D8] flex justify-between items-center">
                      <div className="flex items-center gap-1 text-gray-400 text-[10px]">
                        <DollarSign size={12} />
                        <span>{track.transaction_type === 'outright' ? `$${track.price_outright}` : `${track.royalty_split_percent}%`}</span>
                      </div>
                      <button className="text-[10px] font-bold text-[#FF6321] hover:underline flex items-center gap-1">
                        <ExternalLink size={12} />
                        <span>View Details</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'disputes' && (
            <div className="py-12 text-center space-y-4">
              <AlertCircle className="mx-auto text-gray-300" size={48} />
              <p className="text-gray-500 font-medium">No active disputes or reports found.</p>
              <p className="text-xs text-gray-400 max-w-xs mx-auto">
                When buyers or creators report issues with transactions or IP theft, they will appear here for resolution.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
