import {
  getTarget, getEffects, hasEffect, hasSameEffect, removeEffects,
  selectEffectsByGroup, removeEffectsByGroup, undoEffect, getChanceEffect, isUnique,
} from './effectUtils';
import {
  EffectType, EffectDuration, EffectGroupName,
  freeze as freezeEffect, type Effect,
} from '../data/cardEffects';
import { getDeckForLevel } from '../data/deck';
import { shuffle } from './gameUtils';
import { levelFreezeRate } from './level';
import { PowerClass, getPowerConfigs } from './power';
import type { GameState } from '../store/gameStore';

type Ctx = { currentPlayer: string; turn: number };

const damageHandler = (G: GameState, target: string, effect: Effect, ctx: Ctx): number => {
  const player = target === '0' ? '1' : '0';
  let value = effect.value || 0;

  if (hasEffect(G, target, EffectType.counterAttack)) {
    G.players[player].hp = Math.max(
      1,
      G.players[player].hp - (getEffects(G, target, EffectType.counterAttack)[0].value || 0)
    );
  }

  value = value + G.players[player].atk - G.players[target].def;
  value = Math.max(value, 0);

  if (hasEffect(G, player, EffectType.doubleDmg)) {
    value *= 2;
  }
  removeEffects(G, player, EffectType.doubleDmg);

  value = applyDamageLevelEffects(G, target, value, ctx);
  if (value === -1) return 0;

  if (hasEffect(G, target, EffectType.preventDmg)) {
    value = 0;
  }
  removeEffects(G, target, EffectType.preventDmg);

  if (G.players[target].hp <= value && hasEffect(G, target, EffectType.resurrect)) {
    G.players[target].hp = getEffects(G, target, EffectType.resurrect)[0].value || 0;
    removeEffects(G, target, EffectType.resurrect);
    return 0;
  }

  G.players[target].hp -= value;

  const power = typeof window !== 'undefined' ? sessionStorage.getItem('power') : null;
  if (target === '1' && power === PowerClass.erebo) {
    G.players[target].maxHp -= value;
  }

  return value;
};

const healHandler = (G: GameState, target: string, effect: Effect): void => {
  const value = effect.value || 0;
  const power = typeof window !== 'undefined' ? sessionStorage.getItem('power') : null;
  if (
    hasEffect(G, target, EffectType.poison) ||
    (target === '0' && power === PowerClass.cryo)
  ) return;
  if (G.players[target].maxHp < G.players[target].hp) return;
  G.players[target].hp = Math.min(G.players[target].hp + value, G.players[target].maxHp);
};

const buffAtkHandler = (G: GameState, target: string, effect: Effect): void => {
  G.players[target].atk += (effect.value || 0);
};

const buffDefHandler = (G: GameState, target: string, effect: Effect): void => {
  G.players[target].def += (effect.value || 0);
};

const debuffAtkHandler = (G: GameState, target: string, effect: Effect): void => {
  G.players[target].atk -= (effect.value || 0);
};

const debuffDefHandler = (G: GameState, target: string, effect: Effect): void => {
  G.players[target].def -= (effect.value || 0);
};

const removeDebuffHandler = (G: GameState, target: string): void => {
  const debuffs = selectEffectsByGroup(G, target, EffectGroupName.debuff);
  if (!debuffs || debuffs.length === 0) return;
  debuffs.forEach((e) => undoEffect(G, target, e));
  removeEffectsByGroup(G, target, EffectGroupName.debuff);
};

const removeBuffHandler = (G: GameState, target: string): void => {
  const buffs = selectEffectsByGroup(G, target, EffectGroupName.buff);
  if (!buffs || buffs.length === 0) return;
  buffs.forEach((e) => undoEffect(G, target, e));
  removeEffectsByGroup(G, target, EffectGroupName.buff);
};

const replaceHandHandler = (G: GameState, target: string): void => {
  const hand = G.players[target].hand;
  let skippedCurrent = false;
  for (let i = 0; i < hand.length; i++) {
    if (hand[i].id === '24') {
      if (!skippedCurrent) { skippedCurrent = true; continue; }
    }
    if (G.deck.length === 0) {
      G.deck = shuffle([...getDeckForLevel(G.level)]);
    }
    hand[i] = G.deck.pop()!;
  }
  if (G.deck.length === 0) {
    G.deck = shuffle([...getDeckForLevel(G.level)]);
  }
};

const swapHpHandler = (G: GameState, target: string): void => {
  const opponent = target === '0' ? '1' : '0';
  const temp = G.players[target].hp;
  G.players[target].hp = G.players[opponent].hp;
  G.players[opponent].hp = temp;
};

