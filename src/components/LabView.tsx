import React from 'react';
import type { GameState } from '../utils/storage';

interface LabViewProps {
  chId: number;
  state: GameState;
  onUpdateState: (updater: (prev: GameState) => GameState) => void;
}

export const LabView: React.FC<LabViewProps> = ({ chId, state, onUpdateState }) => {
  if (chId === 1) {
    const bent = state.armBent;
    return (
      <div className="lab-svg-box">
        <svg viewBox="0 0 500 280">
          <defs>
            <linearGradient id="bg1" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f0f9ff" />
              <stop offset="100%" stopColor="#e0f2fe" />
            </linearGradient>
          </defs>
          <rect width="500" height="280" rx="16" fill="url(#bg1)" />
          <rect x="16" y="14" width="228" height="30" rx="15" fill="#0f172a" />
          <text x="130" y="33" fontFamily="Nunito,sans-serif" fontSize="11.5" fontWeight="400" textAnchor="middle" fill="#5eead4">
            GOLDEN RULE: MUSCLES ONLY PULL
          </text>
          <rect x="98" y="148" width="166" height="24" rx="12" fill="#fff" stroke="#334155" strokeWidth="2.5" />
          <ellipse
            cx="182"
            cy={bent ? 126 : 136}
            rx={bent ? 56 : 62}
            ry={bent ? 22 : 12}
            fill={bent ? '#e11d48' : '#fda4af'}
            stroke="#9f1239"
            strokeWidth="2.2"
            style={{ transition: 'all .4s' }}
          />
          <text x="182" y="88" fontFamily="Nunito,sans-serif" fontSize="12.5" fontWeight="400" textAnchor="middle" fill="#9f1239">
            Biceps: {bent ? 'CONTRACTS (Hard!)' : 'Relaxes (Soft)'}
          </text>
          <ellipse
            cx="182"
            cy={bent ? 186 : 188}
            rx="56"
            ry={bent ? 11 : 19}
            fill={bent ? '#bae6fd' : '#0284c7'}
            stroke="#0c4a6e"
            strokeWidth="2.2"
            style={{ transition: 'all .4s' }}
          />
          <text x="182" y="228" fontFamily="Nunito,sans-serif" fontSize="12.5" fontWeight="400" textAnchor="middle" fill="#0369a1">
            Triceps: {bent ? 'Relaxes' : 'CONTRACTS!'}
          </text>
          <circle cx="98" cy="160" r="24" fill="#fde68a" stroke="#b45309" strokeWidth="2.8" />
          <g transform={`translate(264 160) rotate(${bent ? -72 : -4})`} style={{ transition: 'transform .45s' }}>
            <rect x="0" y="-11" width="145" height="22" rx="11" fill="#fff" stroke="#334155" strokeWidth="2.5" />
            <circle cx="152" cy="0" r="16" fill="#fde68a" stroke="#b45309" strokeWidth="2.5" />
          </g>
          <circle cx="264" cy="160" r="16" fill="#5eead4" stroke="#0f766e" strokeWidth="2.5" className="a-glow" />
          <text x="275" y="198" fontFamily="Nunito,sans-serif" fontSize="11.5" fontWeight="400" textAnchor="middle" fill="#0f766e">
            Elbow + Cartilage
          </text>
        </svg>
        <div className="flex-row">
          <button
            type="button"
            className="btn btn-coral btn-sm"
            onClick={() => onUpdateState((s) => ({ ...s, armBent: true }))}
          >
            💪 Bend Arm
          </button>
          <button
            type="button"
            className="btn btn-cyan btn-sm"
            onClick={() => onUpdateState((s) => ({ ...s, armBent: false }))}
          >
            ↔️ Straighten Arm
          </button>
        </div>
      </div>
    );
  }

  if (chId === 2) {
    return (
      <div className="lab-svg-box">
        <svg viewBox="0 0 500 280">
          <rect width="250" height="280" fill="#fef9c3" />
          <rect x="250" width="250" height="280" fill="#e0f2fe" />
          <circle cx="62" cy="60" r="24" fill="#f59e0b" className="a-glow" />
          <text x="125" y="34" fontFamily="Nunito,sans-serif" fontSize="15" fontWeight="400" textAnchor="middle" fill="#b45309">
            ☀️ SUMMER
          </text>
          <rect x="0" y="218" width="250" height="62" fill="#92400e" />
          <line x1="125" y1="218" x2="125" y2="112" stroke="#15803d" strokeWidth="8" />
          <g className="a-sway">
            <ellipse cx="90" cy="156" rx="34" ry="16" fill="#22c55e" />
            <ellipse cx="160" cy="144" rx="34" ry="16" fill="#16a34a" />
            <circle cx="125" cy="100" r="18" fill="#facc15" />
          </g>
          <text x="375" y="34" fontFamily="Nunito,sans-serif" fontSize="15" fontWeight="400" textAnchor="middle" fill="#0369a1">
            ❄️ WINTER
          </text>
          <g className="a-bird">
            <path d="M250 92 Q262 78 274 92 Q286 78 298 92" fill="none" stroke="#0f172a" strokeWidth="3" />
          </g>
          <rect x="250" y="206" width="250" height="74" fill="#78716c" />
          <ellipse cx="375" cy="240" rx="68" ry="24" fill="#44403c" />
          <text x="375" y="245" fontFamily="Nunito,sans-serif" fontSize="12.5" fontWeight="400" textAnchor="middle" fill="#fde68a">
            🦎 Hibernating
          </text>
          <circle cx="376" cy="142" r="5" fill="#451a03" className="a-drop1" />
        </svg>
      </div>
    );
  }

  if (chId === 3) {
    const g = state.germination;
    const ok = g.water && g.air && g.warmth;
    return (
      <div className="lab-svg-box">
        <svg viewBox="0 0 500 280">
          <rect width="500" height="280" rx="16" fill="#f0fdf4" />
          <rect x="20" y="24" width="165" height="232" rx="16" fill="#fff" stroke="#cbd5e1" strokeWidth="2" />
          <text x="102" y="48" fontFamily="Nunito,sans-serif" fontSize="13" fontWeight="400" textAnchor="middle" fill="#1e1b4b">
            STARCH TEST
          </text>
          <path d="M102 68 Q90 92 102 100 Q114 92 102 68 Z" fill="#1e3a8a" className="a-drop1" />
          <ellipse cx="102" cy="182" rx="48" ry="26" fill="#fef3c7" stroke="#b45309" strokeWidth="2.5" />
          <circle cx="102" cy="182" r="19" fill="#1e1b4b" className="a-glow" />
          <text x="102" y="236" fontFamily="Nunito,sans-serif" fontSize="11.5" fontWeight="400" textAnchor="middle" fill="#4f46e5">
            BLUE-BLACK!
          </text>
          <rect x="205" y="24" width="275" height="232" rx="16" fill="#fff" stroke="#cbd5e1" strokeWidth="2" />
          <rect x="255" y="168" width="175" height="72" rx="14" fill="#d97706" />
          <ellipse cx="342" cy="168" rx="87" ry="15" fill={g.water ? '#bae6fd' : '#f1f5f9'} stroke="#0284c7" strokeWidth="2" />
          {g.water && <circle cx="300" cy="80" r="6" fill="#0284c7" className="a-drop1" />}
          {g.air && <circle cx="408" cy="150" r="5" fill="none" stroke="#0d9488" strokeWidth="2" className="a-bubble1" />}
          <ellipse cx="342" cy="168" rx="25" ry="14" fill="#92400e" />
          {ok ? (
            <>
              <g className="a-sprout">
                <path d="M342 156 Q342 108 362 92" fill="none" stroke="#16a34a" strokeWidth="7" />
                <ellipse cx="374" cy="92" rx="22" ry="11" fill="#22c55e" />
              </g>
              <text x="342" y="54" fontFamily="Nunito,sans-serif" fontSize="13" fontWeight="400" textAnchor="middle" fill="#15803d">
                ✅ GERMINATES!
              </text>
            </>
          ) : (
            <text x="342" y="54" fontFamily="Nunito,sans-serif" fontSize="12.5" fontWeight="400" textAnchor="middle" fill="#be123c">
              ❌ FAILS! Missing condition
            </text>
          )}
        </svg>
        <div className="flex-row">
          <button
            type="button"
            className={`btn ${g.water ? 'btn-cyan' : 'btn-light'} btn-sm`}
            onClick={() => onUpdateState((s) => ({ ...s, germination: { ...s.germination, water: !s.germination.water } }))}
          >
            {g.water ? '✅' : '❌'} Water
          </button>
          <button
            type="button"
            className={`btn ${g.air ? 'btn-teal' : 'btn-light'} btn-sm`}
            onClick={() => onUpdateState((s) => ({ ...s, germination: { ...s.germination, air: !s.germination.air } }))}
          >
            {g.air ? '✅' : '❌'} Air
          </button>
          <button
            type="button"
            className={`btn ${g.warmth ? 'btn-amber' : 'btn-light'} btn-sm`}
            onClick={() => onUpdateState((s) => ({ ...s, germination: { ...s.germination, warmth: !s.germination.warmth } }))}
          >
            {g.warmth ? '✅' : '❌'} Warmth
          </button>
        </div>
      </div>
    );
  }

  if (chId === 4) {
    return (
      <div className="lab-svg-box">
        <svg viewBox="0 0 500 280">
          <rect width="250" height="280" fill="#fef08a" />
          <rect x="250" width="250" height="280" fill="#1e293b" />
          <circle cx="58" cy="54" r="26" fill="#f59e0b" className="a-glow" />
          <rect x="65" y="210" width="120" height="46" rx="10" fill="#92400e" />
          <line x1="125" y1="206" x2="125" y2="96" stroke="#15803d" strokeWidth="11" />
          <g className="a-sway">
            <ellipse cx="88" cy="138" rx="34" ry="17" fill="#16a34a" />
            <ellipse cx="164" cy="128" rx="34" ry="17" fill="#15803d" />
          </g>
          <text x="125" y="272" fontFamily="Nunito,sans-serif" fontSize="12" fontWeight="400" textAnchor="middle" fill="#14532d">
            ☀️ Dark Green &amp; Thick
          </text>
          <rect x="315" y="210" width="120" height="46" rx="10" fill="#451a03" />
          <path d="M375 210 Q352 142 396 96" fill="none" stroke="#eab308" strokeWidth="5" />
          <ellipse cx="398" cy="100" rx="24" ry="9" fill="#fde047" className="a-sway" />
          <text x="375" y="54" fontFamily="Nunito,sans-serif" fontSize="13.5" fontWeight="400" textAnchor="middle" fill="#fde047">
            🌑 NO SUNLIGHT: Yellow &amp; Weak
          </text>
        </svg>
      </div>
    );
  }

  if (chId === 5) {
    const total = state.micEye * state.micObj;
    return (
      <div className="lab-svg-box">
        <svg viewBox="0 0 500 240">
          <rect width="500" height="240" rx="16" fill="#fefce8" />
          <path d="M115 110 Q250 38 380 108" fill="none" stroke="#d97706" strokeWidth="2.5" strokeDasharray="6 6" />
          <line x1="115" y1="220" x2="115" y2="122" stroke="#15803d" strokeWidth="7" />
          <circle cx="115" cy="112" r="32" fill="#facc15" />
          <line x1="380" y1="220" x2="380" y2="132" stroke="#15803d" strokeWidth="7" />
          <ellipse cx="380" cy="156" rx="26" ry="18" fill="#22c55e" className="a-glow" />
          <circle cx="380" cy="112" r="32" fill="#fde047" />
          <text x="115" y="232" fontFamily="Nunito,sans-serif" fontSize="11.5" fontWeight="400" textAnchor="middle">
            Male (Stamen)
          </text>
          <text x="380" y="232" fontFamily="Nunito,sans-serif" fontSize="11.5" fontWeight="400" textAnchor="middle">
            Female → Fruit
          </text>
          <g transform="translate(105,92)" className="a-bee">
            <ellipse cx="0" cy="-10" rx="8" ry="12" fill="#fff" className="a-wing" />
            <ellipse cx="0" cy="0" rx="16" ry="10" fill="#f59e0b" stroke="#0f172a" strokeWidth="2" />
          </g>
        </svg>
        <div style={{ width: '100%', background: '#fff', border: '1.5px solid #cbd5e1', borderRadius: 14, padding: 12 }}>
          <strong>🔬 Microscope Magnification:</strong>
          <div className="flex-row mt-2">
            <select
              value={state.micEye}
              onChange={(e) => onUpdateState((s) => ({ ...s, micEye: Number(e.target.value) }))}
            >
              <option value={5}>5×</option>
              <option value={10}>10×</option>
              <option value={15}>15×</option>
            </select>
            <strong>×</strong>
            <select
              value={state.micObj}
              onChange={(e) => onUpdateState((s) => ({ ...s, micObj: Number(e.target.value) }))}
            >
              <option value={4}>4×</option>
              <option value={10}>10×</option>
              <option value={40}>40×</option>
            </select>
            <span className="chip chip-purple" style={{ fontSize: '0.95rem' }}>
              Total = {total}×
            </span>
          </div>
        </div>
      </div>
    );
  }

  if (chId === 6) {
    const stages = [
      { x: 58, e: '👶', t: 'Infancy' },
      { x: 154, e: '🧒', t: 'Childhood' },
      { x: 250, e: '🧑‍🎓', t: 'Youth' },
      { x: 346, e: '👨', t: 'Adulthood' },
      { x: 442, e: '👴', t: 'Old Age' }
    ];
    return (
      <div className="lab-svg-box">
        <svg viewBox="0 0 500 240">
          <rect width="500" height="240" rx="16" fill="#fdf4ff" />
          <line x1="48" y1="120" x2="452" y2="120" stroke="#a855f7" strokeWidth="5" />
          {stages.map((st, i) => (
            <g key={st.t}>
              <circle
                cx={st.x}
                cy="120"
                r={i === 1 ? 32 : 26}
                fill="#fff"
                stroke="#7c3aed"
                strokeWidth={i === 1 ? 4 : 2}
                className={i === 1 ? 'a-glow' : ''}
              />
              <text x={st.x} y="129" fontSize="25" textAnchor="middle">
                {st.e}
              </text>
              <text x={st.x} y="172" fontFamily="Nunito,sans-serif" fontSize="12" fontWeight="400" textAnchor="middle" fill="#4c1d95">
                {st.t}
              </text>
            </g>
          ))}
          <text x="250" y="212" fontFamily="Nunito,sans-serif" fontSize="12.5" fontWeight="400" textAnchor="middle" fill="#0d9488">
            🥗 Diet • 😴 Sleep • 🏃 Exercise
          </text>
        </svg>
      </div>
    );
  }

  if (chId === 7) {
    return (
      <div className="lab-svg-box">
        <svg viewBox="0 0 500 240">
          <rect width="250" height="240" fill="#fff7ed" />
          <rect x="250" width="250" height="240" fill="#e0f2fe" />
          <text x="125" y="34" fontFamily="Nunito,sans-serif" fontSize="15" fontWeight="400" textAnchor="middle" fill="#9a3412">
            🐱 Gives Birth
          </text>
          <text x="125" y="125" fontSize="60" textAnchor="middle" className="a-bob">
            🐈
          </text>
          <text x="375" y="34" fontFamily="Nunito,sans-serif" fontSize="15" fontWeight="400" textAnchor="middle" fill="#0369a1">
            🐟 Lays Many Eggs
          </text>
          <text x="375" y="108" fontSize="48" textAnchor="middle" className="a-fish">
            🐠
          </text>
          {[300, 330, 360, 390, 420].map((cx, i) => (
            <circle key={cx} cx={cx} cy={154 + (i % 2) * 14} r="9" fill="#fef08a" stroke="#ca8a04" className="a-glow" />
          ))}
          <text x="250" y="218" fontFamily="Nunito,sans-serif" fontSize="12" fontWeight="400" textAnchor="middle" fill="#0f766e">
            🇪🇬 Ras Mohammed &amp; White Desert Reserves
          </text>
        </svg>
      </div>
    );
  }

  if (chId === 8) {
    const cc = state.cloudCover;
    const label = cc >= 7 ? 'CLOUDY (7–8)' : 'SUNNY (0–6)';
    return (
      <div className="lab-svg-box">
        <svg viewBox="0 0 500 240">
          <rect width="500" height="240" rx="16" fill={cc >= 7 ? '#94a3b8' : '#38bdf8'} />
          <circle cx="72" cy="56" r="26" fill="#fbbf24" opacity={cc >= 7 ? 0.3 : 1} className="a-glow" />
          <g className="a-cloud1">
            <ellipse cx="90" cy="76" rx="46" ry="20" fill="#fff" />
          </g>
          {cc >= 4 && (
            <g className="a-cloud2">
              <ellipse cx="70" cy="108" rx="40" ry="17" fill="#e2e8f0" />
            </g>
          )}
          <rect x="0" y="196" width="500" height="44" fill="#334155" />
          <rect x="220" y="132" width="56" height="64" fill="#1e293b" />
          <text x="248" y="222" fontFamily="Nunito,sans-serif" fontSize="11.5" fontWeight="400" textAnchor="middle" fill="#fff">
            Fixed Building
          </text>
          <text x="34" y="222" fontFamily="Nunito,sans-serif" fontSize="13" fontWeight="400" fill="#fde047">
            W → E
          </text>
          <g transform="translate(432,154)">
            <circle r="28" fill="#0f172a" stroke="#22d3ee" strokeWidth="2" />
            <path d="M0 0 L0 -26 A26 26 0 0 1 22 -14 Z" fill="rgba(34,211,238,0.45)" className="a-radar" />
          </g>
          <text x="395" y="34" fontFamily="Nunito,sans-serif" fontSize="13" fontWeight="400" textAnchor="middle" fill="#0f172a">
            {label}
          </text>
        </svg>
        <div style={{ fontSize: 12, fontWeight: 400, marginBottom: 4 }}>
          Cloud Cover: {cc}/8 ({label})
        </div>
        <input
          type="range"
          min={0}
          max={8}
          value={cc}
          onChange={(e) => onUpdateState((s) => ({ ...s, cloudCover: Number(e.target.value) }))}
          style={{ width: '90%' }}
        />
      </div>
    );
  }

  return (
    <div className="lab-svg-box">
      <svg viewBox="0 0 500 260">
        <rect width="500" height="260" rx="16" fill="#e0f2fe" />
        <circle cx="72" cy="56" r="30" fill="#f59e0b" className="a-glow" />
        <polygon points="278,195 375,86 480,195" fill="#64748b" />
        <polygon points="348,118 375,86 404,118" fill="#f8fafc" />
        <rect x="0" y="195" width="320" height="65" fill="#0284c7" />
        <path d="M-10 195 Q30 187 70 195 T150 195 T230 195 T310 195" fill="none" stroke="#bae6fd" strokeWidth="4" className="a-wave" />
        <path d="M90 190 Q78 164 90 140" fill="none" stroke="#0284c7" strokeWidth="3.5" className="a-vapor1" />
        <path d="M145 190 Q133 164 145 140" fill="none" stroke="#0284c7" strokeWidth="3.5" className="a-vapor2" />
        <ellipse cx="322" cy="58" rx="68" ry="26" fill="#475569" />
        <text x="322" y="62" fontFamily="Nunito,sans-serif" fontSize="12" fontWeight="400" textAnchor="middle" fill="#fff">
          Condensation
        </text>
        <line x1="296" y1="86" x2="290" y2="106" stroke="#0284c7" strokeWidth="3.5" className="a-rain1" />
        <line x1="336" y1="86" x2="330" y2="106" stroke="#0284c7" strokeWidth="3.5" className="a-rain2" />
        <text x="120" y="232" fontFamily="Nunito,sans-serif" fontSize="13" fontWeight="400" textAnchor="middle" fill="#fff">
          SEA → Evaporation
        </text>
        <text x="405" y="232" fontFamily="Nunito,sans-serif" fontSize="12.5" fontWeight="400" textAnchor="middle" fill="#0f172a">
          ← River
        </text>
      </svg>
    </div>
  );
};
