import React from 'react';
import { CHAPTERS, QUESTION_BANK } from '../data/curriculum';
import type { GameState } from '../utils/storage';

interface BlueprintModalProps {
  state: GameState;
  onClose: () => void;
}

export const BlueprintModal: React.FC<BlueprintModalProps> = ({ state, onClose }) => {
  const solvedTotal = Object.keys(state.answeredOk).length;
  const totalStars = Object.values(state.chStars).reduce((a, b) => a + b, 0);

  return (
    <div className="modal-bg" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-head" style={{ background: 'linear-gradient(135deg, #7c4dff, #5e9bff)' }}>
          <div className="mh-left">
            <div className="mh-icon">📋</div>
            <div>
              <div className="mh-title">Primary 5 Term 1 Exam Blueprint</div>
              <div className="mh-sub">Track chapter weightage, mastery stars &amp; solved questions</div>
            </div>
          </div>
          <button type="button" className="modal-close" onClick={onClose}>✕</button>
        </div>

        <div className="modal-body">
          <div className="bp-grid">
            <div className="bp-kpi">
              <b>{totalStars}/27</b>
              <span>Chapter Stars</span>
            </div>
            <div className="bp-kpi">
              <b>{solvedTotal}/{QUESTION_BANK.length}</b>
              <span>Questions Solved</span>
            </div>
            <div className="bp-kpi">
              <b>{state.blitzBest}</b>
              <span>Best Blitz Score</span>
            </div>
            <div className="bp-kpi">
              <b>{state.examBest}%</b>
              <span>Best Mock Exam</span>
            </div>
          </div>

          <table className="bp-table">
            <thead>
              <tr>
                <th>Chapter</th>
                <th>Exam Slots</th>
                <th>Marks</th>
                <th>Solved</th>
                <th>Stars</th>
              </tr>
            </thead>
            <tbody>
              {CHAPTERS.map((c) => {
                const qs = QUESTION_BANK.filter((q) => q.ch === c.id);
                const ok = qs.filter((q) => state.answeredOk[q.id]).length;
                const stars = state.chStars[c.id] || 0;
                return (
                  <tr key={c.id}>
                    <td><strong>Ch {c.id}:</strong> {c.title}</td>
                    <td>{c.slots}</td>
                    <td>{c.marks} ({c.pct})</td>
                    <td>{ok}/{qs.length}</td>
                    <td>{'⭐'.repeat(stars)}{'☆'.repeat(3 - stars)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
