'use client';

import React, { useState } from 'react';
import { mainnet, sepolia } from '@starknet-react/chains';
import { StarknetConfig, cartridgeProvider } from '@starknet-react/core';
import type { Connector } from '@starknet-react/core';
import { InjectedConnector } from 'starknetkit/injected';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const connectors = [
  new InjectedConnector({
    options: { id: 'argentX', name: 'Argent' },
  }),
  new InjectedConnector({
    options: { id: 'braavos', name: 'Braavos' },
  }),
] as unknown as Connector[];

export default function Web3Provider({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(() => new QueryClient());
  return (
    <QueryClientProvider client={queryClient}>
      <StarknetConfig
        chains={[sepolia, mainnet]}
        provider={cartridgeProvider()}
        connectors={connectors}
        autoConnect
      >
        {children}
      </StarknetConfig>
    </QueryClientProvider>
  );
}
