'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import WalletConnect from '../components/WalletConnect';
import { useAccount, useConnect, useSwitchChain } from '@starknet-react/core';
import type { Connector } from '@starknet-react/core';
import { sepolia } from '@starknet-react/chains';
import { useStarknetkitConnectModal } from 'starknetkit';
import type { StarknetkitConnector } from 'starknetkit';
import { useGameContract } from '../components/hooks/useGameContract';
import { cardFronts, click } from '../components/utils/assetPaths';
import useAudioPlayer from '../components/hooks/useAudioPlayer';
const CardGalleryModal = dynamic(() => import('../components/modals/CardGalleryModal'), { ssr: false });

export default function Home() {
  const router = useRouter();
  const [showAbout, setShowAbout] = useState(false);
  const { isConnected, chainId } = useAccount();
  const isSepolia = chainId === sepolia.id;
  const sepoliaChainId = `0x${sepolia.id.toString(16)}`;
  const { connect, connectors } = useConnect();
  const { starknetkitConnectModal } = useStarknetkitConnectModal({
    connectors: connectors as unknown as StarknetkitConnector[],
    modalTheme: 'dark',
    dappName: 'CardfallxAI',
  });
  const { switchChainAsync, isPending: isSwitching } = useSwitchChain({});
  const { hasStarterPack, buyCardPack, playerStats, contractReady } = useGameContract();
  const [showCardGallery, setShowCardGallery] = useState(false);
  const [buying, setBuying] = useState(false);
  const [showBuyHint, setShowBuyHint] = useState(false);
  const { playAudio } = useAudioPlayer();
  const canPlay = isConnected && isSepolia && (hasStarterPack === true || !contractReady);

  const handlePlay = () => {
    sessionStorage.removeItem('vsAiProvider');
    sessionStorage.removeItem('vsAiModel');
    router.push('/game');
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center relative overflow-hidden"
      style={{ background: 'radial-gradient(ellipse at center, #1a1035 0%, #0a0612 70%)' }}>

      {/* Wallet connect top-right */}
      <div className="absolute top-4 right-4 z-20">
        <WalletConnect />
      </div>

      {/* Decorative background */}
      <div className="absolute inset-0 opacity-10"
        style={{ backgroundImage: 'url(/images/locations/castle.svg)', backgroundSize: 'cover', backgroundPosition: 'center' }} />

      <div className="relative z-10 flex flex-col items-center gap-8 p-8">
        {/* Logo / Title */}
        <div className="text-center animate-fade-in">
          <h1 className="text-5xl font-bold tracking-wider mb-2"
            style={{ color: '#c9a84c', textShadow: '0 0 30px rgba(201,168,76,0.4)' }}>
            CardfallxAI
          </h1>
          <p className="text-lg opacity-70 flex items-center justify-center gap-2">Wizard Card Battle <span className="px-2 py-0.5 text-xs font-semibold rounded-full" style={{ background: 'rgba(130,71,229,0.2)', color: '#a78bfa', border: '1px solid rgba(130,71,229,0.3)' }}>Starknet Sepolia</span></p>
        </div>

        {/* Player avatar */}
        <div className="animate-float">
          <Image src="/images/avatars/player-noborder.svg" alt="Player" width={120} height={120}
            className="rounded-full" />
        </div>

        {/* Menu buttons */}
        <div className="flex flex-col gap-3 w-96">
          {isConnected && !isSepolia && (
            <div className="flex flex-col gap-2 items-center">
              <div
                className="w-full px-4 py-3 rounded-lg text-center text-sm font-semibold"
                style={{ color: '#fca5a5' }}
              >
                ⚠️ Please switch to Starknet Sepolia
              </div>
              <button
                type="button"
                onClick={() => switchChainAsync({ chainId: sepoliaChainId })}
                disabled={isSwitching}
                className="w-full py-3 px-6 rounded-lg text-lg font-bold transition-all hover:scale-105 active:scale-95 cursor-pointer disabled:opacity-50"
                style={{ background: 'linear-gradient(135deg, #8b5cf6, #6d28d9)', color: 'white' }}
              >
                {isSwitching ? 'Switching…' : 'Switch to Sepolia'}
              </button>
            </div>
          )}

          {isConnected && isSepolia && !canPlay && (
            <div className="flex flex-col gap-2 items-center">
              <div className="w-full px-4 py-3 rounded-lg text-center text-sm font-semibold" style={{ color: '#fca5a5' }}>
                ⚠️ You need a Card Pack to play
              </div>
              <button
                type="button"
                onClick={async () => {
                  setBuying(true);
                  try {
                    await buyCardPack();
                    window.location.reload();
                  } catch (err: any) {
                    alert(err.message || 'Failed to buy card pack');
                  } finally {
                    setBuying(false);
                  }
                }}
                disabled={buying}
                className="w-full py-3 px-6 rounded-lg text-lg font-bold transition-all hover:scale-105 active:scale-95 cursor-pointer animate-pulse-glow disabled:opacity-50"
                style={{ background: 'linear-gradient(135deg, #8b5cf6, #6d28d9)', color: 'white' }}>
                {buying ? 'Purchasing…' : '🃏 Buy Card Pack (1 STRK)'}
              </button>
            </div>
          )}
          <button
            type="button"
            onClick={
              canPlay
                ? handlePlay
                : !isConnected
                  ? async () => { const { connector } = await starknetkitConnectModal(); if (connector) await connect({ connector: connector as unknown as Connector }); }
                  : !isSepolia
                    ? () => switchChainAsync({ chainId: sepoliaChainId })
                    : () => setShowBuyHint(true)
            }
            className="py-3 px-6 rounded-lg text-lg font-bold transition-all hover:scale-105 active:scale-95 cursor-pointer"
            style={{
              background: 'linear-gradient(135deg, #c9a84c, #8b6914)',
              color: '#1a1035',
            }}>
            Play Campaign
          </button>
          <button
            type="button"
            onClick={
              canPlay
                ? () => router.push('/vs-ai')
                : !isConnected
                  ? async () => { const { connector } = await starknetkitConnectModal(); if (connector) await connect({ connector: connector as unknown as Connector }); }
                  : !isSepolia
                    ? () => switchChainAsync({ chainId: sepoliaChainId })
                    : () => setShowBuyHint(true)
            }
            className="py-3 px-6 rounded-lg text-lg font-bold transition-all border-2 hover:scale-105 active:scale-95 cursor-pointer"
            style={{
              borderColor: '#c9a84c',
              color: '#c9a84c',
              background: 'rgba(201,168,76,0.1)',
            }}>
            VS AI (LLM)
          </button>
          {showBuyHint && isConnected && isSepolia && !canPlay && (
            <p className="text-sm text-center animate-bounce" style={{ color: '#fca5a5' }}>
              👆 Please buy a card pack first!
            </p>
          )}
          {isConnected && playerStats && (
            <div className="text-xs text-center opacity-60 space-y-0.5" style={{ color: '#c9a84c' }}>
              <p>Wins: {String((playerStats as unknown as bigint[])[0] ?? 0)} | Points: {String((playerStats as unknown as bigint[])[2] ?? 0)}</p>
            </div>
          )}


          <button onClick={() => { setShowCardGallery(true); playAudio(click); }}
            className="py-2 px-6 rounded-lg transition-all hover:scale-105 active:scale-95 cursor-pointer"
            style={{ background: 'rgba(255,255,255,0.08)', color: '#e8e0d0' }}>
            Cards
          </button>

          <button onClick={() => setShowAbout(true)}
            className="py-2 px-6 rounded-lg transition-all hover:scale-105 active:scale-95"
            style={{ background: 'rgba(255,255,255,0.08)', color: '#e8e0d0' }}>
            About
          </button>
        </div>
      </div>


      {/* About Modal */}
      {showAbout && (
        <>
          <div className="fixed inset-0 z-50 flex items-center justify-center">
            <div className="bg-amber-50 rounded-lg shadow-xl max-w-lg w-full mx-4 text-gray-800">
              <div className="p-4 text-center relative">
                <h4 className="font-bold text-xl font-serif">About</h4>
                <button onClick={() => setShowAbout(false)}
                  className="absolute top-4 right-4 text-gray-500 hover:text-gray-700 text-xl">✕</button>
              </div>
              <div className="px-6 pb-6 text-sm space-y-4">
                <p>CardfallxAI is a wizard card battle game built for the Rebel in Paradise AI Hackathon (Track 3: Agent Battle Games).</p>
                <p>Features 8 campaign levels, 36 unique cards, 20 effect types, 6 power classes, and VS AI mode where you battle real LLM models.</p>
                <p>Built with Next.js, TypeScript, Tailwind CSS, and deployed on Starknet Sepolia testnet.</p>
                <hr className="border-gray-300" />
                <h5 className="font-bold text-base font-serif">How to Play</h5>
                <ol className="list-decimal list-inside space-y-2">
                  <li>Each turn, you draw a card and play one from your hand.</li>
                  <li>Cards deal damage, heal, buff, debuff, or apply special effects.</li>
                  <li>Damage = (card damage + your attack - opponent shield) × modifiers.</li>
                  <li>Reduce your opponent&apos;s HP to 0 to win.</li>
                  <li>Progress through 8 levels, each with unique rules and enemies.</li>
                  <li>After level 7, choose a Power class for the final battle.</li>
                  <li>In VS AI mode, challenge real AI models as opponents.</li>
                </ol>
              </div>
            </div>
          </div>
          <div className="fixed inset-0 z-40 bg-black/60 modal-backdrop" onClick={() => setShowAbout(false)} />
        </>
      )}

      {/* Card Gallery Modal */}
      <CardGalleryModal
        showCardGallery={showCardGallery}
        setShowCardGallery={setShowCardGallery}
        cardImages={cardFronts.filter((_, i) => i !== 25)}
        playAudio={playAudio}
      />
    </div>
  );
}
