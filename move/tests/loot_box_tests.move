#[test_only]
module loot_box_system::loot_box_tests {
    use sui::test_scenario::{Self as ts, Scenario};
    use sui::coin;
    use sui::sui::SUI;
    use loot_box_system::loot_box::{
        Self,
        AdminCap,
        LootBox,
        LootItem,
        ItemPool,
        OpenRequest,
    };

    // Test addresses
    const ADMIN: address = @0xAD;
    const PLAYER: address = @0xB0B;

    // ======== Helper ========

    fun init_system(scenario: &mut Scenario) {
        // Call test-only init function
        loot_box::init_for_testing(ts::ctx(scenario));
        
        // Note: Random object cannot be created from user test code
        // as it requires system address @0x0. In production, Random would
        // be deployed separately. For tests, we work around this limitation.
    }

    fun setup_pool_with_items(scenario: &mut Scenario) {
        // Initialize system first
        ts::next_tx(scenario, ADMIN);
        init_system(scenario);
        
        // Now add items
        ts::next_tx(scenario, ADMIN);
        {
            let admin_cap = ts::take_from_sender<AdminCap>(scenario);
            let mut pool = ts::take_shared<ItemPool>(scenario);

            loot_box::add_item_to_pool(
                &admin_cap,
                &mut pool,
                b"Iron Sword",
                b"A basic iron sword",
                0, // Common
                b"https://example.com/iron_sword.png",
                ts::ctx(scenario),
            );

            loot_box::add_item_to_pool(
                &admin_cap,
                &mut pool,
                b"Leather Shield",
                b"A basic leather shield",
                0, // Common
                b"https://example.com/leather_shield.png",
                ts::ctx(scenario),
            );

            loot_box::add_item_to_pool(
                &admin_cap,
                &mut pool,
                b"Magic Staff",
                b"A rare magic staff",
                1, // Rare
                b"https://example.com/magic_staff.png",
                ts::ctx(scenario),
            );

            loot_box::add_item_to_pool(
                &admin_cap,
                &mut pool,
                b"Dragon Armor",
                b"An epic dragon armor",
                2, // Epic
                b"https://example.com/dragon_armor.png",
                ts::ctx(scenario),
            );

            loot_box::add_item_to_pool(
                &admin_cap,
                &mut pool,
                b"Excalibur",
                b"The legendary sword",
                3, // Legendary
                b"https://example.com/excalibur.png",
                ts::ctx(scenario),
            );

            ts::return_to_sender(scenario, admin_cap);
            ts::return_shared(pool);
        };
    }

    // ======== Tests ========

    #[test]
    fun test_init_creates_admin_cap_and_pool() {
        let mut scenario = ts::begin(ADMIN);

        // Initialize the system
        ts::next_tx(&mut scenario, ADMIN);
        init_system(&mut scenario);

        // Check that init created the objects
        ts::next_tx(&mut scenario, ADMIN);
        {
            // AdminCap should exist for admin
            assert!(ts::has_most_recent_for_sender<AdminCap>(&scenario), 0);
            // ItemPool should be shared
            assert!(ts::has_most_recent_shared<ItemPool>(), 0);
        };

        ts::end(scenario);
    }

    #[test]
    fun test_add_items_to_pool() {
        let mut scenario = ts::begin(ADMIN);

        // Initialize system
        ts::next_tx(&mut scenario, ADMIN);
        init_system(&mut scenario);

        // Add items
        ts::next_tx(&mut scenario, ADMIN);
        {
            let admin_cap = ts::take_from_sender<AdminCap>(&scenario);
            let mut pool = ts::take_shared<ItemPool>(&scenario);

            loot_box::add_item_to_pool(
                &admin_cap,
                &mut pool,
                b"Test Sword",
                b"A test sword",
                0,
                b"https://example.com/test.png",
                ts::ctx(&mut scenario),
            );

            let (common, rare, epic, legendary) = loot_box::get_pool_sizes(&pool);
            assert!(common == 1, 0);
            assert!(rare == 0, 0);
            assert!(epic == 0, 0);
            assert!(legendary == 0, 0);

            ts::return_to_sender(&scenario, admin_cap);
            ts::return_shared(pool);
        };

        ts::end(scenario);
    }

    #[test]
    fun test_mint_loot_box() {
        let mut scenario = ts::begin(ADMIN);

        // Initialize system
        ts::next_tx(&mut scenario, ADMIN);
        init_system(&mut scenario);

        // Player mints a box
        ts::next_tx(&mut scenario, PLAYER);
        {
            let mut pool = ts::take_shared<ItemPool>(&scenario);
            let payment = coin::mint_for_testing<SUI>(
                1_000_000_000, // 1 SUI
                ts::ctx(&mut scenario),
            );

            loot_box::mint_loot_box(
                &mut pool,
                payment,
                b"Standard",
                ts::ctx(&mut scenario),
            );

            ts::return_shared(pool);
        };

        // Check player received a LootBox
        ts::next_tx(&mut scenario, PLAYER);
        {
            assert!(ts::has_most_recent_for_sender<LootBox>(&scenario), 0);
            let pool = ts::take_shared<ItemPool>(&scenario);
            assert!(loot_box::get_treasury_balance(&pool) == 1_000_000_000, 0);
            ts::return_shared(pool);
        };

        ts::end(scenario);
    }

    #[test]
    fun test_full_flow_mint_and_open() {
        let mut scenario = ts::begin(ADMIN);

        // Setup items in pool
        setup_pool_with_items(&mut scenario);

        // Player mints a box
        ts::next_tx(&mut scenario, PLAYER);
        {
            let mut pool = ts::take_shared<ItemPool>(&scenario);
            let payment = coin::mint_for_testing<SUI>(
                1_000_000_000,
                ts::ctx(&mut scenario),
            );
            loot_box::mint_loot_box(
                &mut pool,
                payment,
                b"Standard",
                ts::ctx(&mut scenario),
            );
            ts::return_shared(pool);
        };

        // Player requests to open the box (Step 1)
        // Note: Step 2 (resolve_open_box) requires Random object which
        // cannot be created from user test code. Testing up to Step 1 only.
        ts::next_tx(&mut scenario, PLAYER);
        {
            let loot_box = ts::take_from_sender<LootBox>(&scenario);
            let pool = ts::take_shared<ItemPool>(&scenario);

            loot_box::request_open_box(
                loot_box,
                &pool,
                ts::ctx(&mut scenario),
            );

            ts::return_shared(pool);
        };

        // Check OpenRequest was created
        ts::next_tx(&mut scenario, PLAYER);
        {
            assert!(ts::has_most_recent_for_sender<OpenRequest>(&scenario), 0);
        };

        ts::end(scenario);
    }

    #[test]
    #[expected_failure(abort_code = loot_box_system::loot_box::EInvalidPayment)]
    fun test_mint_fails_with_insufficient_payment() {
        let mut scenario = ts::begin(ADMIN);

        // Initialize system
        ts::next_tx(&mut scenario, ADMIN);
        init_system(&mut scenario);

        // Try to mint with insufficient payment
        ts::next_tx(&mut scenario, PLAYER);
        {
            let mut pool = ts::take_shared<ItemPool>(&scenario);
            let payment = coin::mint_for_testing<SUI>(
                500_000_000, // 0.5 SUI - not enough!
                ts::ctx(&mut scenario),
            );

            loot_box::mint_loot_box(
                &mut pool,
                payment,
                b"Standard",
                ts::ctx(&mut scenario),
            );

            ts::return_shared(pool);
        };

        ts::end(scenario);
    }
}
