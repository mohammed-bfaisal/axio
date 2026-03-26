import type { Mapping, RawRow, Frame, Settings } from '../types';
import { DEFAULT_PALETTE } from './colors';

export function detectColumns(rows: RawRow[]): Mapping | null {
  const first = rows[0];
  if (!first) return null;
  const keys = Object.keys(first);
  const lower = keys.map((k) => k.toLowerCase());

  const find = (patterns: string[]) => {
    const index = lower.findIndex((k) => patterns.some((p) => k.includes(p)));
    return index >= 0 ? keys[index] : '';
  };

  const time = find(['date', 'year', 'month', 'time', 'period']) || keys[0] || '';
  const label = find(['label', 'name', 'category', 'company', 'country', 'series']) || keys[1] || keys[0] || '';

  const numericKey = keys.find((key) =>
    rows.some((row) => {
      const raw = row[key];
      const n = Number(String(raw ?? '').replace(/,/g, ''));
      return Number.isFinite(n);
    }),
  );

  const value = find(['value', 'amount', 'score', 'population', 'sales']) || numericKey || keys[2] || '';
  const color = find(['color', 'colour']);

  return { time, label, value, color };
}

export function normalizeFrames(rows: RawRow[], mapping: Mapping, settings: Settings): Frame[] {
  const grouped = new Map<string, Array<{ label: string; value: number; color?: string }>>();
  rows.forEach((row) => {
    const time = String(row[mapping.time] ?? '').trim();
    const label = String(row[mapping.label] ?? '').trim();
    const rawValue = row[mapping.value];
    const value = Number(String(rawValue ?? '').replace(/,/g, '').trim());
    if (!time || !label || !Number.isFinite(value)) return;
    const color = mapping.color ? String(row[mapping.color] ?? '').trim() : undefined;
    if (!grouped.has(time)) grouped.set(time, []);
    grouped.get(time)!.push({ label, value, color });
  });

  const times = Array.from(grouped.keys()).sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  return times.map((time) => {
    const items = (grouped.get(time) || [])
      .sort((a, b) => b.value - a.value || a.label.localeCompare(b.label))
      .slice(0, settings.topN)
      .map((item, index) => ({
        label: item.label,
        value: item.value,
        color: item.color || colorFromLabel(item.label),
        rank: index + 1,
      }));
    return { time, items };
  });
}

export function colorFromLabel(label: string): string {
  let hash = 0;
  for (let i = 0; i < label.length; i += 1) hash = (hash << 5) - hash + label.charCodeAt(i);
  return DEFAULT_PALETTE[Math.abs(hash) % DEFAULT_PALETTE.length];
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function aspectSize(aspectRatio: Settings['aspectRatio']) {
  if (aspectRatio === '1:1') return { width: 1080, height: 1080 };
  if (aspectRatio === '9:16') return { width: 1080, height: 1920 };
  return { width: 1920, height: 1080 };
}

export function formatValue(value: number, prefix = '', suffix = '') {
  return `${prefix}${new Intl.NumberFormat().format(Math.round(value))}${suffix}`;
}

export function interpolateFrame(frames: Frame[], progress: number): Frame {
  if (frames.length === 0) return { time: '', items: [] };
  if (frames.length === 1) return frames[0];

  const clamped = clamp(progress, 0, 1);
  const segments = frames.length - 1;
  const scaled = clamped * segments;
  const index = Math.min(Math.floor(scaled), frames.length - 2);
  const localT = scaled - index;
  const a = frames[index];
  const b = frames[index + 1];

  const labels = new Set([...a.items.map((i) => i.label), ...b.items.map((i) => i.label)]);
  const mapA = new Map(a.items.map((i) => [i.label, i]));
  const mapB = new Map(b.items.map((i) => [i.label, i]));

  const items = Array.from(labels)
    .map((label) => {
      const ia = mapA.get(label);
      const ib = mapB.get(label);
      const valueA = ia?.value ?? 0;
      const valueB = ib?.value ?? 0;
      return {
        label,
        value: valueA + (valueB - valueA) * localT,
        color: ib?.color || ia?.color || colorFromLabel(label),
        rank: 0,
      };
    })
    .sort((x, y) => y.value - x.value || x.label.localeCompare(y.label));

  items.forEach((item, idx) => {
    item.rank = idx + 1;
  });

  return {
    time: localT < 0.5 ? a.time : b.time,
    items,
  };
}

export function readFileAsDataURL(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
