'use client';

import { useState } from 'react';
import { icon } from './utils/assetPaths';
import { EffectGroupName } from '../data/cardEffects';
import type { Effect } from '../data/cardEffects';

interface EffectStackProps {
  opponentEffects: Effect[];
  playerEffects: Effect[];
  showEffectStack: boolean;
}

const EffectStack: React.FC<EffectStackProps> = ({ opponentEffects, playerEffects, showEffectStack }) => {
  const [isPlayerCompactFxHovered, setIsPlayerCompactFxHovered] = useState(false);
  const [isEnemyCompactFxHovered, setIsEnemyCompactFxHovered] = useState(false);

  const isCompactDisplay = opponentEffects.length + playerEffects.length > 11;

  const sortEffects = (effects: Effect[]): Effect[] => {
    return [...effects].sort((a, b) => {
      if (a.group === 'buff' && b.group === 'debuff') return -1;
      if (a.group === 'debuff' && b.group === 'buff') return 1;
      if (a.group === b.group) {
        if ((a.text || '') < (b.text || '')) return -1;
        if ((a.text || '') > (b.text || '')) return 1;
      }
      return 0;
    });
  };

  const renderFxStack = (effects: Effect[]) => (
    <ul className="space-y-0.5">
      {sortEffects(effects).map((effect, index) => (
        <li key={index} className="bg-white/20 px-1 rounded max-w-[290px]">
          {effect.text && effect.group ? (
            <span className="flex items-center">
              <img src={icon[effect.group]} className="ml-1 mr-2 mb-0.5 w-4 h-4" alt="effect" />
              <span className="font-semibold text-sm">{effect.text}</span>
            </span>
          ) : null}
        </li>
      ))}
    </ul>
  );

  const renderCompactFxStack = (effects: Effect[]) => {
    const hasBuff = effects.some((e) => e.group === EffectGroupName.buff);
    const hasDebuff = effects.some((e) => e.group === EffectGroupName.debuff);
    return (
      <ul className="space-y-0.5">
        {hasBuff && renderCompactGroup(effects.filter((e) => e.group === EffectGroupName.buff), EffectGroupName.buff)}
        {hasDebuff && renderCompactGroup(effects.filter((e) => e.group === EffectGroupName.debuff), EffectGroupName.debuff)}
      </ul>
    );
  };

  const renderCompactGroup = (effects: Effect[], groupName: string) => (
    <li className="bg-white/20 px-1 rounded max-w-[290px] list-none">
      <span className="flex items-center">
        <img src={icon[groupName]} className="ml-1 mr-2 mb-0.5 w-4 h-4" alt={groupName} />
        <span className="font-semibold text-sm">
          {effects.length === 1 ? effects[0].abbrevText : `${effects[0].abbrevText} + ${effects.length - 1} More`}
        </span>
      </span>
    </li>
  );

  if (!showEffectStack) return null;

  return (
    <div className="flex flex-col h-full justify-between">
      <div
        className="relative bottom-[25px]"
        onMouseEnter={() => setIsEnemyCompactFxHovered(true)}
        onMouseLeave={() => setIsEnemyCompactFxHovered(false)}
      >
        {isCompactDisplay && !isEnemyCompactFxHovered
          ? renderCompactFxStack([...opponentEffects])
          : renderFxStack([...opponentEffects])}
      </div>
      <div
        className="relative top-[25px]"
        onMouseEnter={() => setIsPlayerCompactFxHovered(true)}
        onMouseLeave={() => setIsPlayerCompactFxHovered(false)}
      >
        {isCompactDisplay && !isPlayerCompactFxHovered
          ? renderCompactFxStack([...playerEffects])
          : renderFxStack([...playerEffects])}
      </div>
    </div>
  );
};

export default EffectStack;
