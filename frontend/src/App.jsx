import { useState, useEffect } from "react";
import {
  createNetworkConfig,
  SuiClientProvider,
  WalletProvider,
  useCurrentAccount,
  useSignAndExecuteTransaction,
  useSuiClient,
  ConnectButton,
} from "@mysten/dapp-kit";
import { Transaction } from "@mysten/sui/transactions";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import "@mysten/dapp-kit/dist/index.css";
import { CONFIG } from "./config";

const { networkConfig } = createNetworkConfig({
  testnet: { url: "https://fullnode.testnet.sui.io:443" },
});
const queryClient = new QueryClient();

function ParticleField() {
  const particles = Array.from({ length: 40 }, (_, i) => ({
    id: i, x: Math.random() * 100, y: Math.random() * 100,
    size: Math.random() * 2 + 0.5, duration: Math.random() * 20 + 10,
    delay: Math.random() * 10, opacity: Math.random() * 0.4 + 0.1,
  }));
  return (
    <div style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0, overflow: "hidden" }}>
      <div style={{
        position: "absolute", inset: 0,
        backgroundImage: `linear-gradient(rgba(168,85,247,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(168,85,247,0.03) 1px, transparent 1px)`,
        backgroundSize: "60px 60px"
      }} />
      <div style={{ position: "absolute", top: "20%", left: "10%", width: 400, height: 400, borderRadius: "50%", background: "radial-gradient(circle, rgba(168,85,247,0.06) 0%, transparent 70%)", filter: "blur(40px)" }} />
      <div style={{ position: "absolute", bottom: "20%", right: "10%", width: 500, height: 500, borderRadius: "50%", background: "radial-gradient(circle, rgba(245,158,11,0.05) 0%, transparent 70%)", filter: "blur(50px)" }} />
      {particles.map(p => (
        <div key={p.id} style={{ position: "absolute", left: `${p.x}%`, top: `${p.y}%`, width: p.size, height: p.size, borderRadius: "50%", background: "white", opacity: p.opacity, animation: `twinkle ${p.duration}s ${p.delay}s infinite alternate ease-in-out` }} />
      ))}
      <style>{`
        @keyframes twinkle { from { opacity: 0.05; } to { opacity: 0.4; } }
        @keyframes float { 0%,100% { transform: translateY(0px); } 50% { transform: translateY(-20px); } }
        @keyframes pulse-ring { 0% { transform: scale(0.8); opacity: 1; } 100% { transform: scale(2.2); opacity: 0; } }
        @keyframes spin-slow { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @keyframes reveal { 0% { transform: scale(0) rotate(-20deg); opacity: 0; } 60% { transform: scale(1.15) rotate(5deg); } 100% { transform: scale(1) rotate(0deg); opacity: 1; } }
        @keyframes glow-pulse { 0%,100% { filter: brightness(1); } 50% { filter: brightness(1.5); } }
      `}</style>
    </div>
  );
}

function Header({ activeTab, setActiveTab }) {
  return (
    <header style={{ position: "sticky", top: 0, zIndex: 100, borderBottom: "1px solid rgba(255,255,255,0.06)", background: "rgba(3,3,5,0.85)", backdropFilter: "blur(20px)", padding: "0 2rem" }}>
      <div style={{ maxWidth: 1200, margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "space-between", height: 70 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 36, height: 36, borderRadius: 8, background: "linear-gradient(135deg, #f59e0b, #a855f7)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>⬡</div>
          <div>
            <div style={{ fontFamily: "'Cinzel', serif", fontSize: 16, fontWeight: 700, letterSpacing: 2, color: "#f59e0b" }}>ALKIMI</div>
            <div style={{ fontSize: 10, color: "#4a4a6a", letterSpacing: 3, textTransform: "uppercase" }}>Loot Box System</div>
          </div>
        </div>
        <nav style={{ display: "flex", gap: 4 }}>
          {["store", "inventory", "admin"].map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)} style={{ padding: "8px 20px", borderRadius: 6, border: "none", cursor: "pointer", fontFamily: "'Rajdhani', sans-serif", fontWeight: 600, fontSize: 14, textTransform: "uppercase", letterSpacing: 1.5, background: activeTab === tab ? "rgba(245,158,11,0.15)" : "transparent", color: activeTab === tab ? "#f59e0b" : "#8888aa", borderBottom: activeTab === tab ? "2px solid #f59e0b" : "2px solid transparent", transition: "all 0.2s" }}>{tab}</button>
          ))}
        </nav>
        <ConnectButton />
      </div>
    </header>
  );
}

