/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UserRole = 'creator' | 'buyer' | 'admin';

export interface UserProfile {
  id: string;
  email: string;
  role: UserRole;
  full_name: string;
  verified: boolean;
}

export type TransactionType = 'outright' | 'collaboration';
export type TrackStatus = 'available' | 'sold_outright' | 'collaboration_active' | 'removed';

export interface Track {
  id: string;
  creator_id: string;
  title: string;
  lyrics: string;
  audio_url_mp3: string;
  audio_url_wav?: string;
  preview_url?: string;
  language: string;
  genre: string;
  transaction_type: TransactionType;
  price_outright?: number;
  royalty_split_percent?: number;
  upfront_fee?: number;
  blockchain_hash: string;
  blockchain_tx_id: string;
  status: TrackStatus;
  created_at: string;
}

export interface Purchase {
  id: string;
  buyer_id: string;
  track_id: string;
  price_paid: number;
  status: 'pending' | 'completed' | 'disputed';
  watermark_id?: string;
  download_url?: string;
  agreement_pdf_url?: string;
  lyrics_unlocked: boolean;
  created_at: string;
}

export interface Collaboration {
  id: string;
  track_id: string;
  buyer_id: string;
  creator_id: string;
  royalty_split_percent: number;
  upfront_fee_paid: number;
  status: 'pending_offer' | 'pending_acceptance' | 'active' | 'completed';
  agreement_pdf_url?: string;
  signed_by_creator: boolean;
  signed_by_buyer: boolean;
  lyrics_unlocked: boolean;
  created_at: string;
}

export interface Payment {
  id: string;
  purchase_id?: string;
  collaboration_id?: string;
  amount: number;
  status: 'pending' | 'succeeded' | 'refunded';
  stripe_intent_id: string;
  created_at: string;
}
