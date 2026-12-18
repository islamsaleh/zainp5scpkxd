import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AVATAR_ROBO,
  AVATAR_ZAIN,
  CHAPTERS,
  CH_META,
  CURRICULUM_TIPS,
  QUESTS,
  VIRTUAL_PLAYERS,
  getNextTargetChapter,
  isChapterCompleted,
  isChapterUnlocked,
  type StationDef
} from './data/curriculum';
import { boomConfetti, isSoundOn, sfx, toggleSound } from './utils/audio';
import { loadGameState, saveGameState, type GameState } from './utils/storage';
import { ScienceWorld3D, type CompetitorScore } from './world/World3D';
import { ChapterModal } from './components/ChapterModal';
import { BlitzModal } from './components/BlitzModal';
import { ExamModal } from './components/ExamModal';
import { ShopModal } from './components/ShopModal';
import { QuickMapModal } from './components/QuickMapModal';
import { BlueprintModal } from './components/BlueprintModal';
import { CrystalQuizModal } from './components/CrystalQuizModal';

type ActiveModal =
  | null
  | { kind: 'chapter'; chId: number }
  | { kind: 'blitz' }
  | { kind: 'exam' }
  | { kind: 'shop' }
  | { kind: 'map' }
  | { kind: 'blueprint' }
  | { kind: 'crystal' };