function LootBoxCard({ onBuy, loading }) {
  const account = useCurrentAccount();
  const [hover, setHover] = useState(false);
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 48, padding: "80px 20px" }}>
      <div style={{ textAlign: "center" }}>
        <div style={{ fontFamily: "'Cinzel', serif", fontSize: "clamp(28px, 5vw, 52px)", fontWeight: 900, letterSpacing: 4, background: "linear-gradient(135deg, #fcd34d, #f59e0b, #a855f7)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", marginBottom: 12 }}>MYSTERY LOOT BOX</div>
        <div style={{ color: "#8888aa", fontSize: 16, letterSpacing: 2, textTransform: "uppercase" }}>Powered by On-Chain Randomness · Built on Sui</div>
      </div>
      <div onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)} style={{ position: "relative", width: 220, height: 220, animation: "float 4s ease-in-out infinite", cursor: "pointer", filter: hover ? "brightness(1.3)" : "brightness(1)", transition: "filter 0.3s" }}>
        {[0, 1, 2].map(i => (
          <div key={i} style={{ position: "absolute", inset: 0, borderRadius: "50%", border: "1px solid rgba(245,158,11,0.3)", animation: `pulse-ring 3s ${i * 1}s infinite ease-out` }} />
        ))}
        <div style={{ position: "absolute", inset: 20, borderRadius: 24, background: "linear-gradient(135deg, #1a0a2e 0%, #0d0d1a 50%, #1a0a2e 100%)", border: "1px solid rgba(245,158,11,0.4)", boxShadow: "0 0 40px rgba(245,158,11,0.2), 0 0 80px rgba(168,85,247,0.15)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 64 }}>🎁</div>
        <div style={{ position: "absolute", inset: 0, borderRadius: "50%", border: "1px solid transparent", borderTop: "1px solid rgba(245,158,11,0.5)", animation: "spin-slow 8s linear infinite" }} />
      </div>
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap", justifyContent: "center" }}>
        {[{ rarity: "Common", pct: "60%", color: "#9ca3af" }, { rarity: "Rare", pct: "25%", color: "#3b82f6" }, { rarity: "Epic", pct: "12%", color: "#a855f7" }, { rarity: "Legendary", pct: "3%", color: "#f59e0b" }].map(r => (
          <div key={r.rarity} style={{ padding: "8px 16px", borderRadius: 8, background: "rgba(255,255,255,0.03)", border: `1px solid ${r.color}33`, textAlign: "center", minWidth: 90 }}>
            <div style={{ fontSize: 18, fontWeight: 700, color: r.color }}>{r.pct}</div>
            <div style={{ fontSize: 11, color: "#4a4a6a", textTransform: "uppercase", letterSpacing: 1 }}>{r.rarity}</div>
          </div>
        ))}
      </div>
      {account ? (
        <button onClick={onBuy} disabled={loading} style={{ padding: "18px 60px", borderRadius: 12, border: "1px solid rgba(245,158,11,0.5)", background: loading ? "rgba(245,158,11,0.1)" : "linear-gradient(135deg, rgba(245,158,11,0.2), rgba(168,85,247,0.2))", color: loading ? "#4a4a6a" : "#f59e0b", fontFamily: "'Cinzel', serif", fontSize: 18, fontWeight: 700, letterSpacing: 3, cursor: loading ? "not-allowed" : "pointer", textTransform: "uppercase", boxShadow: loading ? "none" : "0 0 30px rgba(245,158,11,0.2)", transition: "all 0.3s" }}>
          {loading ? "⟳ Processing..." : "⬡ Open a Box · 1 SUI"}
        </button>
      ) : (
        <div style={{ textAlign: "center" }}>
          <div style={{ color: "#8888aa", marginBottom: 16 }}>Connect your wallet to play</div>
          <ConnectButton />
        </div>
      )}
      <div style={{ color: "#4a4a6a", fontSize: 13, textAlign: "center", maxWidth: 500, lineHeight: 1.8 }}>Each box uses Sui's verifiable on-chain randomness for provably fair drops. Your items are minted as NFTs directly to your wallet.</div>
    </div>
  );
}

