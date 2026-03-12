use starknet::ContractAddress;

#[starknet::interface]
trait IERC20<TContractState> {
    fn transfer_from(
        ref self: TContractState,
        sender: ContractAddress,
        recipient: ContractAddress,
        amount: u256,
    );
    fn balance_of(self: @TContractState, account: ContractAddress) -> u256;
}

#[starknet::interface]
trait ICardfallxAI<TContractState> {
    fn buy_card_pack(ref self: TContractState);
    fn record_match(ref self: TContractState, level: u8, won: bool, vs_ai: bool, ai_model: felt252);
    fn withdraw(ref self: TContractState);
    fn get_player_stats(self: @TContractState, player: ContractAddress) -> (u256, u256, u256, u8, u8, u256, u256);
    fn has_starter_pack(self: @TContractState, player: ContractAddress) -> bool;
    fn get_player_owned_cards(self: @TContractState, player: ContractAddress) -> Array<u256>;
    fn get_leaderboard(self: @TContractState, limit: u256) -> (Array<ContractAddress>, Array<u256>, Array<u256>, Array<u8>);
    fn get_total_matches(self: @TContractState) -> u256;
    fn get_total_players(self: @TContractState) -> u256;
}

#[starknet::contract]
mod CardfallxAI {
    use starknet::{ContractAddress, get_caller_address, get_contract_address, get_block_timestamp};
    use starknet::storage::{
        Map, StorageMapReadAccess, StorageMapWriteAccess,
        StoragePointerReadAccess, StoragePointerWriteAccess,
    };
    use super::{IERC20Dispatcher, IERC20DispatcherTrait};

    // STRK token on Sepolia
    const STRK_TOKEN_ADDRESS: felt252 = 0x04718f5a0fc34cc1af16a1cdee98ffb20c31f5cd61d6ab07201858f4287c938d;
    const CARD_PACK_PRICE: u256 = 1000000000000000000; // 1 STRK (18 decimals)
    const CARDS_PER_PACK: u32 = 4;
    const TOTAL_CARD_TYPES: u32 = 36;
    const CAMPAIGN_WIN_POINTS: u256 = 10;
    const VS_AI_WIN_POINTS: u256 = 20;

    #[storage]
    struct Storage {
        owner: ContractAddress,
        treasury: ContractAddress,
        // Player data
        player_wins: Map<ContractAddress, u256>,
        player_losses: Map<ContractAddress, u256>,
        player_points: Map<ContractAddress, u256>,
        player_highest_level: Map<ContractAddress, u8>,
        player_current_level: Map<ContractAddress, u8>,
        player_total_matches: Map<ContractAddress, u256>,
        player_card_packs_bought: Map<ContractAddress, u256>,
        player_has_starter_pack: Map<ContractAddress, bool>,
        player_card_count: Map<ContractAddress, u256>,
        player_cards: Map<(ContractAddress, u256), u256>, // (player, index) -> card_id
        // Match data
        match_count: u256,
        match_player: Map<u256, ContractAddress>,
        match_level: Map<u256, u8>,
        match_won: Map<u256, bool>,
        match_vs_ai: Map<u256, bool>,
        match_ai_model: Map<u256, felt252>,
        match_points_earned: Map<u256, u256>,
        match_timestamp: Map<u256, u64>,
        // Player match tracking
        player_match_count: Map<ContractAddress, u256>,
        player_matches: Map<(ContractAddress, u256), u256>, // (player, index) -> match_id
        // Leaderboard
        total_players: u256,
        player_list: Map<u256, ContractAddress>,
        player_registered: Map<ContractAddress, bool>,
    }

    #[event]
    #[derive(Drop, starknet::Event)]
    enum Event {
        CardPackPurchased: CardPackPurchased,
        MatchRecorded: MatchRecorded,
        PlayerRegistered: PlayerRegistered,
    }

    #[derive(Drop, starknet::Event)]
    struct CardPackPurchased {
        #[key]
        player: ContractAddress,
        price: u256,
    }

    #[derive(Drop, starknet::Event)]
    struct MatchRecorded {
        #[key]
        match_id: u256,
        #[key]
        player: ContractAddress,
        level: u8,
        won: bool,
        vs_ai: bool,
        ai_model: felt252,
        points_earned: u256,
    }

    #[derive(Drop, starknet::Event)]
    struct PlayerRegistered {
        #[key]
        player: ContractAddress,
    }

    #[constructor]
    fn constructor(ref self: ContractState, owner: ContractAddress) {
        self.owner.write(owner);
        self.treasury.write(owner);
    }

    fn register_player(ref self: ContractState, player: ContractAddress) {
        if !self.player_registered.read(player) {
            self.player_registered.write(player, true);
            let idx = self.total_players.read();
            self.player_list.write(idx, player);
            self.total_players.write(idx + 1);
            self.emit(PlayerRegistered { player });
        }
    }

    fn pseudo_random(seed: u64, index: u32) -> u32 {
        let combined: u256 = seed.into() + index.into();
        let hash: u256 = combined * 1103515245 + 12345;
        let result: u256 = hash % TOTAL_CARD_TYPES.into();
        result.try_into().unwrap()
    }

