export const PowerClass = {
  pyro: 'pyro',
  cryo: 'cryo',
  psammo: 'psammo',
  dentro: 'dentro',
  hydro: 'hydro',
  erebo: 'erebo',
} as const;

export type PowerClassValue = (typeof PowerClass)[keyof typeof PowerClass];

export const GameMode = {
  normal: 'normal',
  hard: 'hard',
} as const;

export type GameModeValue = (typeof GameMode)[keyof typeof GameMode];

const powerConfigs = {
  pyroHandDistribution: [0.4, 0.4, 0.1, 0.09, 0.01],
  cryoFreezeRate: 0.5,
  psammoWishRate: 0.4,
  hydroBuffRate: 0.5,
  hydroPlayerStatBuffPoint: 4,
};

const powerModeConfigs: Record<string, Record<string, number>> = {
  [GameMode.normal]: {
    pyroMaxTurn: 40,
    psammoMissRate: 0.15,
    dentroEnemyHpBuffPoint: 20,
    hydroEnemyStatBuffPoint: 3,
    ereboPlayerInitialHp: 45,
  },
  [GameMode.hard]: {
    pyroMaxTurn: 30,
    psammoMissRate: 0.3,
    dentroEnemyHpBuffPoint: 40,
    hydroEnemyStatBuffPoint: 6,
    ereboPlayerInitialHp: 35,
  },
};

export const getPowerConfigs = (): typeof powerConfigs & Record<string, number> => {
  const mode = (typeof window !== 'undefined' ? sessionStorage.getItem('mode') : null) || GameMode.normal;
  return {
    ...powerConfigs,
    ...(powerModeConfigs[mode] || {}),
  } as typeof powerConfigs & Record<string, number>;
};
