# Cardfall x AI

An on-chain wizard strategy card game on Starknet Testnet, where you engage in real-time intelligent duels against top AI models including GPT, GLM, and Kimi.

## Overview

Cardfall x AI is a strategic card battle game that combines classic card game mechanics with AI-powered opponents. Players build their hand, play cards with various effects, and compete against large language models that analyze the board state and make strategic decisions in real-time.

All match results are recorded on-chain via a Cairo smart contract deployed on Starknet Sepolia, enabling transparent leaderboards and verifiable player stats.

## Features

- **8-level Campaign Mode** with progressive difficulty
- **VS AI Mode**: battle against real LLM models (OpenAI GPT, BigModel GLM, Moonshot Kimi)
- **36 unique cards** with 20 effect types and 6 power classes
- **On-chain match recording** and player statistics
- **Points-based leaderboard** system
- **Card pack purchase system** (1 STRK per pack)
- **Wallet integration** via StarknetKit
- **Custom API key** support for AI providers

## Tech Stack

- **Frontend**: Next.js, React 19, TypeScript, Tailwind CSS v4
- **Blockchain**: Cairo, Scarb, Starknet Sepolia
- **Wallet**: StarknetKit
- **AI**: OpenAI API, Zhipu API, Moonshot API
- **Package Manager**: Bun

## Game Mechanics

### Card System

Each card has a combination of effects:

| Effect Type | Description |
|---|---|
| Damage | Deal damage to opponent (modified by attack/shield stats) |
| Heal | Restore HP (up to max) |
| Buff | Increase your attack or shield |
| Debuff | Decrease opponent's attack or shield |
| Freeze | Skip opponent's next card |
| Double Damage | Next damage card deals 2x |
| Prevent Damage | Block the next incoming damage |
| Resurrect | Revive with partial HP when defeated |

### Damage Formula

```
Final Damage = (Card Damage + Player Attack - Opponent Shield) × Modifiers
```

Modifiers include Double Damage, level-specific rules, and global effects.

### Campaign Mode

8 levels with increasing difficulty. Each level introduces unique rules and stronger opponents. After level 7, players choose a Power class for the final battle. Winning a campaign match earns 10 points.

### VS AI Mode

Challenge real AI models in strategic card battles:

| Provider | Models |
|---|---|
| OpenAI | GPT-5.3-Codex, GPT-5.2, GPT-5.2-Codex, GPT-5.3 |
| Zhipu (智谱) | GLM-4.7, GLM-4.7-Flash, GLM-4.7-FlashX, GLM-4.6V, GLM-4.5-Air |
| Moonshot (Kimi) | Kimi K2.5, Kimi K2 |

The AI receives the full game state (HP, attack, shield, effects, hand) and responds with a strategic card choice. Winning a VS AI match earns 20 points.

**Custom API Key**: Players can use their own API keys for any provider. Keys are never stored on our servers — only used during the active battle session.

## On-Chain System

### Smart Contract (Starknet Sepolia)

The `CardfallxAI` Cairo contract handles:

**Card Pack Purchase**
- Cost: 1 STRK per pack
- Each pack contains 4 random cards (from 36 card types)
- Uses STRK token `transfer_from` for payment

**Match Recording**
- Every match result is recorded on-chain after wallet confirmation
- Tracks: level, win/loss, VS AI flag, AI model name, points earned, timestamp

**Player Stats**
- Wins, losses, total matches
- Points (Campaign win: 10 pts, VS AI win: 20 pts)
- Highest level reached, cards owned

**Leaderboard**
- Global ranking sorted by points
- Displays address, points, wins, highest level

## Getting Started

### Prerequisites

- [Bun](https://bun.sh/)
- A Starknet wallet (Argent X, Braavos, etc.)
- Starknet Sepolia STRK & ETH (from faucet)
- [Scarb](https://docs.swmansion.com/scarb/) (for Cairo contract compilation)

### Installation

```bash
git clone <repo-url>
cd CardfallxAI

bun install

cp .env.example .env
# Edit .env with your API keys

bun dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Environment Variables

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_GAME_REGISTRY_ADDRESS` | Deployed contract address |
| `NEXT_PUBLIC_STRK_TOKEN_ADDRESS` | STRK token address on Sepolia |
| `OPENAI_API_KEY` | OpenAI API key |
| `ZHIPU_API_KEY` | Zhipu (智谱) API key |
| `MOONSHOT_API_KEY` | Moonshot (Kimi) API key |

### Build & Deploy Contract

```bash
cd cairo
scarb build

starkli declare target/dev/cardfallxai_CardfallxAI.contract_class.json --network sepolia
starkli deploy <CLASS_HASH> <OWNER_ADDRESS> --network sepolia
```

## Project Structure

```
CardfallxAI/
├── cairo/                # Cairo smart contract
│   └── src/
│       └── cardfallxai.cairo
├── src/
│   ├── ai/               # AI opponent algorithms
│   ├── app/
│   │   ├── api/ai-move/   # LLM API route
│   │   ├── game/          # Campaign game page
│   │   ├── vs-ai/         # VS AI selection & game
│   │   └── page.tsx       # Home & leaderboard
│   ├── components/        # React components
│   │   ├── hooks/         # useGameContract, useAudioPlayer
│   │   ├── modals/        # Game modals
│   │   ├── WizardDuelBoard.tsx  # Campaign board
│   │   ├── VsAiBoard.tsx        # VS AI board
│   │   └── Web3Provider.tsx     # StarknetKit provider
│   ├── data/              # Card definitions & decks
│   ├── game/              # Game engine & level configs
│   ├── lib/               # Contract ABI & config
│   └── store/             # Game state (React Context)
└── public/images/         # Game assets
```

## How It Works

1. **Connect Wallet** — Connect your Starknet wallet on Sepolia
2. **Buy Card Pack** — Purchase a starter pack (1 STRK) to unlock gameplay
3. **Choose Mode** — Play Campaign (8 levels) or VS AI (pick an LLM opponent)
4. **Battle** — Draw cards, play strategically, reduce opponent HP to 0
5. **Record On-Chain** — Confirm the transaction to record the match result on-chain
6. **Climb Leaderboard** — Accumulate points to rank higher

## License

MIT
