/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { UserProfile, Track, Collaboration } from '../types';

/**
 * Generates an Exclusive Rights Assignment Agreement.
 * Placeholder for real PDF generation.
 */
export function generateExclusiveRightsAgreement(creator: UserProfile, buyer: UserProfile, track: Track, price: number): string {
  const date = new Date().toLocaleDateString();
  return `
    <h1>EXCLUSIVE RIGHTS ASSIGNMENT AGREEMENT</h1>
    <p><strong>Date:</strong> ${date}</p>
    <p><strong>Parties:</strong></p>
    <ul>
      <li><strong>Creator:</strong> ${creator.full_name} (${creator.email})</li>
      <li><strong>Buyer:</strong> ${buyer.full_name} (${buyer.email})</li>
    </ul>
    <p><strong>Track Details:</strong></p>
    <ul>
      <li><strong>Title:</strong> ${track.title}</li>
      <li><strong>Lyrics:</strong> ${track.lyrics.substring(0, 100)}...</li>
      <li><strong>Beat:</strong> Original Instrumental Composition</li>
    </ul>
    <p><strong>Assignment Clause:</strong></p>
    <p>Creator hereby irrevocably assigns to Buyer the entire copyright and all rights in the track, including lyrics and musical composition, for all territories.</p>
    <p><strong>Price Paid:</strong> $${price.toFixed(2)}</p>
    <p><strong>Signatures:</strong></p>
    <p>Creator: __________________________</p>
    <p>Buyer: __________________________</p>
  `;
}

/**
 * Generates a Collaboration Agreement.
 * Placeholder for real PDF generation.
 */
export function generateCollaborationAgreement(creator: UserProfile, buyer: UserProfile, track: Track, collab: Collaboration): string {
  const date = new Date().toLocaleDateString();
  return `
    <h1>COLLABORATION AGREEMENT</h1>
    <p><strong>Date:</strong> ${date}</p>
    <p><strong>Parties:</strong></p>
    <ul>
      <li><strong>Creator:</strong> ${creator.full_name} (${creator.email})</li>
      <li><strong>Buyer:</strong> ${buyer.full_name} (${buyer.email})</li>
    </ul>
    <p><strong>Track Details:</strong></p>
    <ul>
      <li><strong>Title:</strong> ${track.title}</li>
    </ul>
    <p><strong>Royalty Split:</strong></p>
    <ul>
      <li><strong>Creator Share:</strong> ${collab.royalty_split_percent}%</li>
      <li><strong>Buyer Share:</strong> ${100 - collab.royalty_split_percent}%</li>
    </ul>
    <p><strong>Upfront Fee:</strong> $${collab.upfront_fee_paid.toFixed(2)}</p>
    <p><strong>Rights:</strong></p>
    <p>Both parties jointly own the copyright in the final master recording. The Creator retains copyright in the underlying lyrics and beat, but grants Buyer a perpetual license to use them in the final song. Royalties from streaming, downloads, sync, and other uses shall be distributed according to the split above.</p>
    <p><strong>Signatures:</strong></p>
    <p>Creator: __________________________</p>
    <p>Buyer: __________________________</p>
  `;
}
