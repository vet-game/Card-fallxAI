'use client';

import React from 'react';
import {
  getBattleStartCaption,
  getBattleInstructions,
  getRuleByPower,
} from '../utils/scripts';
import { getLocationForLevel, click } from '../utils/assetPaths';
import { finalLevel } from '../../game/level';

interface LevelEffectModalProps {
  showLevelEffectModal: boolean;
  setShowLevelEffectModal: (v: boolean) => void;
  playAudio: (src: string) => void;
  level: string;
}

const LevelEffectModal: React.FC<LevelEffectModalProps> = ({
  showLevelEffectModal,
  setShowLevelEffectModal,
  playAudio,
  level,
}) => {
  if (!showLevelEffectModal) return null;

  const handleClose = () => {
    playAudio(click);
    setShowLevelEffectModal(false);
  };

  const instructions = getBattleInstructions(level);
  const powerRule = level === finalLevel ? getRuleByPower() : null;

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center">
        <div className="bg-amber-50 text-gray-800 rounded-lg shadow-xl max-w-lg w-full mx-4 max-h-[80vh] overflow-y-auto relative">
          <div className="p-4 text-center">
            <h4 className="font-bold text-xl font-serif">
              {getBattleStartCaption(level)}
            </h4>
            <button
              onClick={handleClose}
              className="absolute top-4 right-4 text-gray-500 hover:text-gray-700 cursor-pointer"
            >
              ✕
            </button>
          </div>
          <div className="px-6 pb-6">
            <div className="flex justify-center mb-4">
              <img
                src={getLocationForLevel(level)}
                alt={getBattleStartCaption(level)}
                className="w-48 h-48 rounded"
              />
            </div>
            <p className="text-sm mb-2">
              {instructions.intro}
              {instructions.levelRule && (
                <span className="font-semibold">{instructions.levelRule}</span>
              )}
              {instructions.outro}
            </p>
            {powerRule && (
              <p className="text-sm mb-2">
                <span>{powerRule.intro}</span>
                <span className="font-semibold">{powerRule.rule}</span>
              </p>
            )}
            {instructions.tips && (
              <p className="text-sm text-amber-700 italic">
                {instructions.tips}
              </p>
            )}
          </div>
        </div>
      </div>
      <div className="fixed inset-0 z-40 bg-black/50" />
    </>
  );
};

export default LevelEffectModal;
