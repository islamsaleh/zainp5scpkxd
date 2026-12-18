import React, { useMemo, useState } from 'react';
import { EXAM_SLOT_BLUEPRINT, QUESTION_BANK, evalKeywords, type Question } from '../data/curriculum';
import { boomConfetti, sfx } from '../utils/audio';
import type { GameState } from '../utils/storage';
import { HandwritingPad } from './HandwritingPad';
import { QuestionText } from './QuestionText';

interface ExamModalProps {
  state: GameState;
  onClose: () => void;
  onUpdateState: (updater: (prev: GameState) => GameState) => void;
  onAddRewards: (coins: number, gems: number, xp: number) => void;
}

interface ExamItem {
  sec: string;
  question: Question;
}

export const ExamModal: React.FC<ExamModalProps> = ({ state, onClose, onUpdateState, onAddRewards }) => {
  const [runSeed, setRunSeed] = useState(0);

  const examItems: ExamItem[] = useMemo(() => {
    const used = new Set<string>();
    return EXAM_SLOT_BLUEPRINT.map((slot) => {
      const candidates = QUESTION_BANK.filter((q) => {
        const isObj = !!q.opts;
        return q.ch === slot.ch && (slot.kind === 'obj' ? isObj : !isObj) && !used.has(q.id);
      });
      const fallback = QUESTION_BANK.filter((q) => q.ch === slot.ch && !used.has(q.id));
      const list = candidates.length > 0 ? candidates : fallback;
      const picked = list[Math.floor(Math.random() * list.length)] || QUESTION_BANK[0];
      used.add(picked.id);
      return { sec: slot.sec, question: picked };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [runSeed]);

  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [pickedOpt, setPickedOpt] = useState<number | null>(null);
  const [essayText, setEssayText] = useState('');
  const [answeredState, setAnsweredState] = useState<{ done: boolean; ok: boolean; msg: string } | null>(null);
  const [finished, setFinished] = useState(false);

  const cur = examItems[idx];

  const recordAnswer = (ok: boolean, msg: string) => {
    if (answeredState?.done) return;
    if (ok) {
      setScore((s) => s + 1);
      sfx('correct');
    } else {
      sfx('wrong');
    }
    setAnsweredState({ done: true, ok, msg });
  };

  const handleNext = () => {
    if (idx + 1 >= examItems.length) {
      setFinished(true);
      const pct = Math.round((score / examItems.length) * 100);
      const coins = 40 + score * 6;
      const gems = Math.floor(score / 4);
      onUpdateState((prev) => ({
        ...prev,
        examBest: Math.max(prev.examBest, pct)
      }));
      onAddRewards(coins, gems, 30 + score * 5);
      if (pct >= 60) boomConfetti(true);
    } else {
      setIdx((i) => i + 1);
      setPickedOpt(null);
      setEssayText('');
      setAnsweredState(null);
    }
  };

  const restartExam = () => {
    setRunSeed((s) => s + 1);
    setIdx(0);
    setScore(0);
    setPickedOpt(null);
    setEssayText('');
    setAnsweredState(null);
    setFinished(false);
  };

  const pct = Math.round((score / examItems.length) * 100);
  const rank =
    pct >= 90 ? '🌟 Grand Science Champion!' : pct >= 75 ? '🥇 Honor Explorer!' : pct >= 55 ? '🥈 Rising Researcher!' : '📘 Keep Training!';

  return (
    <div className="modal-bg" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-head" style={{ background: 'linear-gradient(135deg, #7c4dff, #4c1d95)' }}>
          <div className="mh-left">
            <div className="mh-icon">🏆</div>
            <div>
              <div className="mh-title">Primary 5 Term 1 Exam Stadium</div>
              <div className="mh-sub">20-Question Official Blueprint · Best Score: {state.examBest}%</div>
            </div>
          </div>
          <button type="button" className="modal-close" onClick={onClose}>✕</button>
        </div>

        <div className="modal-body">
          {!finished && cur ? (
            <>
              <div className="match-status" style={{ marginBottom: 10 }}>
                <span>{cur.sec}</span>
                <span>Question {idx + 1}/20 · Score: {score}</span>
              </div>
              <div className="q-card">
                <div className="q-meta">{cur.question.type} · {cur.question.diff}</div>
                <QuestionText text={cur.question.q} />

                {cur.question.opts ? (
                  <div className="opts-grid">
                    {cur.question.opts.map((opt, oIdx) => {
                      let cls = 'opt-btn';
                      if (pickedOpt !== null) {
                        if (oIdx === cur.question.ans) cls += ' correct';
                        else if (oIdx === pickedOpt) cls += ' wrong';
                      }
                      return (
                        <button
                          key={oIdx}
                          type="button"
                          className={cls}
                          disabled={pickedOpt !== null}
                          onClick={() => {
                            setPickedOpt(oIdx);
                            const ok = oIdx === cur.question.ans;
                            recordAnswer(ok, ok ? '✅ Correct!' : '❌ Not quite!');
                          }}
                        >
                          <span>{String.fromCharCode(65 + oIdx)}.</span>
                          <span>{opt}</span>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <>
                    <textarea
                      className="essay-input"
                      placeholder="Type your exam answer or draw on the pad below..."
                      value={essayText}
                      onChange={(e) => setEssayText(e.target.value)}
                      disabled={!!answeredState?.done}
                    />
                    <HandwritingPad key={cur.question.id + '_' + idx} />
                    {!answeredState?.done && (
                      <div className="btn-row">
                        <button
                          type="button"
                          className="btn-primary"
                          onClick={() => {
                            const ok = evalKeywords(essayText, cur.question.keywords);
                            recordAnswer(ok, ok ? '✅ Keywords matched!' : '📘 Compare with model answer below.');
                          }}
                        >
                          Check Typed Answer
                        </button>
                        <button
                          type="button"
                          className="btn-green"
                          onClick={() => recordAnswer(true, '✅ Self-marked Correct!')}
                        >
                          I Got It Right ✅
                        </button>
                        <button
                          type="button"
                          className="btn-soft"
                          onClick={() => recordAnswer(false, '📘 Marked for review.')}
                        >
                          Show Answer
                        </button>
                      </div>
                    )}
                  </>
                )}

                {answeredState?.done && (
                  <div className={`exp-box ${answeredState.ok ? '' : 'bad'}`}>
                    <strong>{answeredState.msg}</strong>
                    {cur.question.model && (
                      <div style={{ marginTop: 4 }}>
                        <strong>Model Answer:</strong> {cur.question.model}
                      </div>
                    )}
                    <div style={{ marginTop: 2 }}>{cur.question.exp}</div>
                  </div>
                )}

                {answeredState?.done && (
                  <div className="btn-row" style={{ justifyContent: 'flex-end' }}>
                    <button type="button" className="btn-primary" onClick={handleNext}>
                      {idx + 1 >= examItems.length ? 'Finish & View Trophy Scorecard 🏆' : 'Next Exam Question →'}
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="q-card" style={{ textAlign: 'center', padding: 26 }}>
              <div style={{ fontSize: 56, marginBottom: 6 }}>🏆</div>
              <h3 className="font-display" style={{ fontSize: 26, marginBottom: 6 }}>{rank}</h3>
              <p style={{ fontWeight: 400, color: 'var(--purple)', fontSize: 18, marginBottom: 14 }}>
                Exam Score: {score} / {examItems.length} ({pct}%)
              </p>
              <div className="bp-grid" style={{ maxWidth: 440, margin: '0 auto 18px' }}>
                <div className="bp-kpi">
                  <b>+{40 + score * 6} 🪙</b>
                  <span>Coins Earned</span>
                </div>
                <div className="bp-kpi">
                  <b>+{Math.floor(score / 4)} 💎</b>
                  <span>Gems Earned</span>
                </div>
                <div className="bp-kpi">
                  <b>{Math.max(state.examBest, pct)}%</b>
                  <span>Best Exam</span>
                </div>
              </div>
              <div className="btn-row" style={{ justifyContent: 'center' }}>
                <button type="button" className="btn-primary" onClick={restartExam}>Take Another Mock Exam 🔄</button>
                <button type="button" className="btn-soft" onClick={onClose}>Back to 3D Plaza</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
