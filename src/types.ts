export type RawRow = Record<string, string | number | null | undefined>;

export type Mapping = {
  time: string;
  label: string;
  value: string;
  color?: string;
};

export type ThemeMode = 'amoled' | 'light';

export type Settings = {
  title: string;
  subtitle: string;
  topN: number;
  fps: number;
  secondsPerStep: number;
  aspectRatio: '16:9' | '1:1' | '9:16';
  themeMode: ThemeMode;
  background: string;
  card: string;
  text: string;
  accent: string;
  barPalette: string[];
  showValues: boolean;
  showGrid: boolean;
  valuePrefix: string;
  valueSuffix: string;
  logoDataUrl?: string;
};

export type FrameDatum = {
  label: string;
  value: number;
  color: string;
  rank: number;
};

export type Frame = {
  time: string;
  items: FrameDatum[];
};

export type ProjectFile = {
  version: 1;
  rawRows: RawRow[];
  mapping: Mapping;
  settings: Settings;
  fileName?: string;
};
