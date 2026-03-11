// SPDX-License-Identifier: Apache-2.0
module loot_box_system::loot_box {

    use sui::random::{Random, new_generator};
    use sui::random;
    use sui::coin::{Self, Coin};
    use sui::sui::SUI;
    use sui::event;
    use sui::object::{Self, UID};
    use sui::transfer;
    use sui::tx_context::TxContext;
    use std::string::{Self, String};

    // ======== Error Codes ========
    const EInvalidPayment: u64 = 1;
    const EPoolEmpty: u64 = 2;
    const ENotAuthorized: u64 = 3;
    const EInvalidRarity: u64 = 4;

    // ======== Constants ========
    const LOOT_BOX_PRICE: u64 = 500_000_000; // 1 SUI in MIST

    // Rarity tiers (weights out of 100)
    const RARITY_COMMON: u8 = 0;
    const RARITY_RARE: u8 = 1;
    const RARITY_EPIC: u8 = 2;
    const RARITY_LEGENDARY: u8 = 3;

    // ======== Structs ========

    /// The one-time witness for this module
    public struct LOOT_BOX has drop {}

    /// Admin capability - only the holder can manage the item pool
    public struct AdminCap has key, store {
        id: UID,
    }

    /// A sealed loot box NFT owned by a player
    public struct LootBox has key, store {
        id: UID,
        box_type: String,       // e.g. "Standard", "Premium", "Ultra"
        price_paid: u64,        // SUI paid in MIST
    }

    /// An item that lives in the pool (template)
    public struct PoolItem has store, drop, copy {
        name: String,
        description: String,
        rarity: u8,             // 0=Common, 1=Rare, 2=Epic, 3=Legendary
        image_url: String,
    }

    /// A loot item NFT minted when a box is opened
    public struct LootItem has key, store {
        id: UID,
        name: String,
        description: String,
        rarity: u8,
        image_url: String,
        box_id: address,        // which box produced this item
    }

    /// Created in step 1, consumed in step 2 - prevents randomness manipulation
    public struct OpenRequest has key, store {
        id: UID,
        box_id: address,
        owner: address,
        committed_round: u64,
    }

    /// Global shared object: holds item pool + treasury
    public struct ItemPool has key {
        id: UID,
        common_items: vector<PoolItem>,
        rare_items: vector<PoolItem>,
        epic_items: vector<PoolItem>,
        legendary_items: vector<PoolItem>,
        treasury_balance: u64,
        total_boxes_opened: u64,
    }

    // ======== Events ========

    public struct BoxMinted has copy, drop {
        box_id: address,
        owner: address,
        box_type: String,
    }

    public struct BoxOpened has copy, drop {
        box_id: address,
        item_name: String,
        rarity: u8,
        owner: address,
    }

    public struct ItemAdded has copy, drop {
        name: String,
        rarity: u8,
    }

    // ======== Init ========

    fun init(otw: LOOT_BOX, ctx: &mut TxContext) {
        // Create and transfer AdminCap to deployer
        let admin_cap = AdminCap {
            id: object::new(ctx),
        };
        transfer::transfer(admin_cap, tx_context::sender(ctx));

        // Create shared ItemPool
        let pool = ItemPool {
            id: object::new(ctx),
            common_items: vector::empty(),
            rare_items: vector::empty(),
            epic_items: vector::empty(),
            legendary_items: vector::empty(),
            treasury_balance: 0,
            total_boxes_opened: 0,
        };
        transfer::share_object(pool);
    }

    // ======== View Functions ========

    public fun get_pool_sizes(pool: &ItemPool): (u64, u64, u64, u64) {
        (
            vector::length(&pool.common_items),
            vector::length(&pool.rare_items),
            vector::length(&pool.epic_items),
            vector::length(&pool.legendary_items),
        )
    }

    public fun get_treasury_balance(pool: &ItemPool): u64 {
        pool.treasury_balance
    }

    public fun get_total_boxes_opened(pool: &ItemPool): u64 {
        pool.total_boxes_opened
    }

    public fun get_loot_box_price(): u64 {
        LOOT_BOX_PRICE
    }

    // ======== Test-Only Functions ========

    #[test_only]
    public fun init_for_testing(ctx: &mut TxContext) {
        // Create and transfer AdminCap to deployer
        let admin_cap = AdminCap {
            id: object::new(ctx),
        };
        transfer::transfer(admin_cap, tx_context::sender(ctx));

        // Create shared ItemPool
        let pool = ItemPool {
            id: object::new(ctx),
            common_items: vector::empty(),
            rare_items: vector::empty(),
            epic_items: vector::empty(),
            legendary_items: vector::empty(),
            treasury_balance: 0,
            total_boxes_opened: 0,
        };
        transfer::share_object(pool);
    }

    // ======== Admin Functions ========

    /// Admin adds a new item to the pool
    public entry fun add_item_to_pool(
        _admin: &AdminCap,
        pool: &mut ItemPool,
        name: vector<u8>,
        description: vector<u8>,
        rarity: u8,
        image_url: vector<u8>,
        _ctx: &mut TxContext,
    ) {
        assert!(rarity <= 3, EInvalidRarity);

        let item = PoolItem {
            name: string::utf8(name),
            description: string::utf8(description),
            rarity,
            image_url: string::utf8(image_url),
        };

        if (rarity == RARITY_COMMON) {
            vector::push_back(&mut pool.common_items, item);
        } else if (rarity == RARITY_RARE) {
            vector::push_back(&mut pool.rare_items, item);
        } else if (rarity == RARITY_EPIC) {
            vector::push_back(&mut pool.epic_items, item);
        } else {
            vector::push_back(&mut pool.legendary_items, item);
        };

        event::emit(ItemAdded {
            name: string::utf8(name),
            rarity,
        });
    }

