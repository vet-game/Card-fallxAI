'use client';

import { useAccount, useConnect, useDisconnect, useNetwork, useSwitchChain } from '@starknet-react/core';
import type { Connector } from '@starknet-react/core';
import { useStarknetkitConnectModal } from 'starknetkit';
import type { StarknetkitConnector } from 'starknetkit';
import { sepolia } from '@starknet-react/chains';
import { useEffect, useMemo, useRef } from 'react';

export default function WalletConnect() {
  const { address, isConnected, chainId } = useAccount();
  const { chain } = useNetwork();
  const { disconnect } = useDisconnect();
  const { connect, connectors } = useConnect();
  const { switchChainAsync, isPending: isSwitching } = useSwitchChain({});

  const { starknetkitConnectModal } = useStarknetkitConnectModal({
    connectors: connectors as unknown as StarknetkitConnector[],
    modalTheme: 'dark',
    dappName: 'CardfallxAI',
  });

  const isSepolia = chainId === sepolia.id;
  const sepoliaChainId = `0x${sepolia.id.toString(16)}`;
  const triedAutoSwitchRef = useRef(false);

  useEffect(() => {
    if (!isConnected) {
      triedAutoSwitchRef.current = false;
      return;
    }

    if (isSepolia) return;
    if (triedAutoSwitchRef.current) return;

    triedAutoSwitchRef.current = true;
    switchChainAsync({ chainId: sepoliaChainId }).catch((err) => {
      console.warn('Failed to switch chain:', err);
    });
  }, [isConnected, isSepolia, sepoliaChainId, switchChainAsync]);

  const displayAddress = useMemo(() => {
    if (!address) return '';
    return `${address.slice(0, 6)}…${address.slice(-4)}`;
  }, [address]);

  async function connectWallet() {
    const { connector } = await starknetkitConnectModal();
    if (!connector) return;
    await connect({ connector: connector as unknown as Connector });
  }

  if (isConnected) {
    return (
      <div className="flex items-center gap-2">
        <span
          className="px-3 py-2 rounded-lg text-xs font-semibold"
          style={{
            background: 'linear-gradient(135deg, #c9a84c, #8b6914)',
            color: '#1a1035',
          }}
        >
          {displayAddress}
        </span>

        {!isSepolia ? (
          <button
            type="button"
            onClick={() => switchChainAsync({ chainId: sepoliaChainId })}
            disabled={isSwitching}
            className="px-3 py-2 rounded-lg text-xs font-semibold transition-opacity disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400/60"
            style={{
              background: 'rgba(248,113,113,0.18)',
              border: '1px solid rgba(248,113,113,0.35)',
              color: '#fca5a5',
            }}
          >
            Switch to Sepolia
          </button>
        ) : (
          <span
            className="px-2 py-2 rounded-lg text-xs font-semibold"
            style={{
              background: 'rgba(130,71,229,0.2)',
              color: '#a78bfa',
              border: '1px solid rgba(130,71,229,0.3)',
            }}
          >
            {chain?.network ?? 'sepolia'}
          </span>
        )}

        <button
          type="button"
          onClick={() => disconnect()}
          aria-label="Disconnect wallet"
          className="px-2 py-2 rounded-lg text-xs opacity-60 hover:opacity-100 transition-opacity cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400/60"
          style={{ color: '#c9a84c' }}
        >
          ✕
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={connectWallet}
      className="px-4 py-2 rounded-lg font-bold text-sm transition-transform hover:scale-105 active:scale-95 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400/60"
      style={{
        background: 'linear-gradient(135deg, #c9a84c, #8b6914)',
        color: '#1a1035',
        boxShadow: '0 0 12px rgba(201,168,76,0.3)',
      }}
    >
      Connect Wallet
    </button>
  );
}
