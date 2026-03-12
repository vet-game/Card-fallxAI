'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import useAudioPlayer from './hooks/useAudioPlayer';
import useMusicPlayer from './hooks/useMusicPlayer';
import useLog from './hooks/useLog';
import useCardAnimation from './hooks/useCardAnimation';
import { sleep } from './utils/commonUtils';
import { resolveCardAudio, getSelectableCardIds } from './utils/presentationUtils';
import { GameStateEnum, pauseInterval } from './utils/constants';
import { click, victory, defeat, getLocationForLevel, getMusicForLevel } from './utils/assetPaths';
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

import dynamic from 'next/dynamic';
const HelpModal = dynamic(() => import('./modals/HelpModal'), { ssr: false });
const LogModal = dynamic(() => import('./modals/LogModal'), { ssr: false });
const SettingsModal = dynamic(() => import('./modals/SettingsModal'), { ssr: false });
const SelectCardModal = dynamic(() => import('./modals/SelectCardModal'), { ssr: false });

interface VsAiBoardProps {
  ctx: { currentPlayer: string; turn: number; gameover: { draw?: boolean; winner?: string } | null };
  G: GameState;
  moves: { drawCard: (cardId?: string) => void; playCard: (index: number) => void };
  reset: () => void;
}

const VsAiBoard: React.FC<VsAiBoardProps> = ({ ctx, G, moves, reset: _reset }) => {
  const router = useRouter();
  const { recordMatch, refetchStats } = useGameContract();
  const [selectedCardToPlay, setSelectedCardToPlay] = useState<Card | null>(null);
  const [playerSelectedIndexToPlay, setPlayerSelectedIndexToPlay] = useState<number | null>(null);
  const [gameState, setGameState] = useState<string>(GameStateEnum.endTurnDisabled);
  const [winner, setWinner] = useState<string | null>(null);
  const [showGameoverModal, setShowGameoverModal] = useState(false);
  const [matchRecordStatus, setMatchRecordStatus] = useState<'pending' | 'recording' | 'done' | 'failed'>('pending');
  const [showLogModal, setShowLogModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showHelpModal, setShowHelpModal] = useState(false);
  const [showSelectCardModal, setShowSelectCardModal] = useState(false);
  const [selectableCardsToDraw, setSelectableCardsToDraw] = useState<string[]>([]);
  const [aiThinking, setAiThinking] = useState(false);
  const aiPlayingRef = useRef(false);

  const [showGameStats, setShowGameStats] = useState(true);
  const [showEffectStack, setShowEffectStack] = useState(true);
  const [aiAlgorithm, setAiAlgorithm] = useState('filter');

  const { logEntries, addLogEntry } = useLog();
  const { playAudio, toggleAudioMute, isAudioMuted } = useAudioPlayer();
  const { playMusic, pauseMusic, toggleMusic, isMusicMuted } = useMusicPlayer(getMusicForLevel(G.level));
  const { cardAnimationData, showPlayerAnimation, showEnemyAnimation, handleShowCardAnimation } = useCardAnimation(ctx, G);
  const [visibleCurrentTurn, setVisibleCurrentTurn] = useState(0);
  const [musicStarted, setMusicStarted] = useState(false);

  // Get VS AI config from sessionStorage
  const providerId = typeof window !== 'undefined' ? sessionStorage.getItem('vsAiProvider') || '' : '';
  const modelId = typeof window !== 'undefined' ? sessionStorage.getItem('vsAiModel') || '' : '';
  const customKey = typeof window !== 'undefined' ? sessionStorage.getItem('vsAiCustomKey') || '' : '';
  const playCardAudio = (card: Card) => {
    playAudio(resolveCardAudio(card, G, ctx));
  };

  const callLlmForMove = useCallback(async (): Promise<number> => {
    try {
      const res = await fetch('/api/ai-move', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          gameState: { players: G.players, level: G.level, globalEffects: G.globalEffects },
          providerId,
          modelId,
          ...(customKey ? { customKey } : {}),
        }),
      });
      const data = await res.json();
      return data.cardIndex ?? Math.floor(Math.random() * G.players['1'].hand.length);
    } catch {
      return Math.floor(Math.random() * G.players['1'].hand.length);
    }
  }, [G.players, G.level, G.globalEffects, providerId, modelId, customKey]);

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

      setAiThinking(true);
      const aiSelectedIndex = await callLlmForMove();
      setAiThinking(false);

      const hand = G.players['1'].hand;
      if (hand.length === 0) return;
      const clampedIndex = Math.min(Math.max(0, aiSelectedIndex), hand.length - 1);
      const aiSelectedCard = hand[clampedIndex];
      setSelectedCardToPlay(aiSelectedCard);

      moves.playCard(clampedIndex);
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
      setMatchRecordStatus('recording');
      try {
        await recordMatch(levelNum, won, true, modelId);
        refetchStats();
        setMatchRecordStatus('done');
      } catch (err) {
        console.error('Failed to record match on-chain:', err);
        setMatchRecordStatus('failed');
      }
    }
  };

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { handleDrawCard(); }, [ctx.currentPlayer, ctx.gameover]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { handleAiPlayCard(); }, [ctx.currentPlayer, G.players['1'].hand.length, ctx.gameover]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { handleShowGameoverModal(); }, [ctx.gameover]);

  const handleCardClick = (index: number) => {
    if (gameState !== GameStateEnum.aiTurn) {
      setSelectedCardToPlay(G.players['0'].hand[index]);
      setPlayerSelectedIndexToPlay(index);
      playAudio(click);
      setGameState(GameStateEnum.endTurnEnabled);
    }
  };

  const handleEndTurnButtonClick = () => {
    if (!musicStarted) { playMusic(); setMusicStarted(true); }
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
      <div className="absolute inset-0 bg-black/20 -z-10" />

      {/* AI thinking indicator */}
      {aiThinking && (
        <div className="absolute top-2 left-1/2 -translate-x-1/2 z-30 bg-black/70 text-amber-300 px-4 py-1 rounded-full text-sm animate-pulse">
          AI is thinking...
        </div>
      )}

      {/* Top row */}
      <div className="grid grid-cols-12 gap-2">
        <div className="col-span-3">
          <PlayerStatsPanel player={G.players['1']} level={G.level} showCardAnimation={showEnemyAnimation} cardAnimationData={cardAnimationData} />
        </div>
        <div className="col-span-6">
          <PlayerHand player={G.players['1']} showEnemyHand={!!(G.globalEffects as Record<string, boolean>).showEnemyHand} />
        </div>
        <div className="col-span-3">
          <IconList setShowLevelEffectModal={() => {}} setShowLogModal={setShowLogModal} setShowSettingsModal={setShowSettingsModal} setShowHelpModal={setShowHelpModal} playAudio={playAudio} />
        </div>
      </div>

      {/* Middle row */}
      <div className="grid grid-cols-12 gap-2 flex-grow">
        <div className="col-span-3">
          <EffectStack opponentEffects={G.players['1'].effects} playerEffects={G.players['0'].effects} showEffectStack={showEffectStack} />
        </div>
        <div className="col-span-6">
          <CardPreview selectedCard={selectedCardToPlay} />
        </div>
        <div className="col-span-3 flex flex-col items-end justify-center">
          <GameStatsPanel G={G} visibleTurn={visibleCurrentTurn} showGameStats={showGameStats} />
        </div>
      </div>

      {/* Bottom row */}
      <div className="grid grid-cols-12 gap-2 items-end">
        <div className="col-span-3">
          <PlayerStatsPanel player={G.players['0']} showCardAnimation={showPlayerAnimation} cardAnimationData={cardAnimationData} />
        </div>
        <div className="col-span-6">
          <PlayerHand player={G.players['0']} showEnemyHand={!!(G.globalEffects as Record<string, boolean>).showEnemyHand} handleCardClick={handleCardClick} />
        </div>
        <div className="col-span-3">
          <EndTurnButton gameState={gameState} handleEndTurnButtonClick={handleEndTurnButtonClick} />
        </div>
      </div>

      {/* VS AI Gameover Modal */}
      {showGameoverModal && (
        <>
          <div className="fixed inset-0 z-50 flex items-center justify-center">
            <div className="bg-amber-50 text-gray-800 rounded-lg shadow-xl max-w-md w-full mx-4">
              <div className="p-6 text-center">
                <h4 className="font-bold text-2xl font-serif mb-2">
                  {winner === '0' ? '🎉 Victory!' : winner === '1' ? '💀 Defeat' : '⏱ Draw'}
                </h4>
                <p className="text-sm mb-1 opacity-70">
                  VS {modelId}
                </p>
                <p className="mb-4">
                  {winner === '0'
                    ? 'You outsmarted the AI! Well played.'
                    : winner === '1'
                    ? 'The AI got the better of you this time.'
                    : 'Time ran out — neither side could finish it.'}
                </p>
                <div className="mb-4 py-2 px-3 rounded-lg text-sm" style={{
                  background: matchRecordStatus === 'done' ? 'rgba(34,197,94,0.1)' : matchRecordStatus === 'failed' ? 'rgba(239,68,68,0.1)' : 'rgba(234,179,8,0.1)',
                  color: matchRecordStatus === 'done' ? '#15803d' : matchRecordStatus === 'failed' ? '#dc2626' : '#a16207',
                }}>
                  {matchRecordStatus === 'recording' && '⏳ Please confirm in your wallet to record result and earn points...'}
                  {matchRecordStatus === 'pending' && '⏳ Preparing to record match on-chain...'}
                  {matchRecordStatus === 'done' && '✅ Match recorded! Points earned.'}
                  {matchRecordStatus === 'failed' && '❌ Failed to record match. You can still continue.'}
                </div>
                <div className="flex justify-center gap-3">
                  <button
                    onClick={() => router.push('/vs-ai')}
                    className="px-5 py-2 rounded-lg font-bold transition-all hover:scale-105 cursor-pointer"
                    style={{ background: 'linear-gradient(135deg, #c9a84c, #8b6914)', color: '#1a1035' }}
                  >
                    Choose Another AI
                  </button>
                  <button
                    onClick={() => router.push('/')}
                    className="px-5 py-2 rounded-lg font-bold transition-all hover:scale-105 cursor-pointer border"
                    style={{ borderColor: '#8b6914', color: '#8b6914' }}
                  >
                    Menu
                  </button>
                </div>
              </div>
            </div>
          </div>
          <div className="fixed inset-0 z-40 bg-black/60" />
        </>
      )}

      {/* Shared modals */}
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

export default VsAiBoard;
