import { cleanse, defrost, miss, potion, cardAudio } from './assetPaths';
import { EffectType } from '../../data/cardEffects';
import { CardKeyword, type Card } from '../../data/cards';
import { PowerClass } from '../../game/power';
import type { GameState } from '../../store/gameStore';

type Ctx = { currentPlayer: string; turn: number };

export const resolveCardAudio = (card: Card, G: GameState, ctx: Ctx): string => {
  const hasFreezeEffect = G.players[ctx.currentPlayer].effects.some((e) => e.type === EffectType.freeze);
  const hasPoisonEffect = G.players[ctx.currentPlayer].effects.some((e) => e.type === EffectType.poison);
  const hasDamageKeyword = card.keywords.includes(CardKeyword.damage);
  const hasEffectKeyword = card.keywords.includes(CardKeyword.effect);
  const isUniqueHealCard =
    (card.effects.length === 1 && card.effects[0].type === EffectType.heal) || card.id === '23';
  const shouldMiss = (G.globalEffects as Record<string, boolean[]>).shouldMiss?.[ctx.turn - 1];
  const shouldPlayerMiss = (G.globalEffects as Record<string, boolean[]>).shouldPlayerMiss?.[ctx.turn - 1];
  const shouldClearEffects = (G.globalEffects as Record<string, boolean[]>).shouldClearEffects?.[ctx.turn - 1];

  const power = typeof window !== 'undefined' ? sessionStorage.getItem('power') : null;

  if (hasEffectKeyword && shouldClearEffects) return cleanse;
  if (hasFreezeEffect) return defrost;
  if ((hasDamageKeyword && shouldMiss) || (ctx.currentPlayer === '0' && hasDamageKeyword && shouldPlayerMiss)) return miss;
  if ((isUniqueHealCard && hasPoisonEffect) || (ctx.currentPlayer === '0' && isUniqueHealCard && power === PowerClass.cryo)) return potion;
  return cardAudio(card.id);
};

export const getSelectableCardIds = (G: GameState): string[] => {
  if (G.deck.length === 0) throw new Error('Deck must have at least one card.');
  if (G.deck.length === 1) return [G.deck[0].id];
  const firstIndex = Math.floor(Math.random() * G.deck.length);
  let secondIndex = Math.floor(Math.random() * G.deck.length);
  while (secondIndex === firstIndex) {
    secondIndex = Math.floor(Math.random() * G.deck.length);
  }
  return [G.deck[firstIndex].id, G.deck[secondIndex].id];
};
