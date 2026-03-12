'use client';

import { GameProvider, useGame } from '../../../store/GameContext';
import VsAiBoard from '../../../components/VsAiBoard';
import { WalletGate } from '../../../components/WalletGate';

function VsAiGameBoard() {
  const { G, ctx, moves, reset } = useGame();
  return <VsAiBoard ctx={ctx} G={G} moves={moves} reset={reset} />;
}

export default function VsAiGamePage() {
  return (
    <WalletGate>
      <GameProvider>
        <VsAiGameBoard />
      </GameProvider>
    </WalletGate>
  );
}
