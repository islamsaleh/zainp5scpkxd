import React, { useMemo, useState } from 'react';
import { QUESTION_BANK } from '../data/curriculum';
import { boomConfetti, sfx } from '../utils/audio';
import { QuestionText } from './QuestionText';

interface CrystalQuizModalProps {
  onClose: () => void;
  onAddRewards: (coins: number, gems: number, xp: number) => void;
  onMarkSolved: (qId: string) => void;
}

export const CrystalQuizModal: React.FC<CrystalQuizModalProps> = ({ onClose, onAddRewards, onMarkSolved }) => {
  const q = useMemo(() => {
    const mcqs = QUESTION_BANK.filter((x) => x.opts && x.opts.length >= 2);
    return mcqs[Math.floor(Math.random() * mcqs.length)];
  }, []);

  const [picked, setPicked] = useState<number | null>(null);

  const handlePick = (idx: number) => {
    if (picked !== null) return;
    setPicked(idx);
    if (idx === q.ans) {
      sfx('gem');
      boomConfetti(true);
      onMarkSolved(q.id);
      onAddRewards(40, 5, 35);
    } else {
      sfx('wrong');
      onAddRewards(10, 1, 10);
    }
  };

  return (
    <div className="modal-bg" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ maxWidth: 560 }}>
        <div className="modal-head" style={{ background: 'linear-gradient(135deg, #7c4dff, #ff4fa3)' }}>
          <div className="mh-left">
            <div className="mh-icon">🔮</div>
            <div>
              <div className="mh-title">Mystery Quiz Crystal!</div>
              <div className="mh-sub">Solve this bonus riddle for +40🪙 +5💎 +35XP</div>
            </div>
          </div>
          <button type="button" className="modal-close" onClick={onClose}>✕</button>
        </div>

        <div className="modal-body">
          <div className="q-card">
            <div className="q-meta">Ch {q.ch} · {q.type}</div>
            <QuestionText text={q.q} />
            <div className="opts-grid">
              {q.opts?.map((opt, idx) => {
                let cls = 'opt-btn';
                if (picked !== null) {
                  if (idx === q.ans) cls += ' correct';
                  else if (idx === picked) cls += ' wrong';
                }
                return (
                  <button key={idx} type="button" className={cls} disabled={picked !== null} onClick={() => handlePick(idx)}>
                    <span>{String.fromCharCode(65 + idx)}.</span>
                    <span>{opt}</span>
                  </button>
                );
              })}
            </div>
            {picked !== null && (
              <>
                <div className={`exp-box ${picked === q.ans ? '' : 'bad'}`}>
                  {picked === q.ans ? '🎉 Crystal Bonus Unlocked! +40🪙 +5💎! ' : '💡 Nice try! +10🪙 +1💎. '}
                  {q.exp}
                </div>
                <div className="btn-row" style={{ justifyContent: 'flex-end' }}>
                  <button type="button" className="btn-primary" onClick={onClose}>Continue Exploring 3D 🚀</button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
