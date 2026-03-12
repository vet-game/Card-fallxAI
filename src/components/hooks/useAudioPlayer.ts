'use client';

import { useRef, useState, useEffect } from 'react';

const useAudioPlayer = () => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isAudioMuted, setIsAudioMuted] = useState(() => {
    if (typeof window === 'undefined') return false;
    return JSON.parse(sessionStorage.getItem('isAudioMuted') || 'false');
  });

  useEffect(() => {
    sessionStorage.setItem('isAudioMuted', JSON.stringify(isAudioMuted));
  }, [isAudioMuted]);

  const playAudio = (src: string) => {
    let audioInstance = audioRef.current;
    if (!audioInstance) {
      audioInstance = new Audio(src);
      audioRef.current = audioInstance;
    } else {
      audioInstance.src = src;
    }
    audioInstance.muted = isAudioMuted;
    audioInstance.play().catch((err) => console.error('Playback error:', err));
  };

  const toggleAudioMute = () => {
    if (audioRef.current) audioRef.current.muted = !audioRef.current.muted;
    setIsAudioMuted(!isAudioMuted);
  };

  return { playAudio, toggleAudioMute, isAudioMuted };
};

export default useAudioPlayer;
