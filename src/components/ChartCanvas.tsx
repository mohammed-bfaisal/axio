import { useEffect, useMemo, useRef } from 'react';
import type { Frame, Settings } from '../types';
import { aspectSize, formatValue, interpolateFrame } from '../lib/utils';

type Props = {
  frames: Frame[];
  settings: Settings;
  playing: boolean;
  exportProgress?: number | null;
};

export function drawFrameToCanvas(
  ctx: CanvasRenderingContext2D,
  frame: Frame,
  settings: Settings,
  width: number,
  height: number,
) {
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = settings.background;
  ctx.fillRect(0, 0, width, height);

  const padX = width * 0.08;
  const padTop = height * 0.13;
  const headerGap = height * 0.08;
  const chartTop = padTop + headerGap;
  const chartHeight = height - chartTop - height * 0.08;
  const maxBars = Math.max(1, Math.min(settings.topN, frame.items.length));
  const rowH = chartHeight / Math.max(1, maxBars);
  const barHeight = rowH * 0.72;
  const maxValue = Math.max(1, ...frame.items.slice(0, settings.topN).map((i) => i.value));

  ctx.fillStyle = settings.text;
  ctx.font = `700 ${Math.round(height * 0.043)}px Inter, Arial, sans-serif`;
  ctx.fillText(settings.title || 'Untitled Chart', padX, padTop);
  ctx.globalAlpha = 0.8;
  ctx.font = `400 ${Math.round(height * 0.022)}px Inter, Arial, sans-serif`;
  ctx.fillText(settings.subtitle || 'Animated chart race', padX, padTop + height * 0.04);
  ctx.globalAlpha = 1;

  ctx.textAlign = 'right';
  ctx.font = `700 ${Math.round(height * 0.1)}px Inter, Arial, sans-serif`;
  ctx.globalAlpha = settings.themeMode === 'amoled' ? 0.08 : 0.09;
  ctx.fillText(frame.time, width - padX, height - height * 0.08);
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';

  if (settings.showGrid) {
    ctx.strokeStyle = settings.themeMode === 'amoled' ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.08)';
    ctx.lineWidth = 1;
    for (let i = 1; i <= 4; i += 1) {
      const x = padX + (width - padX * 2) * (i / 4);
      ctx.beginPath();
      ctx.moveTo(x, chartTop - 8);
      ctx.lineTo(x, height - height * 0.08);
      ctx.stroke();
    }
  }

  frame.items.slice(0, settings.topN).forEach((item, index) => {
    const y = chartTop + index * rowH;
    const barWidth = ((width - padX * 2) * item.value) / maxValue;

    ctx.fillStyle = item.color;
    roundRect(ctx, padX, y, Math.max(8, barWidth), barHeight, 16, true, false);

    ctx.fillStyle = settings.text;
    ctx.font = `600 ${Math.round(height * 0.022)}px Inter, Arial, sans-serif`;
    ctx.fillText(item.label, padX + 16, y + barHeight * 0.62);

    if (settings.showValues) {
      ctx.textAlign = 'right';
      ctx.font = `700 ${Math.round(height * 0.02)}px Inter, Arial, sans-serif`;
      ctx.fillText(formatValue(item.value, settings.valuePrefix, settings.valueSuffix), padX + Math.max(80, barWidth) - 14, y + barHeight * 0.62);
      ctx.textAlign = 'left';
    }
  });

  if (settings.logoDataUrl) {
    const img = new Image();
    img.src = settings.logoDataUrl;
    img.onload = () => {
      const logoW = width * 0.08;
      const ratio = img.width / img.height || 1;
      ctx.drawImage(img, width - padX - logoW, padTop - height * 0.03, logoW, logoW / ratio);
    };
  }
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
  fill: boolean,
  stroke: boolean,
) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + width, y, x + width, y + height, r);
  ctx.arcTo(x + width, y + height, x, y + height, r);
  ctx.arcTo(x, y + height, x, y, r);
  ctx.arcTo(x, y, x + width, y, r);
  ctx.closePath();
  if (fill) ctx.fill();
  if (stroke) ctx.stroke();
}

export default function ChartCanvas({ frames, settings, playing, exportProgress }: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rafRef = useRef<number>();
  const startRef = useRef<number>();
  const size = useMemo(() => aspectSize(settings.aspectRatio), [settings.aspectRatio]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const render = (progress: number) => {
      const frame = interpolateFrame(frames, progress);
      drawFrameToCanvas(ctx, frame, settings, size.width, size.height);
    };

    if (!playing) {
      render(exportProgress ?? 0);
      return;
    }

    const totalDuration = Math.max(1, frames.length - 1) * settings.secondsPerStep * 1000;
    const loop = (ts: number) => {
      if (startRef.current == null) startRef.current = ts;
      const elapsed = ts - startRef.current;
      const progress = (elapsed % totalDuration) / totalDuration;
      render(progress);
      rafRef.current = requestAnimationFrame(loop);
    };

    rafRef.current = requestAnimationFrame(loop);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      startRef.current = undefined;
    };
  }, [frames, settings, playing, exportProgress, size.height, size.width]);

  return (
    <div className="canvas-shell">
      <canvas ref={canvasRef} width={size.width} height={size.height} className="preview-canvas" />
    </div>
  );
}
