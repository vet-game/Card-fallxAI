'use client';

import Card from './Card';
import { CardType } from './utils/constants';
import type { Player } from '../data/player';

interface PlayerHandProps {
  player: Player;
  showEnemyHand: boolean;
  handleCardClick?: (index: number) => void;
}

const PlayerHand: React.FC<PlayerHandProps> = ({ player, showEnemyHand, handleCardClick }) => {
  return (
    <div className="flex justify-center">
      {player.hand.map((card, index) => (
        <div key={index} className="mr-2">
          {showEnemyHand || player.id === '0' ? (
            <Card
              cardType={CardType.front}
              cardId={card.id}
              cardIndex={index}
              handleCardClick={handleCardClick}
            />
          ) : (
            <Card cardType={CardType.back} playerId="1" />
          )}
        </div>
      ))}
    </div>
  );
};

export default PlayerHand;
