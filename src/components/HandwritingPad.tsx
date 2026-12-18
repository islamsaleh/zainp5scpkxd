import React, { useEffect, useRef, useState } from 'react';

const PEN_COLORS = ['#1b2540', '#7c4dff', '#e11d48', '#0284c7'];

export const HandwritingPad: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const strokesRef = useRef<{ color: string; width: number; pts: { x: number; y: number }[] }[]>([]);
  const activeStrokeRef = useRef<{ color: string; width: number; pts: { x: number; y: number }[] } | null>(null);
  const [penColor, setPenColor] = useState(PEN_COLORS[0]);

  const redraw = () => {
    const cv = canvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext('2d');
    if (!ctx) return;
    const dpr = window.devicePixelRatio || 1;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cv.clientWidth, cv.clientHeight);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const s of strokesRef.current) {
      if (s.pts.length === 0) continue;
      ctx.strokeStyle = s.color;
      ctx.lineWidth = s.width;
      ctx.beginPath();
      ctx.moveTo(s.pts[0].x, s.pts[0].y);
      for (let i = 1; i < s.pts.length; i++) {
        ctx.lineTo(s.pts[i].x, s.pts[i].y);
      }
      ctx.stroke();
    }
  };

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      const w = cv.clientWidth || 320;
      const h = cv.clientHeight || 135;
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      redraw();
    };
    resize();
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, []);

  const getPt = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const onDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const pt = getPt(e);
    const stroke = { color: penColor, width: 3, pts: [pt, { x: pt.x + 0.1, y: pt.y + 0.1 }] };
    activeStrokeRef.current = stroke;
    strokesRef.current.push(stroke);
    redraw();
  };

  const onMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!activeStrokeRef.current) return;
    activeStrokeRef.current.pts.push(getPt(e));
    redraw();
  };

  const onUp = () => {
    activeStrokeRef.current = null;
  };

  return (
    <div className="hw-wrap">
      <div className="hw-bar">
        <span>✏️ Write or draw with finger / stylus</span>
        <div className="hw-tools">
          {PEN_COLORS.map((c) => (
            <button
              key={c}
              type="button"
              className={`hw-dot ${penColor === c ? 'active' : ''}`}
              style={{ background: c }}
              onClick={() => setPenColor(c)}
              aria-label={`Pen color ${c}`}
            />
          ))}
          <button
            type="button"
            className="hw-btn"
            onClick={() => {
              strokesRef.current.pop();
              redraw();
            }}
          >
            Undo
          </button>
          <button
            type="button"
            className="hw-btn"
            onClick={() => {
              strokesRef.current = [];
              redraw();
            }}
          >
            Clear
          </button>
        </div>
      </div>
      <canvas
        ref={canvasRef}
        className="hw-canvas"
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
      />
    </div>
  );
};
