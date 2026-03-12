'use client';

import { CardType, cardMediumScale } from './utils/constants';
import Card from './Card';
import type { Card as CardData } from '../data/cards';

interface CardPreviewProps {
  selectedCard: CardData | null;
}

const CardPreview: React.FC<CardPreviewProps> = ({ selectedCard }) => {
  return (
    <div className="flex justify-center items-center h-full">
      {selectedCard === null ? (
        <Card cardType={CardType.placeholder} playerId="0" scale={cardMediumScale} />
      ) : (
        <Card cardType={CardType.preview} cardId={selectedCard.id} scale={cardMediumScale} />
      )}
    </div>
  );
};

export default CardPreview;
