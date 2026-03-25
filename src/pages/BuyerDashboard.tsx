/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { mockService } from '../lib/mockService';
import { Track, UserProfile, Purchase, Collaboration } from '../types';
import { 
  ShoppingBag, Music, Download, FileText, 
  CheckCircle, Clock, AlertCircle, ExternalLink, 
  ShieldCheck, MessageSquare, DollarSign, Percent
} from 'lucide-react';

interface BuyerDashboardProps {
  userProfile: UserProfile;
}

export default function BuyerDashboard({ userProfile }: BuyerDashboardProps) {
  const navigate = useNavigate();
  const [purchases, setPurchases] = useState<(Purchase & { track: Track })[]>([]);
  const [collaborations, setCollaborations] = useState<(Collaboration & { track: Track })[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const purchaseData = await mockService.getPurchases(userProfile.id);
      setPurchases(purchaseData as any || []);

      const collabData = await mockService.getCollaborations(userProfile.id);
      setCollaborations(collabData as any || []);
    } catch (err) {
      console.error('Error fetching buyer data:', err);
    } finally {
      if (!silent) setLoading(false);
    }
  }, [userProfile.id]);

  useEffect(() => {
    fetchData();
    return mockService.subscribe(() => {
      fetchData(true);
    });
  }, [fetchData]);

  return (
    <div className="space-y-10">
      <header>
        <h1 className="text-4xl font-bold tracking-tight mb-2">Buyer Dashboard</h1>
        <p className="text-gray-500 font-medium">Manage your acquisitions, collaborations, and legal agreements.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-10">
          <section className="space-y-6">
            <h2 className="text-2xl font-bold flex items-center gap-3">
              <ShoppingBag className="text-[#FF6321]" />
              <span>Purchased Tracks (Exclusive)</span>
            </h2>

            {loading ? (
              <div className="bg-white rounded-3xl p-12 text-center border border-[#E5E0D8]">
                <div className="animate-spin w-8 h-8 border-4 border-[#FF6321] border-t-transparent rounded-full mx-auto mb-4"></div>
                <p className="text-gray-500 font-medium">Loading your catalog...</p>
              </div>
            ) : purchases.length === 0 ? (
              <div className="bg-white rounded-3xl p-12 text-center border border-[#E5E0D8]">
                <ShoppingBag className="mx-auto text-gray-300 mb-4" size={48} />
                <p className="text-gray-500 font-medium mb-6">No exclusive tracks purchased yet.</p>
                <button className="text-[#FF6321] font-bold hover:underline">Browse the Marketplace</button>
              </div>
            ) : (
              <div className="space-y-4">
                {purchases.map(purchase => (
                  <div 
                    key={purchase.id} 
                    className="bg-white rounded-3xl p-6 border border-[#E5E0D8] hover:shadow-xl hover:shadow-[#FF6321]/5 transition-all flex flex-col md:flex-row gap-6 items-center cursor-pointer"
                    onClick={() => navigate(`/track/${purchase.track.id}`)}
                  >
                    <div className="w-16 h-16 bg-[#F5F2ED] rounded-2xl flex items-center justify-center text-[#FF6321] shrink-0">
                      <Music size={32} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-1">
                        <h3 className="font-bold text-lg truncate">{purchase.track.title}</h3>
                        <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-[10px] font-bold uppercase tracking-wider">
                          Exclusive Rights
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-4 text-xs text-gray-500 font-medium">
                        <span className="flex items-center gap-1"><DollarSign size={12} /> Paid ${purchase.price_paid}</span>
                        <span className="flex items-center gap-1"><Clock size={12} /> {new Date(purchase.created_at).toLocaleDateString()}</span>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button className="flex items-center gap-2 px-4 py-2 bg-[#5A5A40] text-white rounded-xl text-xs font-bold hover:bg-[#4A4A35] transition-all">
                        <Download size={16} />
                        <span>Download Files</span>
                      </button>
                      <button className="p-2 hover:bg-gray-100 rounded-xl text-gray-400 hover:text-[#FF6321] transition-colors">
                        <FileText size={20} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="space-y-6">
            <h2 className="text-2xl font-bold flex items-center gap-3">
              <Percent className="text-[#FF6321]" />
              <span>Active Collaborations</span>
            </h2>

            {loading ? (
              <div className="bg-white rounded-3xl p-12 text-center border border-[#E5E0D8]">
                <div className="animate-spin w-8 h-8 border-4 border-[#FF6321] border-t-transparent rounded-full mx-auto mb-4"></div>
              </div>
            ) : collaborations.length === 0 ? (
              <div className="bg-white rounded-3xl p-12 text-center border border-[#E5E0D8]">
                <Percent className="mx-auto text-gray-300 mb-4" size={48} />
                <p className="text-gray-500 font-medium">No active collaborations.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {collaborations.map(collab => (
                  <div 
                    key={collab.id} 
                    className="bg-white rounded-3xl p-6 border border-[#E5E0D8] hover:shadow-xl hover:shadow-[#FF6321]/5 transition-all flex flex-col md:flex-row gap-6 items-center cursor-pointer"
                    onClick={() => navigate(`/track/${collab.track.id}`)}
                  >
                    <div className="w-16 h-16 bg-[#F5F2ED] rounded-2xl flex items-center justify-center text-[#5A5A40] shrink-0">
                      <Percent size={32} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-1">
                        <h3 className="font-bold text-lg truncate">{collab.track.title}</h3>
                        <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                          collab.status === 'active' ? 'bg-blue-100 text-blue-700' : 'bg-yellow-100 text-yellow-700'
                        }`}>
                          {collab.status.replace('_', ' ')}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-4 text-xs text-gray-500 font-medium">
                        <span className="flex items-center gap-1"><Percent size={12} /> {collab.royalty_split_percent}% Split</span>
                        <span className="flex items-center gap-1"><DollarSign size={12} /> Upfront Paid: ${collab.upfront_fee_paid}</span>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button className="p-3 bg-[#F5F2ED] text-gray-500 rounded-xl hover:bg-[#FF6321]/10 hover:text-[#FF6321] transition-all">
                        <MessageSquare size={20} />
                      </button>
                      <button className="flex items-center gap-2 px-4 py-2 bg-[#FF6321] text-white rounded-xl text-xs font-bold hover:bg-[#E5551B] transition-all">
                        <ExternalLink size={16} />
                        <span>Project Hub</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        <div className="space-y-6">
          <h2 className="text-2xl font-bold flex items-center gap-3">
            <ShieldCheck className="text-[#FF6321]" />
            <span>Legal & Security</span>
          </h2>
          
          <div className="bg-white rounded-3xl border border-[#E5E0D8] p-8 space-y-6">
            <div className="bg-[#F5F2ED] p-4 rounded-2xl flex gap-3 items-start">
              <ShieldCheck className="text-[#5A5A40] shrink-0" size={20} />
              <div>
                <h4 className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-1">Escrow Protection</h4>
                <p className="text-[10px] text-gray-500 leading-relaxed">
                  Your funds are held securely until files are delivered and agreements are signed.
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-widest text-gray-400">Recent Agreements</h4>
              <div className="space-y-2">
                {[1, 2].map(i => (
                  <div key={i} className="flex items-center justify-between p-3 bg-[#F5F2ED]/50 rounded-xl border border-[#E5E0D8]">
                    <div className="flex items-center gap-2">
                      <FileText size={14} className="text-gray-400" />
                      <span className="text-[10px] font-bold">Agreement_#{i}234.pdf</span>
                    </div>
                    <Download size={14} className="text-[#FF6321] cursor-pointer" />
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-6 border-t border-[#F5F2ED]">
              <div className="flex items-center gap-2 text-[10px] text-gray-400 mb-4">
                <AlertCircle size={14} />
                <span>Need help with a dispute?</span>
              </div>
              <button className="w-full py-3 border-2 border-[#E5E0D8] text-gray-500 rounded-2xl text-xs font-bold hover:border-[#FF6321] hover:text-[#FF6321] transition-all">
                Contact Support
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
