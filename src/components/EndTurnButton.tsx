'use client';

import { GameStateEnum } from './utils/constants';

interface EndTurnButtonProps {
  gameState: string;
  handleEndTurnButtonClick: () => void;
}

const EndTurnButton: React.FC<EndTurnButtonProps> = ({ gameState, handleEndTurnButtonClick }) => {
  const buttonStyles: Record<string, string> = {
    [GameStateEnum.endTurnDisabled]: 'bg-gray-500 cursor-not-allowed',
    [GameStateEnum.endTurnEnabled]: 'bg-gray-900 hover:bg-gray-800 cursor-pointer',
    [GameStateEnum.aiTurn]: 'bg-gray-500 cursor-not-allowed',
  };

  return (
    <div className="flex justify-end m-2">
      <button
        className={`px-6 py-3 text-lg text-white rounded font-semibold ${buttonStyles[gameState]}`}
        onClick={handleEndTurnButtonClick}
        disabled={gameState !== GameStateEnum.endTurnEnabled}
      >
        {gameState === GameStateEnum.aiTurn ? 'Enemy Turn' : 'End Turn'}
      </button>
    </div>
  );
};

export default EndTurnButton;
