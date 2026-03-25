/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { mockService } from '../lib/mockService';
import { Track, UserProfile } from '../types';
import { 
  Upload, Music, DollarSign, Percent, FileText, 
  CheckCircle, Clock, AlertCircle, Plus, Trash2, 
  ExternalLink, Hash, ShieldCheck, Info
} from 'lucide-react';
import { generateTrackHash, timestampOnBlockchain, generateWatermarkedPreview } from '../utils/security';
import { motion, AnimatePresence } from 'motion/react';

interface CreatorDashboardProps {
  userProfile: UserProfile;
}

export default function CreatorDashboard({ userProfile }: CreatorDashboardProps) {
  const navigate = useNavigate();
  const [tracks, setTracks] = useState<Track[]>([]);
  const [loading, setLoading] = useState(true);
  const [showUpload, setShowUpload] = useState(false);
  
  // Form state
  const [title, setTitle] = useState('');
  const [lyrics, setLyrics] = useState('');
  const [genre, setGenre] = useState('Afrobeats');
  const [language, setLanguage] = useState('English');
  const [transactionType, setTransactionType] = useState<'outright' | 'collaboration'>('outright');
  const [priceOutright, setPriceOutright] = useState(100);
  const [royaltySplit, setRoyaltySplit] = useState(50);
  const [upfrontFee, setUpfrontFee] = useState(50);
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [wavFile, setWavFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [searchParams] = useSearchParams();

  const genres = ['Afrobeats', 'Electronic', 'Hip Hop', 'R&B', 'Amapiano', 'Pop', 'Soul'];
  const languages = ['English', 'French', 'Spanish', 'Yoruba', 'Pidgin', 'Portuguese'];

  useEffect(() => {
    if (searchParams.get('upload') === 'true') {
      setShowUpload(true);
    }
  }, [searchParams]);

  const uploadFormRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (showUpload && uploadFormRef.current) {
      uploadFormRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [showUpload]);

  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const fetchTracks = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const data = await mockService.getTracks({ creatorId: userProfile.id });
      setTracks(data || []);
    } catch (err) {
      console.error('Error fetching tracks:', err);
    } finally {
      if (!silent) setLoading(false);
    }
  }, [userProfile.id]);

  useEffect(() => {
    fetchTracks();
    return mockService.subscribe(() => {
      fetchTracks(true);
    });
  }, [fetchTracks]);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!audioFile) {
      setNotification({
        message: 'Please select an audio file (MP3) before publishing.',
        type: 'error'
      });
      return;
    }
    
    setUploading(true);
    setNotification(null);
    try {
      // 1. Generate IP Protection Hash
      const hash = await generateTrackHash(lyrics, audioFile);
      const txId = await timestampOnBlockchain(hash);

      // 2. Simulate Upload (Mock)
      const mp3Url = URL.createObjectURL(audioFile);
      let wavUrl = wavFile ? URL.createObjectURL(wavFile) : undefined;

      // 3. Generate Watermarked Preview (Placeholder)
      const previewUrl = await generateWatermarkedPreview(mp3Url);

      // 4. Save Track Metadata to Mock Service
      await mockService.uploadTrack({
        creator_id: userProfile.id,
        title,
        lyrics,
        audio_url_mp3: mp3Url,
        audio_url_wav: wavUrl,
        preview_url: previewUrl,
        genre,
        language,
        transaction_type: transactionType,
        price_outright: transactionType === 'outright' ? priceOutright : undefined,
        royalty_split_percent: transactionType === 'collaboration' ? royaltySplit : undefined,
        upfront_fee: transactionType === 'collaboration' ? upfrontFee : undefined,
        blockchain_hash: hash,
        blockchain_tx_id: txId,
        status: 'available'
      });

      // 5. Update local state immediately
      await fetchTracks(true);

      // Reset form
      setTitle('');
      setLyrics('');
      setAudioFile(null);
      setWavFile(null);
      setShowUpload(false);
      
      // Success notification
      setNotification({
        message: 'Track published successfully! Your IP is now protected on the blockchain.',
        type: 'success'
      });
      
      // Auto-clear notification
      setTimeout(() => setNotification(null), 5000);
    } catch (err: any) {
      setNotification({
        message: `Upload failed: ${err.message}`,
        type: 'error'
      });
    } finally {
      setUploading(false);
    }
  };

  const calculatePayout = (amount: number) => {
    const commission = amount * 0.15;
    const stripeFee = amount * 0.03 + 0.3;
    return (amount - commission - stripeFee).toFixed(2);
  };

  return (
    <div className="space-y-10">
      <AnimatePresence>
        {notification && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className={`fixed top-24 right-8 z-50 p-6 rounded-3xl shadow-2xl border flex items-center gap-4 ${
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

      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-bold tracking-tight mb-2">Creator Dashboard</h1>
          <p className="text-gray-500 font-medium">Manage your tracks, track earnings, and protect your IP.</p>
        </div>
        <button 
          onClick={() => {
            const nextState = !showUpload;
            setShowUpload(nextState);
            if (nextState) {
              setTimeout(() => {
                uploadFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }, 100);
            }
          }}
          className="bg-[#FF6321] text-white px-10 py-5 rounded-2xl font-bold hover:bg-[#E5551B] transition-all shadow-2xl shadow-[#FF6321]/30 flex items-center justify-center gap-3 transform hover:scale-105 active:scale-95"
        >
          {showUpload ? <Clock size={24} /> : <Plus size={24} />}
          <span className="text-lg">{showUpload ? 'Cancel Upload' : 'Upload New Track'}</span>
        </button>
      </header>

      {showUpload && (
        <div ref={uploadFormRef} className="bg-white rounded-3xl border border-[#E5E0D8] p-8 shadow-2xl shadow-[#FF6321]/5">
          <h2 className="text-2xl font-bold mb-8 flex items-center gap-3">
            <Upload className="text-[#FF6321]" />
            <span>Upload Demo Track</span>
          </h2>
          
          <form onSubmit={handleUpload} className="grid grid-cols-1 lg:grid-cols-2 gap-10">
            <div className="space-y-6">
              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-gray-400 mb-2">Track Title</label>
                <input 
                  type="text" 
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-[#F5F2ED] border-none rounded-2xl py-4 px-6 text-sm focus:ring-2 focus:ring-[#FF6321] transition-all"
                  placeholder="e.g. Midnight Groove"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-gray-400 mb-2">Full Lyrics</label>
                <textarea 
                  required
                  value={lyrics}
                  onChange={(e) => setLyrics(e.target.value)}
                  className="w-full bg-[#F5F2ED] border-none rounded-2xl py-4 px-6 text-sm focus:ring-2 focus:ring-[#FF6321] transition-all min-h-[200px]"
                  placeholder="Paste your full lyrics here..."
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest text-gray-400 mb-2">Genre</label>
                  <select 
                    value={genre}
                    onChange={(e) => setGenre(e.target.value)}
                    className="w-full bg-[#F5F2ED] border-none rounded-2xl py-4 px-6 text-sm focus:ring-2 focus:ring-[#FF6321] transition-all"
                  >
                    {genres.map(g => <option key={g} value={g}>{g}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest text-gray-400 mb-2">Language</label>
                  <select 
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                    className="w-full bg-[#F5F2ED] border-none rounded-2xl py-4 px-6 text-sm focus:ring-2 focus:ring-[#FF6321] transition-all"
                  >
                    {languages.map(l => <option key={l} value={l}>{l}</option>)}
                  </select>
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <div className="bg-[#F5F2ED] p-6 rounded-3xl border border-[#E5E0D8]">
                <h3 className="text-sm font-bold mb-4 flex items-center gap-2">
                  <DollarSign size={16} className="text-[#FF6321]" />
                  <span>Transaction Settings</span>
                </h3>
                
                <div className="flex gap-4 mb-6">
                  <button 
                    type="button"
                    onClick={() => setTransactionType('outright')}
                    className={`flex-1 py-3 rounded-xl text-xs font-bold transition-all ${transactionType === 'outright' ? 'bg-[#FF6321] text-white' : 'bg-white text-gray-500'}`}
                  >
                    Outright Sale
                  </button>
                  <button 
                    type="button"
                    onClick={() => setTransactionType('collaboration')}
                    className={`flex-1 py-3 rounded-xl text-xs font-bold transition-all ${transactionType === 'collaboration' ? 'bg-[#FF6321] text-white' : 'bg-white text-gray-500'}`}
                  >
                    Collaboration
                  </button>
                </div>

                {transactionType === 'outright' ? (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-2">Sale Price ($)</label>
                      <input 
                        type="number" 
                        min="50"
                        value={priceOutright}
                        onChange={(e) => setPriceOutright(Number(e.target.value))}
                        className="w-full bg-white border-none rounded-xl py-3 px-4 text-sm focus:ring-2 focus:ring-[#FF6321]"
                      />
                      <p className="text-[10px] text-gray-400 mt-2 italic">Min $50. Recommended: $100 - $500.</p>
                    </div>
                    <div className="bg-white/50 p-4 rounded-xl border border-dashed border-[#E5E0D8]">
                      <div className="flex justify-between text-xs mb-2">
                        <span className="text-gray-500">Platform Fee (15%)</span>
                        <span className="font-bold">-${(priceOutright * 0.15).toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-sm font-bold text-[#5A5A40]">
                        <span>Estimated Payout</span>
                        <span>${calculatePayout(priceOutright)}</span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-2">Royalty Split (%)</label>
                        <input 
                          type="number" 
                          min="20"
                          max="80"
                          value={royaltySplit}
                          onChange={(e) => setRoyaltySplit(Number(e.target.value))}
                          className="w-full bg-white border-none rounded-xl py-3 px-4 text-sm focus:ring-2 focus:ring-[#FF6321]"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-2">Upfront Fee ($)</label>
                        <input 
                          type="number" 
                          min="20"
                          value={upfrontFee}
                          onChange={(e) => setUpfrontFee(Number(e.target.value))}
                          className="w-full bg-white border-none rounded-xl py-3 px-4 text-sm focus:ring-2 focus:ring-[#FF6321]"
                        />
                      </div>
                    </div>
                    <p className="text-[10px] text-gray-400 italic">Min split: 20%. Min upfront: $20 (optional).</p>
                    <div className="bg-white/50 p-4 rounded-xl border border-dashed border-[#E5E0D8]">
                      <div className="flex justify-between text-sm font-bold text-[#5A5A40]">
                        <span>Upfront Payout</span>
                        <span>${calculatePayout(upfrontFee)}</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest text-gray-400 mb-2">Beat Audio (MP3 Required)</label>
                  <div className="relative group">
                    <input 
                      type="file" 
                      accept=".mp3"
                      required
                      onChange={(e) => setAudioFile(e.target.files?.[0] || null)}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                    />
                    <div className="bg-[#F5F2ED] border-2 border-dashed border-[#E5E0D8] group-hover:border-[#FF6321] rounded-2xl p-6 text-center transition-all">
                      <Music className="mx-auto text-gray-400 mb-2" size={24} />
                      <p className="text-xs font-bold text-gray-500">{audioFile ? audioFile.name : 'Click to upload MP3'}</p>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest text-gray-400 mb-2">High Quality (WAV Optional)</label>
                  <div className="relative group">
                    <input 
                      type="file" 
                      accept=".wav"
                      onChange={(e) => setWavFile(e.target.files?.[0] || null)}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                    />
                    <div className="bg-[#F5F2ED] border-2 border-dashed border-[#E5E0D8] group-hover:border-[#FF6321] rounded-2xl p-6 text-center transition-all">
                      <FileText className="mx-auto text-gray-400 mb-2" size={24} />
                      <p className="text-xs font-bold text-gray-500">{wavFile ? wavFile.name : 'Click to upload WAV'}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-[#5A5A40]/5 p-4 rounded-2xl flex gap-3 items-start">
                <ShieldCheck className="text-[#5A5A40] shrink-0" size={18} />
                <p className="text-[10px] text-[#5A5A40] leading-relaxed">
                  By uploading, you certify this is your original work. We will generate a SHA-256 hash and timestamp it on the blockchain for IP protection.
                </p>
              </div>

              <button 
                type="submit"
                disabled={uploading}
                className="w-full bg-[#5A5A40] text-white py-4 rounded-2xl font-bold hover:bg-[#4A4A35] transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {uploading ? 'Processing & Timestamping...' : 'Publish to Marketplace'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <h2 className="text-2xl font-bold flex items-center gap-3">
            <Music className="text-[#FF6321]" />
            <span>Your Uploaded Tracks</span>
          </h2>

          {loading ? (
            <div className="bg-white rounded-3xl p-12 text-center border border-[#E5E0D8]">
              <div className="animate-spin w-8 h-8 border-4 border-[#FF6321] border-t-transparent rounded-full mx-auto mb-4"></div>
              <p className="text-gray-500 font-medium">Loading your catalog...</p>
            </div>
          ) : tracks.length === 0 ? (
            <div className="bg-white rounded-[2.5rem] p-20 text-center border-2 border-dashed border-[#E5E0D8]">
              <div className="w-24 h-24 bg-[#F5F2ED] rounded-full flex items-center justify-center text-gray-300 mx-auto mb-8">
                <Music size={48} />
              </div>
              <h3 className="text-2xl font-bold mb-4">No tracks uploaded yet</h3>
              <p className="text-gray-500 font-medium mb-10 max-w-md mx-auto">
                Start selling your music to global labels and artists. Your first upload is protected by blockchain timestamping.
              </p>
              <motion.button 
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                type="button"
                onClick={() => {
                  setShowUpload(true);
                }}
                className="text-[#FF6321] font-bold text-lg hover:underline flex items-center gap-2 mx-auto cursor-pointer relative z-30 py-4 px-8 bg-[#FF6321]/5 rounded-2xl transition-all"
              >
                <Plus size={20} />
                <span>Click here to upload your first track</span>
              </motion.button>
            </div>
          ) : (
            <div className="space-y-4">
              {tracks.map(track => (
                <div 
                  key={track.id} 
                  className="bg-white rounded-3xl p-6 border border-[#E5E0D8] hover:shadow-xl hover:shadow-[#FF6321]/5 transition-all flex flex-col md:flex-row gap-6 items-center cursor-pointer"
                  onClick={() => navigate(`/track/${track.id}`)}
                >
                  <div className="w-16 h-16 bg-[#F5F2ED] rounded-2xl flex items-center justify-center text-[#FF6321] shrink-0">
                    <Music size={32} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-1">
                      <h3 className="font-bold text-lg truncate">{track.title}</h3>
                      <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                        track.status === 'available' ? 'bg-green-100 text-green-700' : 
                        track.status === 'sold_outright' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'
                      }`}>
                        {track.status.replace('_', ' ')}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-4 text-xs text-gray-500 font-medium">
                      <span className="flex items-center gap-1"><Hash size={12} /> {track.genre}</span>
                      <span className="flex items-center gap-1"><FileText size={12} /> {track.language}</span>
                      <span className="flex items-center gap-1"><Clock size={12} /> {new Date(track.created_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <p className="text-lg font-bold text-[#5A5A40]">
                      {track.transaction_type === 'outright' ? `$${track.price_outright}` : `${track.royalty_split_percent}% Split`}
                    </p>
                    <div className="flex gap-2">
                      <button className="p-2 hover:bg-gray-100 rounded-xl text-gray-400 hover:text-[#FF6321] transition-colors">
                        <ExternalLink size={18} />
                      </button>
                      <button className="p-2 hover:bg-gray-100 rounded-xl text-gray-400 hover:text-red-600 transition-colors">
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-6">
          <h2 className="text-2xl font-bold flex items-center gap-3">
            <DollarSign className="text-[#FF6321]" />
            <span>Earnings Overview</span>
          </h2>
          
          <div className="bg-[#5A5A40] text-white rounded-3xl p-8 shadow-2xl shadow-[#5A5A40]/20 relative overflow-hidden">
            <div className="relative z-10">
              <p className="text-xs font-bold uppercase tracking-widest opacity-60 mb-2">Total Payouts</p>
              <h3 className="text-4xl font-bold mb-8">$0.00</h3>
              
              <div className="space-y-4">
                <div className="flex justify-between items-center text-sm">
                  <span className="opacity-60">Pending Escrow</span>
                  <span className="font-bold">$0.00</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="opacity-60">Available for Withdrawal</span>
                  <span className="font-bold">$0.00</span>
                </div>
              </div>
              
              <button className="w-full bg-white text-[#5A5A40] py-4 rounded-2xl font-bold mt-8 hover:bg-gray-100 transition-all">
                Withdraw Funds
              </button>
            </div>
            <div className="absolute -right-10 -bottom-10 opacity-10">
              <DollarSign size={200} />
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-[#E5E0D8] p-6 space-y-4">
            <h4 className="text-sm font-bold flex items-center gap-2">
              <Info size={16} className="text-[#FF6321]" />
              <span>IP Protection Status</span>
            </h4>
            <div className="space-y-3">
              <div className="flex items-center gap-3 text-xs">
                <CheckCircle size={14} className="text-green-500" />
                <span className="text-gray-600">All tracks SHA-256 Hashed</span>
              </div>
              <div className="flex items-center gap-3 text-xs">
                <CheckCircle size={14} className="text-green-500" />
                <span className="text-gray-600">Blockchain Timestamped</span>
              </div>
              <div className="flex items-center gap-3 text-xs">
                <Clock size={14} className="text-blue-500" />
                <span className="text-gray-600">Watermarks Generated</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
