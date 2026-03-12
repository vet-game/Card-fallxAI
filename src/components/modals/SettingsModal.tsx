'use client';

import React, { useState } from 'react';
import { Algorithm } from '../../ai/ai';
import { preFinalLevel } from '../../game/level';
import { exitToMenu, resetGame, jumpToLevel } from '../utils/commonUtils';
import { click } from '../utils/assetPaths';

interface SettingsModalProps {
  showSettingsModal: boolean;
  setShowSettingsModal: (v: boolean) => void;
  playAudio: (src: string) => void;
  toggleAudioMute: () => void;
  isAudioMuted: boolean;
  toggleMusic: () => void;
  isMusicMuted: boolean;
  showGameStats: boolean;
  setShowGameStats: (v: boolean | ((prev: boolean) => boolean)) => void;
  showEffectStack: boolean;
  setShowEffectStack: (v: boolean | ((prev: boolean) => boolean)) => void;
  aiAlgorithm: string;
  setAiAlgorithm: (v: string | ((prev: string) => string)) => void;
}

const SettingsModal: React.FC<SettingsModalProps> = ({
  showSettingsModal,
  setShowSettingsModal,
  playAudio,
  toggleAudioMute,
  isAudioMuted,
  toggleMusic,
  isMusicMuted,
  showGameStats,
  setShowGameStats,
  showEffectStack,
  setShowEffectStack,
  aiAlgorithm,
  setAiAlgorithm,
}) => {
  const [headerClicks, setHeaderClicks] = useState(0);

  if (!showSettingsModal) return null;

  const handleClose = () => {
    playAudio(click);
    setShowSettingsModal(false);
  };

  const handleHeaderClick = () => {
    setHeaderClicks((prev) => prev + 1);
  };

  const btn = (label: string, action: () => void) => (
    <button
      onClick={() => {
        playAudio(click);
        action();
      }}
      className="w-full px-4 py-2 bg-amber-700 text-white rounded hover:bg-amber-800 cursor-pointer text-sm"
    >
      {label}
    </button>
  );

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center">
        <div className="bg-amber-50 text-gray-800 rounded-lg shadow-xl max-w-lg w-full mx-4 max-h-[80vh] overflow-y-auto relative">
          <div className="p-4 text-center">
            <h4
              className="font-bold text-xl font-serif cursor-pointer select-none"
              onClick={handleHeaderClick}
            >
              Settings
            </h4>
            <button
              onClick={handleClose}
              className="absolute top-4 right-4 text-gray-500 hover:text-gray-700 cursor-pointer"
            >
              ✕
            </button>
          </div>
          <div className="px-6 pb-6 space-y-3">
            {btn(
              `AI Difficulty: ${aiAlgorithm === Algorithm.filter ? 'Normal' : 'Hard'}`,
              () =>
                setAiAlgorithm((prev: string) =>
                  prev === Algorithm.filter
                    ? Algorithm.optimal
                    : Algorithm.filter
                ),
            )}
            {btn(
              isMusicMuted ? 'Unmute Music' : 'Mute Music',
              toggleMusic,
            )}
            {btn(
              isAudioMuted ? 'Unmute Sounds' : 'Mute Sounds',
              toggleAudioMute,
            )}
            {btn(
              showEffectStack
                ? 'Hide Buffs & Debuffs'
                : 'Show Buffs & Debuffs',
              () => setShowEffectStack((prev: boolean) => !prev),
            )}
            {btn(
              showGameStats
                ? 'Hide Turn & Deck Info'
                : 'Show Turn & Deck Info',
              () => setShowGameStats((prev: boolean) => !prev),
            )}
            {btn('Reset Entire Run', resetGame)}
            {btn('Exit to Title', exitToMenu)}
            {headerClicks >= 6 && (
              <button
                onClick={() => {
                  playAudio(click);
                  jumpToLevel(preFinalLevel);
                }}
                className="w-full px-4 py-2 bg-purple-700 text-white rounded hover:bg-purple-800 cursor-pointer text-sm"
              >
                Skip Levels!
              </button>
            )}
          </div>
        </div>
      </div>
      <div className="fixed inset-0 z-40 bg-black/50" />
    </>
  );
};

export default SettingsModal;
