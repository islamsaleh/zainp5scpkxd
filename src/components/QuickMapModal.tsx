import React from 'react';
import {
  STATIONS,
  getNextTargetChapter,
  isChapterCompleted,
  isChapterUnlocked,
  type StationDef
} from '../data/curriculum';
import type { GameState } from '../utils/storage';

interface QuickMapModalProps {
  state: GameState;
  onClose: () => void;
  onTeleport: (station: StationDef, openImmediately: boolean) => void;
}

export const QuickMapModal: React.FC<QuickMapModalProps> = ({ state, onClose, onTeleport }) => {
  const nextTarget = getNextTargetChapter(state);

  return (
    <div className="modal-bg" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-head" style={{ background: 'linear-gradient(135deg, #00c853, #0284c7)' }}>
          <div className="mh-left">
            <div className="mh-icon">🗺️</div>
            <div>
              <div className="mh-title">3D World Map &amp; Level Progression</div>
              <div className="mh-sub">Complete each level in order (1 → 9) to unlock the next Science Lab</div>
            </div>
          </div>
          <button type="button" className="modal-close" onClick={onClose}>✕</button>
        </div>

        <div className="modal-body">
          <div className="map-grid">
            {STATIONS.map((s) => {
              const isCh = s.kind === 'chapter' && typeof s.chId === 'number';
              const chId = s.chId || 0;
              const unlocked = !isCh || isChapterUnlocked(state, chId);
              const completed = isCh && isChapterCompleted(state, chId);
              const isNext = isCh && chId === nextTarget && !completed;
              const stars = isCh ? state.chStars[chId] || 0 : null;

              return (
                <button
                  key={s.id}
                  type="button"
                  disabled={!unlocked}
                  className={`map-tile ${!unlocked ? 'locked' : ''} ${isNext ? 'next-target' : ''}`}
                  style={{ borderColor: !unlocked ? '#cbd5e1' : isNext ? '#ffb300' : s.color }}
                  onClick={() => unlocked && onTeleport(s, true)}
                >
                  <div className="map-tile-top">
                    <span className="map-tile-icon">{unlocked ? s.icon : '🔒'}</span>
                    {isCh && (
                      <span
                        className="map-lvl-tag"
                        style={{
                          background: !unlocked ? '#64748b' : isNext ? '#ffb300' : completed ? '#16a34a' : s.color,
                          color: isNext ? '#0f172a' : '#fff'
                        }}
                      >
                        {!unlocked ? `LVL ${chId} LOCKED` : isNext ? `🎯 NEXT · LVL ${chId}` : `LVL ${chId}`}
                      </span>
                    )}
                  </div>
                  <div className="map-tile-title">{isCh ? s.title.replace(/^Ch \d+: /, '') : s.title}</div>
                  <div className="map-tile-sub">
                    {!unlocked
                      ? `Finish Level ${chId - 1} first`
                      : stars !== null
                        ? `${'⭐'.repeat(stars)}${'☆'.repeat(3 - stars)} · ${completed ? 'Completed!' : 'Enter Lab'}`
                        : '⚡ Plaza Portal · Enter'}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
