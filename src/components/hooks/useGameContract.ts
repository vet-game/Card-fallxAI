'use client';

import { useAccount, useReadContract, useSendTransaction } from '@starknet-react/core';
import { useCallback } from 'react';
import { sepolia } from '@starknet-react/chains';
import { CallData, cairo } from 'starknet';
import {
  GAME_CONTRACT_ADDRESS,
  GAME_CONTRACT_ABI,
  STRK_TOKEN_ADDRESS,
  CARD_PACK_PRICE_STRK_UNITS,
} from '../../lib/starknetConfig';

const ZERO_ADDR = '0x0';

export function useGameContract() {
  const { address, isConnected, chainId } = useAccount();
  const isSepolia = chainId === sepolia.id;
  const contractReady = isConnected && isSepolia && GAME_CONTRACT_ADDRESS !== ZERO_ADDR;

  // ============ Write: Send Transaction ============
  const { sendAsync } = useSendTransaction({});

  const buyCardPack = useCallback(async () => {
    if (!contractReady) return null;
    try {
      const result = await sendAsync([
        {
          contractAddress: STRK_TOKEN_ADDRESS,
          entrypoint: 'approve',
          calldata: CallData.compile([
            GAME_CONTRACT_ADDRESS,
            cairo.uint256(CARD_PACK_PRICE_STRK_UNITS)
          ]),
        },
        {
          contractAddress: GAME_CONTRACT_ADDRESS,
          entrypoint: 'buy_card_pack',
          calldata: [],
        },
      ]);
      return result?.transaction_hash || null;
    } catch (err: any) {
      console.error('Failed to buy card pack:', err);
      const errorMsg = err?.message || String(err);
      if (errorMsg.includes('STRK transfer failed') || errorMsg.includes('u256_sub Overflow')) {
        throw new Error('Insufficient STRK balance to buy a card pack.');
      }
      if (errorMsg.includes('User abort') || errorMsg.includes('User rejected')) {
        throw new Error('Transaction cancelled by user.');
      }
      throw new Error('Transaction failed. Please try again.');
    }
  }, [contractReady, sendAsync]);

  const recordMatch = useCallback(async (level: number, won: boolean, vsAi: boolean, aiModel: string) => {
    if (!contractReady) return null;
    try {
      // Encode aiModel as felt252 (short string)
      const aiModelFelt = aiModel.length > 0 ? '0x' + Array.from(new TextEncoder().encode(aiModel.slice(0, 31))).map(b => b.toString(16).padStart(2, '0')).join('') : '0x0';
      const result = await sendAsync([
        {
          contractAddress: GAME_CONTRACT_ADDRESS,
          entrypoint: 'record_match',
          calldata: [level.toString(), won ? '1' : '0', vsAi ? '1' : '0', aiModelFelt],
        },
      ]);
      return result?.transaction_hash || null;
    } catch (err) {
      console.error('Failed to record match:', err);
      return null;
    }
  }, [contractReady, sendAsync]);

  // ============ Read: Player Stats ============
  const { data: playerStats, refetch: refetchStats } = useReadContract({
    abi: GAME_CONTRACT_ABI,
    address: GAME_CONTRACT_ADDRESS,
    functionName: 'get_player_stats',
    args: address ? [address] : undefined,
    enabled: contractReady && !!address,
    watch: false,
  });

  // ============ Read: Has Starter Pack ============
  const { data: hasStarterPack, refetch: refetchStarterPack } = useReadContract({
    abi: GAME_CONTRACT_ABI,
    address: GAME_CONTRACT_ADDRESS,
    functionName: 'has_starter_pack',
    args: address ? [address] : undefined,
    enabled: contractReady && !!address,
    watch: false,
  });

  // ============ Read: Owned Cards ============
  const { data: ownedCards } = useReadContract({
    abi: GAME_CONTRACT_ABI,
    address: GAME_CONTRACT_ADDRESS,
    functionName: 'get_player_owned_cards',
    args: address ? [address] : undefined,
    enabled: contractReady && !!address,
    watch: false,
  });

  // ============ Read: Leaderboard ============
  const { data: leaderboard } = useReadContract({
    abi: GAME_CONTRACT_ABI,
    address: GAME_CONTRACT_ADDRESS,
    functionName: 'get_leaderboard',
    args: [10],
    enabled: contractReady,
    watch: false,
  });

  return {
    isConnected,
    isSepolia,
    contractReady,
    address,
    buyCardPack,
    recordMatch,
    playerStats,
    hasStarterPack: hasStarterPack as boolean | undefined,
    ownedCards: ownedCards as bigint[] | undefined,
    leaderboard,
    refetchStats,
    refetchStarterPack,
  };
}
