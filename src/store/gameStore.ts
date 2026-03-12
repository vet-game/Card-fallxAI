import type { Card } from '../data/cards';
import type { Player } from '../data/player';
import { createPlayer, createOpponent } from '../data/player';
import { getDeckForLevel } from '../data/deck';
import { EffectType } from '../data/cardEffects';
import { applyEffect } from '../game/effect';
import { hasEffect, removeEffects } from '../game/effectUtils';
import {
  shuffle, removeCard, getCardById, removeCardById, logPlay,
  isVictory, onGameEnd, dealCards, getCurrentLevel, applyLevelOverride,
  executeStartOfTurnEffects, executeEndOfTurnEffects, executeGlobalEndOfTurnEffects,
} from '../game/gameUtils';

export interface GameState {
  players: Record<string, Player>;
  deck: Card[];
  level: string;
  globalEffects: Record<string, unknown>;
}

export interface GameStore {
  G: GameState;
  ctx: {
    currentPlayer: string;
    turn: number;
    gameover: { draw?: boolean; winner?: string } | null;
  };
  setupGame: () => void;
  drawCard: (cardId?: string) => void;
  playCard: (index: number) => void;
  resetGame: () => void;
}

const createInitialState = (): { G: GameState; ctx: GameStore['ctx'] } => {
  const level = getCurrentLevel();
  const G: GameState = {
    players: {
      '0': createPlayer(),
      '1': createOpponent(),
    },
    deck: shuffle([...getDeckForLevel(level)]),
    level,
    globalEffects: {},
  };

  applyLevelOverride(G);
  dealCards(G.players['0'].hand, G.deck);
  dealCards(G.players['1'].hand, G.deck);

  return {
    G,
    ctx: {
      currentPlayer: '0',
      turn: 1,
      gameover: null,
    },
  };
};

// Simple store using React state (no external deps needed for hackathon)
// Will be used via React Context
export const createGameActions = (
  getState: () => { G: GameState; ctx: GameStore['ctx'] },
  setState: (updater: (prev: { G: GameState; ctx: GameStore['ctx'] }) => { G: GameState; ctx: GameStore['ctx'] }) => void
) => {
  const drawCard = (cardId?: string) => {
    setState((prev) => {
      const G = JSON.parse(JSON.stringify(prev.G)) as GameState;
      const ctx = { ...prev.ctx };

      if (ctx.turn <= 2 && ctx.currentPlayer === '0' && ctx.turn === 1) {
        // First turn, no draw
      } else if (ctx.turn <= 2 && ctx.currentPlayer === '1' && ctx.turn === 1) {
        // Second turn, no draw
      } else {
        // Execute start of turn effects
        executeStartOfTurnEffects(G, ctx);

        const hand = G.players[ctx.currentPlayer].hand;
        if (hand.length >= 5 || G.deck.length === 0) return prev;

        if (cardId) {
          const card = getCardById(G.deck, cardId);
          if (!card) return prev;
          hand.push(card);
          removeCardById(G.deck, cardId);
        } else {
          hand.push(G.deck.pop()!);
        }

        if (G.deck.length === 0) {
          G.deck = shuffle([...getDeckForLevel(G.level)]);
        }
      }

      return { G, ctx };
    });
  };

  const playCard = (index: number) => {
    setState((prev) => {
      const G = JSON.parse(JSON.stringify(prev.G)) as GameState;
      const ctx = { ...prev.ctx };

      const hand = G.players[ctx.currentPlayer].hand;
      if (index < 0 || index >= hand.length) return prev;

      const card = hand[index];
      if (card.effects) {
        card.effects.forEach((e) => {
          applyEffect(G, ctx, e);
        });
      }

      let freezeTriggered = false;
      if (hasEffect(G, ctx.currentPlayer, EffectType.freeze)) {
        removeEffects(G, ctx.currentPlayer, EffectType.freeze);
        freezeTriggered = true;
      }

      executeEndOfTurnEffects(G, ctx);
      executeGlobalEndOfTurnEffects(G, ctx, card, freezeTriggered);

      removeCard(hand, index);
      logPlay(G, ctx, card);

      // Check victory
      const gameover = isVictory(G, ctx);
      if (gameover) {
        onGameEnd(G, ctx);
        return {
          G,
          ctx: { ...ctx, gameover },
        };
      }

      // Switch player and increment turn
      const nextPlayer = ctx.currentPlayer === '0' ? '1' : '0';
      const nextTurn = nextPlayer === '0' ? ctx.turn + 1 : ctx.turn;

      return {
        G,
        ctx: {
          ...ctx,
          currentPlayer: nextPlayer,
          turn: nextTurn,
          gameover: null,
        },
      };
    });
  };

  return { drawCard, playCard };
};

export { createInitialState };
