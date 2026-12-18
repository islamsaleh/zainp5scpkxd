import React, { useEffect, useMemo, useRef, useState } from 'react';
import { QUESTION_BANK, type Question } from '../data/curriculum';
import { boomConfetti, sfx } from '../utils/audio';
import type { GameState } from '../utils/storage';
import { QuestionText } from './QuestionText';

interface BlitzModalProps {
  state: GameState;
  onClose: () => void;
  onUpdateState: (updater: (prev: GameState) => GameState) => void;
  onAddRewards: (coins: number, gems: number, xp: number) => void;
}

export const BlitzModal: React.FC<BlitzModalProps> = ({ state, onClose, onUpdateState, onAddRewards }) => {
  const pool = useMemo(() => QUESTION_BANK.filter((q) => q.opts && q.opts.length >= 2), []);
  const [phase, setPhase] = useState<'ready' | 'playing' | 'done'>('ready');
  const [timeLeft, setTimeLeft] = useState(60);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [answered, setAnswered] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [qIdx, setQIdx] = useState(0);
  const [order, setOrder] = useState<Question[]>([]);
  const [lockedOpt, setLockedOpt] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<string>('');
  const finishedRef = useRef(false);

  const startBlitz = () => {
    const shuffled = [...pool].sort(() => Math.random() - 0.5);
    setOrder(shuffled);
    setQIdx(0);
    setTimeLeft(60);
    setScore(0);
    setCombo(0);
    setAnswered(0);
    setCorrectCount(0);
    setLockedOpt(null);
    setFeedback('');
    finishedRef.current = false;
    setPhase('playing');
  };

  useEffect(() => {
    if (phase !== 'playing') return;
    const t = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(t);
          setPhase('done');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [phase]);

  useEffect(() => {
    if (phase === 'done' && !finishedRef.current) {
      finishedRef.current = true;
      const earnedCoins = Math.max(15, Math.round(score * 0.6));
      const earnedGems = Math.floor(correctCount / 3);
      onUpdateState((prev) => ({
        ...prev,
        blitzRuns: prev.blitzRuns + 1,
        blitzBest: Math.max(prev.blitzBest, score)
      }));
      onAddRewards(earnedCoins, earnedGems, Math.max(15, score));
      if (score > 0) boomConfetti(true);
    }
  }, [phase, score, correctCount, onUpdateState, onAddRewards]);

  const currentQ = order[qIdx % (order.length || 1)];

  const pick = (idx: number) => {
    if (lockedOpt !== null || !currentQ) return;
    setLockedOpt(idx);
    setAnswered((a) => a + 1);
    const ok = idx === currentQ.ans;
    if (ok) {
      const nextCombo = combo + 1;
      setCombo(nextCombo);
      setCorrectCount((c) => c + 1);
      setScore((s) => s + 10 + Math.min(20, nextCombo * 2));
      setFeedback(`✅ Correct! +${10 + Math.min(20, nextCombo * 2)} pts`);
      sfx('correct');
    } else {
      setCombo(0);
      setFeedback(`❌ Answer: ${currentQ.opts?.[currentQ.ans ?? 0]}`);
      sfx('wrong');
    }
    window.setTimeout(() => {
      setLockedOpt(null);
      setFeedback('');
      setQIdx((i) => i + 1);
    }, ok ? 480 : 950);
  };

  return (
    <div className="modal-bg" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-head" style={{ background: 'linear-gradient(135deg, #ff4fa3, #c9184a)' }}>
          <div className="mh-left">
            <div className="mh-icon">⚡</div>
            <div>
              <div className="mh-title">60s Blitz Arena</div>
              <div className="mh-sub">Best Score: {state.blitzBest} pts · Speed MCQ &amp; True/False</div>
            </div>
          </div>
          <button type="button" className="modal-close" onClick={onClose}>✕</button>
        </div>

        <div className="modal-body">
          {phase === 'ready' && (
            <div className="q-card" style={{ textAlign: 'center', padding: 26 }}>
              <div style={{ fontSize: 48, marginBottom: 8 }}>⚡</div>
              <h3 className="font-display" style={{ fontSize: 24, marginBottom: 8 }}>Ready for Science Speed Blitz?</h3>
              <p style={{ color: 'var(--muted)', fontWeight: 400, marginBottom: 18 }}>
                Answer as many rapid-fire questions as you can in 60 seconds. Build combos for bonus points, Coins, and Gems!
              </p>
              <button type="button" className="btn-primary" style={{ fontSize: 18, padding: '12px 28px' }} onClick={startBlitz}>
                Start 60s Blitz 🚀
              </button>
            </div>
          )}

          {phase === 'playing' && currentQ && (
            <>
              <div className="blitz-hud">
                <div className="b-stat timer">⏱️ {timeLeft}s</div>
                <div className="b-stat">🏆 Score: {score}</div>
                <div className="b-stat combo">🔥 Combo: {combo}x</div>
              </div>
              <div className="q-card">
                <div className="q-meta">Ch {currentQ.ch} · {currentQ.type}</div>
                <QuestionText text={currentQ.q} />
                <div className="opts-grid">
                  {currentQ.opts?.map((opt, idx) => {
                    let cls = 'opt-btn';
                    if (lockedOpt !== null) {
                      if (idx === currentQ.ans) cls += ' correct';
                      else if (idx === lockedOpt) cls += ' wrong';
                    }
                    return (
                      <button key={idx} type="button" className={cls} disabled={lockedOpt !== null} onClick={() => pick(idx)}>
                        <span>{String.fromCharCode(65 + idx)}.</span>
                        <span>{opt}</span>
                      </button>
                    );
                  })}
                </div>
                {feedback && (
                  <div className={`exp-box ${lockedOpt === currentQ.ans ? '' : 'bad'}`}>{feedback}</div>
                )}
              </div>
            </>
          )}

          {phase === 'done' && (
            <div className="q-card" style={{ textAlign: 'center', padding: 26 }}>
              <div style={{ fontSize: 52, marginBottom: 8 }}>🏆</div>
              <h3 className="font-display" style={{ fontSize: 26, marginBottom: 6 }}>Time&apos;s Up! Blitz Complete!</h3>
              <p style={{ fontWeight: 400, color: 'var(--purple)', fontSize: 18, marginBottom: 14 }}>
                Final Score: {score} pts · Accuracy: {correctCount}/{answered}
              </p>
              <div className="bp-grid" style={{ maxWidth: 420, margin: '0 auto 16px' }}>
                <div className="bp-kpi">
                  <b>+{Math.max(15, Math.round(score * 0.6))} 🪙</b>
                  <span>Coins Earned</span>
                </div>
                <div className="bp-kpi">
                  <b>+{Math.floor(correctCount / 3)} 💎</b>
                  <span>Gems Earned</span>
                </div>
                <div className="bp-kpi">
                  <b>{Math.max(state.blitzBest, score)}</b>
                  <span>Best Score</span>
                </div>
              </div>
              <div className="btn-row" style={{ justifyContent: 'center' }}>
                <button type="button" className="btn-primary" onClick={startBlitz}>Play Again ⚡</button>
                <button type="button" className="btn-soft" onClick={onClose}>Back to 3D Plaza</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
