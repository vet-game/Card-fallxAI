export const GameStateEnum = {
  endTurnDisabled: 'end turn disabled',
  endTurnEnabled: 'end turn enabled',
  aiTurn: 'ai turn',
} as const;

export const CardType = {
  front: 'front',
  back: 'back',
  preview: 'preview',
  placeholder: 'placeholder',
} as const;

export const AnimationTarget = {
  enemy: 'enemy',
  self: 'self',
  both: 'both',
  none: 'none',
} as const;

export const pauseInterval = 1200;

export const cardHeight = 210;
export const cardWidth = 150;
export const cardSmallScale = 0.9;
export const cardMediumScale = 1.25;

export const avatarHeight = 125;
export const avatarWidth = 125;
export const avatarSmallScale = 0.9;
export const avatarMediumScale = 1.1;
