export const EffectType = {
  damage: 'damage',
  heal: 'heal',
  buffAtk: 'buffAtk',
  buffDef: 'buffDef',
  debuffAtk: 'debuffAtk',
  debuffDef: 'debuffDef',
  removeBuff: 'removeBuff',
  removeDebuff: 'removeDebuff',
  doubleDmg: 'doubleDmg',
  preventDmg: 'preventDmg',
  resurrect: 'resurrect',
  freeze: 'freeze',
  aura: 'aura',
  replaceHand: 'replaceHand',
  swapHp: 'swapHp',
  stealBuff: 'stealBuff',
  showEnemyHand: 'showEnemyHand',
  lifesteal: 'lifesteal',
  counterAttack: 'counterAttack',
  poison: 'poison',
} as const;

export type EffectTypeValue = (typeof EffectType)[keyof typeof EffectType];

export const EffectDuration = {
  instant: 'instant',
  enduring: 'enduring',
} as const;

export const EffectTarget = {
  self: 'self',
  opponent: 'opponent',
} as const;

export const EffectGroupName = {
  buff: 'buff',
  debuff: 'debuff',
  unique: 'unique',
} as const;

export const EffectGroup: Record<string, string[]> = {
  buff: [
    EffectType.buffAtk,
    EffectType.buffDef,
    EffectType.doubleDmg,
    EffectType.preventDmg,
    EffectType.resurrect,
    EffectType.aura,
    EffectType.counterAttack,
  ],
  debuff: [
    EffectType.debuffAtk,
    EffectType.debuffDef,
    EffectType.freeze,
    EffectType.poison,
  ],
  unique: [
    EffectType.doubleDmg,
    EffectType.preventDmg,
    EffectType.resurrect,
    EffectType.counterAttack,
    EffectType.freeze,
    EffectType.poison,
  ],
};

export interface Effect {
  type: string;
  duration: string;
  target: string;
  value?: number;
  group?: string;
  text?: string;
  abbrevText?: string;
  effect?: Effect;
}

export const damage = (value: number): Effect => ({
  type: EffectType.damage,
  duration: EffectDuration.instant,
  target: EffectTarget.opponent,
  value,
});

export const heal = (value: number): Effect => ({
  type: EffectType.heal,
  duration: EffectDuration.instant,
  target: EffectTarget.self,
  value,
});

export const buffAtk = (value: number): Effect => ({
  type: EffectType.buffAtk,
  duration: EffectDuration.enduring,
  target: EffectTarget.self,
  value,
  group: EffectGroupName.buff,
  text: `+${value} Attack`,
  abbrevText: `+${value} Atk`,
});

export const buffDef = (value: number): Effect => ({
  type: EffectType.buffDef,
  duration: EffectDuration.enduring,
  target: EffectTarget.self,
  value,
  group: EffectGroupName.buff,
  text: `+${value} Shield`,
  abbrevText: `+${value} Def`,
});

export const debuffAtk = (value: number): Effect => ({
  type: EffectType.debuffAtk,
  duration: EffectDuration.enduring,
  target: EffectTarget.opponent,
  value,
  group: EffectGroupName.debuff,
  text: `-${value} Attack`,
  abbrevText: `-${value} Atk`,
});

export const debuffDef = (value: number): Effect => ({
  type: EffectType.debuffDef,
  duration: EffectDuration.enduring,
  target: EffectTarget.opponent,
  value,
  group: EffectGroupName.debuff,
  text: `-${value} Shield`,
  abbrevText: `-${value} Def`,
});

export const removeDebuff: Effect = {
  type: EffectType.removeDebuff,
  duration: EffectDuration.instant,
  target: EffectTarget.self,
};

export const removeBuff: Effect = {
  type: EffectType.removeBuff,
  duration: EffectDuration.instant,
  target: EffectTarget.opponent,
};

export const doubleDmg: Effect = {
  type: EffectType.doubleDmg,
  duration: EffectDuration.enduring,
  target: EffectTarget.self,
  group: EffectGroupName.buff,
  text: 'Next Damage x2',
  abbrevText: '2x Dmg',
};

export const preventDmg: Effect = {
  type: EffectType.preventDmg,
  duration: EffectDuration.enduring,
  target: EffectTarget.self,
  group: EffectGroupName.buff,
  text: 'Prevent Next Damage',
  abbrevText: 'Prevent Dmg',
};

export const resurrect = (value: number): Effect => ({
  type: EffectType.resurrect,
  duration: EffectDuration.enduring,
  target: EffectTarget.self,
  value,
  group: EffectGroupName.buff,
  text: `+${value} HP on Death`,
  abbrevText: `+${value} HP on Death`,
});

export const freeze: Effect = {
  type: EffectType.freeze,
  duration: EffectDuration.enduring,
  target: EffectTarget.opponent,
  group: EffectGroupName.debuff,
  text: 'Next Card Invalidated',
  abbrevText: 'Next Card Inval',
};

export const aura = (effect: Effect, text: string, abbrevText: string): Effect => ({
  type: EffectType.aura,
  duration: EffectDuration.enduring,
  target: EffectTarget.self,
  group: EffectGroupName.buff,
  text,
  abbrevText,
  effect,
});

export const replaceHand: Effect = {
  type: EffectType.replaceHand,
  duration: EffectDuration.instant,
  target: EffectTarget.self,
};

export const swapHp: Effect = {
  type: EffectType.swapHp,
  duration: EffectDuration.instant,
  target: EffectTarget.self,
};

export const stealBuff: Effect = {
  type: EffectType.stealBuff,
  duration: EffectDuration.instant,
  target: EffectTarget.opponent,
};

export const showEnemyHand: Effect = {
  type: EffectType.showEnemyHand,
  duration: EffectDuration.instant,
  target: EffectTarget.opponent,
};

export const lifesteal = (value: number): Effect => ({
  type: EffectType.lifesteal,
  duration: EffectDuration.instant,
  target: EffectTarget.opponent,
  value,
});

export const counterAttack = (value: number): Effect => ({
  type: EffectType.counterAttack,
  duration: EffectDuration.enduring,
  target: EffectTarget.self,
  value,
  group: EffectGroupName.buff,
  text: `Counter Attack ${value}`,
  abbrevText: `Counter Atk ${value}`,
});

export const poison: Effect = {
  type: EffectType.poison,
  duration: EffectDuration.enduring,
  target: EffectTarget.opponent,
  group: EffectGroupName.debuff,
  text: 'Healing Invalidated',
  abbrevText: 'Heal Inval',
};