function ItemRevealModal({ item, onClose }) {
  const rarity = CONFIG.RARITY[item.rarity] || CONFIG.RARITY[0];
  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 1000, background: "rgba(0,0,0,0.85)", backdropFilter: "blur(10px)", display: "flex", alignItems: "center", justifyContent: "center" }} onClick={onClose}>
      <div onClick={e => e.stopPropagation()} style={{ background: "#0d0d1a", border: `1px solid ${rarity.color}`, borderRadius: 24, padding: 48, maxWidth: 400, width: "90%", textAlign: "center", boxShadow: `0 0 60px ${rarity.glow}, 0 0 120px ${rarity.glow}`, animation: "reveal 0.6s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards" }}>
        <div style={{ fontSize: 72, marginBottom: 24, animation: "glow-pulse 2s infinite" }}>✦</div>
        <div style={{ display: "inline-block", padding: "4px 16px", borderRadius: 20, background: `${rarity.color}22`, border: `1px solid ${rarity.color}`, color: rarity.color, fontSize: 12, fontWeight: 700, letterSpacing: 2, textTransform: "uppercase", marginBottom: 16 }}>{rarity.name}</div>
        <div style={{ fontFamily: "'Cinzel', serif", fontSize: 28, fontWeight: 700, marginBottom: 12, color: rarity.color }}>{item.name}</div>
        <div style={{ color: "#8888aa", marginBottom: 32, lineHeight: 1.6 }}>{item.description}</div>
        <button onClick={onClose} style={{ padding: "12px 40px", borderRadius: 8, border: `1px solid ${rarity.color}`, background: `${rarity.color}22`, color: rarity.color, fontFamily: "'Rajdhani', sans-serif", fontSize: 16, fontWeight: 700, letterSpacing: 2, textTransform: "uppercase", cursor: "pointer" }}>Claim Item</button>
      </div>
    </div>
  );
}

