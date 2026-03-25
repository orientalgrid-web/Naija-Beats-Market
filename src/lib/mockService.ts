/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { MOCK_USERS, MOCK_TRACKS, MOCK_PURCHASES, MOCK_COLLABORATIONS } from './mockData';
import { UserProfile, Track, Purchase, Collaboration, UserRole } from '../types';

class MockService {
  private users: UserProfile[] = [];
  private tracks: Track[] = [];
  private purchases: Purchase[] = [];
  private collaborations: Collaboration[] = [];
  private currentUser: UserProfile | null = null;
  private listeners: Set<() => void> = new Set();

  constructor() {
    this.loadFromStorage();
    window.addEventListener('storage', (e) => {
      if (e.key?.startsWith('mock_')) {
        this.loadFromStorage();
        this.notify();
      }
    });
  }

  private notify() {
    this.listeners.forEach(l => l());
  }

  subscribe(listener: () => void) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private loadFromStorage() {
    try {
      const storedUsers = localStorage.getItem('mock_users');
      const storedTracks = localStorage.getItem('mock_tracks');
      const storedPurchases = localStorage.getItem('mock_purchases');
      const storedCollabs = localStorage.getItem('mock_collaborations');
      const storedUser = localStorage.getItem('mock_current_user');

      this.users = storedUsers && storedUsers !== 'undefined' ? JSON.parse(storedUsers) : [...MOCK_USERS];
      this.tracks = storedTracks && storedTracks !== 'undefined' ? JSON.parse(storedTracks) : [...MOCK_TRACKS];
      this.purchases = storedPurchases && storedPurchases !== 'undefined' ? JSON.parse(storedPurchases) : [...MOCK_PURCHASES];
      this.collaborations = storedCollabs && storedCollabs !== 'undefined' ? JSON.parse(storedCollabs) : [...MOCK_COLLABORATIONS];
      this.currentUser = storedUser && storedUser !== 'undefined' ? JSON.parse(storedUser) : null;
    } catch (e) {
      console.error('Failed to load mock data from storage, resetting to defaults', e);
      this.users = [...MOCK_USERS];
      this.tracks = [...MOCK_TRACKS];
      this.purchases = [...MOCK_PURCHASES];
      this.collaborations = [...MOCK_COLLABORATIONS];
      this.currentUser = null;
      this.saveToStorage();
    }
  }

  private saveToStorage() {
    localStorage.setItem('mock_users', JSON.stringify(this.users));
    localStorage.setItem('mock_tracks', JSON.stringify(this.tracks));
    localStorage.setItem('mock_purchases', JSON.stringify(this.purchases));
    localStorage.setItem('mock_collaborations', JSON.stringify(this.collaborations));
    localStorage.setItem('mock_current_user', JSON.stringify(this.currentUser));
  }

  async signIn(email: string): Promise<UserProfile> {
    const user = this.users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (user) {
      this.currentUser = user;
      this.saveToStorage();
      return user;
    }
    throw new Error('User not found. Try creator@example.com or buyer@example.com');
  }

  async signInWithSocial(provider: 'google' | 'apple'): Promise<UserProfile> {
    // Simulate social login by picking a default user or creating one
    const user = this.users.find(u => u.role === 'buyer') || this.users[0];
    this.currentUser = user;
    this.saveToStorage();
    return user;
  }

  async signUp(email: string, fullName: string, role: UserRole): Promise<UserProfile> {
    const newUser: UserProfile = {
      id: `user_${Math.random().toString(36).substring(2, 9)}`,
      email,
      full_name: fullName,
      role,
      verified: false,
    };
    this.users.push(newUser);
    this.currentUser = newUser;
    this.saveToStorage();
    return newUser;
  }

  async signOut() {
    this.currentUser = null;
    this.saveToStorage();
  }

  getCurrentUser() {
    return this.currentUser;
  }

  async getTracks(filters?: { genre?: string; language?: string; type?: string; creatorId?: string }) {
    let filtered = [...this.tracks];
    if (filters?.genre && filters.genre !== 'All') filtered = filtered.filter(t => t.genre === filters.genre);
    if (filters?.language && filters.language !== 'All') filtered = filtered.filter(t => t.language === filters.language);
    if (filters?.type && filters.type !== 'All') filtered = filtered.filter(t => t.transaction_type === filters.type);
    if (filters?.creatorId) filtered = filtered.filter(t => t.creator_id === filters.creatorId);
    return filtered;
  }

  async getTrackById(id: string) {
    return this.tracks.find(t => t.id === id);
  }

  async purchaseTrack(buyerId: string, trackId: string, price: number) {
    const newPurchase: Purchase = {
      id: `purchase_${Math.random().toString(36).substring(2, 9)}`,
      buyer_id: buyerId,
      track_id: trackId,
      price_paid: price,
      status: 'completed',
      lyrics_unlocked: true,
      created_at: new Date().toISOString(),
    };
    this.purchases.push(newPurchase);
    
    // Update track status if outright
    const track = this.tracks.find(t => t.id === trackId);
    if (track && track.transaction_type === 'outright') {
      track.status = 'sold_outright';
    }
    
    this.saveToStorage();
    this.notify();
    return newPurchase;
  }

  async createCollaboration(buyerId: string, trackId: string, creatorId: string, split: number, upfront: number) {
    const newCollab: Collaboration = {
      id: `collab_${Math.random().toString(36).substring(2, 9)}`,
      track_id: trackId,
      buyer_id: buyerId,
      creator_id: creatorId,
      royalty_split_percent: split,
      upfront_fee_paid: upfront,
      status: 'active',
      signed_by_creator: true,
      signed_by_buyer: true,
      lyrics_unlocked: true,
      created_at: new Date().toISOString(),
    };
    this.collaborations.push(newCollab);
    
    // Update track status
    const track = this.tracks.find(t => t.id === trackId);
    if (track) {
      track.status = 'collaboration_active';
    }
    
    this.saveToStorage();
    this.notify();
    return newCollab;
  }

  async uploadTrack(track: Partial<Track>) {
    const newTrack: Track = {
      id: `track_${Math.random().toString(36).substring(2, 9)}`,
      created_at: new Date().toISOString(),
      status: 'available',
      ...track,
    } as Track;
    this.tracks.push(newTrack);
    this.saveToStorage();
    this.notify();
    return newTrack;
  }

  async getPurchases(buyerId: string) {
    return this.purchases.filter(p => p.buyer_id === buyerId);
  }

  async getCollaborations(buyerId: string) {
    return this.collaborations.filter(c => c.buyer_id === buyerId);
  }

  async getPurchasesForTrack(buyerId: string, trackId: string) {
    return this.purchases.find(p => p.buyer_id === buyerId && p.track_id === trackId);
  }

  async getCollaborationsForTrack(buyerId: string, trackId: string) {
    return this.collaborations.find(c => c.buyer_id === buyerId && c.track_id === trackId);
  }

  async getAllUsers() {
    return this.users;
  }

  async getAllTracks() {
    return this.tracks;
  }

  async toggleVerification(userId: string) {
    const user = this.users.find(u => u.id === userId);
    if (user) {
      user.verified = !user.verified;
      this.saveToStorage();
    }
  }

  async updateRole(userId: string, role: UserRole) {
    const user = this.users.find(u => u.id === userId);
    if (user) {
      user.role = role;
      if (this.currentUser?.id === userId) {
        this.currentUser.role = role;
      }
      this.saveToStorage();
    }
  }
}

export const mockService = new MockService();
