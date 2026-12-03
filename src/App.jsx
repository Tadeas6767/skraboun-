import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Volume2,
  VolumeX,
  RotateCcw,
  Sparkles,
  Trophy,
  ShoppingBag,
  Zap,
  RefreshCw,
} from 'lucide-react';
import Boy3DScene from './components/Boy3DScene';
import {
  BUILDINGS,
  CURSOR_SKINS,
  UPGRADES,
  REBIRTH_UPGRADES,
  ACHIEVEMENTS,
  formatNumber,
} from './data/gameData';
import { sound } from './utils/sound';

const SAVE_KEY = 'skrab_simulator_save_v1';

const getInitialState = () => {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch {
    // ignore
  }
  return {
    scratches: 0,
    totalScratches: 0,
    totalClicks: 0,
    buildings: {},
    upgrades: [],
    unlockedCursors: ['classic'],
    equippedCursor: 'classic',
    heavenlyNails: 0,
    rebirthCount: 0,
    rebirthUpgrades: [],
    achievements: [],
    maxCps: 0,
  };
};

export default function App() {
  const [game, setGame] = useState(getInitialState);
  const [activeTab, setActiveTab] = useState('shop'); // 'shop' | 'rebirth' | 'achievements'
  const [buyAmount, setBuyAmount] = useState(1);
  const [soundOn, setSoundOn] = useState(true);
  const [floatingNums, setFloatingNums] = useState([]);
  const [clickTimestamps, setClickTimestamps] = useState([]);
  const [frenzyUntil, setFrenzyUntil] = useState(0);
  const [goldenOrb, setGoldenOrb] = useState(null);
  const [toast, setToast] = useState(null);

  const clickIdRef = useRef(0);

  // Save periodically
  useEffect(() => {
    const timer = setInterval(() => {
      localStorage.setItem(SAVE_KEY, JSON.stringify(game));
    }, 3000);
    return () => clearInterval(timer);
  }, [game]);

  // Calculate click speed (clicks in last 1000ms)
  const clickSpeed = useMemo(() => {
    const now = Date.now();
    return clickTimestamps.filter((t) => now - t < 1000).length;
  }, [clickTimestamps]);

  // Clean old click timestamps
  useEffect(() => {
    const t = setInterval(() => {
      const now = Date.now();
      setClickTimestamps((prev) => prev.filter((ts) => now - ts < 1000));
    }, 150);
    return () => clearInterval(t);
  }, []);

  const frenzyActive = Date.now() < frenzyUntil;

  // Prestige multiplier (+5% per Heavenly Nail)
  const prestigeMult = 1 + game.heavenlyNails * 0.05;

  // Building CPS calculation
  const { totalCps, clickPower } = useMemo(() => {
    let cps = 0;
    const auraMult = game.rebirthUpgrades.includes('rebirth_aura') ? 2 : 1;

    BUILDINGS.forEach((b) => {
      const count = game.buildings[b.id] || 0;
      if (count > 0) {
        let bMult = 1;
        UPGRADES.forEach((u) => {
          if (
            u.type === 'building' &&
            u.target === b.id &&
            game.upgrades.includes(u.id)
          ) {
            bMult *= u.mult;
          }
        });
        cps += count * b.cps * bMult * auraMult;
      }
    });

    cps *= prestigeMult;
    if (frenzyActive) cps *= 7;

    // Click power
    let click = 1;
    UPGRADES.forEach((u) => {
      if (u.type === 'click' && game.upgrades.includes(u.id)) {
        click *= u.mult;
      }
    });
    const skin = CURSOR_SKINS.find((c) => c.id === game.equippedCursor);
    if (skin) click *= skin.clickMult;
    if (game.rebirthUpgrades.includes('rebirth_fingers')) click *= 3;
    click *= prestigeMult;
    if (frenzyActive) click *= 7;

    return { totalCps: cps, clickPower: Math.max(1, Math.floor(click)) };
  }, [game, prestigeMult, frenzyActive]);

  // Passive CPS tick (10 times per second)
  useEffect(() => {
    const interval = setInterval(() => {
      if (totalCps > 0) {
        const gain = totalCps / 10;
        setGame((prev) => ({
          ...prev,
          scratches: prev.scratches + gain,
          totalScratches: prev.totalScratches + gain,
        }));
      }
    }, 100);
    return () => clearInterval(interval);
  }, [totalCps]);

  // Golden Itch ("Zlaté svědění") spawner
  useEffect(() => {
    const faster = game.rebirthUpgrades.includes('rebirth_frenzy');
    const delay = faster ? 18000 : 35000;
    const timer = setInterval(() => {
      if (!goldenOrb && Math.random() < 0.65) {
        setGoldenOrb({
          id: Date.now(),
          x: 15 + Math.random() * 65,
          y: 20 + Math.random() * 60,
        });
        setTimeout(() => setGoldenOrb(null), 9000);
      }
    }, delay);
    return () => clearInterval(timer);
  }, [goldenOrb, game.rebirthUpgrades]);

  // Check Achievements
  useEffect(() => {
    ACHIEVEMENTS.forEach((ach) => {
      if (!game.achievements.includes(ach.id) && ach.check(game)) {
        setGame((prev) => ({
          ...prev,
          achievements: [...prev.achievements, ach.id],
        }));
        setToast(`🏆 Úspěch odemčen: ${ach.name}!`);
        setTimeout(() => setToast(null), 3500);
      }
    });
  }, [game]);

  const handleScratch = (e) => {
    const now = Date.now();
    setClickTimestamps((prev) => [...prev, now]);
    sound.playScratch(clickSpeed);

    setGame((prev) => ({
      ...prev,
      scratches: prev.scratches + clickPower,
      totalScratches: prev.totalScratches + clickPower,
      totalClicks: prev.totalClicks + 1,
      maxCps: Math.max(prev.maxCps || 0, clickSpeed + 1),
    }));

    // Floating number
    const id = ++clickIdRef.current;
    const x = e?.clientX || window.innerWidth * 0.25;
    const y = e?.clientY || window.innerHeight * 0.5;
    setFloatingNums((prev) => [
      ...prev.slice(-18),
      { id, x, y, value: `+${formatNumber(clickPower)}` },
    ]);
    setTimeout(() => {
      setFloatingNums((prev) => prev.filter((item) => item.id !== id));
    }, 850);
  };

  const getBuildingCost = (b, amount = 1) => {
    const owned = game.buildings[b.id] || 0;
    let total = 0;
    for (let i = 0; i < amount; i++) {
      total += Math.floor(b.baseCost * Math.pow(1.15, owned + i));
    }
    return total;
  };

  const buyBuilding = (b) => {
    const cost = getBuildingCost(b, buyAmount);
    if (game.scratches < cost) return;
    sound.playBuy();
    setGame((prev) => ({
      ...prev,
      scratches: prev.scratches - cost,
      buildings: {
        ...prev.buildings,
        [b.id]: (prev.buildings[b.id] || 0) + buyAmount,
      },
    }));
  };

  const buyUpgrade = (u) => {
    if (game.scratches < u.cost || game.upgrades.includes(u.id)) return;
    sound.playUpgrade();
    setGame((prev) => ({
      ...prev,
      scratches: prev.scratches - u.cost,
      upgrades: [...prev.upgrades, u.id],
    }));
  };

  const buyOrEquipCursor = (skin) => {
    if (game.unlockedCursors.includes(skin.id)) {
      sound.playBuy();
      setGame((prev) => ({ ...prev, equippedCursor: skin.id }));
      return;
    }
    if (game.scratches < skin.cost) return;
    sound.playUpgrade();
    setGame((prev) => ({
      ...prev,
      scratches: prev.scratches - skin.cost,
      unlockedCursors: [...prev.unlockedCursors, skin.id],
      equippedCursor: skin.id,
    }));
  };

  const handleGoldenClick = () => {
    if (!goldenOrb) return;
    sound.playGolden();
    setGoldenOrb(null);
    if (Math.random() < 0.5) {
      setFrenzyUntil(Date.now() + 15000);
      setToast('🌟 Zlaté svědění! 7× rychlost na 15 sekund!');
    } else {
      const bonus = Math.max(250, Math.floor(totalCps * 30 + clickPower * 50));
      setGame((prev) => ({
        ...prev,
        scratches: prev.scratches + bonus,
        totalScratches: prev.totalScratches + bonus,
      }));
      setToast(`🌟 Zlaté svědění! +${formatNumber(bonus)} škrábanců!`);
    }
    setTimeout(() => setToast(null), 3500);
  };

  // Rebirth calculation
  const potentialNails = Math.floor(Math.pow(game.totalScratches / 50000, 1 / 3));
  const nailsToEarn = Math.max(0, potentialNails - game.heavenlyNails);

  const handleRebirth = () => {
    if (nailsToEarn <= 0) return;
    sound.playRebirth();
    const hasStarter = game.rebirthUpgrades.includes('rebirth_starter');
    setGame((prev) => ({
      scratches: hasStarter ? 500 : 0,
      totalScratches: prev.totalScratches,
      totalClicks: prev.totalClicks,
      buildings: hasStarter ? { cursor: 5 } : {},
      upgrades: [],
      unlockedCursors: prev.unlockedCursors,
      equippedCursor: prev.equippedCursor,
      heavenlyNails: prev.heavenlyNails + nailsToEarn,
      rebirthCount: prev.rebirthCount + 1,
      rebirthUpgrades: prev.rebirthUpgrades,
      achievements: prev.achievements,
      maxCps: prev.maxCps,
    }));
    setToast(`🔄 Znovuzrození! Získal jsi +${nailsToEarn} Nebeských nehtů!`);
    setTimeout(() => setToast(null), 4000);
  };

  const buyRebirthUpgrade = (ru) => {
    if (
      game.heavenlyNails < ru.cost ||
      game.rebirthUpgrades.includes(ru.id)
    )
      return;
    sound.playUpgrade();
    setGame((prev) => ({
      ...prev,
      heavenlyNails: prev.heavenlyNails - ru.cost,
      rebirthUpgrades: [...prev.rebirthUpgrades, ru.id],
    }));
  };

  const toggleSound = () => {
    sound.enabled = !soundOn;
    setSoundOn(!soundOn);
  };

  const resetSave = () => {
    if (window.confirm('Opravdu chceš smazat celý postup?')) {
      localStorage.removeItem(SAVE_KEY);
      window.location.reload();
    }
  };

  const equippedCursorObj = CURSOR_SKINS.find(
    (c) => c.id === game.equippedCursor
  );

  // Filter available upgrades
  const availableUpgrades = UPGRADES.filter((u) => {
    if (game.upgrades.includes(u.id)) return false;
    if (u.reqTotal && game.totalScratches < u.reqTotal) return false;
    if (
      u.reqBuilding &&
      (game.buildings[u.reqBuilding.id] || 0) < u.reqBuilding.count
    ) {
      return false;
    }
    return true;
  });

  return (
    <div className="app-layout">
      {/* Toast notification */}
      {toast && (
        <div
          style={{
            position: 'fixed',
            top: '16px',
            left: '50%',
            transform: 'translateX(-50%)',
            background: 'linear-gradient(135deg, #4f46e5, #7c3aed)',
            padding: '10px 20px',
            borderRadius: '999px',
            fontWeight: 600,
            boxShadow: '0 10px 25px rgba(0,0,0,0.5)',
            zIndex: 100,
          }}
        >
          {toast}
        </div>
      )}

      {/* Golden Orb */}
      {goldenOrb && (
        <div
          className="golden-orb"
          style={{ left: `${goldenOrb.x}%`, top: `${goldenOrb.y}%` }}
          onClick={handleGoldenClick}
          title="Zlaté svědění! Klikni!"
        >
          ✨
        </div>
      )}

      {/* Floating numbers */}
      {floatingNums.map((fn) => (
        <div
          key={fn.id}
          className="floating-number"
          style={{ left: fn.x, top: fn.y }}
        >
          {fn.value}
        </div>
      ))}

      {/* LEFT COLUMN: 3D Boy & Main Counter */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '20px',
          borderRight: '1px solid rgba(148,163,184,0.16)',
          position: 'relative',
        }}
      >
        {/* Top Bar */}
        <div
          style={{
            width: '100%',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <div>
            <h1
              className="font-display"
              style={{
                fontSize: '1.6rem',
                background: 'linear-gradient(90deg, #fde047, #f97316)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              Škrab simulátor
            </h1>
            <p style={{ fontSize: '0.78rem', color: '#94a3b8' }}>
              Klikni na kluka a škrábej ho!
            </p>
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              onClick={toggleSound}
              className="glass-card"
              style={{ padding: '8px', cursor: 'pointer', color: '#e2e8f0' }}
              title="Zvuk"
            >
              {soundOn ? <Volume2 size={18} /> : <VolumeX size={18} />}
            </button>
            <button
              onClick={resetSave}
              className="glass-card"
              style={{ padding: '8px', cursor: 'pointer', color: '#f87171' }}
              title="Resetovat hru"
            >
              <RotateCcw size={18} />
            </button>
          </div>
        </div>

        {/* Main Counter */}
        <div style={{ textAlign: 'center', marginTop: '8px' }}>
          <div
            className="font-display"
            style={{ fontSize: '2.6rem', fontWeight: 700, lineHeight: 1.1 }}
          >
            {formatNumber(game.scratches)}
          </div>
          <div style={{ color: '#cbd5e1', fontSize: '0.95rem', marginTop: '2px' }}>
            škrábanců
          </div>
          <div
            style={{
              display: 'flex',
              gap: '14px',
              justifyContent: 'center',
              marginTop: '8px',
              fontSize: '0.85rem',
              color: '#94a3b8',
            }}
          >
            <span>
              za sekundu:{' '}
              <strong style={{ color: '#38bdf8' }}>
                {formatNumber(totalCps)}
              </strong>
            </span>
            <span>
              za klik:{' '}
              <strong style={{ color: '#fde047' }}>
                {formatNumber(clickPower)}
              </strong>
            </span>
          </div>
          {frenzyActive && (
            <div
              style={{
                marginTop: '6px',
                color: '#fde047',
                fontWeight: 700,
                fontSize: '0.85rem',
              }}
            >
              🔥 ZBĚSILÉ ŠKRÁBÁNÍ 7× AKTIVNÍ!
            </div>
          )}
        </div>

        {/* 3D Black-Haired Boy */}
        <Boy3DScene
          onScratch={handleScratch}
          clickSpeed={clickSpeed}
          cursorCount={game.buildings.cursor || 0}
          equippedCursor={equippedCursorObj}
          frenzyActive={frenzyActive}
        />

        {/* Click Speed Meter */}
        <div className="glass-card" style={{ width: '100%', padding: '12px 16px' }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: '0.82rem',
              marginBottom: '6px',
            }}
          >
            <span style={{ color: '#cbd5e1' }}>⚡ Rychlost škrábání</span>
            <span style={{ fontWeight: 700, color: '#fde047' }}>
              {clickSpeed} kliků/s
            </span>
          </div>
          <div
            style={{
              height: '8px',
              background: 'rgba(15,23,42,0.9)',
              borderRadius: '999px',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                height: '100%',
                width: `${Math.min(100, (clickSpeed / 12) * 100)}%`,
                background: 'linear-gradient(90deg, #38bdf8, #fde047, #f43f5e)',
                transition: 'width 0.1s ease-out',
              }}
            />
          </div>
        </div>
      </div>

      {/* MIDDLE COLUMN: Upgrades, Cursors, Rebirth, Achievements */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          borderRight: '1px solid rgba(148,163,184,0.16)',
          overflow: 'hidden',
        }}
      >
        {/* Tabs */}
        <div
          style={{
            display: 'flex',
            gap: '6px',
            padding: '12px',
            borderBottom: '1px solid rgba(148,163,184,0.16)',
          }}
        >
          <button
            onClick={() => setActiveTab('shop')}
            className="btn-primary"
            style={{
              flex: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              background:
                activeTab === 'shop' ? undefined : 'rgba(30,41,59,0.7)',
            }}
          >
            <ShoppingBag size={16} /> Obchod
          </button>
          <button
            onClick={() => setActiveTab('rebirth')}
            className="btn-primary"
            style={{
              flex: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              background:
                activeTab === 'rebirth'
                  ? 'linear-gradient(135deg, #ec4899, #8b5cf6)'
                  : 'rgba(30,41,59,0.7)',
            }}
          >
            <RefreshCw size={16} /> Rebirth
          </button>
          <button
            onClick={() => setActiveTab('achievements')}
            className="btn-primary"
            style={{
              flex: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              background:
                activeTab === 'achievements'
                  ? 'linear-gradient(135deg, #f59e0b, #d97706)'
                  : 'rgba(30,41,59,0.7)',
            }}
          >
            <Trophy size={16} /> Úspěchy
          </button>
        </div>

        {/* Tab Content */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '14px' }}>
          {activeTab === 'shop' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
              {/* Upgrades */}
              <div>
                <h2
                  className="font-display"
                  style={{ fontSize: '1.1rem', marginBottom: '10px', color: '#fde047' }}
                >
                  ✨ Vylepšení ({availableUpgrades.length})
                </h2>
                {availableUpgrades.length === 0 ? (
                  <p style={{ fontSize: '0.85rem', color: '#64748b' }}>
                    Škrábej dál pro odemčení nových vylepšení!
                  </p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {availableUpgrades.map((u) => {
                      const canAfford = game.scratches >= u.cost;
                      return (
                        <button
                          key={u.id}
                          onClick={() => buyUpgrade(u)}
                          disabled={!canAfford}
                          className="glass-card"
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '12px',
                            padding: '10px 12px',
                            textAlign: 'left',
                            cursor: canAfford ? 'pointer' : 'not-allowed',
                            opacity: canAfford ? 1 : 0.55,
                            color: 'white',
                          }}
                        >
                          <span style={{ fontSize: '1.6rem' }}>{u.icon}</span>
                          <div style={{ flex: 1 }}>
                            <div style={{ fontWeight: 600, fontSize: '0.92rem' }}>
                              {u.name}
                            </div>
                            <div style={{ fontSize: '0.78rem', color: '#94a3b8' }}>
                              {u.desc}
                            </div>
                          </div>
                          <div
                            style={{
                              fontWeight: 700,
                              color: canAfford ? '#fde047' : '#f87171',
                              fontSize: '0.88rem',
                            }}
                          >
                            {formatNumber(u.cost)}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Cursor Skins */}
              <div>
                <h2
                  className="font-display"
                  style={{ fontSize: '1.1rem', marginBottom: '10px', color: '#38bdf8' }}
                >
                  👆 Různé kurzory (Vzhled & Síla)
                </h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {CURSOR_SKINS.map((skin) => {
                    const unlocked = game.unlockedCursors.includes(skin.id);
                    const equipped = game.equippedCursor === skin.id;
                    const canAfford = game.scratches >= skin.cost;
                    return (
                      <button
                        key={skin.id}
                        onClick={() => buyOrEquipCursor(skin)}
                        disabled={!unlocked && !canAfford}
                        className="glass-card"
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '12px',
                          padding: '10px 12px',
                          textAlign: 'left',
                          cursor: unlocked || canAfford ? 'pointer' : 'not-allowed',
                          opacity: unlocked || canAfford ? 1 : 0.55,
                          borderColor: equipped
                            ? '#38bdf8'
                            : 'rgba(148,163,184,0.16)',
                          color: 'white',
                        }}
                      >
                        <span style={{ fontSize: '1.6rem' }}>{skin.icon}</span>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontWeight: 600, fontSize: '0.92rem' }}>
                            {skin.name}
                          </div>
                          <div style={{ fontSize: '0.78rem', color: '#94a3b8' }}>
                            {skin.desc}
                          </div>
                        </div>
                        <div style={{ fontWeight: 700, fontSize: '0.85rem' }}>
                          {equipped ? (
                            <span style={{ color: '#38bdf8' }}>Nasazeno</span>
                          ) : unlocked ? (
                            <span style={{ color: '#a7f3d0' }}>Nasadit</span>
                          ) : (
                            <span
                              style={{
                                color: canAfford ? '#fde047' : '#f87171',
                              }}
                            >
                              {formatNumber(skin.cost)}
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'rebirth' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div className="glass-card" style={{ padding: '16px', textAlign: 'center' }}>
                <div style={{ fontSize: '2rem', marginBottom: '6px' }}>👼</div>
                <h2 className="font-display" style={{ fontSize: '1.25rem' }}>
                  Znovuzrození (Rebirth)
                </h2>
                <p style={{ fontSize: '0.84rem', color: '#94a3b8', marginTop: '6px' }}>
                  Resetuj škrábance a budovy výměnou za{' '}
                  <strong style={{ color: '#e879f9' }}>Nebeské nehty</strong>.
                  Každý nehet dává trvalý <strong>+5 %</strong> bonus!
                </p>

                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-around',
                    margin: '14px 0',
                    padding: '10px',
                    background: 'rgba(15,23,42,0.6)',
                    borderRadius: '10px',
                  }}
                >
                  <div>
                    <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                      Máš nehtů
                    </div>
                    <div style={{ fontWeight: 700, fontSize: '1.2rem', color: '#e879f9' }}>
                      {game.heavenlyNails}
                    </div>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                      Získáš nyní
                    </div>
                    <div style={{ fontWeight: 700, fontSize: '1.2rem', color: '#fde047' }}>
                      +{nailsToEarn}
                    </div>
                  </div>
                </div>

                <button
                  onClick={handleRebirth}
                  disabled={nailsToEarn <= 0}
                  className="btn-primary"
                  style={{
                    width: '100%',
                    padding: '12px',
                    background: 'linear-gradient(135deg, #ec4899, #8b5cf6)',
                  }}
                >
                  {nailsToEarn > 0
                    ? `Provést Rebirth (+${nailsToEarn} nehtů)`
                    : 'Nasbírej více škrábanců (min. 50 000)'}
                </button>
              </div>

              <div>
                <h3
                  className="font-display"
                  style={{ fontSize: '1.05rem', marginBottom: '8px', color: '#e879f9' }}
                >
                  🌌 Nebeský obchod
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {REBIRTH_UPGRADES.map((ru) => {
                    const owned = game.rebirthUpgrades.includes(ru.id);
                    const canAfford = game.heavenlyNails >= ru.cost;
                    return (
                      <button
                        key={ru.id}
                        onClick={() => buyRebirthUpgrade(ru)}
                        disabled={owned || !canAfford}
                        className="glass-card"
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '12px',
                          padding: '10px 12px',
                          textAlign: 'left',
                          cursor: !owned && canAfford ? 'pointer' : 'not-allowed',
                          opacity: owned || canAfford ? 1 : 0.55,
                          color: 'white',
                        }}
                      >
                        <span style={{ fontSize: '1.5rem' }}>{ru.icon}</span>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>
                            {ru.name}
                          </div>
                          <div style={{ fontSize: '0.78rem', color: '#94a3b8' }}>
                            {ru.desc}
                          </div>
                        </div>
                        <div style={{ fontWeight: 700, fontSize: '0.85rem' }}>
                          {owned ? (
                            <span style={{ color: '#4ade80' }}>Koupeno</span>
                          ) : (
                            <span style={{ color: '#e879f9' }}>
                              {ru.cost} nehtů
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'achievements' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <h2 className="font-display" style={{ fontSize: '1.1rem', color: '#fbbf24' }}>
                🏆 Úspěchy ({game.achievements.length}/{ACHIEVEMENTS.length})
              </h2>
              {ACHIEVEMENTS.map((ach) => {
                const unlocked = game.achievements.includes(ach.id);
                return (
                  <div
                    key={ach.id}
                    className="glass-card"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      padding: '10px 12px',
                      opacity: unlocked ? 1 : 0.4,
                    }}
                  >
                    <span style={{ fontSize: '1.5rem' }}>
                      {unlocked ? ach.icon : '🔒'}
                    </span>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>
                        {ach.name}
                      </div>
                      <div style={{ fontSize: '0.78rem', color: '#94a3b8' }}>
                        {ach.desc}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* RIGHT COLUMN: Buildings / Auto-Scratchers */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            padding: '14px',
            borderBottom: '1px solid rgba(148,163,184,0.16)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <h2 className="font-display" style={{ fontSize: '1.15rem' }}>
            🛒 Pomocníci
          </h2>
          <div style={{ display: 'flex', gap: '6px' }}>
            {[1, 10].map((amt) => (
              <button
                key={amt}
                onClick={() => setBuyAmount(amt)}
                className="btn-primary"
                style={{
                  padding: '4px 10px',
                  fontSize: '0.8rem',
                  background:
                    buyAmount === amt ? undefined : 'rgba(30,41,59,0.7)',
                }}
              >
                {amt}×
              </button>
            ))}
          </div>
        </div>

        <div
          style={{
            flex: 1,
            overflowY: 'auto',
            padding: '12px',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
          }}
        >
          {BUILDINGS.map((b) => {
            const owned = game.buildings[b.id] || 0;
            const cost = getBuildingCost(b, buyAmount);
            const canAfford = game.scratches >= cost;
            return (
              <button
                key={b.id}
                onClick={() => buyBuilding(b)}
                disabled={!canAfford}
                className="glass-card"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '10px 12px',
                  textAlign: 'left',
                  cursor: canAfford ? 'pointer' : 'not-allowed',
                  opacity: canAfford ? 1 : 0.52,
                  color: 'white',
                  transition: 'transform 0.08s',
                }}
              >
                <span style={{ fontSize: '1.8rem' }}>{b.icon}</span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 600, fontSize: '0.92rem' }}>
                    {b.name}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                    +{formatNumber(b.cps)} ŠpS
                  </div>
                  <div
                    style={{
                      fontWeight: 700,
                      fontSize: '0.84rem',
                      color: canAfford ? '#fde047' : '#f87171',
                      marginTop: '2px',
                    }}
                  >
                    {formatNumber(cost)}
                  </div>
                </div>
                <div
                  className="font-display"
                  style={{
                    fontSize: '1.35rem',
                    fontWeight: 700,
                    color: '#64748b',
                  }}
                >
                  {owned}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
