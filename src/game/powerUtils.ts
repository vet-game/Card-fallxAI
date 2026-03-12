import { buffAtk, buffDef, doubleDmg, preventDmg } from '../data/cardEffects';
import {
  Fireball1, Fireball2, Fireball3, Flame, Resurrect,
  Wish1, Wish2, Wish3, Wish4, Wish5,
} from '../data/cards';
import { applyEffect } from './effect';
import { hasSameEffect, getChanceEffect } from './effectUtils';
import { finalLevel, getMaxTurn, DrawMode } from './level';
import { randomPopulateHand, generateAttackOutcomes } from './levelUtils';
import { PowerClass, getPowerConfigs } from './power';
import type { GameState } from '../store/gameStore';

type Ctx = { currentPlayer: string; turn: number };

const getPower = () => typeof window !== 'undefined' ? sessionStorage.getItem('power') : null;

export const applyPowerOverride = (G: GameState): void => {
  if (G.level !== finalLevel) return;
  const powerClass = getPower();
  const powerConfig = getPowerConfigs();
  switch (powerClass) {
    case PowerClass.psammo:
      (G.globalEffects as Record<string, unknown>).shouldPlayerMiss = generateAttackOutcomes(
        getMaxTurn(), powerConfig.psammoMissRate
      );
      break;
    case PowerClass.dentro:
      (G.globalEffects as Record<string, unknown>).drawMode = DrawMode.select;
      G.players['1'].hp += powerConfig.dentroEnemyHpBuffPoint;
      G.players['1'].maxHp += powerConfig.dentroEnemyHpBuffPoint;
      break;
    case PowerClass.hydro:
      G.players['1'].atk += powerConfig.hydroEnemyStatBuffPoint;
      G.players['1'].baseAtk += powerConfig.hydroEnemyStatBuffPoint;
      G.players['1'].def += powerConfig.hydroEnemyStatBuffPoint;
      G.players['1'].baseDef += powerConfig.hydroEnemyStatBuffPoint;
      break;
    case PowerClass.erebo:
      G.players['0'].hp = powerConfig.ereboPlayerInitialHp;
      G.players['0'].maxHp = powerConfig.ereboPlayerInitialHp;
      break;
    default:
      return;
  }
};

export const applyStartOfTurnPowerEffects = (G: GameState, ctx: Ctx): void => {
  if (G.level !== finalLevel) return;
  const powerClass = getPower();
  const powerConfig = getPowerConfigs();
  switch (powerClass) {
    case PowerClass.psammo:
      randomCardToWish(G, ctx, powerConfig);
      break;
    default:
      return;
  }
};

export const applyEndOfTurnPowerEffects = (G: GameState, ctx: Ctx): void => {
  if (G.level !== finalLevel) return;
  const powerClass = getPower();
  const powerConfig = getPowerConfigs();
  switch (powerClass) {
    case PowerClass.pyro:
      applyRandomFireHand(G, ctx, powerConfig);
      break;
    case PowerClass.hydro:
      applyRandomBuff(G, ctx, powerConfig);
      break;
    default:
      return;
  }
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const randomCardToWish = (G: GameState, ctx: Ctx, powerConfig: any): void => {
  if (ctx.currentPlayer === '1' || !getChanceEffect(powerConfig.psammoWishRate)) return;
  const wishTransformOptions = [Wish2, Wish3, Wish4, Wish5];
  const wishCards = [Wish1, ...wishTransformOptions];
  const playerHand = G.players['0'].hand;
  const nonWishCards = playerHand.filter((card) => !wishCards.some(w => w.id === card.id));
  if (nonWishCards.length) {
    const targetCard = nonWishCards[Math.floor(Math.random() * nonWishCards.length)];
    const idx = playerHand.findIndex(c => c.id === targetCard.id);
    if (idx !== -1) {
      playerHand[idx] = wishTransformOptions[Math.floor(Math.random() * wishTransformOptions.length)];
    }
  }
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const applyRandomFireHand = (G: GameState, ctx: Ctx, powerConfig: any): void => {
  if (ctx.currentPlayer === '1') return;
  const newHand = randomPopulateHand(
    [Fireball1, Fireball2, Fireball3, Flame, Resurrect],
    powerConfig.pyroHandDistribution,
    4
  );
  G.players['0'].hand = newHand;
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const applyRandomBuff = (G: GameState, ctx: Ctx, powerConfig: any): void => {
  if (ctx.currentPlayer === '1' || !getChanceEffect(powerConfig.hydroBuffRate)) return;
  const randomBuffList = [
    buffAtk(powerConfig.hydroPlayerStatBuffPoint),
    buffDef(powerConfig.hydroPlayerStatBuffPoint),
    doubleDmg,
    preventDmg,
  ];
  const availableBuffs = randomBuffList.filter(
    (buff) => !hasSameEffect(G, '0', buff)
  );
  if (availableBuffs.length > 0) {
    applyEffect(G, ctx, availableBuffs[Math.floor(Math.random() * availableBuffs.length)]);
  }
};
