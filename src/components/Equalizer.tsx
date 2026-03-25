/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { Sliders, Volume2, Zap } from 'lucide-react';

interface EqualizerProps {
  audioElement: HTMLAudioElement | null;
}

export default function Equalizer({ audioElement }: EqualizerProps) {
  const [bass, setBass] = useState(0);
  const [mid, setMid] = useState(0);
  const [treble, setTreble] = useState(0);
  const [stereoWidth, setStereoWidth] = useState(0);

  const audioContextRef = useRef<AudioContext | null>(null);
  const sourceRef = useRef<MediaElementAudioSourceNode | null>(null);
  const bassFilterRef = useRef<BiquadFilterNode | null>(null);
  const midFilterRef = useRef<BiquadFilterNode | null>(null);
  const trebleFilterRef = useRef<BiquadFilterNode | null>(null);
  const stereoPannerRef = useRef<StereoPannerNode | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationRef = useRef<number | null>(null);

  useEffect(() => {
    if (!audioElement) return;

    const initAudio = () => {
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }

      const ctx = audioContextRef.current;
      if (ctx.state === 'suspended') {
        ctx.resume();
      }

      if (!sourceRef.current) {
        try {
          sourceRef.current = ctx.createMediaElementSource(audioElement);
        } catch (e) {
          console.warn('Audio source already connected');
          return;
        }
      }

      if (!bassFilterRef.current) {
        bassFilterRef.current = ctx.createBiquadFilter();
        bassFilterRef.current.type = 'lowshelf';
        bassFilterRef.current.frequency.value = 200;
      }

      if (!midFilterRef.current) {
        midFilterRef.current = ctx.createBiquadFilter();
        midFilterRef.current.type = 'peaking';
        midFilterRef.current.frequency.value = 1000;
        midFilterRef.current.Q.value = 1;
      }

      if (!trebleFilterRef.current) {
        trebleFilterRef.current = ctx.createBiquadFilter();
        trebleFilterRef.current.type = 'highshelf';
        trebleFilterRef.current.frequency.value = 3000;
      }

      if (!stereoPannerRef.current) {
        stereoPannerRef.current = ctx.createStereoPanner();
      }

      if (!analyserRef.current) {
        analyserRef.current = ctx.createAnalyser();
        analyserRef.current.fftSize = 256;
      }

      // Connect nodes
      sourceRef.current.connect(bassFilterRef.current);
      bassFilterRef.current.connect(midFilterRef.current);
      midFilterRef.current.connect(trebleFilterRef.current);
      trebleFilterRef.current.connect(stereoPannerRef.current);
      stereoPannerRef.current.connect(analyserRef.current);
      analyserRef.current.connect(ctx.destination);

      startVisualizer();
    };

    const startVisualizer = () => {
      if (!canvasRef.current || !analyserRef.current) return;
      
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const analyser = analyserRef.current;
      const bufferLength = analyser.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);

      const draw = () => {
        animationRef.current = requestAnimationFrame(draw);
        analyser.getByteFrequencyData(dataArray);

        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        const barWidth = (canvas.width / bufferLength) * 2.5;
        let barHeight;
        let x = 0;

        for (let i = 0; i < bufferLength; i++) {
          barHeight = (dataArray[i] / 255) * canvas.height;
          
          // Gradient color based on height
          const hue = (i / bufferLength) * 360;
          ctx.fillStyle = `hsla(${hue}, 70%, 50%, 0.8)`;
          
          ctx.fillRect(x, canvas.height - barHeight, barWidth, barHeight);
          x += barWidth + 1;
        }
      };

      draw();
    };

    // Initialize on interaction or if already playing
    const handleInteraction = () => {
      initAudio();
      window.removeEventListener('click', handleInteraction);
    };

    window.addEventListener('click', handleInteraction);
    if (!audioElement.paused) initAudio();

    return () => {
      window.removeEventListener('click', handleInteraction);
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [audioElement]);

  useEffect(() => {
    if (bassFilterRef.current) bassFilterRef.current.gain.value = bass;
  }, [bass]);

  useEffect(() => {
    if (midFilterRef.current) midFilterRef.current.gain.value = mid;
  }, [mid]);

  useEffect(() => {
    if (trebleFilterRef.current) trebleFilterRef.current.gain.value = treble;
  }, [treble]);

  useEffect(() => {
    if (stereoPannerRef.current) stereoPannerRef.current.pan.value = stereoWidth / 100;
  }, [stereoWidth]);

  return (
    <div className="bg-white rounded-3xl p-6 border border-[#E5E0D8] space-y-6 shadow-sm">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold flex items-center gap-2 uppercase tracking-widest text-[#5A5A40]">
          <Sliders size={16} />
          <span>3D Equalizer & Visualizer</span>
        </h3>
        <div className="flex gap-1">
          <div className="w-1 h-3 bg-[#FF6321] rounded-full animate-pulse"></div>
          <div className="w-1 h-5 bg-[#FF6321] rounded-full animate-pulse delay-75"></div>
          <div className="w-1 h-4 bg-[#FF6321] rounded-full animate-pulse delay-150"></div>
        </div>
      </div>

      {/* Visualizer Canvas */}
      <div className="w-full h-24 bg-[#1A1A1A] rounded-2xl overflow-hidden relative">
        <canvas 
          ref={canvasRef} 
          width={600} 
          height={100} 
          className="w-full h-full"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1A1A1A] to-transparent opacity-50"></div>
      </div>

      <div className="grid grid-cols-2 gap-6">
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <label className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Bass</label>
            <span className="text-[10px] font-mono font-bold text-[#FF6321]">{bass}dB</span>
          </div>
          <input 
            type="range" 
            min="-20" 
            max="20" 
            value={bass} 
            onChange={(e) => setBass(parseInt(e.target.value))}
            className="w-full h-1.5 bg-[#F5F2ED] rounded-lg appearance-none cursor-pointer accent-[#FF6321]"
          />
        </div>

        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <label className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Mid</label>
            <span className="text-[10px] font-mono font-bold text-[#FF6321]">{mid}dB</span>
          </div>
          <input 
            type="range" 
            min="-20" 
            max="20" 
            value={mid} 
            onChange={(e) => setMid(parseInt(e.target.value))}
            className="w-full h-1.5 bg-[#F5F2ED] rounded-lg appearance-none cursor-pointer accent-[#FF6321]"
          />
        </div>

        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <label className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Treble</label>
            <span className="text-[10px] font-mono font-bold text-[#FF6321]">{treble}dB</span>
          </div>
          <input 
            type="range" 
            min="-20" 
            max="20" 
            value={treble} 
            onChange={(e) => setTreble(parseInt(e.target.value))}
            className="w-full h-1.5 bg-[#F5F2ED] rounded-lg appearance-none cursor-pointer accent-[#FF6321]"
          />
        </div>

        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <label className="text-[10px] font-bold uppercase tracking-widest text-gray-400">3D Width</label>
            <span className="text-[10px] font-mono font-bold text-[#FF6321]">{stereoWidth}%</span>
          </div>
          <input 
            type="range" 
            min="-100" 
            max="100" 
            value={stereoWidth} 
            onChange={(e) => setStereoWidth(parseInt(e.target.value))}
            className="w-full h-1.5 bg-[#F5F2ED] rounded-lg appearance-none cursor-pointer accent-[#FF6321]"
          />
        </div>
      </div>

      <div className="flex items-center gap-2 bg-[#F5F2ED] p-3 rounded-xl">
        <Zap size={14} className="text-[#FF6321]" />
        <p className="text-[9px] font-bold text-gray-400 uppercase tracking-wider leading-tight">
          Real-time DSP processing enabled for preview audio.
        </p>
      </div>
    </div>
  );
}