const stealBuffHandler = (G: GameState, target: string, effect: Effect, ctx: Ctx): void => {
  const opponentBuffs = selectEffectsByGroup(G, target, EffectGroupName.buff);
  if (opponentBuffs.length === 0) return;
  const chosenBuff = opponentBuffs[Math.floor(Math.random() * opponentBuffs.length)];
  const opponentEffects = G.players[target].effects;
  const index = opponentEffects.findIndex((e) => JSON.stringify(e) === JSON.stringify(chosenBuff));
  if (index !== -1) {
    undoEffect(G, target, opponentEffects[index]);
    opponentEffects.splice(index, 1);
  }
  const player = target === '0' ? '1' : '0';
  const playerEffects = G.players[player].effects;
  const alreadyExists = playerEffects.some((e) => JSON.stringify(e) === JSON.stringify(chosenBuff));
  if (!alreadyExists) {
    const handler = effectHandlers[chosenBuff.type];
    if (handler) handler(G, player, { ...chosenBuff }, ctx);
    playerEffects.push({ ...chosenBuff });
  }
};

const showEnemyHandHandler = (G: GameState, _target: string, _effect: Effect, ctx: Ctx): void => {
  if (ctx.currentPlayer === '0') {
    (G.globalEffects as Record<string, unknown>).showEnemyHand = true;
  }
};

const lifestealHandler = (G: GameState, target: string, effect: Effect, ctx: Ctx): void => {
  const player = target === '0' ? '1' : '0';
  const value = damageHandler(G, target, effect, ctx);
  if (value > 0) {
    healHandler(G, player, { ...effect, value });
  }
};

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const noop = (_G: GameState, _target: string, _effect?: Effect, _ctx?: Ctx): void => {};

const effectHandlers: Record<string, (G: GameState, target: string, effect: Effect, ctx: Ctx) => void> = {
  [EffectType.damage]: damageHandler,
  [EffectType.heal]: (G, t, e) => healHandler(G, t, e),
  [EffectType.buffAtk]: (G, t, e) => buffAtkHandler(G, t, e),
  [EffectType.buffDef]: (G, t, e) => buffDefHandler(G, t, e),
  [EffectType.debuffAtk]: (G, t, e) => debuffAtkHandler(G, t, e),
  [EffectType.debuffDef]: (G, t, e) => debuffDefHandler(G, t, e),
  [EffectType.removeDebuff]: (G, t) => removeDebuffHandler(G, t),
  [EffectType.removeBuff]: (G, t) => removeBuffHandler(G, t),
  [EffectType.doubleDmg]: noop,
  [EffectType.preventDmg]: noop,
  [EffectType.resurrect]: noop,
  [EffectType.freeze]: noop,
  [EffectType.aura]: noop,
  [EffectType.replaceHand]: (G, t) => replaceHandHandler(G, t),
  [EffectType.swapHp]: (G, t) => swapHpHandler(G, t),
  [EffectType.stealBuff]: stealBuffHandler,
  [EffectType.showEnemyHand]: showEnemyHandHandler,
  [EffectType.lifesteal]: lifestealHandler,
  [EffectType.counterAttack]: noop,
  [EffectType.poison]: noop,
};

export const applyEffect = (G: GameState, ctx: Ctx, effect: Effect): void => {
  const handler = effectHandlers[effect.type];
  if (!handler) {
    console.error(`Invalid effect type: ${effect.type}`);
    return;
  }
  const target = getTarget(ctx.currentPlayer, effect.target);
  if (hasEffect(G, ctx.currentPlayer, EffectType.freeze)) return;
  if (isUnique(effect) && hasEffect(G, target, effect.type)) return;
  if (effect.type === EffectType.aura && hasSameEffect(G, ctx.currentPlayer, effect)) return;

  handler(G, target, effect, ctx);

  if (effect.duration === EffectDuration.enduring) {
    G.players[target].effects.push(effect);
  }
};

const applyDamageLevelEffects = (G: GameState, target: string, damage: number, ctx: Ctx): number => {
  switch (G.level) {
    case '3':
      if (getChanceEffect(levelFreezeRate)) {
        G.players[target].effects.push(freezeEffect);
      }
      return damage;
    case '4':
      return (G.globalEffects as Record<string, boolean[]>).shouldMiss?.[ctx.turn - 1] ? -1 : damage;
    case '8': {
      const power = typeof window !== 'undefined' ? sessionStorage.getItem('power') : null;
      if (target === '1' && power === PowerClass.cryo) {
        if (getChanceEffect(getPowerConfigs().cryoFreezeRate)) {
          G.players[target].effects.push(freezeEffect);
        }
      }
      return (G.globalEffects as Record<string, boolean[]>).shouldPlayerMiss?.[ctx.turn - 1] ? -1 : damage;
    }
    default:
      return damage;
  }
};
