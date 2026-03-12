'use client';

import React from 'react';
import { click } from '../utils/assetPaths';

interface HelpModalProps {
  showHelpModal: boolean;
  setShowHelpModal: (v: boolean) => void;
  playAudio: (src: string) => void;
}

const HelpModal: React.FC<HelpModalProps> = ({
  showHelpModal,
  setShowHelpModal,
  playAudio,
}) => {
  if (!showHelpModal) return null;

  const handleClose = () => {
    playAudio(click);
    setShowHelpModal(false);
  };

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center">
        <div className="bg-amber-50 text-gray-800 rounded-lg shadow-xl max-w-lg w-full mx-4 max-h-[80vh] overflow-y-auto relative">
          <div className="p-4 text-center">
            <h4 className="font-bold text-xl font-serif">How to Play</h4>
            <button
              onClick={handleClose}
              className="absolute top-4 right-4 text-gray-500 hover:text-gray-700 cursor-pointer"
            >
              ✕
            </button>
          </div>
          <div className="px-6 pb-6">
            <ol className="list-decimal list-inside space-y-2 text-sm">
              <li>Each turn, play a card from your hand.</li>
              <li>Damage cards reduce the opponent&apos;s HP.</li>
              <li>Heal cards restore your HP (up to max).</li>
              <li>Buff cards increase your Attack or Shield.</li>
              <li>Debuff cards reduce the opponent&apos;s Attack or Shield.</li>
              <li>Special cards have unique effects described on the card.</li>
              <li>Reduce the opponent&apos;s HP to 0 to win!</li>
            </ol>
          </div>
        </div>
      </div>
      <div className="fixed inset-0 z-40 bg-black/50" />
    </>
  );
};

export default HelpModal;
