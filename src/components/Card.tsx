'use client';

import { CardType, cardSmallScale, cardHeight, cardWidth } from './utils/constants';
import { cardFront, cardBack, cardPlaceholder } from './utils/assetPaths';

interface CardProps {
  cardType?: string;
  cardId?: string;
  cardIndex?: number;
  playerId?: string;
  handleCardClick?: (index: number) => void;
  scale?: number;
}

const Card: React.FC<CardProps> = ({
  cardType = CardType.placeholder,
  cardId,
  cardIndex,
  playerId = '0',
  handleCardClick = () => {},
  scale = cardSmallScale,
}) => {
  const frontImg = cardId ? cardFront(cardId) : '';
  const backImg = cardBack(playerId);
  const placeholderImg = cardPlaceholder(playerId);
  const height = cardHeight * scale;
  const width = cardWidth * scale;

  const cardContent: Record<string, React.ReactNode> = {
    [CardType.front]: (
      <img
        src={frontImg}
        alt="card front"
        height={height}
        width={width}
        onClick={() => cardIndex !== undefined && handleCardClick(cardIndex)}
        className="cursor-pointer hover:scale-105 transition-transform"
      />
    ),
    [CardType.back]: (
      <img src={backImg} alt="card back" height={height} width={width} />
    ),
    [CardType.preview]: (
      <img src={frontImg} alt="card preview" height={height} width={width} />
    ),
    [CardType.placeholder]: (
      <img src={placeholderImg} alt="card placeholder" height={height} width={width} />
    ),
  };

  return <div>{cardContent[cardType]}</div>;
};

export default Card;
