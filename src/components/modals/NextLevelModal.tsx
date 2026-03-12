'use client';

import React from 'react';
import { getNextCardsForLevel } from '../utils/assetPaths';

interface NextLevelModalProps {
  showNextLevelModal: boolean;
  level: string;
  onNextLevel: () => void;
}

const NextLevelModal: React.FC<NextLevelModalProps> = ({
  showNextLevelModal,
  level,
  onNextLevel,
}) => {
  if (!showNextLevelModal) return null;

  const nextCards = getNextCardsForLevel(level);

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center">
        <div className="bg-amber-50 text-gray-800 rounded-lg shadow-xl max-w-lg w-full mx-4 max-h-[80vh] overflow-y-auto">
          <div className="p-4 text-center">
            <h4 className="font-bold text-xl font-serif">New Cards Unlocked</h4>
          </div>
          <div className="px-6 pb-6">
            {nextCards.length > 0 ? (
              <div className="flex justify-center gap-4 mb-4">
                {nextCards.map((src, idx) => (
                  <img
                    key={idx}
                    src={src}
                    alt={`New card ${idx + 1}`}
                    className="h-48 rounded"
                  />
                ))}
              </div>
            ) : (
              <p className="text-center text-sm mb-4">
                No new cards this level.
              </p>
            )}
            <div className="flex justify-center">
              <button
                onClick={onNextLevel}
                className="px-4 py-2 bg-amber-700 text-white rounded hover:bg-amber-800 cursor-pointer"
              >
                Next Level
              </button>
            </div>
          </div>
        </div>
      </div>
      <div className="fixed inset-0 z-40 bg-black/50" />
    </>
  );
};

export default NextLevelModal;
