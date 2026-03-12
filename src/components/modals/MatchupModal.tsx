'use client';

import React from 'react';
import {
  avatarSmallScale,
  avatarHeight,
  avatarWidth,
} from '../utils/constants';
import { getAvatarForLevel } from '../utils/assetPaths';
import {
  getEnemyName,
  getBattleStartCaption,
  getBattleInstructions,
  getRuleByPower,
} from '../utils/scripts';
import { finalLevel } from '../../game/level';
import useImageLoader from '../hooks/useImageLoader';

interface MatchupModalProps {
  showMatchupModal: boolean;
  setShowMatchupModal: (v: boolean) => void;
  playMusic: () => void;
  level: string;
}

const MatchupModal: React.FC<MatchupModalProps> = ({
  showMatchupModal,
  setShowMatchupModal,
  playMusic,
  level,
}) => {
  const playerAvatar = getAvatarForLevel('0', level);
  const enemyAvatar = getAvatarForLevel('1', level);
  const { isLoading } = useImageLoader([playerAvatar, enemyAvatar], 300);

  if (!showMatchupModal) return null;

  const handleClose = () => {
    setShowMatchupModal(false);
    playMusic();
  };

  const instructions = getBattleInstructions(level);
  const powerRule = level === finalLevel ? getRuleByPower() : null;
  const scaledH = avatarHeight * avatarSmallScale;
  const scaledW = avatarWidth * avatarSmallScale;

  return (
    <>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center cursor-pointer"
        onClick={handleClose}
      >
        <div
          className="bg-amber-50 text-gray-800 rounded-lg shadow-xl max-w-lg w-full mx-4 max-h-[80vh] overflow-y-auto"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="p-4 text-center">
            <h4 className="font-bold text-xl font-serif">
              {getBattleStartCaption(level)}
            </h4>
          </div>
          <div className="px-6 pb-6">
            {isLoading ? (
              <div className="flex justify-center py-8">
                <div className="w-8 h-8 border-4 border-amber-300 border-t-amber-600 rounded-full animate-spin" />
              </div>
            ) : (
              <>
                <div className="flex items-center justify-center gap-4 mb-4">
                  <div className="text-center">
                    <img
                      src={playerAvatar}
                      alt="Player"
                      style={{ height: scaledH, width: scaledW }}
                      className="mx-auto"
                    />
                    <p className="text-sm font-medium mt-1">You</p>
                  </div>
                  <span className="text-2xl font-bold text-amber-800">VS</span>
                  <div className="text-center">
                    <img
                      src={enemyAvatar}
                      alt={getEnemyName(level)}
                      style={{ height: scaledH, width: scaledW }}
                      className="mx-auto"
                    />
                    <p className="text-sm font-medium mt-1">
                      {getEnemyName(level)}
                    </p>
                  </div>
                </div>
                <p className="text-sm mb-2">
                  {instructions.intro}
                  {instructions.levelRule && (
                    <span className="font-semibold">
                      {instructions.levelRule}
                    </span>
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
                <div className="flex justify-center mt-4">
                  <button
                    onClick={handleClose}
                    className="px-4 py-2 bg-amber-700 text-white rounded hover:bg-amber-800 cursor-pointer"
                  >
                    Continue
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

export default MatchupModal;
