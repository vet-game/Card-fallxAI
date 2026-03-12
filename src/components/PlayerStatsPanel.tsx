'use client';

import { useState } from 'react';
import { avatarHeight, avatarWidth, avatarMediumScale } from './utils/constants';
import { getAvatarForLevel, icon } from './utils/assetPaths';
import { getEnemyName } from './utils/scripts';
import { EffectType } from '../data/cardEffects';
import type { Player } from '../data/player';

interface PlayerStatsPanelProps {
  player: Player;
  level?: string;
  showCardAnimation?: boolean;
  cardAnimationData?: { type?: string; path?: string };
}

const PlayerStatsPanel: React.FC<PlayerStatsPanelProps> = ({
  player,
  level = '1',
  showCardAnimation = false,
  cardAnimationData = {},
}) => {
  const [isStatsIconsHovered, setIsStatsIconsHovered] = useState(false);
  const height = avatarHeight * avatarMediumScale;
  const width = avatarWidth * avatarMediumScale;

  const formatValueDisplay = (currentValue: number, maxValue: number): string => {
    if (currentValue >= maxValue) {
      return `${currentValue} (+${currentValue - maxValue})`;
    }
    return `${currentValue} (-${maxValue - currentValue})`;
  };

  return (
    <div className="inline-block p-2 rounded bg-white/20">
      <div className="flex items-center">
        <div className="mr-3 relative" title={player.id === '0' ? 'You' : getEnemyName(level)}>
          <img
            src={getAvatarForLevel(player.id, level)}
            alt="avatar"
            height={height}
            width={width}
          />
          {player.effects.some((e) => e.type === EffectType.freeze) && (
            <img src={icon.ice} alt="ice" className="absolute inset-0 m-auto w-4/5 opacity-80" />
          )}
          {showCardAnimation && cardAnimationData?.path && (
            <img
              src={cardAnimationData.path}
              alt={cardAnimationData.type || 'animation'}
              className={`absolute inset-0 w-full vfx-${cardAnimationData.type}`}
            />
          )}
        </div>

        <div
          className="flex flex-col"
          onMouseEnter={() => setIsStatsIconsHovered(true)}
          onMouseLeave={() => setIsStatsIconsHovered(false)}
        >
          <div className="flex items-center mb-2">
            <img src={icon.hp} className="mr-2 w-9 h-9" alt="hp" />
            <span className="font-semibold text-sm min-w-[75px]">
              {player.hp} {isStatsIconsHovered && `/ ${player.maxHp}`}
            </span>
          </div>
          <div className="flex items-center mb-2">
            <img src={icon.atk} className="mr-2 w-9 h-9" alt="atk" />
            <span className={`font-semibold text-sm ${player.atk < 0 ? 'text-red-500' : ''}`}>
              {isStatsIconsHovered ? formatValueDisplay(player.atk, player.baseAtk) : player.atk}
            </span>
          </div>
          <div className="flex items-center">
            <img src={icon.def} className="mr-2 w-9 h-9" alt="def" />
            <span className={`font-semibold text-sm ${player.def < 0 ? 'text-red-500' : ''}`}>
              {isStatsIconsHovered ? formatValueDisplay(player.def, player.baseDef) : player.def}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PlayerStatsPanel;
