'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAccount, useSwitchChain } from '@starknet-react/core';
import { sepolia } from '@starknet-react/chains';

export function WalletGate({ children }: { children: React.ReactNode }) {
  const { isConnected, isConnecting, chainId, isReconnecting } = useAccount();
  const { switchChainAsync, isPending: isSwitching } = useSwitchChain({});
  const router = useRouter();

  const isSepolia = chainId === sepolia.id;
  const sepoliaChainId = `0x${sepolia.id.toString(16)}`;

  // Wait for initial wallet check to complete before rendering gate UI
  const [ready, setReady] = useState(false);
  const redirected = useRef(false);

  useEffect(() => {
    // Don't do anything while wallet is still connecting/reconnecting
    if (isConnecting || isReconnecting) return;

    // Wallet check finished
    if (!ready) setReady(true);

    // If not connected after initial check, redirect to home (once only)
    if (!isConnected && !redirected.current) {
      redirected.current = true;
      router.push('/');
    }
  }, [isConnected, isConnecting, isReconnecting, ready, router]);

  // While wallet is still initializing, show loading instead of redirecting
  if (!ready) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center"
        style={{ background: 'radial-gradient(ellipse at center, #1a1035 0%, #0a0612 70%)' }}>
        <div className="w-8 h-8 border-4 border-amber-300 border-t-amber-600 rounded-full animate-spin" />
      </div>
    );
  }

  if (!isConnected) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center"
        style={{ background: 'radial-gradient(ellipse at center, #1a1035 0%, #0a0612 70%)' }}>
        <p className="text-lg opacity-70">Please connect your wallet to play</p>
      </div>
    );
  }

  if (!isSepolia) {
    return (
      <div
        className="min-h-screen flex flex-col items-center justify-center gap-3"
        style={{ background: 'radial-gradient(ellipse at center, #1a1035 0%, #0a0612 70%)' }}
      >
        <p className="text-lg font-semibold" style={{ color: '#fca5a5' }}>
          Wrong network
        </p>
        <p className="text-sm opacity-70">Please switch to Starknet Sepolia</p>
        <button
          type="button"
          onClick={() => switchChainAsync({ chainId: sepoliaChainId })}
          disabled={isSwitching}
          className="px-4 py-2 rounded-lg font-bold text-sm transition-transform hover:scale-105 active:scale-95 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400/60"
          style={{ background: 'linear-gradient(135deg, #8b5cf6, #6d28d9)', color: 'white' }}
        >
          {isSwitching ? 'Switching…' : 'Switch to Sepolia'}
        </button>
        <Link
          href="/"
          className="px-4 py-2 rounded-lg text-sm opacity-80 hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400/60"
          style={{ color: '#c9a84c' }}
        >
          Back to home
        </Link>
      </div>
    );
  }

  return <>{children}</>;
}
