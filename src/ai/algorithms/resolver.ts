import { EffectGroupName, EffectType } from '../../data/cardEffects';
import { CardKeyword, type Card } from '../../data/cards';
import { random } from './random';
import { removeBuffCards, removeDebuffCards, powerfulCards } from './algoUtils';
import type { GameState } from '../../store/gameStore';

export const resolveAction = (actions: Card[], G: GameState): Card => {
  if (G.players['1'].effects.some((e) => e.type === EffectType.freeze)) {
    return random(actions);
  }

  if (actions.some((card) => card.id === '30') && G.players['0'].hp - G.players['1'].hp >= 20) {
    return actions.find((card) => card.id === '30')!;
  }

  if (
    actions.some((card) => removeDebuffCards.includes(card.id)) &&
    G.players['1'].effects.filter((e) => e.group === EffectGroupName.debuff).length >= 2
  ) {
    return actions.find((card) => removeDebuffCards.includes(card.id))!;
  }

  if (
    actions.some((card) => removeBuffCards.includes(card.id)) &&
    G.players['0'].effects.filter((e) => e.group === EffectGroupName.buff).length >= 2
  ) {
    return actions.find((card) => removeBuffCards.includes(card.id))!;
  }

  if (
    actions.some((card) => card.keywords.includes(CardKeyword.sustain)) &&
    G.players['1'].hp <= Math.ceil(G.players['1'].maxHp * 0.3)
  ) {
    return actions.find((card) => card.keywords.includes(CardKeyword.sustain))!;
  }

  if (
    actions.some((card) => card.keywords.includes(CardKeyword.damage)) &&
    (G.players['1'].effects.some((e) => e.type === EffectType.doubleDmg) ||
      G.players['1'].atk >= G.players['1'].baseAtk + 3 ||
      G.players['0'].def <= G.players['0'].baseDef - 3 ||
      G.players['0'].hp <= Math.ceil(G.players['0'].maxHp * 0.3))
  ) {
    return actions.find((card) => card.keywords.includes(CardKeyword.damage))!;
  }

  if (actions.some((card) => powerfulCards.includes(card.id))) {
    return actions.find((card) => powerfulCards.includes(card.id))!;
  }

  return random(actions);
};