    #[abi(embed_v0)]
    impl CardfallxAIImpl of super::ICardfallxAI<ContractState> {
        fn buy_card_pack(ref self: ContractState) {
            let caller = get_caller_address();
            let this = get_contract_address();
            register_player(ref self, caller);

            // Pull STRK payment from caller (caller must have approved this contract first)
            let strk_token: ContractAddress = STRK_TOKEN_ADDRESS.try_into().unwrap();
            let strk = IERC20Dispatcher { contract_address: strk_token };
            strk.transfer_from(caller, this, CARD_PACK_PRICE);

            // Mark starter pack
            self.player_has_starter_pack.write(caller, true);
            let packs = self.player_card_packs_bought.read(caller);
            self.player_card_packs_bought.write(caller, packs + 1);

            // Generate random cards
            let timestamp = get_block_timestamp();
            let mut card_count = self.player_card_count.read(caller);
            let mut i: u32 = 0;
            while i < CARDS_PER_PACK {
                let card_id: u256 = pseudo_random(timestamp, i).into();
                self.player_cards.write((caller, card_count), card_id);
                card_count += 1;
                i += 1;
            };
            self.player_card_count.write(caller, card_count);

            self.emit(CardPackPurchased { player: caller, price: CARD_PACK_PRICE });
        }

        fn record_match(ref self: ContractState, level: u8, won: bool, vs_ai: bool, ai_model: felt252) {
            let caller = get_caller_address();
            register_player(ref self, caller);

            let match_id = self.match_count.read();
            self.match_count.write(match_id + 1);

            self.match_player.write(match_id, caller);
            self.match_level.write(match_id, level);
            self.match_won.write(match_id, won);
            self.match_vs_ai.write(match_id, vs_ai);
            self.match_ai_model.write(match_id, ai_model);
            self.match_timestamp.write(match_id, get_block_timestamp());

            // Update player stats
            let total = self.player_total_matches.read(caller);
            self.player_total_matches.write(caller, total + 1);

            let mut points_earned: u256 = 0;
            if won {
                let wins = self.player_wins.read(caller);
                self.player_wins.write(caller, wins + 1);
                points_earned = if vs_ai { VS_AI_WIN_POINTS } else { CAMPAIGN_WIN_POINTS };
                let current_points = self.player_points.read(caller);
                self.player_points.write(caller, current_points + points_earned);
                // Update highest level
                let highest = self.player_highest_level.read(caller);
                if level > highest {
                    self.player_highest_level.write(caller, level);
                }
            } else {
                let losses = self.player_losses.read(caller);
                self.player_losses.write(caller, losses + 1);
            }

            self.match_points_earned.write(match_id, points_earned);
            self.player_current_level.write(caller, level);

            // Track player matches
            let pm_count = self.player_match_count.read(caller);
            self.player_matches.write((caller, pm_count), match_id);
            self.player_match_count.write(caller, pm_count + 1);

            self.emit(MatchRecorded {
                match_id, player: caller, level, won, vs_ai, ai_model, points_earned,
            });
        }

        fn withdraw(ref self: ContractState) {
            let caller = get_caller_address();
            assert(caller == self.owner.read(), 'Only owner');
            let treasury = self.treasury.read();
            let strk_token: ContractAddress = STRK_TOKEN_ADDRESS.try_into().unwrap();
            let strk = IERC20Dispatcher { contract_address: strk_token };
            let this = get_contract_address();
            let balance = strk.balance_of(this);
            if balance > 0 {
                strk.transfer_from(this, treasury, balance);
            }
        }

        fn get_player_stats(self: @ContractState, player: ContractAddress) -> (u256, u256, u256, u8, u8, u256, u256) {
            (
                self.player_wins.read(player),
                self.player_losses.read(player),
                self.player_points.read(player),
                self.player_highest_level.read(player),
                self.player_current_level.read(player),
                self.player_total_matches.read(player),
                self.player_card_packs_bought.read(player),
            )
        }

        fn has_starter_pack(self: @ContractState, player: ContractAddress) -> bool {
            self.player_has_starter_pack.read(player)
        }

        fn get_player_owned_cards(self: @ContractState, player: ContractAddress) -> Array<u256> {
            let count = self.player_card_count.read(player);
            let mut cards: Array<u256> = ArrayTrait::new();
            let mut i: u256 = 0;
            while i < count {
                cards.append(self.player_cards.read((player, i)));
                i += 1;
            };
            cards
        }

        fn get_leaderboard(self: @ContractState, limit: u256) -> (Array<ContractAddress>, Array<u256>, Array<u256>, Array<u8>) {
            let total = self.total_players.read();
            let actual_limit = if limit < total { limit } else { total };

            let mut addrs: Array<ContractAddress> = ArrayTrait::new();
            let mut points: Array<u256> = ArrayTrait::new();
            let mut wins: Array<u256> = ArrayTrait::new();
            let mut levels: Array<u8> = ArrayTrait::new();

            let mut i: u256 = 0;
            while i < actual_limit {
                let player = self.player_list.read(i);
                addrs.append(player);
                points.append(self.player_points.read(player));
                wins.append(self.player_wins.read(player));
                levels.append(self.player_highest_level.read(player));
                i += 1;
            };

            (addrs, points, wins, levels)
        }

        fn get_total_matches(self: @ContractState) -> u256 {
            self.match_count.read()
        }

        fn get_total_players(self: @ContractState) -> u256 {
            self.total_players.read()
        }
    }
}
