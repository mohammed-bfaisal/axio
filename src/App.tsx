import type { CSSProperties } from 'react';
import { useEffect, useMemo, useState } from 'react';
import ChartCanvas, { drawFrameToCanvas } from './components/ChartCanvas';
import FileImport from './components/FileImport';
import MappingPanel from './components/MappingPanel';
import SettingsPanel from './components/SettingsPanel';
import { AMOLED_THEME, DEFAULT_PALETTE, LIGHT_THEME } from './lib/colors';
import { aspectSize, detectColumns, interpolateFrame, normalizeFrames, readFileAsDataURL } from './lib/utils';
import type { Mapping, ProjectFile, RawRow, Settings } from './types';

const starterCsv = `Year,Company,Value
2019,Apple,980
2019,Microsoft,880
2019,Amazon,760
2019,Google,690
2020,Apple,1250
2020,Microsoft,1180
2020,Amazon,1100
2020,Google,920
2021,Apple,1800
2021,Microsoft,1650
2021,Amazon,1500
2021,Google,1390
2022,Apple,2100
2022,Microsoft,1980
2022,Amazon,1560
2022,Google,1490
2023,Apple,2450
2023,Microsoft,2300
2023,Amazon,1730
2023,Google,1680
2024,Apple,2650
2024,Microsoft,2570
2024,Amazon,1890
2024,Google,1820`;

function parseStarter(): RawRow[] {
  const [head, ...lines] = starterCsv.split('\n');
  const headers = head.split(',');
  return lines.map((line) => {
    const values = line.split(',');
    return Object.fromEntries(headers.map((h, i) => [h, values[i]]));
  });
}

const defaultSettings = (): Settings => ({
  title: 'Market Cap Race',
  subtitle: 'Open-source chart race builder',
  topN: 10,
  fps: 30,
  secondsPerStep: 1.6,
  aspectRatio: '16:9',
  themeMode: 'amoled',
  background: AMOLED_THEME.background,
  card: AMOLED_THEME.card,
  text: AMOLED_THEME.text,
  accent: AMOLED_THEME.accent,
  barPalette: DEFAULT_PALETTE,
  showValues: true,
  showGrid: true,
  valuePrefix: '$',
  valueSuffix: 'B',
});

