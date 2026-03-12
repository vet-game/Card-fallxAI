'use client';

import { useState } from 'react';
import { AnimationTarget } from '../utils/constants';
import { getAnimationTargetForCard, getAnimationDataForCard } from '../utils/assetPaths';
import { sleep } from '../utils/commonUtils';
import { CardKeyword, type Card } from '../../data/cards';
import { EffectType } from '../../data/cardEffects';
import { PowerClass } from '../../game/power';
import type { GameState } from '../../store/gameStore';

type Ctx = { currentPlayer: string; turn: number };

const useCardAnimation = (ctx: Ctx, G: GameState) => {
  const [showPlayerAnimation, setShowPlayerAnimation] = useState(false);
  const [showEnemyAnimation, setShowEnemyAnimation] = useState(false);
  const [cardAnimationData, setCardAnimationData] = useState<{ type?: string; path?: string; timeout?: number }>({});

  const handleShowCardAnimation = async (card: Card) => {
    const animationTarget = getAnimationTargetForCard(card.id);
    const animationData = getAnimationDataForCard(card.id);

    if (!animationTarget || !animationData) return;

    const shouldPlayAnimation = animateCardOnPlay(card, animationTarget);
    if (!shouldPlayAnimation) return;

    setCardAnimationData(animationData);
    await sleep(animationData.timeout);
    setShowPlayerAnimation(false);
    setShowEnemyAnimation(false);
    setCardAnimationData({});
  };

  const animateCardOnPlay = (card: Card, animationTarget: string): boolean => {
    const hasFreezeEffect = G.players[ctx.currentPlayer].effects.some((e) => e.type === EffectType.freeze);
    const hasPoisonEffect = G.players[ctx.currentPlayer].effects.some((e) => e.type === EffectType.poison);
    const hasDamageKeyword = card.keywords.includes(CardKeyword.damage);
    const hasEffectKeyword = card.keywords.includes(CardKeyword.effect);
    const isUniqueHealCard =
      (card.effects.length === 1 && card.effects[0].type === EffectType.heal) || card.id === '23';
    const shouldMiss = (G.globalEffects as Record<string, boolean[]>).shouldMiss?.[ctx.turn - 1];
    const shouldPlayerMiss = (G.globalEffects as Record<string, boolean[]>).shouldPlayerMiss?.[ctx.turn - 1];
    const shouldClearEffects = (G.globalEffects as Record<string, boolean[]>).shouldClearEffects?.[ctx.turn - 1];

    const power = typeof window !== 'undefined' ? sessionStorage.getItem('power') : null;

    if (
      (hasEffectKeyword && shouldClearEffects) ||
      hasFreezeEffect ||
      (hasDamageKeyword && shouldMiss) ||
      (ctx.currentPlayer === '0' && hasDamageKeyword && shouldPlayerMiss) ||
      (isUniqueHealCard && hasPoisonEffect) ||
      (ctx.currentPlayer === '0' && isUniqueHealCard && power === PowerClass.cryo)
    ) {
      return false;
    }

    if (ctx.currentPlayer === '0') {
      setShowPlayerAnimation(
        animationTarget === AnimationTarget.self || animationTarget === AnimationTarget.both
      );
      setShowEnemyAnimation(
        animationTarget === AnimationTarget.enemy || animationTarget === AnimationTarget.both
      );
    } else {
      setShowPlayerAnimation(
        animationTarget === AnimationTarget.enemy || animationTarget === AnimationTarget.both
      );
      setShowEnemyAnimation(
        animationTarget === AnimationTarget.self || animationTarget === AnimationTarget.both
      );
    }

    return true;
  };

  return { cardAnimationData, showPlayerAnimation, showEnemyAnimation, handleShowCardAnimation };
};

export default useCardAnimation;
