'use client';

import React, { createContext, useContext, useState, useCallback, useMemo } from 'react';
import { createInitialState, createGameActions, type GameState, type GameStore } from './gameStore';

interface GameContextValue {
  G: GameState;
  ctx: GameStore['ctx'];
  moves: {
    drawCard: (cardId?: string) => void;
    playCard: (index: number) => void;
  };
  reset: () => void;
}

const GameContext = createContext<GameContextValue | null>(null);

export const GameProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState(() => createInitialState());

  const getState = useCallback(() => state, [state]);

  const wrappedSetState = useCallback((updater: (prev: { G: GameState; ctx: GameStore['ctx'] }) => { G: GameState; ctx: GameStore['ctx'] }) => {
    setState((prev) => updater(prev));
  }, []);

  const actions = useMemo(
    () => createGameActions(getState, wrappedSetState),
    [getState, wrappedSetState]
  );

  const reset = useCallback(() => {
    setState(createInitialState());
  }, []);

  // Debug cheat: window.__cheat_killEnemy() sets opponent HP to 1
  React.useEffect(() => {
    (window as unknown as Record<string, unknown>).__cheat_killEnemy = () => {
      setState((prev) => {
        const G = JSON.parse(JSON.stringify(prev.G)) as GameState;
        G.players['1'].hp = 1;
        console.log('%c[CHEAT] Enemy HP set to 1', 'color: #ff6b6b; font-weight: bold');
        return { ...prev, G };
      });
    };
    return () => { delete (window as unknown as Record<string, unknown>).__cheat_killEnemy; };
  }, []);

  const value = useMemo(() => ({
    G: state.G,
    ctx: state.ctx,
    moves: actions,
    reset,
  }), [state.G, state.ctx, actions, reset]);

  return (
    <GameContext.Provider value={value}>
      {children}
    </GameContext.Provider>
  );
};

export const useGame = (): GameContextValue => {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGame must be used within GameProvider');
  return ctx;
};
