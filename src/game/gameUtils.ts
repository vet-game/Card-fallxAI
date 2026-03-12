import { getLevelConfigs, finalLevel, getMaxTurn } from './level';
import { Wish2, Wish3, Wish4, Wish5, type Card } from '../data/cards';
import { EffectType } from '../data/cardEffects';
import { CardKeyword } from '../data/cards';
import { applyEffect } from './effect';
import { hasEffect, getEffects, undoEffect } from './effectUtils';
import { applyPowerOverride, applyStartOfTurnPowerEffects, applyEndOfTurnPowerEffects } from './powerUtils';
import type { GameState } from '../store/gameStore';

type Ctx = { currentPlayer: string; turn: number };

export const shuffle = <T>(deck: T[]): T[] => {
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const temp = deck[i];
    deck[i] = deck[j];
    deck[j] = temp;
  }
  return deck;
};

export const dealCards = (hand: Card[], deck: Card[]): void => {
  hand.push(...deck.splice(0, 5 - hand.length));
};

export const removeCard = (hand: Card[], index: number): void => {
  if (index !== -1) {
    hand.splice(index, 1);
  }
};

export const getCardById = (deck: Card[], cardId: string): Card | undefined => {
  return deck.find((card) => card.id === cardId);
};

export const removeCardById = (deck: Card[], cardId: string): void => {
  const index = deck.findIndex((card) => card.id === cardId);
  if (index !== -1) {
    deck.splice(index, 1);
  }
};

export const logPlay = (G: GameState, ctx: Ctx, card: Card): void => {
  const p = G.players[ctx.currentPlayer];
  console.log(`Turn ${ctx.turn}: ${p.name} played ${card.name} (${card.text})`);
  Object.keys(G.players).forEach((pid) => {
    const pl = G.players[pid];
    console.log(
      `%c${pl.name}: HP: ${pl.hp}, Attack: ${pl.atk}, Shield: ${pl.def}`,
      `color: ${pid === '0' ? 'blue' : 'red'}`
    );
  });
};

export const isVictory = (G: GameState, ctx: Ctx): { draw?: boolean; winner?: string } | undefined => {
  const maxTurn = getMaxTurn();
  if ((G.players['0'].hp <= 0 && G.players['1'].hp <= 0) || ctx.turn >= maxTurn + 1) {
    return { draw: true };
  } else if (G.players['0'].hp <= 0) {
    return { winner: '1' };
  } else if (G.players['1'].hp <= 0) {
    return { winner: '0' };
  }
  return undefined;
};

export const onGameEnd = (G: GameState, ctx: Ctx): void => {
  const gameover = isVictory(G, ctx);
  if (!gameover) return;
  if (!gameover.winner) {
    console.log('Draw!');
  } else {
    console.log(`${G.players[gameover.winner].name} wins!`);
  }
  if (gameover.winner && gameover.winner === '0') {
    setNextLevel();
  } else {
    setPrevLevel();
  }
};

export const getCurrentLevel = (): string => {
  try {
    return (typeof window !== 'undefined' ? sessionStorage.getItem('level') : null) || '1';
  } catch {
    return '1';
  }
};

export const setPrevLevel = (): void => {
  try {
    const currentLevel = getCurrentLevel();
    if (currentLevel === '1') return;
    const prevLevel = parseInt(currentLevel, 10) - 1;
    sessionStorage.setItem('level', String(prevLevel));
    sessionStorage.removeItem('power');
    sessionStorage.removeItem('mode');
  } catch (e) {
    console.error('Error saving to sessionStorage:', e);
  }
};

export const setNextLevel = (): void => {
  try {
    const currentLevel = getCurrentLevel();
    if (currentLevel === finalLevel) {
      sessionStorage.removeItem('level');
      sessionStorage.removeItem('power');
      sessionStorage.removeItem('mode');
      return;
    }
    const nextLevel = parseInt(currentLevel, 10) + 1;
    sessionStorage.setItem('level', String(nextLevel));
  } catch (e) {
    console.error('Error saving to sessionStorage:', e);
  }
};

export const applyLevelOverride = (G: GameState): void => {
  const levelConfigs = getLevelConfigs();
  const config = levelConfigs[G.level];
  if (!config) return;

  const { playerStatsOverride, enemyStatsOverride, playerHandOverride, enemyHandOverride, playerEffectsOverride, enemyEffectsOverride, globalEffects } = config;

  for (const key in playerStatsOverride) {
    if (key in G.players['0']) {
      (G.players['0'] as unknown as Record<string, unknown>)[key] = playerStatsOverride[key];
    }
  }
  for (const key in enemyStatsOverride) {
    if (key in G.players['1']) {
      (G.players['1'] as unknown as Record<string, unknown>)[key] = enemyStatsOverride[key];
    }
  }

  G.players['0'].hand.push(...playerHandOverride);
  G.players['1'].hand.push(...enemyHandOverride);
  G.players['0'].effects.push(...playerEffectsOverride);
  G.players['1'].effects.push(...enemyEffectsOverride);
  G.globalEffects = { ...globalEffects };

  applyPowerOverride(G);
};

export const executeStartOfTurnEffects = (G: GameState, ctx: Ctx): void => {
  const replaceWishCards = (hand: Card[]): Card[] => {
    const replacementOptions = [Wish2, Wish3, Wish4, Wish5];
    return hand.map((card) => {
      if (card.name === 'Wish') {
        const availableOptions = replacementOptions.filter((option) => option.id !== card.id);
        return availableOptions[Math.floor(Math.random() * availableOptions.length)];
      }
      return card;
    });
  };
  G.players[ctx.currentPlayer].hand = replaceWishCards(G.players[ctx.currentPlayer].hand);
  applyStartOfTurnPowerEffects(G, ctx);
};

export const executeEndOfTurnEffects = (G: GameState, ctx: Ctx): void => {
  if (hasEffect(G, ctx.currentPlayer, EffectType.aura)) {
    const auraEffects = getEffects(G, ctx.currentPlayer, EffectType.aura);
    auraEffects.forEach((aura) => {
      if (aura.effect) applyEffect(G, ctx, aura.effect);
    });
  }
};

export const executeGlobalEndOfTurnEffects = (G: GameState, ctx: Ctx, card: Card, freezeTriggered: boolean): void => {
  const ge = G.globalEffects as Record<string, unknown>;
  if ((ge.shouldClearEffects as boolean[])?.[ctx.turn - 1]) {
    console.log(`Clearing all effects at turn ${ctx.turn}.`);
    G.players['0'].effects.forEach((e) => undoEffect(G, '0', e));
    G.players['0'].effects = [];
    G.players['1'].effects.forEach((e) => undoEffect(G, '1', e));
    G.players['1'].effects = [];
  }

  if ((ge.loseHpAmount as number) && !card.keywords.includes(CardKeyword.damage) && !freezeTriggered) {
    const player = G.players[ctx.currentPlayer];
    player.hp = Math.max(1, player.hp - (ge.loseHpAmount as number));
  }

  applyEndOfTurnPowerEffects(G, ctx);
};

export const generateAIMoves = (G: GameState, ctx: Ctx): { move: string; args: [Card] }[] => {
  const moves: { move: string; args: [Card] }[] = [];
  G.players[ctx.currentPlayer].hand.forEach((card) => {
    moves.push({ move: 'playCard', args: [card] });
  });
  return moves;
};
