import { random } from './algorithms/random';
import { filterActions } from './algorithms/filter';
import { resolveAction } from './algorithms/resolver';
import type { Card } from '../data/cards';
import type { GameState } from '../store/gameStore';

export const Algorithm = {
  random: 'random',
  filter: 'filter',
  optimal: 'optimal',
} as const;

export type AlgorithmValue = (typeof Algorithm)[keyof typeof Algorithm];

type Ctx = { currentPlayer: string; turn: number };

export const AI = (algo: string) => (G: GameState, ctx: Ctx): number => {
  const cards = G.players['1'].hand;

  const strategies: Record<string, () => Card> = {
    random: () => random(cards),
    filter: () => random(filterActions(cards, G, ctx)),
    optimal: () => {
      const actions = filterActions(cards, G, ctx);
      return actions.length === 1 ? actions[0] : resolveAction(actions, G);
    },
  };

  const selectedCard = (strategies[algo] || strategies.random)();
  return cards.findIndex((c) => c.id === selectedCard.id);
};
