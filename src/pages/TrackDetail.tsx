/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { mockService } from '../lib/mockService';
import { Track, UserProfile } from '../types';
import { 
  Music, Play, Pause, DollarSign, Percent, 
  FileText, Hash, Clock, ShoppingBag, 
  ShieldCheck, ArrowLeft, Mail, Lock, Unlock,
  CheckCircle, AlertCircle, Fingerprint, Database, User,
  Volume2, VolumeX
} from 'lucide-react';
import Equalizer from '../components/Equalizer';
import { motion, AnimatePresence } from 'motion/react';

interface TrackDetailProps {
  userProfile: UserProfile | null;
}

export default function TrackDetail({ userProfile }: TrackDetailProps) {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [track, setTrack] = useState<Track | null>(null);
  const [loading, setLoading] = useState(true);
  const [playing, setPlaying] = useState(false);
  const [lyricsUnlocked, setLyricsUnlocked] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(40); // 40s limit
  const [volume, setVolume] = useState(0.8);
  const [isMuted, setIsMuted] = useState(false);
  const [purchaseLoading, setPurchaseLoading] = useState(false);
  const [showPurchaseModal, setShowPurchaseModal] = useState(false);
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const [audioElement, setAudioElement] = useState<HTMLAudioElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (id) {
      fetchTrack(id);
    }
  }, [id, userProfile]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime);
      if (audioRef.current.currentTime >= 40) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
        setPlaying(false);
        setCurrentTime(0);
      }
    }
  };

  const handlePlay = () => {
    if (audioRef.current) {
      if (playing) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setPlaying(!playing);
    }
  };

  const fetchTrack = async (trackId: string) => {
    setLoading(true);
    try {
      const data = await mockService.getTrackById(trackId);
      if (data) {
        setTrack(data);
        
        // Check if lyrics should be unlocked
        if (userProfile) {
          const purchase = await mockService.getPurchasesForTrack(userProfile.id, trackId);
          const collab = await mockService.getCollaborationsForTrack(userProfile.id, trackId);
          if (purchase?.lyrics_unlocked || collab?.lyrics_unlocked || data.creator_id === userProfile.id) {
            setLyricsUnlocked(true);
          }
        }
      }
    } catch (err) {
      console.error('Error fetching track:', err);
    } finally {
      setLoading(false);
    }
  };

  const handlePurchase = async () => {
    if (!userProfile || !track) {
      navigate('/auth');
      return;
    }
    
    setPurchaseLoading(true);
    try {
      if (track.transaction_type === 'outright') {
        await mockService.purchaseTrack(userProfile.id, track.id, track.price_outright || 0);
      } else {
        await mockService.createCollaboration(
          userProfile.id, 
          track.id, 
          track.creator_id, 
          track.royalty_split_percent || 0, 
          track.upfront_fee || 0
        );
      }
      setLyricsUnlocked(true);
      setShowPurchaseModal(false);
      setNotification({
        message: 'Purchase successful! Lyrics and clean files are now unlocked.',
        type: 'success'
      });
      fetchTrack(track.id);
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

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F5F2ED] flex items-center justify-center">
        <div className="animate-spin w-12 h-12 border-4 border-[#FF6321] border-t-transparent rounded-full"></div>
      </div>
    );
  }

  if (!track) {
    return (
      <div className="min-h-screen bg-[#F5F2ED] flex flex-col items-center justify-center p-8">
        <AlertCircle size={64} className="text-red-500 mb-4" />
        <h2 className="text-2xl font-bold mb-4">Track Not Found</h2>
        <button onClick={() => navigate('/marketplace')} className="text-[#FF6321] font-bold hover:underline">
          Back to Marketplace
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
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

      <button 
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-gray-500 font-bold hover:text-[#FF6321] transition-colors"
      >
        <ArrowLeft size={20} />
        <span>Back</span>
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2 space-y-12">
          <div className="bg-white rounded-[40px] p-8 md:p-12 border border-[#E5E0D8] shadow-2xl shadow-[#FF6321]/5">
            <div className="flex flex-col md:flex-row justify-between gap-8 mb-12">
              <div className="flex items-center gap-6">
                <div className="w-24 h-24 bg-gradient-to-br from-[#FF6321] to-[#FF8C5A] rounded-[32px] flex items-center justify-center text-white shadow-xl shadow-[#FF6321]/20">
                  <Music size={48} />
                </div>
                <div>
                  <h1 className="text-4xl font-bold tracking-tight mb-2">{track.title}</h1>
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-[#F5F2ED] rounded-full flex items-center justify-center text-[#5A5A40]">
                      <User size={16} />
                    </div>
                    <p className="text-gray-400 font-medium">
                      by <span className="text-[#5A5A40] font-bold">Creator #{track.creator_id.substring(0, 8)}</span>
                    </p>
                    {track.status === 'sold_outright' && (
                      <span className="bg-red-100 text-red-600 px-3 py-1 rounded-full text-[10px] uppercase tracking-widest font-bold">Sold Outright</span>
                    )}
                  </div>
                </div>
              </div>
              <div className="flex flex-wrap gap-3">
                <div className="bg-[#F5F2ED] px-4 py-3 rounded-2xl border border-[#E5E0D8] flex flex-col items-center min-w-[80px]">
                  <span className="text-[10px] uppercase font-bold text-gray-400 tracking-widest mb-1">Genre</span>
                  <span className="text-sm font-bold text-[#5A5A40]">{track.genre}</span>
                </div>
                <div className="bg-[#F5F2ED] px-4 py-3 rounded-2xl border border-[#E5E0D8] flex flex-col items-center min-w-[80px]">
                  <span className="text-[10px] uppercase font-bold text-gray-400 tracking-widest mb-1">BPM</span>
                  <span className="text-sm font-bold text-[#5A5A40]">124</span>
                </div>
                <div className="bg-[#F5F2ED] px-4 py-3 rounded-2xl border border-[#E5E0D8] flex flex-col items-center min-w-[80px]">
                  <span className="text-[10px] uppercase font-bold text-gray-400 tracking-widest mb-1">Key</span>
                  <span className="text-sm font-bold text-[#5A5A40]">Am</span>
                </div>
              </div>
            </div>

            <div className="bg-[#1A1A1A] rounded-[32px] p-8 text-white relative overflow-hidden group shadow-2xl shadow-black/20">
              <div className="relative z-10 flex flex-col items-center gap-8">
                  <div className="flex items-center gap-12">
                    <button 
                      onClick={handlePlay}
                      className="w-24 h-24 bg-[#FF6321] rounded-full flex items-center justify-center text-white shadow-2xl shadow-[#FF6321]/40 transform hover:scale-110 active:scale-95 transition-all"
                    >
                      {playing ? <Pause size={40} fill="currentColor" /> : <Play size={40} fill="currentColor" className="ml-2" />}
                    </button>
                    
                    <div className="hidden md:flex flex-col gap-1">
                      <p className="text-xs font-bold uppercase tracking-widest text-white/40">Now Playing</p>
                      <p className="text-xl font-bold truncate max-w-[200px]">{track.title}</p>
                      <div className="flex gap-1 mt-2">
                        {[...Array(8)].map((_, i) => (
                          <motion.div 
                            key={i}
                            animate={{ height: playing ? [8, 24, 12, 20, 8] : 8 }}
                            transition={{ repeat: Infinity, duration: 0.5 + i * 0.1 }}
                            className="w-1 bg-[#FF6321] rounded-full"
                          />
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center gap-4 ml-auto">
                      <button 
                        onClick={() => setIsMuted(!isMuted)}
                        className="text-white/60 hover:text-white transition-colors"
                      >
                        {isMuted || volume === 0 ? <VolumeX size={24} /> : <Volume2 size={24} />}
                      </button>
                      <input 
                        type="range" 
                        min="0" 
                        max="1" 
                        step="0.01" 
                        value={isMuted ? 0 : volume}
                        onChange={(e) => {
                          setVolume(parseFloat(e.target.value));
                          if (isMuted) setIsMuted(false);
                        }}
                        className="w-24 h-1 bg-white/20 rounded-full appearance-none cursor-pointer accent-[#FF6321]"
                      />
                    </div>
                  </div>
                
                <div className="w-full space-y-4">
                  <div className="h-2 bg-white/10 rounded-full overflow-hidden relative">
                    <div 
                      className="h-full bg-gradient-to-r from-[#FF6321] to-[#FF8C5A] transition-all duration-100 ease-linear"
                      style={{ width: `${(currentTime / 40) * 100}%` }}
                    />
                    {/* Progress markers */}
                    <div className="absolute inset-0 flex justify-between px-2">
                      {[...Array(10)].map((_, i) => (
                        <div key={i} className="w-px h-full bg-white/5" />
                      ))}
                    </div>
                  </div>
                  <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest opacity-60">
                    <span className="flex items-center gap-1"><Clock size={12} /> 40s Watermarked Preview</span>
                    <span className="flex items-center gap-1 text-[#FF6321]"><ShieldCheck size={12} /> Real-time Watermark Active</span>
                  </div>
                </div>
              </div>
              {/* Decorative background */}
              <div className="absolute top-0 right-0 w-96 h-96 bg-[#FF6321]/5 rounded-full blur-[100px] -z-0"></div>
              <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-500/5 rounded-full blur-[100px] -z-0"></div>
            </div>

            <Equalizer audioElement={audioElement} />

            <div className="bg-[#F5F2ED] rounded-[40px] p-8 border border-[#E5E0D8] space-y-6">
              <h3 className="text-sm font-bold flex items-center gap-2 uppercase tracking-widest text-[#5A5A40]">
                <ShieldCheck size={16} />
                <span>Intellectual Property Protection</span>
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-white p-4 rounded-2xl border border-[#E5E0D8] flex items-center gap-4">
                  <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600">
                    <Fingerprint size={20} />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400">SHA-256 Hash</p>
                    <p className="text-xs font-mono font-bold truncate max-w-[150px]">{track.blockchain_hash}</p>
                  </div>
                </div>
                <div className="bg-white p-4 rounded-2xl border border-[#E5E0D8] flex items-center gap-4">
                  <div className="w-10 h-10 bg-purple-50 rounded-xl flex items-center justify-center text-purple-600">
                    <Database size={20} />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Blockchain ID</p>
                    <p className="text-xs font-mono font-bold truncate max-w-[150px]">{track.blockchain_tx_id}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-[40px] p-12 border border-[#E5E0D8] space-y-8 relative overflow-hidden">
            <div className="flex items-center justify-between relative z-10">
              <h2 className="text-2xl font-bold flex items-center gap-3">
                <Mail className="text-[#FF6321]" />
                <span>Sealed Lyrics Envelope</span>
              </h2>
              <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-gray-400">
                <ShieldCheck size={14} />
                <span>IP Protected & Sealed</span>
              </div>
            </div>

            <AnimatePresence mode="wait">
              {lyricsUnlocked ? (
                <motion.div 
                  key="unlocked"
                  initial={{ opacity: 0, scale: 0.95, rotateX: -90 }}
                  animate={{ opacity: 1, scale: 1, rotateX: 0 }}
                  transition={{ type: "spring", damping: 20, stiffness: 100 }}
                  className="bg-[#F5F2ED] p-10 rounded-3xl border-2 border-[#FF6321]/20 relative"
                >
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-white px-4 py-1 rounded-full border border-[#FF6321]/20 flex items-center gap-2 text-[#FF6321] text-[10px] font-bold uppercase tracking-widest shadow-sm">
                    <Unlock size={12} />
                    <span>Envelope Opened</span>
                  </div>
                  <div className="flex items-center gap-3 mb-8 text-[#FF6321]">
                    <FileText size={20} />
                    <span className="text-sm font-bold uppercase tracking-widest">Full Lyrics Unlocked</span>
                  </div>
                  <pre className="whitespace-pre-wrap font-serif text-xl leading-relaxed text-[#5A5A40] selection:bg-[#FF6321]/20">
                    {track.lyrics}
                  </pre>
                </motion.div>
              ) : (
                <motion.div 
                  key="locked"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0, scale: 1.1, filter: "blur(10px)" }}
                  className="relative group cursor-pointer perspective-1000"
                  onClick={() => setShowPurchaseModal(true)}
                >
                  <div className="bg-[#F5F2ED] p-16 rounded-3xl border-2 border-dashed border-[#E5E0D8] flex flex-col items-center justify-center text-center space-y-8 group-hover:border-[#FF6321]/30 transition-all relative overflow-hidden">
                    {/* Envelope Flap Effect */}
                    <div className="absolute top-0 left-0 right-0 h-1/2 bg-gradient-to-b from-white/40 to-transparent pointer-events-none"></div>
                    
                    <div className="relative">
                      <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center text-gray-300 shadow-xl group-hover:text-[#FF6321] group-hover:scale-110 transition-all duration-500">
                        <Lock size={40} />
                      </div>
                      <motion.div 
                        animate={{ scale: [1, 1.2, 1] }}
                        transition={{ repeat: Infinity, duration: 2 }}
                        className="absolute -top-2 -right-2 w-8 h-8 bg-[#FF6321] rounded-full flex items-center justify-center text-white shadow-lg"
                      >
                        <ShieldCheck size={16} />
                      </motion.div>
                    </div>

                    <div className="space-y-3">
                      <h4 className="text-2xl font-bold text-[#1A1A1A]">Lyrics Sealed in Envelope</h4>
                      <p className="text-sm text-gray-500 max-w-xs mx-auto font-medium">
                        This envelope contains the full lyrics and rights assignment. It will only open upon successful escrow payment.
                      </p>
                    </div>

                    <div className="flex flex-col items-center gap-4">
                      <div className="bg-white px-8 py-4 rounded-2xl text-xs font-bold text-[#FF6321] uppercase tracking-widest shadow-xl shadow-[#FF6321]/10 group-hover:bg-[#FF6321] group-hover:text-white transition-all">
                        Purchase to Open Envelope
                      </div>
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
                        <Fingerprint size={12} />
                        Hashed: {track.blockchain_hash.substring(0, 12)}...
                      </p>
                    </div>

                    {/* Wax Seal Effect */}
                    <div className="absolute bottom-8 right-8 w-16 h-16 bg-[#FF6321]/10 rounded-full border-4 border-[#FF6321]/20 flex items-center justify-center rotate-12 opacity-40 group-hover:opacity-100 transition-opacity">
                      <Music size={24} className="text-[#FF6321]" />
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        <div className="space-y-8">
          <div className="bg-[#5A5A40] text-white rounded-[40px] p-8 shadow-2xl shadow-[#5A5A40]/20 sticky top-24">
            <h3 className="text-xs font-bold uppercase tracking-widest opacity-60 mb-6">Acquisition Options</h3>
            
            <div className="space-y-4 mb-8">
              <div className={`p-6 rounded-3xl border-2 transition-all cursor-pointer ${track.transaction_type === 'outright' ? 'bg-white/10 border-[#FF6321]' : 'border-white/10 opacity-60'}`}>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-bold">Outright Sale</span>
                  <ShoppingBag size={18} className={track.transaction_type === 'outright' ? 'text-[#FF6321]' : ''} />
                </div>
                <p className="text-2xl font-bold">${track.price_outright || 'N/A'}</p>
                <p className="text-[10px] opacity-60 mt-2">100% Ownership & Master Rights</p>
              </div>

              <div className={`p-6 rounded-3xl border-2 transition-all cursor-pointer ${track.transaction_type === 'collaboration' ? 'bg-white/10 border-[#FF6321]' : 'border-white/10 opacity-60'}`}>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-bold">Collaboration</span>
                  <Percent size={18} className={track.transaction_type === 'collaboration' ? 'text-[#FF6321]' : ''} />
                </div>
                <p className="text-2xl font-bold">{track.royalty_split_percent || 'N/A'}% Split</p>
                <p className="text-[10px] opacity-60 mt-2">Shared Rights & Upfront Fee</p>
              </div>
            </div>

            <button 
              onClick={() => setShowPurchaseModal(true)}
              disabled={track.status === 'sold_outright'}
              className="w-full bg-[#FF6321] text-white py-5 rounded-2xl font-bold text-lg hover:bg-[#E5551B] transition-all shadow-2xl shadow-[#FF6321]/30 flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ShoppingBag size={24} />
              <span>{track.status === 'sold_outright' ? 'Sold Out' : track.transaction_type === 'outright' ? 'Buy Now' : 'Start Collaboration'}</span>
            </button>

            <div className="mt-8 space-y-4">
              <div className="flex items-center gap-3 text-xs opacity-60">
                <ShieldCheck size={14} />
                <span>Secure Escrow Payment</span>
              </div>
              <div className="flex items-center gap-3 text-xs opacity-60">
                <Mail size={14} />
                <span>Direct Creator Access</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Purchase Modal */}
      {showPurchaseModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-[40px] p-8 md:p-12 max-w-lg w-full shadow-2xl space-y-8">
            <div className="text-center space-y-2">
              <h2 className="text-3xl font-bold">Confirm Acquisition</h2>
              <p className="text-gray-500 font-medium">You are about to acquire rights for "{track.title}"</p>
            </div>

            <div className="bg-[#F5F2ED] rounded-3xl p-6 space-y-4">
              <div className="flex justify-between items-center text-sm">
                <span className="text-gray-500 font-medium">
                  {track.transaction_type === 'outright' ? 'Track Price' : 'Upfront Fee'}
                </span>
                <span className="font-bold text-lg">
                  ${track.transaction_type === 'outright' ? track.price_outright : track.upfront_fee}
                </span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-gray-500 font-medium">Processing Fee</span>
                <span className="font-bold text-lg">$0.00</span>
              </div>
              <div className="pt-4 border-t border-[#E5E0D8] flex justify-between items-center">
                <span className="text-lg font-bold">Total Amount</span>
                <span className="text-2xl font-bold text-[#FF6321]">
                  ${track.transaction_type === 'outright' ? track.price_outright : track.upfront_fee}
                </span>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex gap-3 items-start bg-blue-50 p-4 rounded-2xl border border-blue-100">
                <ShieldCheck className="text-blue-600 shrink-0" size={20} />
                <p className="text-[10px] text-blue-800 leading-relaxed font-medium">
                  Your payment is protected by our Escrow system. Funds are only released to the creator after you confirm receipt of the clean files and the agreement is signed.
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
                  {purchaseLoading ? 'Processing...' : 'Confirm & Pay'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <audio 
        ref={(el) => {
          audioRef.current = el;
          if (el) setAudioElement(el);
        }}
        src={track.preview_url || track.audio_url_mp3} 
        onEnded={() => setPlaying(false)}
        onTimeUpdate={handleTimeUpdate}
        crossOrigin="anonymous"
      />
    </div>
  );
}
