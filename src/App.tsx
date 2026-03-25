/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { mockService } from './lib/mockService';
import { UserProfile } from './types';

// Components
import Layout from './components/Layout';
import Home from './pages/Home';
import Auth from './pages/Auth';
import Marketplace from './pages/Marketplace';
import TrackDetail from './pages/TrackDetail';
import CreatorDashboard from './pages/CreatorDashboard';
import BuyerDashboard from './pages/BuyerDashboard';
import AdminDashboard from './pages/AdminDashboard';

export default function App() {
  const [session, setSession] = useState<any>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      // Check for initial user
      const user = mockService.getCurrentUser();
      if (user) {
        setUserProfile(user);
        setSession({ user: { id: user.id } });
      }
    } catch (e) {
      console.error('Failed to initialize app session', e);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchProfile = async (userId: string) => {
    // In mock mode, we don't need to fetch separately as mockService.signIn/signUp returns the profile
    setLoading(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F5F2ED] flex items-center justify-center">
        <div className="animate-spin w-12 h-12 border-4 border-[#FF6321] border-t-transparent rounded-full"></div>
      </div>
    );
  }

  return (
    <Router>
      <Layout userProfile={userProfile}>
        <Routes>
          <Route path="/" element={<Home userProfile={userProfile} />} />
          <Route path="/auth" element={session ? <Navigate to="/" /> : <Auth />} />
          <Route path="/marketplace" element={<Marketplace userProfile={userProfile} />} />
          <Route path="/track/:id" element={<TrackDetail userProfile={userProfile} />} />
          
          {/* Protected Routes */}
          <Route 
            path="/creator" 
            element={userProfile?.role === 'creator' ? <CreatorDashboard userProfile={userProfile} /> : <Navigate to="/auth" />} 
          />
          <Route 
            path="/buyer" 
            element={userProfile?.role === 'buyer' ? <BuyerDashboard userProfile={userProfile} /> : <Navigate to="/auth" />} 
          />
          <Route 
            path="/admin" 
            element={userProfile?.role === 'admin' ? <AdminDashboard /> : <Navigate to="/auth" />} 
          />
        </Routes>
      </Layout>
    </Router>
  );
}
