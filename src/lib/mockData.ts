/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { UserProfile, Track, Purchase, Collaboration } from '../types';

export const MOCK_USERS: UserProfile[] = [
  {
    id: 'user_creator_1',
    email: 'creator@example.com',
    role: 'creator',
    full_name: 'Alex Rivers',
    verified: true,
  },
  {
    id: 'user_buyer_1',
    email: 'buyer@example.com',
    role: 'buyer',
    full_name: 'Sarah Chen',
    verified: true,
  },
  {
    id: 'user_admin_1',
    email: 'admin@example.com',
    role: 'admin',
    full_name: 'Market Admin',
    verified: true,
  },
];

export const MOCK_TRACKS: Track[] = [
  {
    id: 'track_1',
    creator_id: 'user_creator_1',
    title: 'Midnight Groove',
    lyrics: 'Midnight groove, feel the move, smooth rhythm in the air tonight...',
    audio_url_mp3: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
    preview_url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
    genre: 'Afrobeats',
    language: 'English',
    transaction_type: 'outright',
    price_outright: 250,
    blockchain_hash: 'hash_123',
    blockchain_tx_id: 'tx_abc',
    status: 'available',
    created_at: new Date().toISOString(),
  },
  {
    id: 'track_2',
    creator_id: 'user_creator_1',
    title: 'Urban Rhythm',
    lyrics: 'Urban rhythm, street life, concrete jungle where we thrive...',
    audio_url_mp3: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
    preview_url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
    genre: 'Electronic',
    language: 'English',
    transaction_type: 'collaboration',
    royalty_split_percent: 40,
    upfront_fee: 100,
    blockchain_hash: 'hash_456',
    blockchain_tx_id: 'tx_def',
    status: 'available',
    created_at: new Date().toISOString(),
  },
  {
    id: 'track_3',
    creator_id: 'user_creator_1',
    title: 'Celestial Harmony',
    lyrics: 'Celestial harmony, stars aligned, peace of mind we find...',
    audio_url_mp3: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
    preview_url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
    genre: 'Soul',
    language: 'English',
    transaction_type: 'outright',
    price_outright: 150,
    blockchain_hash: 'hash_789',
    blockchain_tx_id: 'tx_ghi',
    status: 'sold_outright',
    created_at: new Date().toISOString(),
  },
];

export const MOCK_PURCHASES: (Purchase & { track: Track })[] = [
  {
    id: 'purchase_1',
    buyer_id: 'user_buyer_1',
    track_id: 'track_3',
    price_paid: 150,
    status: 'completed',
    track: MOCK_TRACKS[2],
    lyrics_unlocked: true,
    created_at: new Date().toISOString(),
  },
];

export const MOCK_COLLABORATIONS: (Collaboration & { track: Track })[] = [
  {
    id: 'collab_1',
    track_id: 'track_2',
    buyer_id: 'user_buyer_1',
    creator_id: 'user_creator_1',
    royalty_split_percent: 40,
    upfront_fee_paid: 100,
    status: 'active',
    signed_by_creator: true,
    signed_by_buyer: true,
    lyrics_unlocked: true,
    track: MOCK_TRACKS[1],
    created_at: new Date().toISOString(),
  },
];
