/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { mockService } from '../lib/mockService';
import { Track, UserProfile } from '../types';
import { 
  Search, Filter, Music, Play, Pause, DollarSign, 
  Percent, FileText, Hash, Clock, ShoppingBag, 
  MessageSquare, ShieldCheck, AlertCircle, CheckCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { checkPreviewLimit } from '../utils/security';

interface MarketplaceProps {
  userProfile: UserProfile | null;
}

export default function Marketplace({ userProfile }: MarketplaceProps) {
  const navigate = useNavigate();
  const [tracks, setTracks] = useState<Track[]>([]);
  const [loading, setLoading] = useState(true);
  const [playingTrackId, setPlayingTrackId] = useState<string | null>(null);
  const [previewLimitReached, setPreviewLimitReached] = useState<string | null>(null);
  
  // Filters
  const [genreFilter, setGenreFilter] = useState('All');
  const [langFilter, setLangFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const audioRef = useRef<HTMLAudioElement | null>(null);

  const genres = ['All', 'Afrobeats', 'Electronic', 'Hip Hop', 'R&B', 'Amapiano', 'Pop', 'Soul'];
  const languages = ['All', 'English', 'French', 'Spanish', 'Yoruba', 'Pidgin', 'Portuguese'];

  const fetchTracks = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const data = await mockService.getTracks({
        genre: genreFilter,
        language: langFilter,
        type: typeFilter
      });
      setTracks(data || []);
    } catch (err) {
      console.error('Error fetching tracks:', err);
    } finally {
      if (!silent) setLoading(false);
    }
  }, [genreFilter, langFilter, typeFilter]);

  useEffect(() => {
    fetchTracks();
    return mockService.subscribe(() => {
      fetchTracks(true);
    });
  }, [fetchTracks]);

  const handlePlay = (track: Track) => {
    if (playingTrackId === track.id) {
      audioRef.current?.pause();
      setPlayingTrackId(null);
      return;
    }

    if (!checkPreviewLimit(track.id)) {
      setPreviewLimitReached(track.id);
      return;
    }

    setPlayingTrackId(track.id);
    if (audioRef.current) {
      audioRef.current.src = track.preview_url || track.audio_url_mp3;
      audioRef.current.volume = 1.0; // Ensure full volume
      audioRef.current.play();
    }
  };

  const handleTimeUpdate = () => {
    if (audioRef.current && audioRef.current.currentTime >= 40) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      setPlayingTrackId(null);
    }
  };

  const [selectedTrack, setSelectedTrack] = useState<Track | null>(null);
  const [showPurchaseModal, setShowPurchaseModal] = useState(false);
  const [purchaseLoading, setPurchaseLoading] = useState(false);
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const handlePurchase = async () => {
    if (!userProfile) {
      navigate('/auth');
      return;
    }
    
    setPurchaseLoading(true);
    setNotification(null);
    try {
      // Simulate Stripe Checkout
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // In a real app, we'd call a Supabase function to handle the escrow and rights assignment
      setNotification({
        message: `Success! Payment for "${selectedTrack?.title}" is held in escrow. You will receive the clean files and agreement shortly.`,
        type: 'success'
      });
      setShowPurchaseModal(false);
      
      // Auto-clear notification
      setTimeout(() => setNotification(null), 5000);
    } catch (err) {
      setNotification({
        message: 'Purchase failed. Please try again.',
        type: 'error'
      });
    } finally {
      setPurchaseLoading(false);
    }
  };

  const filteredTracks = tracks.filter(t => 
    t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.lyrics.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-10">
      <AnimatePresence>
        {notification && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className={`fixed top-24 right-8 z-[110] p-6 rounded-3xl shadow-2xl border flex items-center gap-4 ${
              notification.type === 'success' 
                ? 'bg-white border-green-100 text-green-800' 
                : 'bg-white border-red-100 text-red-800'
            }`}
          >
            {notification.type === 'success' ? <CheckCircle className="text-green-500" /> : <AlertCircle className="text-red-500" />}
            <p className="font-bold text-sm">{notification.message}</p>
            <button onClick={() => setNotification(null)} className="ml-4 text-gray-400 hover:text-gray-600">
              <Hash size={16} className="rotate-45" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
      {/* ... existing header ... */}
      
      {/* Purchase Modal */}
      {showPurchaseModal && selectedTrack && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-[40px] max-w-lg w-full p-10 shadow-2xl space-y-8 animate-in fade-in zoom-in duration-300">
            <div className="text-center space-y-4">
              <div className="w-20 h-20 bg-[#FF6321]/10 rounded-3xl flex items-center justify-center text-[#FF6321] mx-auto">
                <ShoppingBag size={40} />
              </div>
              <h2 className="text-3xl font-bold tracking-tight">Complete Purchase</h2>
              <p className="text-gray-500 font-medium">You are about to acquire exclusive rights for <span className="text-[#1A1A1A]">"{selectedTrack.title}"</span>.</p>
            </div>

            <div className="bg-[#F5F2ED] rounded-3xl p-6 space-y-4">
              <div className="flex justify-between items-center text-sm">
                <span className="text-gray-500 font-medium">Track Price</span>
                <span className="font-bold text-lg">${selectedTrack.price_outright}</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-gray-500 font-medium">Processing Fee</span>
                <span className="font-bold text-lg">$0.00</span>
              </div>
              <div className="pt-4 border-t border-[#E5E0D8] flex justify-between items-center">
                <span className="text-lg font-bold">Total Amount</span>
                <span className="text-2xl font-bold text-[#FF6321]">${selectedTrack.price_outright}</span>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex gap-3 items-start bg-blue-50 p-4 rounded-2xl border border-blue-100">
                <ShieldCheck className="text-blue-600 shrink-0" size={20} />
                <p className="text-[10px] text-blue-800 leading-relaxed font-medium">
                  Your payment is protected by our Escrow system. Funds are only released to the creator after you confirm receipt of the clean files and the Exclusive Rights Assignment Agreement is signed.
                </p>
              </div>

              <div className="flex gap-4">
                <button 
                  onClick={() => setShowPurchaseModal(false)}
                  className="flex-1 py-4 rounded-2xl font-bold text-gray-500 hover:bg-gray-100 transition-all"
                >
                  Cancel
                </button>
                <button 
                  onClick={handlePurchase}
                  disabled={purchaseLoading}
                  className="flex-1 bg-[#FF6321] text-white py-4 rounded-2xl font-bold hover:bg-[#E5551B] transition-all shadow-xl shadow-[#FF6321]/20 disabled:opacity-50"
                >
                  {purchaseLoading ? 'Processing...' : 'Pay with Stripe'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <header className="text-center max-w-3xl mx-auto space-y-6">
        <h1 className="text-5xl font-bold tracking-tight">Discover the Next Big Hit</h1>
        <p className="text-lg text-gray-500 font-medium leading-relaxed">
          Browse original demo tracks from the world's most talented upcoming artists. Secure your exclusive rights or collaborate on a royalty split.
        </p>
        
        <div className="relative max-w-2xl mx-auto group">
          <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-[#FF6321] transition-colors" size={24} />
          <input 
            type="text" 
            placeholder="Search by title, lyrics, or mood..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white border-none rounded-full py-6 pl-16 pr-8 text-lg shadow-2xl shadow-[#FF6321]/5 focus:ring-2 focus:ring-[#FF6321] transition-all"
          />
        </div>
      </header>

      <div className="flex flex-col lg:flex-row gap-10">
        {/* Filters Sidebar */}
        <aside className="lg:w-64 space-y-8 shrink-0">
          <div className="bg-white rounded-3xl p-6 border border-[#E5E0D8] space-y-6">
            <h3 className="text-sm font-bold flex items-center gap-2 uppercase tracking-widest text-gray-400">
              <Filter size={16} />
              <span>Filters</span>
            </h3>

            <div className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-2">Genre</label>
                <select 
                  value={genreFilter}
                  onChange={(e) => setGenreFilter(e.target.value)}
                  className="w-full bg-[#F5F2ED] border-none rounded-xl py-3 px-4 text-xs font-bold focus:ring-2 focus:ring-[#FF6321]"
                >
                  {genres.map(g => <option key={g} value={g}>{g}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-2">Language</label>
                <select 
                  value={langFilter}
                  onChange={(e) => setLangFilter(e.target.value)}
                  className="w-full bg-[#F5F2ED] border-none rounded-xl py-3 px-4 text-xs font-bold focus:ring-2 focus:ring-[#FF6321]"
                >
                  {languages.map(l => <option key={l} value={l}>{l}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-2">Transaction</label>
                <select 
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value)}
                  className="w-full bg-[#F5F2ED] border-none rounded-xl py-3 px-4 text-xs font-bold focus:ring-2 focus:ring-[#FF6321]"
                >
                  <option value="All">All Types</option>
                  <option value="outright">Outright Sale</option>
                  <option value="collaboration">Collaboration</option>
                </select>
              </div>
            </div>

            <button 
              onClick={() => { setGenreFilter('All'); setLangFilter('All'); setTypeFilter('All'); setSearchQuery(''); }}
              className="w-full py-3 text-xs font-bold text-[#FF6321] hover:bg-[#FF6321]/5 rounded-xl transition-all"
            >
              Reset Filters
            </button>
          </div>

          <div className="bg-[#5A5A40] text-white rounded-3xl p-6 space-y-4">
            <ShieldCheck size={24} />
            <h4 className="font-bold text-sm">Safe & Secure</h4>
            <p className="text-[10px] opacity-70 leading-relaxed">
              All payments are held in escrow. Rights transfer agreements are digitally generated and stored on the blockchain.
            </p>
          </div>
        </aside>

        {/* Track Feed */}
        <div className="flex-1 space-y-6">
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="bg-white rounded-3xl p-6 border border-[#E5E0D8] animate-pulse space-y-4">
                  <div className="w-full aspect-video bg-gray-100 rounded-2xl"></div>
                  <div className="h-4 bg-gray-100 rounded w-3/4"></div>
                  <div className="h-3 bg-gray-100 rounded w-1/2"></div>
                </div>
              ))}
            </div>
          ) : filteredTracks.length === 0 ? (
            <div className="bg-white rounded-3xl p-20 text-center border border-[#E5E0D8]">
              <Music className="mx-auto text-gray-300 mb-4" size={48} />
              <p className="text-gray-500 font-medium">No tracks found matching your criteria.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredTracks.map(track => (
                <div key={track.id} className="bg-white rounded-3xl border border-[#E5E0D8] overflow-hidden hover:shadow-2xl hover:shadow-[#FF6321]/5 transition-all group">
                  <div 
                    className="p-6 cursor-pointer"
                    onClick={() => navigate(`/track/${track.id}`)}
                  >
                    <div className="flex justify-between items-start mb-6">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-[#F5F2ED] rounded-2xl flex items-center justify-center text-[#FF6321] group-hover:bg-[#FF6321] group-hover:text-white transition-all">
                          <Music size={24} />
                        </div>
                        <div>
                          <h3 className="font-bold text-lg leading-none mb-1">{track.title}</h3>
                          <p className="text-xs text-gray-400 font-medium">by Creator #{track.creator_id.substring(0, 5)}</p>
                        </div>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                        track.transaction_type === 'outright' ? 'bg-[#FF6321]/10 text-[#FF6321]' : 'bg-[#5A5A40]/10 text-[#5A5A40]'
                      }`}>
                        {track.transaction_type}
                      </span>
                    </div>

                    <div className="relative aspect-video bg-[#F5F2ED] rounded-2xl mb-6 flex items-center justify-center overflow-hidden group/player">
                      <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
                      <button 
                        onClick={() => handlePlay(track)}
                        className="w-16 h-16 bg-white rounded-full flex items-center justify-center text-[#FF6321] shadow-xl transform group-hover/player:scale-110 transition-all z-10"
                      >
                        {playingTrackId === track.id ? <Pause size={24} fill="currentColor" /> : <Play size={24} fill="currentColor" className="ml-1" />}
                      </button>
                      
                      {previewLimitReached === track.id && (
                        <div className="absolute inset-0 bg-black/80 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center z-20">
                          <AlertCircle className="text-[#FF6321] mb-2" size={32} />
                          <p className="text-white text-xs font-bold mb-4">Preview limit reached (5 plays)</p>
                          <button 
                            className="bg-[#FF6321] text-white px-4 py-2 rounded-xl text-[10px] font-bold"
                            onClick={() => setPreviewLimitReached(null)}
                          >
                            Purchase to access full track
                          </button>
                        </div>
                      )}
                      
                      <div className="absolute bottom-4 left-4 right-4 flex justify-between items-center text-[10px] font-bold text-white z-10">
                        <span className="bg-black/40 px-2 py-1 rounded backdrop-blur-md">40s Watermarked Preview</span>
                        <span className="bg-black/40 px-2 py-1 rounded backdrop-blur-md flex items-center gap-1">
                          <Clock size={10} /> 40s Limit
                        </span>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div className="flex flex-wrap gap-2">
                        <span className="bg-[#F5F2ED] px-3 py-1 rounded-lg text-[10px] font-bold text-gray-500 flex items-center gap-1">
                          <Hash size={10} /> {track.genre}
                        </span>
                        <span className="bg-[#F5F2ED] px-3 py-1 rounded-lg text-[10px] font-bold text-gray-500 flex items-center gap-1">
                          <FileText size={10} /> {track.language}
                        </span>
                      </div>

                      <div className="bg-[#F5F2ED]/50 p-4 rounded-2xl border border-dashed border-[#E5E0D8] relative overflow-hidden group/lyrics">
                        <div className="flex justify-between items-center mb-2">
                          <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Sealed Lyrics Teaser</p>
                          <Lock size={10} className="text-gray-300 group-hover/lyrics:text-[#FF6321] transition-colors" />
                        </div>
                        <p className="text-xs text-gray-400 line-clamp-2 italic leading-relaxed blur-[2px] transition-all select-none">
                          "•••••••• •••••••• •••••••• •••••••• •••••••• •••••••• •••••••• ••••••••"
                        </p>
                        <div className="absolute inset-0 bg-gradient-to-t from-[#F5F2ED]/80 to-transparent pointer-events-none"></div>
                      </div>

                      <div className="flex items-center justify-between pt-4 border-t border-[#F5F2ED]">
                        <div>
                          <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Price / Split</p>
                          <p className="text-2xl font-bold text-[#5A5A40]">
                            {track.transaction_type === 'outright' ? `$${track.price_outright}` : `${track.royalty_split_percent}% Split`}
                          </p>
                        </div>
                        <div className="flex gap-2">
                          <button className="p-3 bg-[#F5F2ED] text-gray-500 rounded-2xl hover:bg-[#FF6321]/10 hover:text-[#FF6321] transition-all">
                            <MessageSquare size={20} />
                          </button>
                          <button 
                            onClick={() => { setSelectedTrack(track); setShowPurchaseModal(true); }}
                            className="bg-[#FF6321] text-white px-6 py-3 rounded-2xl font-bold text-sm hover:bg-[#E5551B] transition-all shadow-lg shadow-[#FF6321]/10 flex items-center gap-2"
                          >
                            <ShoppingBag size={18} />
                            <span>{track.transaction_type === 'outright' ? 'Buy Outright' : 'Make Offer'}</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <audio 
        ref={audioRef} 
        onEnded={() => setPlayingTrackId(null)} 
        onTimeUpdate={handleTimeUpdate}
      />
    </div>
  );
}
