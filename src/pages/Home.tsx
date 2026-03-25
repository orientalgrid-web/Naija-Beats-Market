/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Music, ShieldCheck, DollarSign, Percent, 
  ArrowRight, CheckCircle, Globe, Zap, 
  FileText, Hash, Clock, Play, Plus
} from 'lucide-react';
import { motion } from 'motion/react';
import { UserProfile } from '../types';
import { mockService } from '../lib/mockService';

interface HomeProps {
  userProfile: UserProfile | null;
}

export default function Home({ userProfile }: HomeProps) {
  const navigate = useNavigate();

  const handleBecomeCreator = async () => {
    if (userProfile && userProfile.role === 'buyer') {
      await mockService.updateRole(userProfile.id, 'creator');
      navigate('/creator?upload=true');
      window.location.reload();
    } else if (userProfile && userProfile.role === 'creator') {
      navigate('/creator?upload=true');
    } else {
      navigate('/auth?role=creator');
    }
  };

  return (
    <div className="space-y-32">
      {/* Hero Section */}
      <section className="relative py-20 overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <motion.div 
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="space-y-8"
          >
            <div className="inline-flex items-center gap-2 bg-[#FF6321]/10 text-[#FF6321] px-4 py-2 rounded-full text-xs font-bold uppercase tracking-widest">
              <Zap size={14} />
              <span>The Future of Music B2B</span>
            </div>
            <h1 className="text-7xl font-bold tracking-tight leading-[0.9] text-[#1A1A1A]">
              Where <span className="text-[#FF6321]">Creators</span> Meet <span className="text-[#5A5A40]">Industry</span> Giants.
            </h1>
            <p className="text-xl text-gray-500 font-medium leading-relaxed max-w-xl">
              BeatFlow is the premier marketplace for original demo tracks. Sell your exclusive rights or collaborate with top producers and labels.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <Link 
                to="/marketplace" 
                className="bg-[#FF6321] text-white px-10 py-5 rounded-3xl font-bold text-lg hover:bg-[#E5551B] transition-all shadow-2xl shadow-[#FF6321]/20 flex items-center justify-center gap-2 group"
              >
                <span>Browse Marketplace</span>
                <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
              </Link>
              <button 
                onClick={handleBecomeCreator}
                className="bg-white text-[#1A1A1A] border-2 border-[#E5E0D8] px-10 py-5 rounded-3xl font-bold text-lg hover:border-[#FF6321] hover:text-[#FF6321] transition-all flex items-center justify-center gap-2"
              >
                <span>{userProfile?.role === 'creator' ? 'Upload Track' : 'Become a Creator'}</span>
                {userProfile?.role === 'creator' && <Plus size={20} />}
              </button>
            </div>
            <div className="flex items-center gap-8 pt-8 border-t border-[#E5E0D8]">
              <div className="flex -space-x-3">
                {[1, 2, 3, 4].map(i => (
                  <div key={i} className="w-10 h-10 rounded-full border-2 border-white bg-[#5A5A40] flex items-center justify-center text-white text-[10px] font-bold">
                    U{i}
                  </div>
                ))}
              </div>
              <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">
                Trusted by 500+ Artists & Labels
              </p>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1 }}
            className="relative"
          >
            <div className="relative z-10 bg-white rounded-[40px] p-8 shadow-2xl shadow-[#FF6321]/10 border border-[#E5E0D8] transform rotate-3 hover:rotate-0 transition-transform duration-700">
              <div className="bg-[#F5F2ED] rounded-3xl p-6 mb-6">
                <div className="flex justify-between items-start mb-8">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 bg-[#FF6321] rounded-2xl flex items-center justify-center text-white shadow-xl shadow-[#FF6321]/20">
                      <Music size={28} />
                    </div>
                    <div>
                      <h3 className="font-bold text-xl">Midnight Groove</h3>
                      <p className="text-sm text-gray-400 font-medium">Electronic • English</p>
                    </div>
                  </div>
                  <span className="bg-[#FF6321]/10 text-[#FF6321] px-4 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider">
                    Outright Sale
                  </span>
                </div>
                
                <div className="h-2 bg-gray-200 rounded-full mb-4 overflow-hidden">
                  <div className="h-full bg-[#FF6321] w-1/3 rounded-full"></div>
                </div>
                
                <div className="flex justify-between items-center text-xs font-bold text-gray-400">
                  <span>0:10</span>
                  <span>0:30 (Preview)</span>
                </div>
              </div>
              
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <p className="text-sm font-bold text-gray-400 uppercase tracking-widest">Exclusive Rights</p>
                  <p className="text-3xl font-bold text-[#5A5A40]">$250.00</p>
                </div>
                <button className="w-full bg-[#5A5A40] text-white py-4 rounded-2xl font-bold hover:bg-[#4A4A35] transition-all flex items-center justify-center gap-2">
                  <Play size={18} fill="currentColor" />
                  <span>Listen to Snippet</span>
                </button>
              </div>
            </div>
            
            {/* Decorative Elements */}
            <div className="absolute -top-10 -right-10 w-64 h-64 bg-[#FF6321]/5 rounded-full blur-3xl -z-10"></div>
            <div className="absolute -bottom-10 -left-10 w-64 h-64 bg-[#5A5A40]/10 rounded-full blur-3xl -z-10"></div>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="space-y-20">
        <div className="text-center space-y-4">
          <h2 className="text-xs font-bold uppercase tracking-[0.3em] text-[#FF6321]">Why Choose Us</h2>
          <h3 className="text-5xl font-bold tracking-tight">Built for the Modern Music Industry</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              icon: <ShieldCheck size={32} />,
              title: "IP Protection",
              desc: "Every track is SHA-256 hashed and timestamped on the blockchain upon upload, providing immutable proof of creation."
            },
            {
              icon: <DollarSign size={32} />,
              title: "Escrow Payments",
              desc: "Funds are held securely in escrow until the buyer receives the files and the legal agreements are signed."
            },
            {
              icon: <Globe size={32} />,
              title: "Global Reach",
              desc: "Connect with established musicians, producers, and labels from all around the world."
            }
          ].map((feature, i) => (
            <div key={i} className="bg-white rounded-[32px] p-10 border border-[#E5E0D8] hover:shadow-2xl hover:shadow-[#FF6321]/5 transition-all space-y-6">
              <div className="w-16 h-16 bg-[#F5F2ED] rounded-2xl flex items-center justify-center text-[#FF6321]">
                {feature.icon}
              </div>
              <h4 className="text-2xl font-bold tracking-tight">{feature.title}</h4>
              <p className="text-gray-500 font-medium leading-relaxed">
                {feature.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Transaction Types Section */}
      <section className="bg-[#1A1A1A] rounded-[48px] p-12 md:p-20 text-white overflow-hidden relative">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center relative z-10">
          <div className="space-y-8">
            <h2 className="text-5xl font-bold tracking-tight leading-tight">Flexible Ways to <span className="text-[#FF6321]">Monetize</span> Your Talent.</h2>
            <p className="text-lg text-gray-400 font-medium leading-relaxed">
              Whether you want a quick payout or long-term royalties, we have the right structure for your creative business.
            </p>
            <div className="space-y-6">
              <div className="flex gap-4 items-start">
                <div className="w-10 h-10 bg-[#FF6321] rounded-xl flex items-center justify-center shrink-0">
                  <CheckCircle size={20} />
                </div>
                <div>
                  <h4 className="font-bold text-xl mb-1">Outright Sale (Exclusive)</h4>
                  <p className="text-sm text-gray-400">Transfer full copyright ownership for a lump sum. Perfect for quick capital.</p>
                </div>
              </div>
              <div className="flex gap-4 items-start">
                <div className="w-10 h-10 bg-[#5A5A40] rounded-xl flex items-center justify-center shrink-0">
                  <Percent size={20} />
                </div>
                <div>
                  <h4 className="font-bold text-xl mb-1">Collaboration (Royalty Split)</h4>
                  <p className="text-sm text-gray-400">Retain a percentage of future royalties. Build long-term passive income.</p>
                </div>
              </div>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-4">
              <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-3xl p-6 h-48 flex flex-col justify-between">
                <FileText className="text-[#FF6321]" size={24} />
                <p className="text-xs font-bold uppercase tracking-widest opacity-60">Legal Agreements</p>
                <p className="text-sm font-medium">Automated PDF contracts for every deal.</p>
              </div>
              <div className="bg-[#FF6321] rounded-3xl p-6 h-64 flex flex-col justify-between">
                <Zap size={24} />
                <p className="text-xs font-bold uppercase tracking-widest opacity-60">Instant Delivery</p>
                <p className="text-lg font-bold">Files delivered automatically after payment.</p>
              </div>
            </div>
            <div className="space-y-4 pt-12">
              <div className="bg-[#5A5A40] rounded-3xl p-6 h-64 flex flex-col justify-between">
                <ShieldCheck size={24} />
                <p className="text-xs font-bold uppercase tracking-widest opacity-60">Anti-Cheat</p>
                <p className="text-lg font-bold">Watermarked previews & digital fingerprints.</p>
              </div>
              <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-3xl p-6 h-48 flex flex-col justify-between">
                <Globe className="text-[#FF6321]" size={24} />
                <p className="text-xs font-bold uppercase tracking-widest opacity-60">Global Market</p>
                <p className="text-sm font-medium">Sell to labels and producers worldwide.</p>
              </div>
            </div>
          </div>
        </div>
        
        {/* Decorative Background */}
        <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-[#FF6321]/10 to-transparent"></div>
      </section>

      {/* CTA Section */}
      <section className="text-center space-y-12 py-20">
        <h2 className="text-6xl font-bold tracking-tight max-w-4xl mx-auto">Ready to take your music career to the next level?</h2>
        <div className="flex flex-col sm:flex-row justify-center gap-6">
          <button 
            onClick={handleBecomeCreator}
            className="bg-[#FF6321] text-white px-12 py-6 rounded-3xl font-bold text-xl hover:bg-[#E5551B] transition-all shadow-2xl shadow-[#FF6321]/20"
          >
            {userProfile?.role === 'creator' ? 'Upload Your Next Hit' : 'Start Selling Demo Tracks'}
          </button>
          <Link 
            to="/marketplace" 
            className="bg-[#5A5A40] text-white px-12 py-6 rounded-3xl font-bold text-xl hover:bg-[#4A4A35] transition-all shadow-2xl shadow-[#5A5A40]/20"
          >
            Browse the Marketplace
          </Link>
        </div>
      </section>
    </div>
  );
}
