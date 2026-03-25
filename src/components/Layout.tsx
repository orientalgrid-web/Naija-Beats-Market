/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Music, User, LogOut, LayoutDashboard, ShoppingBag, ShieldCheck, Plus } from 'lucide-react';
import { mockService } from '../lib/mockService';
import { UserProfile, UserRole } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  userProfile: UserProfile | null;
}

export default function Layout({ children, userProfile }: LayoutProps) {
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await mockService.signOut();
    window.location.reload();
  };

  const handleBecomeCreator = async () => {
    if (userProfile && userProfile.role === 'buyer') {
      await mockService.updateRole(userProfile.id, 'creator');
      navigate('/creator?upload=true');
      window.location.reload();
    } else {
      navigate('/auth?role=creator');
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F2ED] text-[#1A1A1A] font-sans">
      <nav className="bg-white border-b border-[#E5E0D8] sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-10 h-10 bg-[#FF6321] rounded-full flex items-center justify-center text-white">
                <Music size={24} />
              </div>
              <span className="text-xl font-bold tracking-tight">BeatFlow</span>
            </Link>

            <div className="flex items-center gap-6">
              <Link to="/marketplace" className="text-sm font-medium hover:text-[#FF6321] transition-colors">
                Marketplace
              </Link>
              
              {userProfile?.role === 'creator' && (
                <Link to="/creator?upload=true" className="text-sm font-bold text-[#FF6321] hover:text-[#E5551B] transition-colors flex items-center gap-1">
                  <Plus size={16} />
                  <span>Upload</span>
                </Link>
              )}
              
              {userProfile?.role === 'buyer' && (
                <button 
                  onClick={handleBecomeCreator}
                  className="text-sm font-bold text-[#FF6321] hover:text-[#E5551B] transition-colors flex items-center gap-1"
                >
                  <Plus size={16} />
                  <span>Become a Creator</span>
                </button>
              )}
              
              {userProfile ? (
                <>
                  <Link 
                    to={userProfile.role === 'creator' ? '/creator' : userProfile.role === 'admin' ? '/admin' : '/buyer'} 
                    className="flex items-center gap-2 text-sm font-medium hover:text-[#FF6321] transition-colors"
                  >
                    <LayoutDashboard size={18} />
                    <span>Dashboard</span>
                  </Link>
                  
                  <div className="flex items-center gap-4 pl-4 border-l border-[#E5E0D8]">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 bg-[#5A5A40] rounded-full flex items-center justify-center text-white text-xs font-bold">
                        {userProfile.full_name.charAt(0)}
                      </div>
                      <div className="hidden sm:block">
                        <p className="text-xs font-bold leading-none">{userProfile.full_name}</p>
                        <p className="text-[10px] text-gray-500 uppercase tracking-wider mt-1">{userProfile.role}</p>
                      </div>
                    </div>
                    <button 
                      onClick={handleSignOut}
                      className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-500 hover:text-red-600"
                      title="Sign Out"
                    >
                      <LogOut size={18} />
                    </button>
                  </div>
                  
                  {/* Demo Role Switcher */}
                  <div className="hidden lg:flex items-center gap-2 pl-4 border-l border-[#E5E0D8]">
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Switch to:</span>
                    <button 
                      onClick={async () => {
                        const newRole = userProfile.role === 'creator' ? 'buyer' : 'creator';
                        const updatedUser = { ...userProfile, role: newRole as UserRole };
                        localStorage.setItem('mock_current_user', JSON.stringify(updatedUser));
                        window.location.reload();
                      }}
                      className="text-[10px] font-bold text-[#FF6321] hover:underline uppercase tracking-widest"
                    >
                      {userProfile.role === 'creator' ? 'Buyer' : 'Creator'}
                    </button>
                  </div>
                </>
              ) : (
                <Link 
                  to="/auth" 
                  className="bg-[#FF6321] text-white px-6 py-2 rounded-full text-sm font-bold hover:bg-[#E5551B] transition-colors shadow-lg shadow-[#FF6321]/20"
                >
                  Sign In
                </Link>
              )}
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>

      <footer className="bg-white border-t border-[#E5E0D8] py-12 mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            <div>
              <div className="flex items-center gap-2 mb-6">
                <Music className="text-[#FF6321]" size={24} />
                <span className="text-lg font-bold">BeatFlow</span>
              </div>
              <p className="text-sm text-gray-500 leading-relaxed">
                The premier B2B marketplace for original demo tracks. Connecting the world's brightest creators with global music industry leaders.
              </p>
            </div>
            <div>
              <h4 className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-6">Platform</h4>
              <ul className="space-y-4 text-sm font-medium">
                <li><Link to="/marketplace" className="hover:text-[#FF6321]">Browse Marketplace</Link></li>
                <li>
                  <button onClick={handleBecomeCreator} className="hover:text-[#FF6321] text-left">
                    Become a Creator
                  </button>
                </li>
                <li><Link to="/auth?role=buyer" className="hover:text-[#FF6321]">Hire Talent</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-6">Legal</h4>
              <ul className="space-y-4 text-sm font-medium">
                <li><a href="#" className="hover:text-[#FF6321]">Terms of Service</a></li>
                <li><a href="#" className="hover:text-[#FF6321]">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-[#FF6321]">Licensing FAQ</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-[#F5F2ED] mt-12 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-xs text-gray-400">© 2026 BeatFlow. All rights reserved.</p>
            <div className="flex items-center gap-2 text-xs text-gray-400">
              <ShieldCheck size={14} />
              <span>Secure Transactions via Escrow</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
