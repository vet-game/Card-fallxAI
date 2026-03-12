import { EffectType, EffectTarget, EffectGroup, type Effect } from '../data/cardEffects';
import type { GameState } from '../store/gameStore';

export const getTarget = (currentPlayer: string, targetType: string): string => {
  switch (targetType) {
    case EffectTarget.self:
      return currentPlayer;
    case EffectTarget.opponent:
      return currentPlayer === '0' ? '1' : '0';
    default:
      console.error(`Invalid target type: ${targetType}`);
      return '0';
  }
};

export const hasEffect = (G: GameState, target: string, effectType: string): boolean => {
  return G.players[target].effects.some((e) => e.type === effectType);
};

export const hasSameEffect = (G: GameState, target: string, effect: Effect): boolean => {
  return G.players[target].effects.some(
    (e) => JSON.stringify(e) === JSON.stringify(effect)
  );
};

export const getEffects = (G: GameState, target: string, effectType: string): Effect[] => {
  return G.players[target].effects.filter((e) => e.type === effectType);
};

export const removeEffects = (G: GameState, target: string, effectType: string): void => {
  G.players[target].effects = G.players[target].effects.filter(
    (e) => e.type !== effectType
  );
};

export const selectEffectsByGroup = (G: GameState, target: string, groupType: string): Effect[] => {
  return G.players[target].effects.filter((e) =>
    EffectGroup[groupType]?.includes(e.type)
  );
};

export const removeEffectsByGroup = (G: GameState, target: string, groupType: string): void => {
  G.players[target].effects = G.players[target].effects.filter(
    (e) => !EffectGroup[groupType]?.includes(e.type)
  );
};

export const undoEffect = (G: GameState, target: string, effect: Effect): void => {
  const value = effect.value || 0;
  switch (effect.type) {
    case EffectType.buffAtk:
      G.players[target].atk -= value;
      break;
    case EffectType.buffDef:
      G.players[target].def -= value;
      break;
    case EffectType.debuffAtk:
      G.players[target].atk += value;
      break;
    case EffectType.debuffDef:
      G.players[target].def += value;
      break;
    case EffectType.doubleDmg:
    case EffectType.preventDmg:
    case EffectType.resurrect:
    case EffectType.freeze:
    case EffectType.aura:
    case EffectType.counterAttack:
    case EffectType.poison:
      break;
    default:
      console.error(`Invalid effect type: ${effect.type}`);
  }
};

export const getChanceEffect = (chance: number): boolean => {
  return Math.random() < chance;
};

export const isUnique = (effect: Effect): boolean => {
  return EffectGroup.unique.some((type) => type === effect.type);
};
