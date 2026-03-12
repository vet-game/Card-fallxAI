'use client';

import React from 'react';
import { click } from '../utils/assetPaths';

interface LogEntry {
  turn: number;
  playerName: string;
  cardName: string;
  cardText: string;
}

interface LogModalProps {
  showLogModal: boolean;
  setShowLogModal: (v: boolean) => void;
  logEntries: LogEntry[];
  playAudio: (src: string) => void;
}

const LogModal: React.FC<LogModalProps> = ({
  showLogModal,
  setShowLogModal,
  logEntries,
  playAudio,
}) => {
  if (!showLogModal) return null;

  const handleClose = () => {
    playAudio(click);
    setShowLogModal(false);
  };

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center">
        <div className="bg-amber-50 text-gray-800 rounded-lg shadow-xl max-w-lg w-full mx-4 max-h-[80vh] overflow-y-auto relative">
          <div className="p-4 text-center">
            <h4 className="font-bold text-xl font-serif">Battle Log</h4>
            <button
              onClick={handleClose}
              className="absolute top-4 right-4 text-gray-500 hover:text-gray-700 cursor-pointer"
            >
              ✕
            </button>
          </div>
          <div className="px-6 pb-6">
            {logEntries.length === 0 ? (
              <p className="text-center text-gray-500 text-sm">No entries yet.</p>
            ) : (
              <ul className="space-y-2">
                {logEntries.map((entry, idx) => (
                  <li key={idx} className="text-sm border-b border-amber-200 pb-2">
                    <span className="font-semibold text-amber-800">
                      Turn {entry.turn}
                    </span>{' '}
                    — <span className="font-medium">{entry.playerName}</span> played{' '}
                    <span className="font-medium">{entry.cardName}</span>
                    {entry.cardText && (
                      <span className="text-gray-600"> ({entry.cardText})</span>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
      <div className="fixed inset-0 z-40 bg-black/50" />
    </>
  );
};

export default LogModal;
