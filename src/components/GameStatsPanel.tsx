'use client';

import CardPile from './CardPile';
import { icon } from './utils/assetPaths';
import type { GameState } from '../store/gameStore';

interface GameStatsPanelProps {
  G: GameState;
  visibleTurn: number;
  showGameStats: boolean;
}

const GameStatsPanel: React.FC<GameStatsPanelProps> = ({ G, visibleTurn, showGameStats }) => {
  const ge = G.globalEffects as Record<string, boolean[]>;
  const shouldMiss = ge.shouldMiss?.[visibleTurn - 1];
  const shouldClearEffects = ge.shouldClearEffects?.[visibleTurn - 1];

  const getTurnHighlightStyle = () => {
    if (shouldMiss || shouldClearEffects) return 'text-red-500';
    return '';
  };

  return (
    <div className="flex flex-col">
      <CardPile />
      {showGameStats && (
        <div className="inline-block p-1 mt-2 rounded bg-white/20">
          <div className="flex justify-center min-w-[140px]">
            <div className="flex items-center mr-2">
              <img src={icon.level} alt="level" className="w-5 h-5 mr-1" title="Current level" />
              <span className="font-semibold">{G.level}</span>
            </div>
            <div className="flex items-center mr-2">
              <img src={icon.turn} alt="turn" className="w-5 h-5 mr-1" title="Current turn" />
              <span className={`font-semibold ${getTurnHighlightStyle()}`}>{visibleTurn}</span>
            </div>
            <div className="flex items-center">
              <img src={icon.deck} alt="deck" className="w-5 h-5 mr-1" title="Cards left" />
              <span className="font-semibold">{G.deck.length}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GameStatsPanel;
