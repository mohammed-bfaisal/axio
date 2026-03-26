import type { Settings } from '../types';

type Props = {
  settings: Settings;
  onChange: (next: Settings) => void;
  onLogoUpload: (file: File) => void;
};

export default function SettingsPanel({ settings, onChange, onLogoUpload }: Props) {
  const set = <K extends keyof Settings>(key: K, value: Settings[K]) => onChange({ ...settings, [key]: value });

  return (
    <div className="panel stack-gap">
      <div className="panel-title">Style & Playback</div>
      <label className="field">
        <span>Title</span>
        <input value={settings.title} onChange={(e) => set('title', e.target.value)} />
      </label>
      <label className="field">
        <span>Subtitle</span>
        <input value={settings.subtitle} onChange={(e) => set('subtitle', e.target.value)} />
      </label>
      <div className="grid-two">
        <label className="field">
          <span>Top N</span>
          <input type="number" min={3} max={20} value={settings.topN} onChange={(e) => set('topN', Number(e.target.value))} />
        </label>
        <label className="field">
          <span>FPS</span>
          <input type="number" min={12} max={60} value={settings.fps} onChange={(e) => set('fps', Number(e.target.value))} />
        </label>
        <label className="field">
          <span>Seconds / Step</span>
          <input type="number" min={0.3} step={0.1} max={8} value={settings.secondsPerStep} onChange={(e) => set('secondsPerStep', Number(e.target.value))} />
        </label>
        <label className="field">
          <span>Aspect Ratio</span>
          <select value={settings.aspectRatio} onChange={(e) => set('aspectRatio', e.target.value as Settings['aspectRatio'])}>
            <option value="16:9">16:9</option>
            <option value="1:1">1:1</option>
            <option value="9:16">9:16</option>
          </select>
        </label>
      </div>
      <div className="grid-two">
        <label className="field">
          <span>Value Prefix</span>
          <input value={settings.valuePrefix} onChange={(e) => set('valuePrefix', e.target.value)} />
        </label>
        <label className="field">
          <span>Value Suffix</span>
          <input value={settings.valueSuffix} onChange={(e) => set('valueSuffix', e.target.value)} />
        </label>
      </div>
      <div className="grid-two toggle-grid">
        <button className={`chip ${settings.themeMode === 'amoled' ? 'active' : ''}`} onClick={() => set('themeMode', 'amoled')}>
          AMOLED
        </button>
        <button className={`chip ${settings.themeMode === 'light' ? 'active' : ''}`} onClick={() => set('themeMode', 'light')}>
          White
        </button>
        <button className={`chip ${settings.showValues ? 'active' : ''}`} onClick={() => set('showValues', !settings.showValues)}>
          Values
        </button>
        <button className={`chip ${settings.showGrid ? 'active' : ''}`} onClick={() => set('showGrid', !settings.showGrid)}>
          Grid
        </button>
      </div>
      <div className="grid-two">
        <label className="field">
          <span>Background</span>
          <input type="color" value={settings.background} onChange={(e) => set('background', e.target.value)} />
        </label>
        <label className="field">
          <span>Accent</span>
          <input type="color" value={settings.accent} onChange={(e) => set('accent', e.target.value)} />
        </label>
      </div>
      <label className="field">
        <span>Logo</span>
        <input type="file" accept="image/*" onChange={(e) => e.target.files?.[0] && onLogoUpload(e.target.files[0])} />
      </label>
    </div>
  );
}