export default function App() {
  const [rawRows, setRawRows] = useState<RawRow[]>(parseStarter());
  const [fileName, setFileName] = useState<string>('starter-demo.csv');
  const [mapping, setMapping] = useState<Mapping>(() => detectColumns(parseStarter()) || { time: '', label: '', value: '' });
  const [settings, setSettings] = useState<Settings>(defaultSettings);
  const [playing, setPlaying] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState<number | null>(null);

  useEffect(() => {
    const theme = settings.themeMode === 'amoled' ? AMOLED_THEME : LIGHT_THEME;
    setSettings((prev) => ({ ...prev, ...theme }));
  }, [settings.themeMode]);

  const columns = useMemo(() => Object.keys(rawRows[0] || {}), [rawRows]);
  const frames = useMemo(() => normalizeFrames(rawRows, mapping, settings), [rawRows, mapping, settings]);
  const currentTheme = settings.themeMode === 'amoled' ? AMOLED_THEME : LIGHT_THEME;

  const applyData = (rows: RawRow[], name?: string) => {
    setRawRows(rows);
    setFileName(name || 'dataset');
    const guessed = detectColumns(rows);
    if (guessed) setMapping(guessed);
  };

  const handleProjectExport = () => {
    const project: ProjectFile = { version: 1, rawRows, mapping, settings, fileName };
    downloadBlob(new Blob([JSON.stringify(project, null, 2)], { type: 'application/json' }), 'chartforge-project.json');
  };

  const handleProjectImport = async (file: File) => {
    const text = await file.text();
    const project = JSON.parse(text) as ProjectFile;
    setRawRows(project.rawRows || []);
    setMapping(project.mapping);
    setSettings(project.settings);
    setFileName(project.fileName || file.name);
  };

  const exportWebM = async () => {
    if (!frames.length) return;
    setPlaying(false);
    setExporting(true);
    const size = aspectSize(settings.aspectRatio);
    const canvas = document.createElement('canvas');
    canvas.width = size.width;
    canvas.height = size.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      setExporting(false);
      return;
    }

    const chunks: BlobPart[] = [];
    const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9') ? 'video/webm;codecs=vp9' : 'video/webm';
    const stream = canvas.captureStream(settings.fps);
    const recorder = new MediaRecorder(stream, { mimeType });
    recorder.ondataavailable = (e) => e.data.size && chunks.push(e.data);

    const totalFrames = Math.max(1, Math.round((frames.length - 1) * settings.secondsPerStep * settings.fps));
    recorder.start();
    for (let i = 0; i <= totalFrames; i += 1) {
      const progress = i / totalFrames;
      const frame = interpolateFrame(frames, progress);
      drawFrameToCanvas(ctx, frame, settings, size.width, size.height);
      setExportProgress(progress);
      await wait(1000 / settings.fps);
    }

    await new Promise<void>((resolve) => {
      recorder.onstop = () => resolve();
      recorder.stop();
    });
    downloadBlob(new Blob(chunks, { type: mimeType }), 'chartforge-export.webm');
    setExportProgress(null);
    setExporting(false);
    setPlaying(true);
  };

  return (
    <div className="app" style={{ '--bg': settings.background, '--card': settings.card, '--text': settings.text, '--accent': settings.accent } as CSSProperties}>
      <header className="hero">
        <div>
          <div className="eyebrow">OPEN SOURCE · NO PAYWALL · AMOLED FIRST</div>
          <h1>ChartForge Pro</h1>
          <p>Upload your data, map columns, preview the animation, then export a working chart race video.</p>
        </div>
        <div className="hero-actions">
          <button className="primary" onClick={() => setPlaying((v) => !v)}>{playing ? 'Pause' : 'Play'}</button>
          <button className="secondary" onClick={exportWebM} disabled={exporting || frames.length < 2}>{exporting ? 'Exporting…' : 'Export WebM'}</button>
          <button className="secondary" onClick={handleProjectExport}>Save Project</button>
          <label className="secondary file-btn">
            Load Project
            <input hidden type="file" accept="application/json" onChange={(e) => e.target.files?.[0] && void handleProjectImport(e.target.files[0])} />
          </label>
        </div>
      </header>

      <main className="layout">
        <section className="sidebar">
          <FileImport onData={applyData} />
          <MappingPanel columns={columns} mapping={mapping} onChange={setMapping} />
          <SettingsPanel
            settings={settings}
            onChange={setSettings}
            onLogoUpload={(file) => readFileAsDataURL(file).then((url) => setSettings((prev) => ({ ...prev, logoDataUrl: url })))}
          />
          <div className="panel">
            <div className="panel-title">Project</div>
            <div className="meta-list">
              <div><span>Dataset</span><strong>{fileName}</strong></div>
              <div><span>Rows</span><strong>{rawRows.length}</strong></div>
              <div><span>Frames</span><strong>{frames.length}</strong></div>
              <div><span>Mode</span><strong>{settings.themeMode === 'amoled' ? 'AMOLED' : 'White'}</strong></div>
            </div>
          </div>
        </section>

        <section className="preview-section">
          <div className="preview-topbar">
            <div>
              <div className="mini-title">Live Preview</div>
              <div className="mini-sub">Commercial-style chart race builder, rebuilt as an open source base.</div>
            </div>
            {exportProgress != null && (
              <div className="export-badge">Export {Math.round(exportProgress * 100)}%</div>
            )}
          </div>
          <ChartCanvas frames={frames} settings={settings} playing={playing} exportProgress={exportProgress} />
          <div className="tips" style={{ background: currentTheme.card }}>
            <div>Tip: For clean animation, keep one row per time + category combination.</div>
            <div>Tip: WebM export works fully in-browser. For MP4, add ffmpeg.wasm or a backend encoder later.</div>
          </div>
        </section>
      </main>
    </div>
  );
}

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function downloadBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}
