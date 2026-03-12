'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import useAudioPlayer from './hooks/useAudioPlayer';
import useMusicPlayer from './hooks/useMusicPlayer';
import useLog from './hooks/useLog';
import useCardAnimation from './hooks/useCardAnimation';
import usePersistentState from './hooks/usePersistentState';
import { sleep } from './utils/commonUtils';
import { resolveCardAudio, getSelectableCardIds } from './utils/presentationUtils';
import { GameStateEnum, pauseInterval } from './utils/constants';
import { click, victory, defeat, getLocationForLevel, getMusicForLevel } from './utils/assetPaths';
import { AI, Algorithm } from '../ai/ai';
import { DrawMode } from '../game/level';
import type { Card } from '../data/cards';
import type { GameState } from '../store/gameStore';
import { useGameContract } from './hooks/useGameContract';

import CardPreview from './CardPreview';
import EffectStack from './EffectStack';
import EndTurnButton from './EndTurnButton';
import GameStatsPanel from './GameStatsPanel';
import IconList from './IconList';
import PlayerHand from './PlayerHand';
import PlayerStatsPanel from './PlayerStatsPanel';

// Lazy-load modals
import dynamic from 'next/dynamic';
const GameoverModal = dynamic(() => import('./modals/GameoverModal'), { ssr: false });
const HelpModal = dynamic(() => import('./modals/HelpModal'), { ssr: false });
const LevelEffectModal = dynamic(() => import('./modals/LevelEffectModal'), { ssr: false });
const LogModal = dynamic(() => import('./modals/LogModal'), { ssr: false });
const MatchupModal = dynamic(() => import('./modals/MatchupModal'), { ssr: false });
const NextLevelModal = dynamic(() => import('./modals/NextLevelModal'), { ssr: false });
const SelectCardModal = dynamic(() => import('./modals/SelectCardModal'), { ssr: false });
const SelectPowerModal = dynamic(() => import('./modals/SelectPowerModal'), { ssr: false });
const SettingsModal = dynamic(() => import('./modals/SettingsModal'), { ssr: false });

interface WizardDuelBoardProps {
  ctx: { currentPlayer: string; turn: number; gameover: { draw?: boolean; winner?: string } | null };
  G: GameState;
  moves: { drawCard: (cardId?: string) => void; playCard: (index: number) => void };
  reset: () => void;
}

