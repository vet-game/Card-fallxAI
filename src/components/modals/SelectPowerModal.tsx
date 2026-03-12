'use client';

import React, { useState } from 'react';
import { powers } from '../utils/scripts';
import { getAvatarForLevel, click } from '../utils/assetPaths';
import {
  avatarSmallScale,
  avatarHeight,
  avatarWidth,
} from '../utils/constants';
import { GameMode } from '../../game/power';

import useImageLoader from '../hooks/useImageLoader';

interface SelectPowerModalProps {
  showSelectPowerModal: boolean;
  playAudio: (src: string) => void;
  onStart: () => void;
}

const powerColors: Record<string, string> = {
  pyro: '#b22222',
  cryo: '#add8e6',
  psammo: '#d2b48c',
  dentro: '#2e8b57',
  hydro: '#024873',
  erebo: '#7d3fbd',
};

const SelectPowerModal: React.FC<SelectPowerModalProps> = ({
  showSelectPowerModal,
  playAudio,
  onStart,
}) => {
  const [selectedPower, setSelectedPower] = useState<string | null>(null);
  const avatarImages = powers.map((p) => getAvatarForLevel('1', p.level));
  const { isLoading } = useImageLoader(avatarImages, 300);

  if (!showSelectPowerModal) return null;

  const scaledH = avatarHeight * avatarSmallScale;
  const scaledW = avatarWidth * avatarSmallScale;

  const handleSelect = (powerClass: string) => {
    playAudio(click);
    setSelectedPower(powerClass);
  };

  const handleStart = (mode: string) => {
    playAudio(click);
    if (selectedPower) {
      sessionStorage.setItem('power', selectedPower);
      sessionStorage.setItem('mode', mode);
      onStart();
    }
  };

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center">
        <div className="bg-amber-50 text-gray-800 rounded-lg shadow-xl max-w-lg w-full mx-4 max-h-[80vh] overflow-y-auto">
          <div className="p-4 text-center">
            <h4 className="font-bold text-xl font-serif">Choose a Power</h4>
          </div>
          <div className="px-6 pb-6">
            {isLoading ? (
              <div className="flex justify-center py-8">
                <div className="w-8 h-8 border-4 border-amber-300 border-t-amber-600 rounded-full animate-spin" />
              </div>
            ) : (
              <>
                <div className="grid grid-cols-3 gap-3 mb-4">
                  {powers.map((power) => (
                    <button
                      key={power.class}
                      onClick={() => handleSelect(power.class)}
                      className="flex flex-col items-center p-2 rounded cursor-pointer transition-colors"
                      style={{
                        border:
                          selectedPower === power.class
                            ? `3px solid ${powerColors[power.class]}`
                            : '3px solid transparent',
                        backgroundColor:
                          selectedPower === power.class
                            ? `${powerColors[power.class]}15`
                            : 'transparent',
                      }}
                    >
                      <img
                        src={getAvatarForLevel('1', power.level)}
                        alt={power.name}
                        style={{ height: scaledH, width: scaledW }}
                      />
                      <span
                        className="text-sm font-semibold mt-1"
                        style={{ color: powerColors[power.class] }}
                      >
                        {power.name}
                      </span>
                    </button>
                  ))}
                </div>
                <div className="flex justify-center gap-3">
                  <button
                    onClick={() => handleStart(GameMode.normal)}
                    disabled={!selectedPower}
                    className="px-4 py-2 bg-amber-700 text-white rounded hover:bg-amber-800 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                  >
                    Next Level: Normal
                  </button>
                  <button
                    onClick={() => handleStart(GameMode.hard)}
                    disabled={!selectedPower}
                    className="px-4 py-2 bg-red-700 text-white rounded hover:bg-red-800 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                  >
                    Next Level: Hard
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
      <div className="fixed inset-0 z-40 bg-black/50" />
    </>
  );
};

export default SelectPowerModal;
