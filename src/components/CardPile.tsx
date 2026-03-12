'use client';

import { cardSmallScale, cardHeight, cardWidth } from './utils/constants';
import { cardPile } from './utils/assetPaths';

interface CardPileProps {
  scale?: number;
}

const CardPile: React.FC<CardPileProps> = ({ scale = cardSmallScale }) => {
  const height = cardHeight * scale;
  const width = cardWidth * scale;

  return (
    <div className="flex justify-end items-center h-full">
      <img src={cardPile} alt="card pile" height={height} width={width} title="Deck" />
    </div>
  );
};

export default CardPile;