const WizardDuelBoard: React.FC<WizardDuelBoardProps> = ({ ctx, G, moves, reset }) => {
  const { recordMatch, refetchStats } = useGameContract();
  const [selectedCardToPlay, setSelectedCardToPlay] = useState<Card | null>(null);
  const [playerSelectedIndexToPlay, setPlayerSelectedIndexToPlay] = useState<number | null>(null);
  const [gameState, setGameState] = useState<string>(GameStateEnum.endTurnDisabled);
  const [winner, setWinner] = useState<string | null>(null);
  const [showGameoverModal, setShowGameoverModal] = useState(false);
  const [showNextLevelModal, setShowNextLevelModal] = useState(false);
  const [showSelectPowerModal, setShowSelectPowerModal] = useState(false);
  const [showLevelEffectModal, setShowLevelEffectModal] = useState(false);
  const [showLogModal, setShowLogModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showHelpModal, setShowHelpModal] = useState(false);
  const [showMatchupModal, setShowMatchupModal] = useState(true);
  const [showSelectCardModal, setShowSelectCardModal] = useState(false);
  const [selectableCardsToDraw, setSelectableCardsToDraw] = useState<string[]>([]);
  const aiPlayingRef = useRef(false);

  const handleResetGame = useCallback(() => {
    setShowGameoverModal(false);
    setShowNextLevelModal(false);
    setShowSelectPowerModal(false);
    setShowMatchupModal(true);
    setWinner(null);
    setSelectedCardToPlay(null);
    setPlayerSelectedIndexToPlay(null);
    setGameState(GameStateEnum.endTurnDisabled);
    setVisibleCurrentTurn(0);
    reset();
  }, [reset]);
  const [aiAlgorithm, setAiAlgorithm] = usePersistentState<string>('aiAlgorithm', Algorithm.filter);
  const [showGameStats, setShowGameStats] = usePersistentState('showGameStats', true);
  const [showEffectStack, setShowEffectStack] = usePersistentState('showEffectStack', true);

  const { logEntries, addLogEntry } = useLog();
  const { playAudio, toggleAudioMute, isAudioMuted } = useAudioPlayer();
  const { playMusic, pauseMusic, toggleMusic, isMusicMuted } = useMusicPlayer(getMusicForLevel(G.level));
  const { cardAnimationData, showPlayerAnimation, showEnemyAnimation, handleShowCardAnimation } = useCardAnimation(ctx, G);
  const [visibleCurrentTurn, setVisibleCurrentTurn] = useState(0);

  const playCardAudio = (card: Card) => {
    playAudio(resolveCardAudio(card, G, ctx));
  };

  const handleDrawCard = async () => {
    if (ctx.gameover) return;

    if (ctx.turn > 1) {
      await sleep(pauseInterval);
      if (ctx.turn === 2) setVisibleCurrentTurn((prev) => prev + 1);
      setSelectedCardToPlay(null);
      setPlayerSelectedIndexToPlay(null);
      await sleep(pauseInterval);
    }

    if (ctx.turn !== 2) setVisibleCurrentTurn((prev) => prev + 1);

    if (ctx.turn > 1 && ctx.currentPlayer === '0' && (G.globalEffects as Record<string, string>).drawMode === DrawMode.select) {
      setSelectableCardsToDraw(getSelectableCardIds(G));
      setShowSelectCardModal(true);
    } else {
      moves.drawCard();
    }

    if (ctx.turn > 1 && ctx.currentPlayer === '0') {
      setGameState(GameStateEnum.endTurnDisabled);
    }
  };

  const handleSelectCard = (cardId: string) => {
    setShowSelectCardModal(false);
    setSelectableCardsToDraw([]);
    moves.drawCard(cardId);
  };

  const handleAiPlayCard = async () => {
    if (ctx.gameover) return;
    if (aiPlayingRef.current) return;
    if (ctx.currentPlayer !== '1' || G.players['1'].hand.length < 5) return;

    aiPlayingRef.current = true;
    try {
      if (ctx.turn === 2) {
        await sleep(pauseInterval * 2);
      } else {
        await sleep(pauseInterval);
      }

      const aiSelectedIndex = AI(aiAlgorithm)(G, ctx);
      const hand = G.players['1'].hand;
      if (hand.length === 0) return;
      const aiSelectedCard = hand[aiSelectedIndex];
      setSelectedCardToPlay(aiSelectedCard);

      moves.playCard(aiSelectedIndex);
      playCardAudio(aiSelectedCard);
      handleShowCardAnimation(aiSelectedCard);

      addLogEntry(ctx.turn, G.players['1'].name, aiSelectedCard.name, aiSelectedCard.text);
    } finally {
      aiPlayingRef.current = false;
    }
  };

  const handleShowGameoverModal = async () => {
    if (ctx.gameover) {
      await sleep(pauseInterval);
      if (ctx.gameover.winner) setWinner(ctx.gameover.winner);
      setShowGameoverModal(true);
      pauseMusic();
      playAudio(ctx.gameover.winner === '0' ? victory : defeat);
      // Record match on-chain
      const won = ctx.gameover.winner === '0';
      const levelNum = parseInt(G.level, 10) || 1;
      try {
        await recordMatch(levelNum, won, false, '');
        refetchStats();
      } catch (err) {
        console.error('Failed to record match on-chain:', err);
      }
    }
  };

   
  useEffect(() => {
    handleDrawCard();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ctx.currentPlayer, ctx.gameover]);

   
  useEffect(() => {
    handleAiPlayCard();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ctx.currentPlayer, G.players['1'].hand.length, ctx.gameover]);

   
  useEffect(() => {
    handleShowGameoverModal();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ctx.gameover]);

  const handleCardClick = (index: number) => {
    if (gameState !== GameStateEnum.aiTurn) {
      setSelectedCardToPlay(G.players['0'].hand[index]);
      setPlayerSelectedIndexToPlay(index);
      playAudio(click);
      setGameState(GameStateEnum.endTurnEnabled);
    }
  };

  const handleEndTurnButtonClick = () => {
    if (gameState === GameStateEnum.endTurnEnabled && playerSelectedIndexToPlay !== null) {
      moves.playCard(playerSelectedIndexToPlay);
      playCardAudio(selectedCardToPlay!);
      handleShowCardAnimation(selectedCardToPlay!);

      addLogEntry(
        ctx.turn,
        G.players['0'].name,
        G.players['0'].hand[playerSelectedIndexToPlay].name,
        G.players['0'].hand[playerSelectedIndexToPlay].text
      );

      setGameState(GameStateEnum.aiTurn);
    }
  };

  return (
    <div
      className="w-full h-screen flex flex-col p-2 relative"
      style={{
        backgroundImage: `url(${getLocationForLevel(G.level)})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      {/* Background overlay */}
      <div className="absolute inset-0 bg-black/20 -z-10" />

      {/* Top row: Enemy stats, enemy hand, icons */}
      <div className="grid grid-cols-12 gap-2">
        <div className="col-span-3">
          <PlayerStatsPanel
            player={G.players['1']}
            level={G.level}
            showCardAnimation={showEnemyAnimation}
            cardAnimationData={cardAnimationData}
          />
        </div>
        <div className="col-span-6">
          <PlayerHand
            player={G.players['1']}
            showEnemyHand={!!(G.globalEffects as Record<string, boolean>).showEnemyHand}
          />
        </div>
        <div className="col-span-3">
          <IconList
            setShowLevelEffectModal={setShowLevelEffectModal}
            setShowLogModal={setShowLogModal}
            setShowSettingsModal={setShowSettingsModal}
            setShowHelpModal={setShowHelpModal}
            playAudio={playAudio}
          />
        </div>
      </div>

      {/* Middle row: Effects, card preview, game stats */}
      <div className="grid grid-cols-12 gap-2 flex-grow">
        <div className="col-span-3">
          <EffectStack
            opponentEffects={G.players['1'].effects}
            playerEffects={G.players['0'].effects}
            showEffectStack={showEffectStack}
          />
        </div>
        <div className="col-span-6">
          <CardPreview selectedCard={selectedCardToPlay} />
        </div>
        <div className="col-span-3 flex flex-col items-end justify-center">
          <GameStatsPanel G={G} visibleTurn={visibleCurrentTurn} showGameStats={showGameStats} />
        </div>
      </div>

      {/* Bottom row: Player stats, player hand, end turn */}
      <div className="grid grid-cols-12 gap-2 items-end">
        <div className="col-span-3">
          <PlayerStatsPanel
            player={G.players['0']}
            showCardAnimation={showPlayerAnimation}
            cardAnimationData={cardAnimationData}
          />
        </div>
        <div className="col-span-6">
          <PlayerHand
            player={G.players['0']}
            showEnemyHand={!!(G.globalEffects as Record<string, boolean>).showEnemyHand}
            handleCardClick={handleCardClick}
          />
        </div>
        <div className="col-span-3">
          <EndTurnButton gameState={gameState} handleEndTurnButtonClick={handleEndTurnButtonClick} />
        </div>
      </div>

      {/* Modals */}
      <MatchupModal showMatchupModal={showMatchupModal} setShowMatchupModal={setShowMatchupModal} playMusic={playMusic} level={G.level} />
      <GameoverModal showGameoverModal={showGameoverModal} setShowGameoverModal={setShowGameoverModal} setShowNextLevelModal={setShowNextLevelModal} setShowSelectPowerModal={setShowSelectPowerModal} winner={winner} playAudio={playAudio} level={G.level} onRetry={handleResetGame} onReset={handleResetGame} />
      <NextLevelModal showNextLevelModal={showNextLevelModal} level={G.level} onNextLevel={handleResetGame} />
      <SelectPowerModal showSelectPowerModal={showSelectPowerModal} playAudio={playAudio} onStart={handleResetGame} />
      <LevelEffectModal showLevelEffectModal={showLevelEffectModal} setShowLevelEffectModal={setShowLevelEffectModal} playAudio={playAudio} level={G.level} />
      <LogModal showLogModal={showLogModal} setShowLogModal={setShowLogModal} logEntries={logEntries} playAudio={playAudio} />
      <SettingsModal
        showSettingsModal={showSettingsModal} setShowSettingsModal={setShowSettingsModal}
        playAudio={playAudio} toggleAudioMute={toggleAudioMute} isAudioMuted={isAudioMuted}
        toggleMusic={toggleMusic} isMusicMuted={isMusicMuted}
        showGameStats={showGameStats} setShowGameStats={setShowGameStats}
        showEffectStack={showEffectStack} setShowEffectStack={setShowEffectStack}
        aiAlgorithm={aiAlgorithm} setAiAlgorithm={setAiAlgorithm}
      />
      <HelpModal showHelpModal={showHelpModal} setShowHelpModal={setShowHelpModal} playAudio={playAudio} />
      <SelectCardModal cardIdList={selectableCardsToDraw} handleSelectCard={handleSelectCard} showSelectCardModal={showSelectCardModal} />
    </div>
  );
};

export default WizardDuelBoard;
