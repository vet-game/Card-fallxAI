import { randomPopulateHand, generateAttackOutcomes, getClearEffectSchedule } from './levelUtils';
import { Fireball1, Fireball2, Fireball3, Flame, Resurrect, type Card } from '../data/cards';
import { PowerClass, getPowerConfigs } from './power';
import type { Effect } from '../data/cardEffects';

export const DrawMode = {
  draw: 'draw',
  select: 'select',
} as const;

export const finalLevel = '8';
export const preFinalLevel = '7';

const getPower = () => typeof window !== 'undefined' ? sessionStorage.getItem('power') : null;

export const getMaxTurn = (): number => {
  return getPower() === PowerClass.pyro ? getPowerConfigs().pyroMaxTurn : 50;
};

const fireHandDistribution = [0.2, 0.3, 0.4, 0.09, 0.01];
export const levelFreezeRate = 0.3;
const missRate = 0.25;
const clearEffectInterval = 11;
const loseHpAmount = 5;

export interface LevelConfig {
  playerStatsOverride: Record<string, number>;
  enemyStatsOverride: Record<string, number>;
  playerHandOverride: Card[];
  enemyHandOverride: Card[];
  playerEffectsOverride: Effect[];
  enemyEffectsOverride: Effect[];
  globalEffects: Record<string, unknown>;
}

export const getLevelConfigs = (): Record<string, LevelConfig> => {
  const maxTurn = getMaxTurn();
  return {
    '1': {
      playerStatsOverride: {},
      enemyStatsOverride: {},
      playerHandOverride: [],
      enemyHandOverride: [],
      playerEffectsOverride: [],
      enemyEffectsOverride: [],
      globalEffects: { drawMode: DrawMode.draw, showEnemyHand: false },
    },
    '2': {
      playerStatsOverride: { maxHp: 50, hp: 50 },
      enemyStatsOverride: { maxHp: 50, hp: 50 },
      playerHandOverride: randomPopulateHand(
        [Fireball1, Fireball2, Fireball3, Flame, Resurrect], fireHandDistribution, 5
      ),
      enemyHandOverride: randomPopulateHand(
        [Fireball1, Fireball2, Fireball3, Flame, Resurrect], fireHandDistribution, 5
      ),
      playerEffectsOverride: [],
      enemyEffectsOverride: [],
      globalEffects: { drawMode: DrawMode.draw, showEnemyHand: false },
    },
    '3': {
      playerStatsOverride: { maxHp: 55, hp: 55 },
      enemyStatsOverride: { maxHp: 55, hp: 55 },
      playerHandOverride: [],
      enemyHandOverride: [],
      playerEffectsOverride: [],
      enemyEffectsOverride: [],
      globalEffects: { drawMode: DrawMode.draw, showEnemyHand: false },
    },
    '4': {
      playerStatsOverride: { maxHp: 60, hp: 60 },
      enemyStatsOverride: { maxHp: 60, hp: 60 },
      playerHandOverride: [],
      enemyHandOverride: [],
      playerEffectsOverride: [],
      enemyEffectsOverride: [],
      globalEffects: {
        drawMode: DrawMode.draw,
        showEnemyHand: false,
        shouldMiss: generateAttackOutcomes(maxTurn, missRate),
      },
    },
    '5': {
      playerStatsOverride: { maxHp: 65, hp: 65 },
      enemyStatsOverride: { maxHp: 65, hp: 65 },
      playerHandOverride: [],
      enemyHandOverride: [],
      playerEffectsOverride: [],
      enemyEffectsOverride: [],
      globalEffects: { drawMode: DrawMode.select, showEnemyHand: false },
    },
    '6': {
      playerStatsOverride: { maxHp: 70, hp: 70 },
      enemyStatsOverride: { maxHp: 70, hp: 70 },
      playerHandOverride: [],
      enemyHandOverride: [],
      playerEffectsOverride: [],
      enemyEffectsOverride: [],
      globalEffects: {
        drawMode: DrawMode.draw,
        showEnemyHand: false,
        shouldClearEffects: getClearEffectSchedule(maxTurn, clearEffectInterval),
      },
    },
    '7': {
      playerStatsOverride: { maxHp: 75, hp: 75 },
      enemyStatsOverride: { maxHp: 75, hp: 75 },
      playerHandOverride: [],
      enemyHandOverride: [],
      playerEffectsOverride: [],
      enemyEffectsOverride: [],
      globalEffects: { drawMode: DrawMode.draw, showEnemyHand: false, loseHpAmount },
    },
    '8': {
      playerStatsOverride: { maxHp: 80, hp: 80 },
      enemyStatsOverride: { maxHp: 80, hp: 80 },
      playerHandOverride: [],
      enemyHandOverride: [],
      playerEffectsOverride: [],
      enemyEffectsOverride: [],
      globalEffects: { drawMode: DrawMode.draw, showEnemyHand: false },
    },
  };
};
