import type { Card } from '../../data/cards';

export const random = (cards: Card[]): Card =>
  cards[Math.floor(Math.random() * cards.length)];