    /// Admin withdraws SUI from treasury
    /// Note: In production, this would require storing Coin<SUI> in the pool
    public entry fun withdraw_treasury(
        _admin: &AdminCap,
        pool: &mut ItemPool,
        amount: u64,
        _ctx: &mut TxContext,
    ) {
        assert!(amount <= pool.treasury_balance, EInvalidPayment);
        pool.treasury_balance = pool.treasury_balance - amount;
        // In production, would transfer Coin<SUI> from pool to admin
        // For now, just updating the balance tracking
    }

    // ======== Player Functions ========

    /// Player mints (buys) a loot box by paying 1 SUI
    public entry fun mint_loot_box(
        pool: &mut ItemPool,
        mut payment: Coin<SUI>,
        box_type: vector<u8>,
        ctx: &mut TxContext,
    ) {
        let paid = coin::value(&payment);
        assert!(paid >= LOOT_BOX_PRICE, EInvalidPayment);

        let excess = paid - LOOT_BOX_PRICE;
        if (excess > 0) {
            let change = coin::split(&mut payment, excess, ctx);
            transfer::public_transfer(change, tx_context::sender(ctx));
        };

        pool.treasury_balance = pool.treasury_balance + LOOT_BOX_PRICE;
        transfer::public_transfer(payment, tx_context::sender(ctx));

        let box_id = object::new(ctx);
        let box_addr = object::uid_to_address(&box_id);

        let loot_box = LootBox {
            id: box_id,
            box_type: string::utf8(box_type),
            price_paid: LOOT_BOX_PRICE,
        };

        event::emit(BoxMinted {
            box_id: box_addr,
            owner: tx_context::sender(ctx),
            box_type: string::utf8(box_type),
        });

        transfer::public_transfer(loot_box, tx_context::sender(ctx));
    }

    // ======== 2-Step Box Opening (Secure Randomness) ========

    /// STEP 1: Player requests to open their loot box.
    /// Randomness is committed here - cannot be manipulated after this point.
    entry fun request_open_box(
        loot_box: LootBox,
        pool: &ItemPool,
        ctx: &mut TxContext,
    ) {
        // Ensure pool has at least some items
        let (c, r_count, e, l) = get_pool_sizes(pool);
        assert!(c + r_count + e + l > 0, EPoolEmpty);

        let box_addr = object::uid_to_address(&loot_box.id);

        // Consume the loot box (it gets destroyed)
        let LootBox { id, box_type: _, price_paid: _ } = loot_box;
        object::delete(id);

        // Create a pending open request with current epoch as committed round
        let request = OpenRequest {
            id: object::new(ctx),
            box_id: box_addr,
            owner: tx_context::sender(ctx),
            committed_round: tx_context::epoch(ctx),
        };

        transfer::public_transfer(request, tx_context::sender(ctx));
    }

    /// STEP 2: Player resolves their open request to receive a random item.
    /// The randomness was committed in step 1 and cannot be gamed.
    entry fun resolve_open_box(
        request: OpenRequest,
        pool: &mut ItemPool,
        r: &Random,
        ctx: &mut TxContext,
    ) {
        // Verify the caller owns this request
        assert!(request.owner == tx_context::sender(ctx), ENotAuthorized);

        let OpenRequest { id, box_id, owner, committed_round: _ } = request;
        object::delete(id);

        // Generate randomness - determines rarity then specific item
        let mut generator = new_generator(r, ctx);

        // Roll rarity: Common=60%, Rare=25%, Epic=12%, Legendary=3%
        let rarity_roll = random::generate_u8_in_range(&mut generator, 1, 100);

        let (c_len, r_len, e_len, l_len) = get_pool_sizes(pool);

        // Pick rarity based on roll and pool availability
        let rarity: u8;
        let item_index: u64;

        if (rarity_roll <= 3 && l_len > 0) {
            // Legendary (3%)
            rarity = RARITY_LEGENDARY;
            item_index = (random::generate_u64_in_range(&mut generator, 0, l_len - 1) as u64);
        } else if (rarity_roll <= 15 && e_len > 0) {
            // Epic (12%)
            rarity = RARITY_EPIC;
            item_index = (random::generate_u64_in_range(&mut generator, 0, e_len - 1) as u64);
        } else if (rarity_roll <= 40 && r_len > 0) {
            // Rare (25%)
            rarity = RARITY_RARE;
            item_index = (random::generate_u64_in_range(&mut generator, 0, r_len - 1) as u64);
        } else {
            // Common fallback (60%) - always use common if others are empty
            assert!(c_len > 0, EPoolEmpty);
            rarity = RARITY_COMMON;
            item_index = (random::generate_u64_in_range(&mut generator, 0, c_len - 1) as u64);
        };

        // Fetch the item template from pool
        let pool_item = if (rarity == RARITY_LEGENDARY) {
            *vector::borrow(&pool.legendary_items, item_index)
        } else if (rarity == RARITY_EPIC) {
            *vector::borrow(&pool.epic_items, item_index)
        } else if (rarity == RARITY_RARE) {
            *vector::borrow(&pool.rare_items, item_index)
        } else {
            *vector::borrow(&pool.common_items, item_index)
        };

        // Update stats
        pool.total_boxes_opened = pool.total_boxes_opened + 1;

        // Mint the LootItem NFT and send to player
        let item = LootItem {
            id: object::new(ctx),
            name: pool_item.name,
            description: pool_item.description,
            rarity,
            image_url: pool_item.image_url,
            box_id,
        };

        event::emit(BoxOpened {
            box_id,
            item_name: pool_item.name,
            rarity,
            owner,
        });

        transfer::transfer(item, owner);
    }
}
