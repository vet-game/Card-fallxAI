'use client';

import { GameProvider, useGame } from '../../store/GameContext';
import WizardDuelBoard from '../../components/WizardDuelBoard';
import { WalletGate } from '../../components/WalletGate';

function GameBoard() {
  const { G, ctx, moves, reset } = useGame();
  return <WizardDuelBoard ctx={ctx} G={G} moves={moves} reset={reset} />;
}

export default function GamePage() {
  return (
    <WalletGate>
      <GameProvider>
        <GameBoard />
      </GameProvider>
    </WalletGate>
  );
}
