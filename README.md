# 🎁 Sui Loot Box System

> **Alkimi MoveFWD Phase II Hackathon Submission**  
> On-chain randomness powered loot box system built on the Sui blockchain using Move.

[![Sui](https://img.shields.io/badge/Sui-Testnet-blue)](https://sui.io)![alt text](image.png)
[![Move](https://img.shields.io/badge/Language-Move-purple)](https://move-language.github.io)
[![React](https://img.shields.io/badge/Frontend-React-61DAFB)](https://react.dev)![alt text](image-1.png)
[![License](https://img.shields.io/badge/License-MIT-green)](LICENSE)
[![Live Demo](https://img.shields.io/badge/Live-Demo-brightgreen)](https://kapilshastriwork-maker.github.io/sui-loot-box-system/)

---

## 🌟 Overview

A fully on-chain loot box system on the Sui blockchain, featuring verifiable randomness, NFT minting, and a beautiful gaming-themed frontend. Players pay SUI to open mystery boxes and receive randomly selected NFT items with varying rarity tiers.

---

## 🌐 Live Demo

**[https://kapilshastriwork-maker.github.io/sui-loot-box-system/](https://kapilshastriwork-maker.github.io/sui-loot-box-system/)**

## 🚀 Live Deployment (Testnet)

| Contract Object | ID |
|---|---|
| **Package ID** | `0x8c18328ba2cfb9f3497bf489c597b1fc4973ce33f400c61230fd18bbe2343f85` |
| **ItemPool** | `0x2f6eacbb89bf8afe9b761291188163938e052e8abcfffef0bbfb8692c3a304a2` |
| **AdminCap** | `0xcac668d03a82cedfb09e501d3a33550493cf169d494767a8539199e311c8eda0` |
| **Network** | Sui Testnet |

---

## ✨ Features

- **On-Chain Randomness** — Uses Sui's native `sui::random` (object `0x8`) for provably fair drops
- **2-Step Commit-Reveal** — Secure randomness via `request_open_box` → `resolve_open_box` pattern
- **NFT Items** — Each loot item is a unique on-chain NFT transferred to the player's wallet
- **4 Rarity Tiers** — Common (60%), Rare (25%), Epic (12%), Legendary (3%)
- **Admin Panel** — Add items to the pool, withdraw treasury
- **Inventory** — View all owned LootItem NFTs in-wallet
- **Beautiful UI** — Dark luxury gaming aesthetic with particle effects and reveal animations

---

## 🎮 How It Works

```
Player pays 0.5 SUI
       ↓
  TX1: mint_loot_box()        → LootBox NFT sent to player
       ↓
  TX2: request_open_box()     → Destroys box, creates OpenRequest, commits randomness
       ↓
  TX3: resolve_open_box()     → Rolls rarity using sui::random, mints LootItem NFT
       ↓
  🌟 Reveal Modal — Item shown with rarity glow effect!
```

---

## 🏗️ Project Structure

```
sui-loot-box-system/
├── move/
│   ├── sources/
│   │   └── loot_box.move       # Main smart contract
│   ├── tests/
│   │   └── loot_box_tests.move # Unit tests (5 passing)
│   └── Move.toml
├── frontend/
│   ├── src/
│   │   ├── App.jsx             # Main React app
│   │   └── config.js           # Contract addresses
│   ├── package.json
│   └── vite.config.js
└── README.md
```

---

## 📦 Smart Contract

### Key Structs

```move
struct LootBox has key, store { id: UID, box_type: String, price_paid: u64 }
struct LootItem has key, store { id: UID, name: String, description: String, rarity: u8, box_type: String }
struct ItemPool has key { id: UID, items: vector<PoolItem>, treasury_balance: u64 }
struct OpenRequest has key, store { id: UID, owner: address, pool_id: ID }
```

### Rarity System

| Rarity | Weight | Drop Rate |
|--------|--------|-----------|
| Common | 60 | 60% |
| Rare | 25 | 25% |
| Epic | 12 | 12% |
| Legendary | 3 | 3% |

### Entry Functions

| Function | Description |
|---|---|
| `mint_loot_box` | Player pays SUI, receives LootBox NFT |
| `request_open_box` | Destroys box, commits randomness on-chain |
| `resolve_open_box` | Uses `sui::random` to roll rarity, mints LootItem |
| `add_item_to_pool` | Admin adds items by rarity tier |
| `withdraw_treasury` | Admin withdraws accumulated SUI |

---

## 🖥️ Frontend Setup

### Prerequisites
- Node.js 18+
- Slush or Sui-compatible wallet extension

### Installation

```bash
cd frontend
npm install
npm run dev
```

Visit `http://localhost:5173`

### Environment
No `.env` needed — all config is in `frontend/src/config.js`.

---

## 🧪 Running Tests

```bash
cd move
sui move test
```

All 5 tests pass:
- `test_init_creates_admin_cap_and_pool`
- `test_add_items_to_pool`
- `test_mint_loot_box`
- `test_full_flow_mint_and_open`
- `test_mint_fails_with_insufficient_payment`

---

## 🚀 Deploying

```bash
cd move
sui client publish --gas-budget 100000000
```

Update `frontend/src/config.js` with new PackageID, ItemPool, and AdminCap IDs.

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Smart Contract | Move (Sui) |
| Randomness | `sui::random` (Object `0x8`) |
| Frontend | React + Vite |
| Wallet | `@mysten/dapp-kit` |
| Sui SDK | `@mysten/sui` v2.6.0 |
| Styling | CSS + Tailwind |

---

## 🔐 Security

- `entry` functions (not `public`) used for randomness — prevents PTB manipulation
- 2-step commit-reveal prevents front-running
- AdminCap-gated admin functions
- Payment validation with exact change return

---

## 👤 Author

**Kapil Shastri**  
Built for Alkimi MoveFWD Phase II Hackathon — March 2026

---

## 📄 License

MIT License — see [LICENSE](LICENSE) for details.
