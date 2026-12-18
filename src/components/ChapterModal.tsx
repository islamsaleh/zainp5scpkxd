import React, { useMemo, useState } from 'react';
import { CHAPTERS, CH_META, QUESTION_BANK, evalKeywords, isChapterCompleted, type Question } from '../data/curriculum';
import { boomConfetti, sfx } from '../utils/audio';
import type { GameState } from '../utils/storage';
import { LabView } from './LabView';
import { QuestionText } from './QuestionText';
import { HandwritingPad } from './HandwritingPad';

interface ChapterModalProps {
  chId: number;
  state: GameState;
  onClose: () => void;
  onUpdateState: (updater: (prev: GameState) => GameState) => void;
  onAddRewards: (coins: number, gems: number, xp: number) => void;
  onToast: (msg: string) => void;
  onRefreshBadges: () => void;
  onGoNextChapter?: (nextChId: number) => void;
}

type TabKey = 'lab' | 'mindmap' | 'match' | 'quiz';

export const ChapterModal: React.FC<ChapterModalProps> = ({
  chId,
  state,
  onClose,
  onUpdateState,
  onAddRewards,
  onToast,
  onRefreshBadges,
  onGoNextChapter
}) => {
  const ch = CHAPTERS.find((c) => c.id === chId)!;
  const meta = CH_META.find((m) => m.id === chId)!;
  const questions = useMemo(() => QUESTION_BANK.filter((q) => q.ch === chId), [chId]);

  const [tab, setTab] = useState<TabKey>('lab');
  const [activeMmIdx, setActiveMmIdx] = useState<number>(0);

  // Match game state
  const [matchSeed, setMatchSeed] = useState(0);
  const matchPairs = useMemo(() => ch.mindMap.nodes.slice(0, 6), [ch]);
  const shuffledDefs = useMemo(() => {
    const arr = matchPairs.map((n, idx) => ({ idx, text: n.def }));
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [matchPairs, matchSeed]);
  const [selTerm, setSelTerm] = useState<number | null>(null);
  const [matchedIds, setMatchedIds] = useState<number[]>([]);
  const [wrongDef, setWrongDef] = useState<number | null>(null);

  // Quiz state
  const [qIndex, setQIndex] = useState(0);
  const [pickedOpt, setPickedOpt] = useState<number | null>(null);
  const [essayText, setEssayText] = useState('');
  const [essayResult, setEssayResult] = useState<{ checked: boolean; ok: boolean; msg: string } | null>(null);

  const stars = state.chStars[chId] || 0;
  const completed = isChapterCompleted(state, chId);
  const q: Question = questions[qIndex];
  const chCorrectCount = questions.filter((x) => state.answeredOk[x.id]).length;

  const updateChapterStars = (nextState: GameState): GameState => {
    const okCount = questions.filter((x) => nextState.answeredOk[x.id]).length;
    let s = 0;
    if (nextState.matchDone[chId]) s++;
    if (okCount >= Math.ceil(questions.length * 0.5)) s++;
    if (okCount >= Math.ceil(questions.length * 0.85)) s++;
    const prev = nextState.chStars[chId] || 0;
    if (s > prev) {
      onToast(`⭐ Chapter ${chId} Mastery: ${s}/3 Stars!`);
    }
    return {
      ...nextState,
      chStars: { ...nextState.chStars, [chId]: Math.max(prev, s) }
    };
  };

  const handleFactClick = (idx: number) => {
    const key = `f_${chId}_${idx}`;
    if (state.factsGot[key]) return;
    onUpdateState((prev) => ({
      ...prev,
      factsGot: { ...prev.factsGot, [key]: true }
    }));
    sfx('coin');
    onAddRewards(10, 0, 12);
    onToast('💡 Science Fact Stamped! +10🪙 +12XP');
  };

  const handleDefClick = (defIdx: number) => {
    if (selTerm === null || matchedIds.includes(defIdx)) return;
    if (selTerm === defIdx) {
      const nextMatched = [...matchedIds, defIdx];
      setMatchedIds(nextMatched);
      setSelTerm(null);
      sfx('correct');
      if (nextMatched.length === matchPairs.length) {
        onUpdateState((prev) => {
          const updated = updateChapterStars({
            ...prev,
            matchDone: { ...prev.matchDone, [chId]: true }
          });
          return updated;
        });
        onAddRewards(50, 4, 40);
        boomConfetti(true);
        onRefreshBadges();
        onToast('🎉 Match Master! +50🪙 +4💎 +40XP');
      }
    } else {
      setWrongDef(defIdx);
      sfx('wrong');
      setTimeout(() => setWrongDef(null), 380);
    }
  };

  const handleSelectOpt = (idx: number) => {
    if (pickedOpt !== null) return;
    setPickedOpt(idx);
    const ok = idx === q.ans;
    if (ok) {
      sfx('correct');
      const firstTime = !state.answeredOk[q.id];
      onUpdateState((prev) =>
        updateChapterStars({
          ...prev,
          answeredCount: prev.answeredCount + 1,
          answeredOk: { ...prev.answeredOk, [q.id]: true }
        })
      );
      onAddRewards(firstTime ? 20 : 8, firstTime ? 1 : 0, firstTime ? 20 : 8);
      if (firstTime) boomConfetti(false);
      onRefreshBadges();
    } else {
      sfx('wrong');
      onUpdateState((prev) => ({ ...prev, answeredCount: prev.answeredCount + 1 }));
    }
  };

  const handleCheckTypedEssay = () => {
    const trimmed = essayText.trim();
    if (!trimmed) {
      setEssayResult({ checked: true, ok: false, msg: 'Type an answer above or use the handwriting pad and self-check below!' });
      return;
    }
    const ok = evalKeywords(trimmed, q.keywords);
    if (ok) {
      sfx('correct');
      const firstTime = !state.answeredOk[q.id];
      onUpdateState((prev) =>
        updateChapterStars({
          ...prev,
          answeredCount: prev.answeredCount + 1,
          answeredOk: { ...prev.answeredOk, [q.id]: true }
        })
      );
      onAddRewards(firstTime ? 22 : 8, firstTime ? 2 : 0, firstTime ? 22 : 8);
      boomConfetti(false);
      onRefreshBadges();
      setEssayResult({ checked: true, ok: true, msg: 'Great keywords! Matches the model answer.' });
    } else {
      sfx('wrong');
      setEssayResult({ checked: true, ok: false, msg: 'Check the model answer below and compare your explanation!' });
    }
  };

  const handleSelfMark = (ok: boolean) => {
    if (ok) {
      sfx('correct');
      const firstTime = !state.answeredOk[q.id];
      onUpdateState((prev) =>
        updateChapterStars({
          ...prev,
          answeredCount: prev.answeredCount + 1,
          answeredOk: { ...prev.answeredOk, [q.id]: true }
        })
      );
      onAddRewards(firstTime ? 20 : 8, firstTime ? 1 : 0, firstTime ? 20 : 8);
      if (firstTime) boomConfetti(false);
      onRefreshBadges();
    } else {
      sfx('wrong');
    }
    setEssayResult({ checked: true, ok, msg: ok ? 'Marked Correct!' : 'Review the explanation & try again later!' });
  };

  const goQuestion = (delta: number) => {
    const next = (qIndex + delta + questions.length) % questions.length;
    setQIndex(next);
    setPickedOpt(null);
    setEssayText('');
    setEssayResult(null);
  };

  return (
    <div className="modal-bg" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-head" style={{ background: `linear-gradient(135deg, ${meta.color}, ${meta.roof})` }}>
          <div className="mh-left">
            <div className="mh-icon">{meta.icon}</div>
            <div>
              <div className="mh-title">Ch {chId}: {ch.title}</div>
              <div className="mh-sub">
                Stars: {'⭐'.repeat(stars)}{'☆'.repeat(3 - stars)} · {ch.marks} Exam Marks ({ch.pct}) · {chCorrectCount}/{questions.length} Solved
              </div>
            </div>
          </div>
          <button type="button" className="modal-close" onClick={onClose}>✕</button>
        </div>

        <div className="modal-tabs">
          <button type="button" className={`m-tab ${tab === 'lab' ? 'active' : ''}`} onClick={() => setTab('lab')}>
            🔬 Lab &amp; Facts
          </button>
          <button type="button" className={`m-tab ${tab === 'mindmap' ? 'active' : ''}`} onClick={() => setTab('mindmap')}>
            🧠 Mind Map
          </button>
          <button type="button" className={`m-tab ${tab === 'match' ? 'active' : ''}`} onClick={() => setTab('match')}>
            🧩 Match Game
          </button>
          <button type="button" className={`m-tab ${tab === 'quiz' ? 'active' : ''}`} onClick={() => setTab('quiz')}>
            ⚔️ Quiz Battle ({questions.length} Qs)
          </button>
        </div>

        <div className="modal-body">
          <div className={`level-banner ${completed ? 'done' : 'todo'}`}>
            {completed ? (
              <>
                <span>
                  {chId < 9
                    ? `🔓 Level ${chId} Complete! Level ${chId + 1} is now unlocked!`
                    : '🏆 All 9 Science Levels Complete! Challenge the Exam Stadium!'}
                </span>
                {chId < 9 && onGoNextChapter && (
                  <button
                    type="button"
                    className="btn-green"
                    style={{ padding: '6px 14px', fontSize: 12.5 }}
                    onClick={() => onGoNextChapter(chId + 1)}
                  >
                    Go to Level {chId + 1} →
                  </button>
                )}
              </>
            ) : (
              <span>
                🎯 <strong>Level {chId} Goal:</strong> Complete the <strong>🧩 Match Game</strong> OR answer{' '}
                <strong>{Math.ceil(questions.length * 0.5)}/{questions.length}</strong> in <strong>⚔️ Quiz Battle</strong>{' '}
                {chId < 9 ? `to unlock Level ${chId + 1}!` : 'to master the final level!'}
              </span>
            )}
          </div>
          {tab === 'lab' && (
            <>
              <LabView chId={chId} state={state} onUpdateState={onUpdateState} />
              <div className="fact-grid">
                {ch.facts.map((factHtml, idx) => {
                  const got = !!state.factsGot[`f_${chId}_${idx}`];
                  return (
                    <button key={idx} type="button" className={`fact-card ${got ? 'got' : ''}`} onClick={() => handleFactClick(idx)}>
                      <div dangerouslySetInnerHTML={{ __html: factHtml }} />
                      <span className="stamp">{got ? '✓ Collected' : 'Tap to Stamp +10🪙'}</span>
                    </button>
                  );
                })}
              </div>
              <div className="tip-box egy" dangerouslySetInnerHTML={{ __html: ch.enrichment }} />
              <div className="tip-box">
                🎯 <strong>Exam Tip:</strong> {ch.examTip}
              </div>
            </>
          )}

          {tab === 'mindmap' && (
            <>
              <div className="mm-hub" style={{ background: `linear-gradient(135deg, ${ch.mindMap.color}, ${meta.color})` }}>
                <h3>{ch.mindMap.center.replace('\n', ' ')}</h3>
                <p>Tap any concept node below to highlight its memory hook</p>
              </div>
              <div className="mm-grid">
                {ch.mindMap.nodes.map((node, idx) => (
                  <button
                    key={node.term}
                    type="button"
                    className="mm-node"
                    style={{ borderColor: activeMmIdx === idx ? node.color : '#e2e8f5', background: activeMmIdx === idx ? '#f8faff' : '#fff' }}
                    onClick={() => {
                      setActiveMmIdx(idx);
                      sfx('emote');
                    }}
                  >
                    <div className="mm-node-head" style={{ color: node.color }}>
                      <span>{node.icon}</span>
                      <span>{node.term}</span>
                    </div>
                    <div className="mm-node-def">{node.def}</div>
                    <div className="mm-node-hook">💡 {node.hook}</div>
                  </button>
                ))}
              </div>
            </>
          )}

          {tab === 'match' && (
            <>
              <div className="match-status">
                <span>Matched: {matchedIds.length}/{matchPairs.length}</span>
                <span>{state.matchDone[chId] ? '⭐ Match Star Earned!' : 'Match all 6 pairs to earn 1 Star + 50🪙'}</span>
                <button
                  type="button"
                  className="btn-soft"
                  onClick={() => {
                    setMatchedIds([]);
                    setSelTerm(null);
                    setMatchSeed((s) => s + 1);
                  }}
                >
                  Shuffle
                </button>
              </div>
              <div className="match-cols">
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {matchPairs.map((n, idx) => (
                    <button
                      key={n.term}
                      type="button"
                      className={`match-card ${matchedIds.includes(idx) ? 'matched' : ''} ${selTerm === idx ? 'selected' : ''}`}
                      onClick={() => !matchedIds.includes(idx) && setSelTerm(idx)}
                    >
                      <span style={{ fontSize: 20 }}>{n.icon}</span>
                      <span>{n.term}</span>
                    </button>
                  ))}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {shuffledDefs.map((d) => (
                    <button
                      key={d.idx}
                      type="button"
                      className={`match-card ${matchedIds.includes(d.idx) ? 'matched' : ''} ${wrongDef === d.idx ? 'wrong' : ''}`}
                      onClick={() => handleDefClick(d.idx)}
                    >
                      <span>{d.text}</span>
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {tab === 'quiz' && q && (
            <>
              <div className="match-status" style={{ marginBottom: 10 }}>
                <span>Question {qIndex + 1} of {questions.length}</span>
                <span>Mastered: {chCorrectCount}/{questions.length}</span>
              </div>
              <div className="q-card">
                <div className="q-meta">
                  {q.type} · {q.src} · {q.diff} {state.answeredOk[q.id] ? '· ✅ Solved' : ''}
                </div>
                <QuestionText text={q.q} />

                {q.opts ? (
                  <>
                    <div className="opts-grid">
                      {q.opts.map((opt, idx) => {
                        let cls = 'opt-btn';
                        if (pickedOpt !== null) {
                          if (idx === q.ans) cls += ' correct';
                          else if (idx === pickedOpt) cls += ' wrong';
                        }
                        return (
                          <button key={idx} type="button" className={cls} disabled={pickedOpt !== null} onClick={() => handleSelectOpt(idx)}>
                            <span>{String.fromCharCode(65 + idx)}.</span>
                            <span>{opt}</span>
                          </button>
                        );
                      })}
                    </div>
                    {pickedOpt !== null && (
                      <div className={`exp-box ${pickedOpt === q.ans ? '' : 'bad'}`}>
                        {pickedOpt === q.ans ? '✅ Correct! ' : '❌ Not quite! '}
                        {q.exp}
                      </div>
                    )}
                  </>
                ) : (
                  <>
                    <textarea
                      className="essay-input"
                      placeholder="Type your answer here (or write on the handwriting pad below)..."
                      value={essayText}
                      onChange={(e) => setEssayText(e.target.value)}
                    />
                    <HandwritingPad key={q.id} />
                    <div className="btn-row">
                      <button type="button" className="btn-primary" onClick={handleCheckTypedEssay}>
                        Check Typed Answer
                      </button>
                      <button type="button" className="btn-green" onClick={() => handleSelfMark(true)}>
                        I Got It Right ✅
                      </button>
                      <button type="button" className="btn-soft" onClick={() => handleSelfMark(false)}>
                        Show Model Answer
                      </button>
                    </div>
                    {essayResult?.checked && (
                      <div className={`exp-box ${essayResult.ok ? '' : 'bad'}`}>
                        <strong>{essayResult.msg}</strong>
                        <div style={{ marginTop: 4 }}>
                          <strong>Model Answer:</strong> {q.model}
                        </div>
                        <div style={{ marginTop: 2 }}>{q.exp}</div>
                      </div>
                    )}
                  </>
                )}

                <div className="btn-row" style={{ justifyContent: 'space-between', marginTop: 14 }}>
                  <button type="button" className="btn-soft" onClick={() => goQuestion(-1)}>
                    ← Previous
                  </button>
                  <button type="button" className="btn-primary" onClick={() => goQuestion(1)}>
                    Next Question →
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
