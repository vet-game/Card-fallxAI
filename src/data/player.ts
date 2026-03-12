import type { Card, } from './cards';
import type { Effect } from './cardEffects';

export interface Player {
  name: string;
  id: string;
  maxHp: number;
  baseAtk: number;
  baseDef: number;
  hp: number;
  atk: number;
  def: number;
  hand: Card[];
  effects: Effect[];
}

export const createPlayer = (): Player => ({
  name: 'Player',
  id: '0',
  maxHp: 45,
  baseAtk: 0,
  baseDef: 0,
  hp: 45,
  atk: 0,
  def: 0,
  hand: [],
  effects: [],
});

export const createOpponent = (): Player => ({
  name: 'Opponent',
  id: '1',
  maxHp: 45,
  baseAtk: 0,
  baseDef: 0,
  hp: 45,
  atk: 0,
  def: 0,
  hand: [],
  effects: [],
});
