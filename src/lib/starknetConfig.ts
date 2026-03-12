// Starknet Sepolia config + contract ABI
export const STARKNET_CHAIN_ID = '0x534e5f5345504f4c4941'; // SN_SEPOLIA

export const STRK_TOKEN_ADDRESS =
  '0x04718f5a0fc34cc1af16a1cdee98ffb20c31f5cd61d6ab07201858f4287c938d' as const;

export const CARD_PACK_PRICE_STRK_UNITS = '1000000000000000000';

export const GAME_CONTRACT_ADDRESS = (process.env.NEXT_PUBLIC_GAME_REGISTRY_ADDRESS || '0x0') as `0x${string}`;

// Cairo ABI for CardfallxAI contract
export const GAME_CONTRACT_ABI = [
  {
    "type": "impl",
    "name": "CardfallxAIImpl",
    "interface_name": "cardfallxai::cardfallxai::ICardfallxAI"
  },
  {
    "type": "enum",
    "name": "core::bool",
    "variants": [
      {
        "name": "False",
        "type": "()"
      },
      {
        "name": "True",
        "type": "()"
      }
    ]
  },
  {
    "type": "struct",
    "name": "core::integer::u256",
    "members": [
      {
        "name": "low",
        "type": "core::integer::u128"
      },
      {
        "name": "high",
        "type": "core::integer::u128"
      }
    ]
  },
  {
    "type": "interface",
    "name": "cardfallxai::cardfallxai::ICardfallxAI",
    "items": [
      {
        "type": "function",
        "name": "buy_card_pack",
        "inputs": [],
        "outputs": [],
        "state_mutability": "external"
      },
      {
        "type": "function",
        "name": "record_match",
        "inputs": [
          {
            "name": "level",
            "type": "core::integer::u8"
          },
          {
            "name": "won",
            "type": "core::bool"
          },
          {
            "name": "vs_ai",
            "type": "core::bool"
          },
          {
            "name": "ai_model",
            "type": "core::felt252"
          }
        ],
        "outputs": [],
        "state_mutability": "external"
      },
      {
        "type": "function",
        "name": "withdraw",
        "inputs": [],
        "outputs": [],
        "state_mutability": "external"
      },
      {
        "type": "function",
        "name": "get_player_stats",
        "inputs": [
          {
            "name": "player",
            "type": "core::starknet::contract_address::ContractAddress"
          }
        ],
        "outputs": [
          {
            "type": "(core::integer::u256, core::integer::u256, core::integer::u256, core::integer::u8, core::integer::u8, core::integer::u256, core::integer::u256)"
          }
        ],
        "state_mutability": "view"
      },
      {
        "type": "function",
        "name": "has_starter_pack",
        "inputs": [
          {
            "name": "player",
            "type": "core::starknet::contract_address::ContractAddress"
          }
        ],
        "outputs": [
          {
            "type": "core::bool"
          }
        ],
        "state_mutability": "view"
      },
      {
        "type": "function",
        "name": "get_player_owned_cards",
        "inputs": [
          {
            "name": "player",
            "type": "core::starknet::contract_address::ContractAddress"
          }
        ],
        "outputs": [
          {
            "type": "core::array::Array::<core::integer::u256>"
          }
        ],
        "state_mutability": "view"
      },
      {
        "type": "function",
        "name": "get_leaderboard",
        "inputs": [
          {
            "name": "limit",
            "type": "core::integer::u256"
          }
        ],
        "outputs": [
          {
            "type": "(core::array::Array::<core::starknet::contract_address::ContractAddress>, core::array::Array::<core::integer::u256>, core::array::Array::<core::integer::u256>, core::array::Array::<core::integer::u8>)"
          }
        ],
        "state_mutability": "view"
      },
      {
        "type": "function",
        "name": "get_total_matches",
        "inputs": [],
        "outputs": [
          {
            "type": "core::integer::u256"
          }
        ],
        "state_mutability": "view"
      },
      {
        "type": "function",
        "name": "get_total_players",
        "inputs": [],
        "outputs": [
          {
            "type": "core::integer::u256"
          }
        ],
        "state_mutability": "view"
      }
    ]
  },
  {
    "type": "constructor",
    "name": "constructor",
    "inputs": [
      {
        "name": "owner",
        "type": "core::starknet::contract_address::ContractAddress"
      }
    ]
  },
  {
    "type": "event",
    "name": "cardfallxai::cardfallxai::CardfallxAI::CardPackPurchased",
    "kind": "struct",
    "members": [
      {
        "name": "player",
        "type": "core::starknet::contract_address::ContractAddress",
        "kind": "key"
      },
      {
        "name": "price",
        "type": "core::integer::u256",
        "kind": "data"
      }
    ]
  },
  {
    "type": "event",
    "name": "cardfallxai::cardfallxai::CardfallxAI::MatchRecorded",
    "kind": "struct",
    "members": [
      {
        "name": "match_id",
        "type": "core::integer::u256",
        "kind": "key"
      },
      {
        "name": "player",
        "type": "core::starknet::contract_address::ContractAddress",
        "kind": "key"
      },
      {
        "name": "level",
        "type": "core::integer::u8",
        "kind": "data"
      },
      {
        "name": "won",
        "type": "core::bool",
        "kind": "data"
      },
      {
        "name": "vs_ai",
        "type": "core::bool",
        "kind": "data"
      },
      {
        "name": "ai_model",
        "type": "core::felt252",
        "kind": "data"
      },
      {
        "name": "points_earned",
        "type": "core::integer::u256",
        "kind": "data"
      }
    ]
  },
  {
    "type": "event",
    "name": "cardfallxai::cardfallxai::CardfallxAI::PlayerRegistered",
    "kind": "struct",
    "members": [
      {
        "name": "player",
        "type": "core::starknet::contract_address::ContractAddress",
        "kind": "key"
      }
    ]
  },
  {
    "type": "event",
    "name": "cardfallxai::cardfallxai::CardfallxAI::Event",
    "kind": "enum",
    "variants": [
      {
        "name": "CardPackPurchased",
        "type": "cardfallxai::cardfallxai::CardfallxAI::CardPackPurchased",
        "kind": "nested"
      },
      {
        "name": "MatchRecorded",
        "type": "cardfallxai::cardfallxai::CardfallxAI::MatchRecorded",
        "kind": "nested"
      },
      {
        "name": "PlayerRegistered",
        "type": "cardfallxai::cardfallxai::CardfallxAI::PlayerRegistered",
        "kind": "nested"
      }
    ]
  }
] as const;
