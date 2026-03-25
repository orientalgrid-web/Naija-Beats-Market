/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { mockService } from '../lib/mockService';
import { UserRole } from '../types';
import { Music, User, Mail, Lock, ArrowRight, ShieldCheck, Chrome, Apple } from 'lucide-react';

export default function Auth() {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState<UserRole>('creator');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  useEffect(() => {
    const requestedRole = searchParams.get('role');
    if (requestedRole === 'creator' || requestedRole === 'buyer') {
      setRole(requestedRole as UserRole);
      setIsSignUp(true);
    }
  }, [searchParams]);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (isSignUp) {
        await mockService.signUp(email, fullName, role);
        window.location.reload();
      } else {
        await mockService.signIn(email);
        window.location.reload();
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSocialLogin = async (provider: 'google' | 'apple') => {
    setLoading(true);
    try {
      await mockService.signInWithSocial(provider);
      window.location.reload();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto mt-12 px-4">
      <div className="bg-white rounded-[2rem] shadow-2xl shadow-[#FF6321]/5 overflow-hidden border border-[#E5E0D8]">
        <div className="p-8 sm:p-10">
          <div className="flex justify-center mb-8">
            <div className="w-16 h-16 bg-[#FF6321] rounded-2xl flex items-center justify-center text-white shadow-xl shadow-[#FF6321]/20 rotate-3">
              <Music size={32} />
            </div>
          </div>
          
          <h2 className="text-3xl font-bold text-center mb-2 tracking-tight text-[#1A1A1A]">
            {isSignUp ? 'Join the Market' : 'Welcome Back'}
          </h2>
          <p className="text-center text-gray-500 text-sm mb-10">
            {isSignUp ? 'Start your journey as a creator or buyer' : 'Access your dashboard and tracks'}
          </p>

          <div className="grid grid-cols-2 gap-4 mb-8">
            <button
              onClick={() => handleSocialLogin('google')}
              className="flex items-center justify-center gap-2 py-3 px-4 bg-white border border-[#E5E0D8] rounded-2xl text-sm font-bold hover:bg-gray-50 transition-all"
            >
              <Chrome size={18} className="text-[#4285F4]" />
              <span>Google</span>
            </button>
            <button
              onClick={() => handleSocialLogin('apple')}
              className="flex items-center justify-center gap-2 py-3 px-4 bg-white border border-[#E5E0D8] rounded-2xl text-sm font-bold hover:bg-gray-50 transition-all"
            >
              <Apple size={18} />
              <span>Apple</span>
            </button>
          </div>

          <div className="relative mb-8">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-[#F5F2ED]"></div>
            </div>
            <div className="relative flex justify-center text-xs uppercase tracking-widest font-bold text-gray-400">
              <span className="bg-white px-4">Or continue with email</span>
            </div>
          </div>

          <form onSubmit={handleAuth} className="space-y-6">
            {isSignUp && (
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-2 ml-1">Full Name</label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full bg-[#F5F2ED] border-none rounded-2xl py-4 pl-12 pr-4 text-sm focus:ring-2 focus:ring-[#FF6321] transition-all"
                    placeholder="John Doe"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-2 ml-1">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-[#F5F2ED] border-none rounded-2xl py-4 pl-12 pr-4 text-sm focus:ring-2 focus:ring-[#FF6321] transition-all"
                  placeholder="name@example.com"
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-2 ml-1">
                <label className="block text-[10px] font-bold uppercase tracking-widest text-gray-400">Password</label>
                {!isSignUp && (
                  <button type="button" className="text-[10px] font-bold text-[#FF6321] uppercase tracking-widest hover:underline">
                    Forgot?
                  </button>
                )}
              </div>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-[#F5F2ED] border-none rounded-2xl py-4 pl-12 pr-4 text-sm focus:ring-2 focus:ring-[#FF6321] transition-all"
                  placeholder="••••••••"
                />
              </div>
            </div>

            {isSignUp && (
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-2 ml-1">I am a...</label>
                <div className="grid grid-cols-2 gap-4">
                  <button
                    type="button"
                    onClick={() => setRole('creator')}
                    className={`py-4 rounded-2xl text-sm font-bold transition-all border-2 ${
                      role === 'creator' 
                        ? 'bg-[#FF6321] text-white border-[#FF6321]' 
                        : 'bg-white text-gray-500 border-[#E5E0D8] hover:border-[#FF6321]'
                    }`}
                  >
                    Creator
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole('buyer')}
                    className={`py-4 rounded-2xl text-sm font-bold transition-all border-2 ${
                      role === 'buyer' 
                        ? 'bg-[#FF6321] text-white border-[#FF6321]' 
                        : 'bg-white text-gray-500 border-[#E5E0D8] hover:border-[#FF6321]'
                    }`}
                  >
                    Buyer
                  </button>
                </div>
              </div>
            )}

            {error && (
              <p className="text-red-500 text-xs font-medium bg-red-50 p-4 rounded-2xl border border-red-100">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#FF6321] text-white py-4 rounded-2xl text-sm font-bold hover:bg-[#E5551B] transition-all shadow-xl shadow-[#FF6321]/20 flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? 'Processing...' : (
                <>
                  <span>{isSignUp ? 'Create Account' : 'Sign In'}</span>
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>

          <div className="mt-10 pt-8 border-t border-[#F5F2ED] text-center space-y-4">
            <button
              onClick={() => setIsSignUp(!isSignUp)}
              className="text-sm font-bold text-[#FF6321] hover:underline block w-full"
            >
              {isSignUp ? 'Already have an account? Sign In' : "Don't have an account? Sign Up"}
            </button>
            
            {!isSignUp && (
              <div className="bg-[#F5F2ED] p-4 rounded-2xl text-left">
                <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-2">Demo Credentials</p>
                <div className="space-y-1 text-xs font-medium text-gray-600">
                  <p>Creator: <span className="text-[#FF6321]">creator@example.com</span></p>
                  <p>Buyer: <span className="text-[#FF6321]">buyer@example.com</span></p>
                  <p>Admin: <span className="text-[#FF6321]">admin@example.com</span></p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      
      <div className="mt-8 flex items-center justify-center gap-2 text-[10px] font-bold uppercase tracking-widest text-gray-400">
        <ShieldCheck size={14} />
        <span>Secure Authentication</span>
      </div>
    </div>
  );
}