export default function App() {
  const [gameState, setGameState] = useState<GameState>(() => loadGameState());
  const stateRef = useRef<GameState>(gameState);
  stateRef.current = gameState;

  const [splashOpen, setSplashOpen] = useState(true);
  const [activeModal, setActiveModal] = useState<ActiveModal>(null);
  const [nearbyStation, setNearbyStation] = useState<StationDef | null>(null);
  const [questsCollapsed, setQuestsCollapsed] = useState(false);
  const [rightTab, setRightTab] = useState<'quests' | 'race'>('quests');
  const [competitors, setCompetitors] = useState<CompetitorScore[]>(() =>
    VIRTUAL_PLAYERS.map((v) => ({
      id: v.id,
      name: v.name,
      icon: v.avatarIcon,
      color: v.outfitColor,
      score: v.startScore,
      ch: v.startCh
    }))
  );
  const [latestTip, setLatestTip] = useState(() => ({
    name: VIRTUAL_PLAYERS[0].name,
    icon: VIRTUAL_PLAYERS[0].avatarIcon,
    tip: CURRICULUM_TIPS[0].tip,
    ch: CURRICULUM_TIPS[0].ch,
    color: VIRTUAL_PLAYERS[0].outfitColor
  }));
  const [muted, setMuted] = useState(!isSoundOn());
  const [toastMsg, setToastMsg] = useState('');
  const [toastVisible, setToastVisible] = useState(false);
  const [contextLost, setContextLost] = useState(false);
  const [joyKnobPos, setJoyKnobPos] = useState({ x: 0, y: 0 });

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const worldRef = useRef<ScienceWorld3D | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const joyDragRef = useRef<{ active: boolean; pointerId: number }>({ active: false, pointerId: -1 });

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    setToastVisible(true);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastVisible(false), 2600);
  }, []);

  const checkAndUpdateQuests = useCallback(
    (s: GameState): GameState => {
      let next = s;
      let bonusCoins = 0;
      let bonusGems = 0;
      const doneCopy = { ...s.questsDone };
      let anyNew = false;

      QUESTS.forEach((q) => {
        if (!doneCopy[q.id] && q.prog(next) >= q.target) {
          doneCopy[q.id] = true;
          bonusCoins += q.rewardCoins;
          bonusGems += q.rewardGems;
          anyNew = true;
          showToast(`🎉 Quest Complete: ${q.label}! +${q.rewardCoins}🪙 +${q.rewardGems}💎`);
          sfx('levelup');
          boomConfetti(true);
        }
      });

      if (anyNew) {
        next = {
          ...next,
          coins: next.coins + bonusCoins,
          gems: next.gems + bonusGems,
          questsDone: doneCopy
        };
      }
      return next;
    },
    [showToast]
  );

  const updateGameState = useCallback(
    (updater: (prev: GameState) => GameState) => {
      setGameState((prev) => {
        const next = checkAndUpdateQuests(updater(prev));
        saveGameState(next);
        return next;
      });
    },
    [checkAndUpdateQuests]
  );

  const addRewards = useCallback(
    (coins = 0, gems = 0, xp = 0) => {
      updateGameState((prev) => {
        let nextXp = prev.xp + xp;
        let nextLevel = prev.level;
        let levelGems = 0;
        while (nextXp >= nextLevel * 100) {
          nextXp -= nextLevel * 100;
          nextLevel++;
          levelGems += 5;
          showToast(`🚀 LEVEL UP! You are now Level ${nextLevel}! +5💎`);
          sfx('levelup');
          boomConfetti(true);
        }
        return {
          ...prev,
          coins: prev.coins + coins,
          gems: prev.gems + gems + levelGems,
          xp: nextXp,
          level: nextLevel
        };
      });
    },
    [updateGameState, showToast]
  );

  const openStation = useCallback(
    (st: StationDef) => {
      if (st.kind === 'chapter' && st.chId && !isChapterUnlocked(stateRef.current, st.chId)) {
        const prevCh = CHAPTERS.find((c) => c.id === st.chId! - 1);
        const nextTarget = getNextTargetChapter(stateRef.current);
        sfx('wrong');
        showToast(`🔒 Finish Level ${st.chId - 1}: ${prevCh?.title || ''} first! Guiding you to Level ${nextTarget}.`);
        worldRef.current?.walkToChapter(nextTarget);
        return;
      }
      sfx('enter');
      if (st.kind === 'chapter' && st.chId) {
        setActiveModal({ kind: 'chapter', chId: st.chId });
      } else if (st.kind === 'blitz') {
        setActiveModal({ kind: 'blitz' });
      } else if (st.kind === 'exam') {
        setActiveModal({ kind: 'exam' });
      } else if (st.kind === 'shop') {
        updateGameState((prev) => ({ ...prev, shopVisits: prev.shopVisits + 1 }));
        setActiveModal({ kind: 'shop' });
      }
    },
    [updateGameState, showToast]
  );

  // Refs for stable callbacks passed to ScienceWorld3D
  const addRewardsRef = useRef(addRewards);
  addRewardsRef.current = addRewards;
  const updateGameStateRef = useRef(updateGameState);
  updateGameStateRef.current = updateGameState;
  const openStationRef = useRef(openStation);
  openStationRef.current = openStation;
  const showToastRef = useRef(showToast);
  showToastRef.current = showToast;

  // Initialize Three.js 3D world once
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const world = new ScienceWorld3D(canvas, {
      getState: () => stateRef.current,
      onCollectOrb: (kind) => {
        if (kind === 'coin') {
          sfx('coin');
          updateGameStateRef.current((prev) => ({ ...prev, collectedOrbs: prev.collectedOrbs + 1 }));
          addRewardsRef.current(15, 0, 10);
          showToastRef.current('+15 🪙 Coin!');
        } else if (kind === 'gem') {
          sfx('gem');
          updateGameStateRef.current((prev) => ({ ...prev, collectedOrbs: prev.collectedOrbs + 1 }));
          addRewardsRef.current(0, 2, 18);
          showToastRef.current('+2 💎 Gem!');
        } else {
          sfx('gem');
          updateGameStateRef.current((prev) => ({ ...prev, collectedOrbs: prev.collectedOrbs + 1 }));
          setActiveModal({ kind: 'crystal' });
        }
      },
      onNearbyStationChange: (st) => {
        setNearbyStation(st);
      },
      onEnterStation: (st) => {
        openStationRef.current(st);
      },
      onContextLost: (lost) => {
        setContextLost(lost);
      },
      onCompetitorTip: (name, icon, tip, ch, color) => {
        setLatestTip({ name, icon, tip, ch, color });
      },
      onLeaderboardTick: (entries) => {
        setCompetitors(entries);
      }
    });

    worldRef.current = world;
    return () => {
      world.dispose();
      worldRef.current = null;
    };
  }, []);

  // Pause 3D movement when splash or modal is open
  useEffect(() => {
    if (worldRef.current) {
      worldRef.current.paused = splashOpen || activeModal !== null;
    }
  }, [splashOpen, activeModal]);

  const handleRefreshBadges = useCallback(() => {
    worldRef.current?.refreshAllStationBadges();
  }, []);

  const totalStars = Object.values(gameState.chStars).reduce((a, b) => a + b, 0);
  const xpPct = Math.min(100, Math.round((gameState.xp / (gameState.level * 100)) * 100));
  const nextTargetCh = getNextTargetChapter(gameState);
  const allLevelsCompleted = isChapterCompleted(gameState, 9);
  const nextChMeta = CH_META.find((m) => m.id === nextTargetCh) || CH_META[0];
  const nextChTitle = CHAPTERS.find((c) => c.id === nextTargetCh)?.title || '';

  useEffect(() => {
    worldRef.current?.refreshAllStationBadges();
  }, [totalStars]);

  const raceStandings = useMemo(() => {
    const zainScore = totalStars * 25 + gameState.collectedOrbs * 5 + Object.keys(gameState.answeredOk).length * 4;
    return [
      { id: 'zain', name: 'You (Zain)', icon: '🧑‍🚀', color: '#0284c7', score: zainScore, isPlayer: true },
      ...competitors.map((c) => ({ ...c, isPlayer: false }))
    ].sort((a, b) => b.score - a.score);
  }, [competitors, totalStars, gameState.collectedOrbs, gameState.answeredOk]);

  const nearbyLocked =
    nearbyStation?.kind === 'chapter' && nearbyStation.chId ? !isChapterUnlocked(gameState, nearbyStation.chId) : false;

  // Virtual Joystick Handlers
  const updateJoystick = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxR = rect.width * 0.36;
    let dx = e.clientX - cx;
    let dy = e.clientY - cy;
    const d = Math.hypot(dx, dy);
    if (d > maxR) {
      dx = (dx / d) * maxR;
      dy = (dy / d) * maxR;
    }
    setJoyKnobPos({ x: dx, y: dy });
    if (worldRef.current) {
      worldRef.current.joyVec = { x: dx / maxR, y: dy / maxR };
    }
  };

  return (
    <div id="gameWrap" style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden' }}>
      {/* Isolated WebGL Canvas */}
      <canvas ref={canvasRef} id="world" style={{ display: 'block', width: '100%', height: '100%', touchAction: 'none' }} />

      {contextLost && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(160deg,#5f3bff,#2898ff)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#fff',
            zIndex: 90,
            padding: 24,
            textAlign: 'center'
          }}
        >
          <div>
            <h2 className="font-display" style={{ fontSize: 26, marginBottom: 8 }}>Restoring 3D Science World...</h2>
            <p style={{ fontWeight: 400 }}>WebGL context is recovering. You can also use the World Map to jump into any station!</p>
          </div>
        </div>
      )}

      {/* TOP HUD */}
      <div className="hud-top">
        <div className="hud-left">
          <div className="profile-chip">
            <img src={AVATAR_ZAIN} alt="Captain Zain" referrerPolicy="no-referrer" />
            <div>
              <div className="p-name">Captain Zain</div>
              <div className="p-lvl-row">
                <span className="lvl-badge">LV {gameState.level}</span>
                <div className="xp-mini">
                  <div style={{ width: `${xpPct}%` }} />
                </div>
              </div>
            </div>
          </div>
          <div className="stat-pill coins">🪙 <span>{gameState.coins}</span></div>
          <div className="stat-pill gems">💎 <span>{gameState.gems}</span></div>
          <div className="stat-pill stars">⭐ <span>{totalStars}</span>/27</div>
        </div>

        <div className="hud-right">
          <button
            type="button"
            className="icon-btn cam"
            title="Reset 3D Camera"
            onClick={() => {
              worldRef.current?.resetCamera();
              showToast('🎥 3D Camera Reset');
            }}
          >
            🎥
          </button>
          <button
            type="button"
            className="icon-btn map"
            title="World Map & Teleport"
            onClick={() => setActiveModal({ kind: 'map' })}
          >
            🗺️
          </button>
          <button
            type="button"
            className="icon-btn shop"
            title="Style Shop"
            onClick={() => {
              updateGameState((prev) => ({ ...prev, shopVisits: prev.shopVisits + 1 }));
              setActiveModal({ kind: 'shop' });
            }}
          >
            🛍️
          </button>
          <button
            type="button"
            className="icon-btn bp"
            title="Exam Blueprint"
            onClick={() => setActiveModal({ kind: 'blueprint' })}
          >
            📋
          </button>
          <button
            type="button"
            className="icon-btn"
            title="Toggle Sound"
            onClick={() => {
              const on = toggleSound();
              setMuted(!on);
              showToast(on ? '🔊 Sound On' : '🔇 Sound Muted');
            }}
          >
            {muted ? '🔇' : '🔊'}
          </button>
        </div>
      </div>

      <div className="cam-hint">🎥 Drag to orbit 3D · Scroll to zoom · Follow the gold arrow!</div>

      {/* NEXT LEVEL GUIDANCE & COMPETITOR TIP HUD */}
      <div className="guide-dock">
        <button
          type="button"
          className="next-guide-pill"
          style={{ borderColor: nextChMeta.color }}
          onClick={() => {
            worldRef.current?.walkToChapter(nextTargetCh);
            showToast(`🧭 Guiding Captain Zain to Level ${nextTargetCh}: ${nextChTitle}`);
          }}
        >
          <span>{allLevelsCompleted ? '🏆' : '🎯'}</span>
          <span>
            {allLevelsCompleted
              ? 'All 9 Levels Complete! Visit Exam Stadium 🏆'
              : `Next Level ${nextTargetCh}/9: ${nextChTitle} →`}
          </span>
        </button>

        <div className="competitor-tip-bar" style={{ borderColor: latestTip.color }}>
          <span className="tip-speaker" style={{ background: latestTip.color }}>
            {latestTip.icon} {latestTip.name}
          </span>
          <span className="tip-text">{latestTip.tip}</span>
          <span className="tip-ch">Ch {latestTip.ch}</span>
        </div>
      </div>

      {/* QUESTS & COMPETITOR RACE PANEL */}
      <div className="quest-panel">
        <div className="quest-tabs">
          <button
            type="button"
            className={`q-tab ${rightTab === 'quests' ? 'active' : ''}`}
            onClick={() => {
              setRightTab('quests');
              setQuestsCollapsed(false);
            }}
          >
            🎯 Quests
          </button>
          <button
            type="button"
            className={`q-tab ${rightTab === 'race' ? 'active' : ''}`}
            onClick={() => {
              setRightTab('race');
              setQuestsCollapsed(false);
            }}
          >
            🏁 Race
          </button>
          <button type="button" className="q-collapse" onClick={() => setQuestsCollapsed((c) => !c)}>
            {questsCollapsed ? '▸' : '▾'}
          </button>
        </div>

        {!questsCollapsed && rightTab === 'quests' && (
          <div className="q-list">
            {QUESTS.map((q) => {
              const done = !!gameState.questsDone[q.id];
              const p = Math.min(q.target, q.prog(gameState));
              return (
                <div key={q.id} className={`q-item ${done ? 'done' : ''}`}>
                  <div className="q-dot">{done ? '✓' : ''}</div>
                  <span>{q.label}</span>
                  <span className="q-prog">{p}/{q.target}</span>
                </div>
              );
            })}
          </div>
        )}

        {!questsCollapsed && rightTab === 'race' && (
          <div className="q-list">
            {raceStandings.map((entry, idx) => (
              <div
                key={entry.id}
                className={`race-row ${entry.isPlayer ? 'me' : ''}`}
                style={{ borderLeftColor: entry.color }}
              >
                <span className="race-rank">#{idx + 1}</span>
                <span>{entry.icon}</span>
                <span className="race-name">{entry.name}</span>
                <span className="race-pts">{entry.score}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* NEARBY INTERACT PROMPT */}
      <button
        type="button"
        className={`interact-banner ${nearbyStation ? 'show' : ''} ${nearbyLocked ? 'locked' : ''}`}
        onClick={() => nearbyStation && openStation(nearbyStation)}
      >
        <span>{nearbyLocked ? '🔒' : nearbyStation?.icon || '⚡'}</span>
        <span>
          {nearbyStation
            ? nearbyLocked && nearbyStation.chId
              ? `Locked! Finish Level ${nearbyStation.chId - 1} First`
              : `Enter ${nearbyStation.title} (E)`
            : 'Enter Station'}
        </span>
      </button>

      {/* EMOTE BAR */}
      <div className="emote-bar">
        {['👋', '🎉', '⚡', '🧠', '🚀'].map((em) => (
          <button
            key={em}
            type="button"
            className="emote-btn"
            onClick={() => worldRef.current?.triggerEmote(em)}
            title={`Emote ${em}`}
          >
            {em}
          </button>
        ))}
      </div>

      {/* TOUCH CONTROLS */}
      <div
        className="joy-zone"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          joyDragRef.current = { active: true, pointerId: e.pointerId };
          updateJoystick(e);
        }}
        onPointerMove={(e) => {
          if (joyDragRef.current.active && joyDragRef.current.pointerId === e.pointerId) {
            updateJoystick(e);
          }
        }}
        onPointerUp={() => {
          joyDragRef.current.active = false;
          setJoyKnobPos({ x: 0, y: 0 });
          if (worldRef.current) worldRef.current.joyVec = { x: 0, y: 0 };
        }}
        onPointerCancel={() => {
          joyDragRef.current.active = false;
          setJoyKnobPos({ x: 0, y: 0 });
          if (worldRef.current) worldRef.current.joyVec = { x: 0, y: 0 };
        }}
      >
        <div
          className="joy-knob"
          style={{ transform: `translate(calc(-50% + ${joyKnobPos.x}px), calc(-50% + ${joyKnobPos.y}px))` }}
        />
      </div>

      <div className="action-pad">
        <button type="button" className="act-btn act-dash" onClick={() => worldRef.current?.triggerDash()}>
          💨<span>DASH</span>
        </button>
        <button type="button" className="act-btn act-jump" onClick={() => worldRef.current?.triggerJump()}>
          ⬆️<span>JUMP</span>
        </button>
        <button
          type="button"
          className={`act-btn act-enter ${nearbyStation ? 'ready' : ''}`}
          onClick={() => {
            if (nearbyStation) openStation(nearbyStation);
            else showToast('Walk near a 3D Lab Dome or Portal to enter!');
          }}
        >
          🚪<span>PLAY</span>
        </button>
      </div>

      {/* TOAST */}
      <div className={`toast ${toastVisible ? 'show' : ''}`}>{toastMsg}</div>

      {/* WELCOME SPLASH */}
      {splashOpen && (
        <div className="splash">
          <div className="splash-card">
            <div className="splash-avatars">
              <img src={AVATAR_ZAIN} alt="Captain Zain" referrerPolicy="no-referrer" />
              <img src={AVATAR_ROBO} className="robo" alt="Robo-Faheem" referrerPolicy="no-referrer" />
            </div>
            <div className="splash-tag">Primary 5 · Term 1 · 3D Science Adventure</div>
            <h1>Zain&apos;s Science World 3D</h1>
            <p>
              Follow the golden 3D arrow to beat all 9 Science Levels in order (1 → 9), race virtual rivals who share
              curriculum science tips, and win the Exam Stadium!
            </p>
            <div className="splash-pills">
              <div className="s-pill"><b>9</b>Ordered Levels</div>
              <div className="s-pill"><b>4</b>Live Rivals</div>
              <div className="s-pill"><b>126</b>Quiz Battles</div>
            </div>
            <button
              type="button"
              className="play-btn"
              onClick={() => {
                setSplashOpen(false);
                sfx('enter');
              }}
            >
              PLAY IN 3D 🚀
            </button>
            <div className="splash-hint">
              Move: WASD / Arrows / Joystick / Tap ground · Jump: Space · Enter: E · Dash: Shift · Orbit 3D: Drag
            </div>
          </div>
        </div>
      )}

      {/* MODALS */}
      {activeModal?.kind === 'chapter' && (
        <ChapterModal
          key={activeModal.chId}
          chId={activeModal.chId}
          state={gameState}
          onClose={() => setActiveModal(null)}
          onUpdateState={updateGameState}
          onAddRewards={addRewards}
          onToast={showToast}
          onRefreshBadges={handleRefreshBadges}
          onGoNextChapter={(nextId) => {
            const st = CHAPTERS.find((c) => c.id === nextId);
            if (st) {
              setActiveModal({ kind: 'chapter', chId: nextId });
            }
          }}
        />
      )}

      {activeModal?.kind === 'blitz' && (
        <BlitzModal
          state={gameState}
          onClose={() => setActiveModal(null)}
          onUpdateState={updateGameState}
          onAddRewards={addRewards}
        />
      )}

      {activeModal?.kind === 'exam' && (
        <ExamModal
          state={gameState}
          onClose={() => setActiveModal(null)}
          onUpdateState={updateGameState}
          onAddRewards={addRewards}
        />
      )}

      {activeModal?.kind === 'shop' && (
        <ShopModal
          state={gameState}
          onClose={() => setActiveModal(null)}
          onUpdateState={updateGameState}
          onToast={showToast}
        />
      )}

      {activeModal?.kind === 'map' && (
        <QuickMapModal
          state={gameState}
          onClose={() => setActiveModal(null)}
          onTeleport={(st, openNow) => {
            worldRef.current?.teleportToStation(st);
            setActiveModal(null);
            if (openNow) openStation(st);
          }}
        />
      )}

      {activeModal?.kind === 'blueprint' && (
        <BlueprintModal state={gameState} onClose={() => setActiveModal(null)} />
      )}

      {activeModal?.kind === 'crystal' && (
        <CrystalQuizModal
          onClose={() => setActiveModal(null)}
          onAddRewards={addRewards}
          onMarkSolved={(qId) => {
            updateGameState((prev) => ({
              ...prev,
              answeredCount: prev.answeredCount + 1,
              answeredOk: { ...prev.answeredOk, [qId]: true }
            }));
          }}
        />
      )}
    </div>
  );
}