function InventoryTab() {
  const account = useCurrentAccount();
  const client = useSuiClient();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    if (!account) return;
    setLoading(true);
    client.getOwnedObjects({ owner: account.address, filter: { StructType: `${CONFIG.PACKAGE_ID}::loot_box::LootItem` }, options: { showContent: true } })
      .then(result => {
        setItems(result.data.map(obj => {
          const f = obj.data?.content?.fields || {};
          return { id: obj.data.objectId, name: f.name || "Unknown", description: f.description || "", rarity: Number(f.rarity ?? 0) };
        }));
      }).finally(() => setLoading(false));
  }, [account, client]);
  if (!account) return <div style={{ textAlign: "center", padding: 100, color: "#8888aa" }}><div style={{ fontSize: 48, marginBottom: 16 }}>🔒</div>Connect your wallet to view your inventory</div>;
  if (loading) return <div style={{ textAlign: "center", padding: 100, color: "#4a4a6a" }}>Loading inventory...</div>;
  if (items.length === 0) return <div style={{ textAlign: "center", padding: 100, color: "#8888aa" }}><div style={{ fontSize: 48, marginBottom: 16 }}>📦</div><div style={{ fontFamily: "'Cinzel', serif", fontSize: 20, marginBottom: 8 }}>No Items Yet</div>Open some loot boxes to start your collection!</div>;
  return (
    <div style={{ padding: "40px 20px", maxWidth: 1200, margin: "0 auto" }}>
      <div style={{ fontFamily: "'Cinzel', serif", fontSize: 28, fontWeight: 700, marginBottom: 32, color: "#f59e0b" }}>Your Collection · {items.length} Items</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 16 }}>
        {items.map(item => {
          const rarity = CONFIG.RARITY[item.rarity] || CONFIG.RARITY[0];
          return (
            <div key={item.id} style={{ background: "#0d0d1a", borderRadius: 16, border: `1px solid ${rarity.color}44`, padding: 20, textAlign: "center", boxShadow: `0 4px 20px ${rarity.glow}`, transition: "transform 0.2s" }} onMouseEnter={e => e.currentTarget.style.transform = "translateY(-4px)"} onMouseLeave={e => e.currentTarget.style.transform = "none"}>
              <div style={{ fontSize: 40, marginBottom: 12 }}>✦</div>
              <div style={{ display: "inline-block", padding: "2px 10px", borderRadius: 10, background: `${rarity.color}22`, color: rarity.color, fontSize: 10, fontWeight: 700, letterSpacing: 1, textTransform: "uppercase", marginBottom: 8 }}>{rarity.name}</div>
              <div style={{ fontFamily: "'Cinzel', serif", fontSize: 14, fontWeight: 700, color: "#f0f0f8" }}>{item.name}</div>
              <div style={{ fontSize: 11, color: "#4a4a6a", marginTop: 6 }}>{item.id.slice(0, 8)}...</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function AdminTab() {
  const account = useCurrentAccount();
  const { mutate: signAndExecute } = useSignAndExecuteTransaction();
  const [form, setForm] = useState({ name: "", description: "", rarity: "0", imageUrl: "" });
  const [status, setStatus] = useState("");
  const isAdmin = account?.address === CONFIG.DEPLOYER_ADDRESS;
  const inputStyle = { width: "100%", padding: "12px 16px", borderRadius: 8, background: "#12122a", border: "1px solid rgba(255,255,255,0.15)", color: "#f0f0f8", fontFamily: "'Rajdhani', sans-serif", fontSize: 15, outline: "none" };
  const addItem = () => {
    if (!form.name || !form.description) { setStatus("Please fill all fields"); return; }
    setStatus("Submitting...");
    const tx = new Transaction();
    tx.moveCall({
      target: `${CONFIG.PACKAGE_ID}::loot_box::add_item_to_pool`,
      arguments: [tx.object(CONFIG.ADMIN_CAP_ID), tx.object(CONFIG.ITEM_POOL_ID), tx.pure.vector("u8", Array.from(new TextEncoder().encode(form.name))), tx.pure.vector("u8", Array.from(new TextEncoder().encode(form.description))), tx.pure.u8(Number(form.rarity)), tx.pure.vector("u8", Array.from(new TextEncoder().encode(form.imageUrl || "https://alkimi.org/item.png")))],
    });
    signAndExecute({ transaction: tx }, {
      onSuccess: (result) => setStatus(`✅ Added! ${result.digest.slice(0, 16)}...`),
      onError: (error) => setStatus(`❌ ${error.message}`),
    });
  };
  if (!account) return <div style={{ textAlign: "center", padding: 100, color: "#8888aa" }}>Connect wallet to access admin panel.</div>;
  if (!isAdmin) return <div style={{ textAlign: "center", padding: 100, color: "#8888aa" }}>⛔ Admin access only.</div>;
  return (
    <div style={{ padding: "40px 20px", maxWidth: 600, margin: "0 auto" }}>
      <div style={{ fontFamily: "'Cinzel', serif", fontSize: 28, fontWeight: 700, marginBottom: 8, color: "#f59e0b" }}>Admin Panel</div>
      <div style={{ color: "#4a4a6a", marginBottom: 40 }}>Add items to the loot pool</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <input style={inputStyle} placeholder="Item Name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
        <input style={inputStyle} placeholder="Description" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
        <select style={{ ...inputStyle, cursor: "pointer" }} value={form.rarity} onChange={e => setForm({ ...form, rarity: e.target.value })}>
          <option value="0">Common (60%)</option>
          <option value="1">Rare (25%)</option>
          <option value="2">Epic (12%)</option>
          <option value="3">Legendary (3%)</option>
        </select>
        <input style={inputStyle} placeholder="Image URL (optional)" value={form.imageUrl} onChange={e => setForm({ ...form, imageUrl: e.target.value })} />
        <button onClick={addItem} style={{ padding: 14, borderRadius: 8, border: "1px solid rgba(245,158,11,0.4)", background: "rgba(245,158,11,0.1)", color: "#f59e0b", fontFamily: "'Cinzel', serif", fontSize: 16, fontWeight: 700, letterSpacing: 2, cursor: "pointer" }}>Add Item to Pool</button>
        {status && <div style={{ padding: 12, borderRadius: 8, background: "#12122a", color: status.startsWith("✅") ? "#4ade80" : status.startsWith("❌") ? "#f87171" : "#8888aa", fontSize: 14 }}>{status}</div>}
      </div>
    </div>
  );
}

function AppContent() {
  const account = useCurrentAccount();
  const { mutateAsync: signAndExecuteTransaction } = useSignAndExecuteTransaction({
    execute: async ({ bytes, signature }) => {
      return await client.executeTransactionBlock({
        transactionBlock: bytes,
        signature,
        options: {
          showEffects: true,
          showObjectChanges: true,
        },
      });
    },
  });
  const client = useSuiClient();
  const [activeTab, setActiveTab] = useState("store");
  const [loading, setLoading] = useState(false);
  const [revealItem, setRevealItem] = useState(null);
  const [toast, setToast] = useState("");
  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(""), 4000); };

  const handleBuyAndOpen = async () => {
    if (!account) return;
    setLoading(true);
    try {
      // Check if box already exists from previous attempt
      showToast("⟳ Checking for existing boxes...");
      let boxId = null;
      const existingBoxes = await client.getOwnedObjects({
        owner: account.address,
        filter: { StructType: `${CONFIG.PACKAGE_ID}::loot_box::LootBox` },
        options: { showContent: true }
      });
      
      if (existingBoxes.data.length > 0) {
        boxId = existingBoxes.data[0].data.objectId;
        showToast("✅ Found existing box, skipping mint...");
      } else {
        // Step 1: Mint box
        const tx1 = new Transaction();
        const [coin] = tx1.splitCoins(tx1.gas, [CONFIG.LOOT_BOX_PRICE]);
        tx1.moveCall({
          target: `${CONFIG.PACKAGE_ID}::loot_box::mint_loot_box`,
          arguments: [
            tx1.object(CONFIG.ITEM_POOL_ID),
            coin,
            tx1.pure.vector("u8", Array.from(new TextEncoder().encode("Standard")))
          ],
        });
        showToast("⟳ Step 1/3: Minting loot box...");
        const mintResult = await signAndExecuteTransaction({
          transaction: tx1,
        });
        console.log('TX1 RAW RESULT:', JSON.stringify(mintResult, null, 2));
        const status = mintResult?.effects?.status?.status;
        const errorMsg = mintResult?.effects?.status?.error;
        console.log('TX1 ON-CHAIN STATUS:', status);
        console.log('TX1 ERROR:', errorMsg);
        if (status !== 'success') {
          throw new Error(`Mint failed on-chain: ${errorMsg || 'unknown error'}`);
        }
        const createdBox = mintResult?.objectChanges?.find(o =>
          o.objectType?.includes('LootBox') && o.type === 'created'
        );
        if (createdBox) {
          boxId = createdBox.objectId;
          console.log('Got box ID directly:', boxId);
        }
        
        if (!boxId) throw new Error("No loot box found - check console for details");
      }

      // Check for existing open request
      showToast("⟳ Step 2/3: Committing randomness...");
      let reqId = null;
      const existingReqs = await client.getOwnedObjects({
        owner: account.address,
        filter: { StructType: `${CONFIG.PACKAGE_ID}::loot_box::OpenRequest` },
        options: { showContent: true }
      });

      if (existingReqs.data.length > 0) {
        reqId = existingReqs.data[0].data.objectId;
        showToast("✅ Found existing request, skipping...");
      } else {
        const tx2 = new Transaction();
        tx2.moveCall({
          target: `${CONFIG.PACKAGE_ID}::loot_box::request_open_box`,
          arguments: [
            tx2.object(boxId),
            tx2.object(CONFIG.ITEM_POOL_ID),
          ],
        });
        await signAndExecuteTransaction({ transaction: tx2 }, {
          onSuccess: (result) => { console.log("TX2 SUCCESS:", result); },
          onError: (error) => { console.error("TX2 FAILED:", error); throw error; }
        });

        for (let i = 0; i < 8; i++) {
          await new Promise(r => setTimeout(r, 3000));
          showToast(`⟳ Waiting for request... (${i+1}/8)`);
          const reqs = await client.getOwnedObjects({
            owner: account.address,
            filter: { StructType: `${CONFIG.PACKAGE_ID}::loot_box::OpenRequest` },
            options: { showContent: true }
          });
          console.log(`Request check ${i+1}:`, reqs.data);
          if (reqs.data.length > 0) {
            reqId = reqs.data[0].data.objectId;
            break;
          }
        }
        if (!reqId) throw new Error("No open request found - check console");
      }

      // Step 3: Resolve
      showToast("⟳ Step 3/3: Revealing your item...");
      const tx3 = new Transaction();
      tx3.moveCall({
        target: `${CONFIG.PACKAGE_ID}::loot_box::resolve_open_box`,
        arguments: [
          tx3.object(reqId),
          tx3.object(CONFIG.ITEM_POOL_ID),
          tx3.object("0x8")
        ],
      });
      await signAndExecuteTransaction({ transaction: tx3 }, {
        onSuccess: (result) => { console.log("TX3 SUCCESS:", result); },
        onError: (error) => { console.error("TX3 FAILED:", error); throw error; }
      });
      await new Promise(r => setTimeout(r, 5000));

      const ownedItems = await client.getOwnedObjects({
        owner: account.address,
        filter: { StructType: `${CONFIG.PACKAGE_ID}::loot_box::LootItem` },
        options: { showContent: true }
      });
      console.log("Items found:", ownedItems.data);
      if (ownedItems.data.length > 0) {
        const f = ownedItems.data[0].data?.content?.fields || {};
        setRevealItem({
          name: f.name || "Mystery Item",
          description: f.description || "",
          rarity: Number(f.rarity ?? 0)
        });
      }
      showToast("🎉 Item revealed!");
    } catch (e) {
      console.error("FULL ERROR:", e);
      showToast(`❌ ${e.message?.slice(0, 120) || "Transaction failed"}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", position: "relative" }}>
      <ParticleField />
      <div style={{ position: "relative", zIndex: 1 }}>
        <Header activeTab={activeTab} setActiveTab={setActiveTab} />
        <main>
          {activeTab === "store" && <LootBoxCard onBuy={handleBuyAndOpen} loading={loading} />}
          {activeTab === "inventory" && <InventoryTab />}
          {activeTab === "admin" && <AdminTab />}
        </main>
      </div>
      {revealItem && <ItemRevealModal item={revealItem} onClose={() => setRevealItem(null)} />}
      {toast && <div style={{ position: "fixed", bottom: 24, right: 24, zIndex: 2000, padding: "14px 20px", borderRadius: 10, background: "#12122a", border: "1px solid rgba(255,255,255,0.15)", color: "#f0f0f8", fontSize: 14, fontWeight: 500, boxShadow: "0 8px 32px rgba(0,0,0,0.5)", maxWidth: 400 }}>{toast}</div>}
    </div>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <SuiClientProvider networks={networkConfig} defaultNetwork="testnet">
        <WalletProvider>
          <AppContent />
        </WalletProvider>
      </SuiClientProvider>
    </QueryClientProvider>
  );
}
