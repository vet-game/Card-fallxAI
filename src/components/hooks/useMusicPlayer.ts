'use client';

import { useRef, useState, useEffect, useCallback } from 'react';

const useMusicPlayer = (src: string) => {
  const musicRef = useRef<HTMLAudioElement | null>(null);
  const [isMusicMuted, setIsMusicMuted] = useState(() => {
    if (typeof window === 'undefined') return false;
    return JSON.parse(sessionStorage.getItem('isMusicMuted') || 'false');
  });

  useEffect(() => {
    const musicInstance = new Audio(src);
    musicInstance.loop = true;
    musicInstance.pause();
    musicRef.current = musicInstance;
    return () => {
      musicInstance.pause();
      musicInstance.src = '';
    };
  }, [src]);

  useEffect(() => {
    sessionStorage.setItem('isMusicMuted', JSON.stringify(isMusicMuted));
  }, [isMusicMuted]);

  const playMusic = useCallback(() => {
    if (musicRef.current && !isMusicMuted) {
      musicRef.current.play().catch((err) => console.error('Playback error:', err));
    }
  }, [isMusicMuted]);

  const pauseMusic = useCallback(() => {
    if (musicRef.current) musicRef.current.pause();
  }, []);

  const toggleMusic = useCallback(() => {
    if (musicRef.current) {
      if (musicRef.current.paused) {
        musicRef.current.play().catch((err) => console.error('Playback error:', err));
      } else {
        musicRef.current.pause();
      }
    }
    setIsMusicMuted((prev: boolean) => !prev);
  }, []);

  return { playMusic, pauseMusic, toggleMusic, isMusicMuted };
};

export default useMusicPlayer;
