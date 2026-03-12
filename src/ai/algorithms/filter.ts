import { EffectGroupName } from '../../data/cardEffects';
import { CardKeyword, type Card } from '../../data/cards';
import { isUnique, hasEffect, getTarget } from '../../game/effectUtils';
import { random } from './random';
import { removeBuffCards, removeDebuffCards, uselessCards } from './algoUtils';
import type { GameState } from '../../store/gameStore';

type Ctx = { currentPlayer: string; turn: number };

export const filterActions = (cards: Card[], G: GameState, ctx: Ctx): Card[] => {
  let cardsBefore = cards;
  for (const { rule } of filters) {
    const [result, cardsAfter] = applyFilter(cardsBefore, rule, G, ctx);
    if (result) return [result];
    cardsBefore = cardsAfter;
  }
  return cardsBefore;
};

const filters: { rule: (card: Card, G: GameState, ctx: Ctx) => boolean; reason: string }[] = [
  {
    rule: (card) => !uselessCards.includes(card.id),
    reason: 'Filter useless cards',
  },
  {
    rule: (card, G) => card.id !== '30' || G.players['0'].hp > G.players['1'].hp,
    reason: 'Filter Mutate when AI has higher or equal HP',
  },
  {
    rule: (card, G) =>
      !removeDebuffCards.includes(card.id) ||
      G.players['1'].effects.some((e) => e.group === EffectGroupName.debuff),
    reason: 'Filter cards to remove debuff when AI has no debuff',
  },
  {
    rule: (card, G) =>
      !removeBuffCards.includes(card.id) ||
      G.players['0'].effects.some((e) => e.group === EffectGroupName.buff),
    reason: 'Filter cards to remove buff when player has no buff',
  },
  {
    rule: (card, G) =>
      G.players['1'].hp < Math.ceil(G.players['1'].maxHp * 0.7) ||
      !card.keywords.includes(CardKeyword.sustain),
    reason: 'Filter healing cards when AI has high HP',
  },
  {
    rule: (card, G, ctx) => {
      return !card.effects.some((effect) => {
        const target = getTarget(ctx.currentPlayer, effect.target);
        return isUnique(effect) && hasEffect(G, target, effect.type);
      });
    },
    reason: 'Filter unique effect cards when the same effect is already applied',
  },
];

const applyFilter = (
  cardsBefore: Card[],
  ruleFn: (card: Card, G: GameState, ctx: Ctx) => boolean,
  G: GameState,
  ctx: Ctx
): [Card | null, Card[]] => {
  const cardsAfter = cardsBefore.filter((card) => ruleFn(card, G, ctx));
  return onFilterEnd(cardsBefore, cardsAfter);
};

const onFilterEnd = (cardsBefore: Card[], cardsAfter: Card[]): [Card | null, Card[]] => {
  let result: Card | null = null;
  if (cardsAfter.length === 1) {
    result = cardsAfter[0];
  } else if (cardsAfter.length === 0) {
    result = cardsBefore.some((card) => card.id === '24')
      ? cardsBefore.find((card) => card.id === '24')!
      : random(cardsBefore);
  }
  return [result, cardsAfter];
};
