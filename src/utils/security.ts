/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Generates a SHA-256 hash of the lyrics and beat file content.
 */
export async function generateTrackHash(lyrics: string, audioBlob: Blob): Promise<string> {
  const lyricsBuffer = new TextEncoder().encode(lyrics);
  const audioBuffer = await audioBlob.arrayBuffer();
  
  const combinedBuffer = new Uint8Array(lyricsBuffer.length + audioBuffer.byteLength);
  combinedBuffer.set(lyricsBuffer);
  combinedBuffer.set(new Uint8Array(audioBuffer), lyricsBuffer.length);
  
  const hashBuffer = await crypto.subtle.digest('SHA-256', combinedBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  
  return hashHex;
}

/**
 * Placeholder for blockchain timestamping.
 * In a real app, this would call a blockchain API like OriginStamp or Stacks.
 */
export async function timestampOnBlockchain(hash: string): Promise<string> {
  console.log(`[Blockchain] Timestamping hash: ${hash}`);
  // In a real app, this would call a blockchain API like OriginStamp or Stacks.
  return `tx_${Math.random().toString(36).substring(2, 15)}`;
}

/**
 * Placeholder for watermarked preview generation.
 * In a real app, this would use FFmpeg or a server-side service.
 * For MVP, we'll simulate it by returning a URL (could be a trimmed 40-second version).
 */
export async function generateWatermarkedPreview(audioUrl: string): Promise<string> {
  console.log(`[Watermark] Generating 40s preview for: ${audioUrl}`);
  // In a real app, this would process the audio.
  // For now, we return the same URL or a placeholder.
  return audioUrl; 
}

/**
 * Placeholder for digital watermarking (inaudible fingerprint).
 * Used for non-exclusive deliveries.
 */
export async function watermarkAudio(trackId: string, buyerId: string, format: 'mp3' | 'wav'): Promise<string> {
  console.log(`[Watermark] Embedding digital fingerprint for Track: ${trackId}, Buyer: ${buyerId}, Format: ${format}`);
  // Simulate processing
  await new Promise(resolve => setTimeout(resolve, 1500));
  return `watermarked_${trackId}_${buyerId}.${format}`;
}

/**
 * Simple play counter to prevent preview abuse.
 */
const PLAY_LIMIT = 5;
export function checkPreviewLimit(trackId: string): boolean {
  const playCounts = JSON.parse(localStorage.getItem('preview_play_counts') || '{}');
  const count = playCounts[trackId] || 0;
  
  if (count >= PLAY_LIMIT) {
    return false;
  }
  
  playCounts[trackId] = count + 1;
  localStorage.setItem('preview_play_counts', JSON.stringify(playCounts));
  return true;
}
