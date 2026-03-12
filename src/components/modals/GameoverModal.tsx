'use client';

import React from 'react';
import { finalLevel } from '../../game/level';
import { exitToMenu } from '../utils/commonUtils';
import { click } from '../utils/assetPaths';

interface GameoverModalProps {
  showGameoverModal: boolean;
  setShowGameoverModal: (v: boolean) => void;
  setShowNextLevelModal: (v: boolean) => void;
  setShowSelectPowerModal: (v: boolean) => void;
  winner: string | null;
  playAudio: (src: string) => void;
  level: string;
  onRetry: () => void;
  onReset: () => void;
}

const GameoverModal: React.FC<GameoverModalProps> = ({
  showGameoverModal,
  setShowGameoverModal,
  setShowNextLevelModal,
  setShowSelectPowerModal,
  winner,
  playAudio,
  level,
  onRetry,
  onReset,
}) => {
  if (!showGameoverModal) return null;

  const handleButton = (action: () => void) => {
    playAudio(click);
    action();
  };

  const renderContent = () => {
    if (winner === '0') {
      if (level === finalLevel) {
        return (
          <>
            <p className="text-center mb-4">
              You defeated every opponent and saved the world from darkness!
            </p>
            <div className="flex justify-center gap-3">
              <button
                onClick={() => handleButton(exitToMenu)}
                className="px-4 py-2 bg-amber-700 text-white rounded hover:bg-amber-800 cursor-pointer"
              >
                Menu
              </button>
              <button
                onClick={() => handleButton(onReset)}
                className="px-4 py-2 bg-amber-700 text-white rounded hover:bg-amber-800 cursor-pointer"
              >
                Reset
              </button>
            </div>
          </>
        );
      }

      const isPreFinal = String(Number(level) + 1) === finalLevel;
      const message = isPreFinal
        ? 'You have advanced to the final level!'
        : 'You have advanced to the next level!';

      return (
        <>
          <p className="text-center mb-4">{message}</p>
          <div className="flex justify-center">
            <button
              onClick={() =>
                handleButton(() => {
                  setShowGameoverModal(false);
                  if (isPreFinal) {
                    setShowSelectPowerModal(true);
                  } else {
                    setShowNextLevelModal(true);
                  }
                })
              }
              className="px-4 py-2 bg-amber-700 text-white rounded hover:bg-amber-800 cursor-pointer"
            >
              Continue
            </button>
          </div>
        </>
      );
    }

    const message =
      winner === '1' ? 'Defeated...' : 'Time runs out...';

    return (
      <>
        <p className="text-center mb-4">{message}</p>
        <div className="flex justify-center gap-3">
          <button
            onClick={() => handleButton(exitToMenu)}
            className="px-4 py-2 bg-amber-700 text-white rounded hover:bg-amber-800 cursor-pointer"
          >
            Menu
          </button>
          <button
            onClick={() => handleButton(onRetry)}
            className="px-4 py-2 bg-amber-700 text-white rounded hover:bg-amber-800 cursor-pointer"
          >
            Retry
          </button>
        </div>
      </>
    );
  };

  const title =
    winner === '0' ? 'Victory!' : winner === '1' ? 'Defeat' : 'Draw';

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center">
        <div className="bg-amber-50 text-gray-800 rounded-lg shadow-xl max-w-lg w-full mx-4 max-h-[80vh] overflow-y-auto">
          <div className="p-4 text-center">
            <h4 className="font-bold text-xl font-serif">{title}</h4>
          </div>
          <div className="px-6 pb-6">{renderContent()}</div>
        </div>
      </div>
      <div className="fixed inset-0 z-40 bg-black/50" />
    </>
  );
};

export default GameoverModal;
