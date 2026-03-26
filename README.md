<p align="center">
<img src="https://img.shields.io/badge/Axio-v1.0.0-blueviolet?style=for-the-badge" />
<img src="https://img.shields.io/badge/React_18-TypeScript-blue?style=for-the-badge&logo=react" />
<img src="https://img.shields.io/badge/License-MIT-green?style=for-the-badge" />
<img src="https://img.shields.io/badge/PRs-Welcome-ff69b4?style=for-the-badge" />
</p>

<h1 align="center">⚡ Axio </h1>
<p align="center"><b>Open-source animated bar chart race builder — runs entirely in your browser.</b></p>
<p align="center">
No server. No signup. No watermark. Just drop your data and hit play.
</p>

---

## ✨ What it does

Axio turns any CSV or Excel file into a smooth, animated **bar chart race** — the kind you see on YouTube with millions of views. Everything runs **100% client-side**, so your data never leaves your machine.

| Feature | Status |
|---|---|
| CSV & Excel (.xlsx/.xls) import | ✅ |
| Auto-detect column mapping | ✅ |
| Animated bar race preview | ✅ |
| AMOLED dark mode + Light mode | ✅ |
| Title, subtitle, logo customisation | ✅ |
| Top N bars, FPS, speed controls | ✅ |
| Value prefix/suffix formatting | ✅ |
| Save & load project as JSON | ✅ |
| In-browser WebM video export | ✅ |
| MP4 export *(coming soon)* | 🔜 |

---

## 🚀 Quick Start

```bash
git clone https://github.com/mohammed-bfaisal/axio.git
cd axio
npm install
npm run dev
```

Open `http://localhost:5173` and you're racing. 🏁

---

## 🎬 How it works

1. **Import** — drop a CSV or Excel file (or use the built-in demo data)
2. **Map** — tell ChartForge which columns are *time*, *label*, and *value*
3. **Customize** — tweak title, colors, FPS, top N, logo, and theme
4. **Export** — record a WebM video directly from your browser

### Expected data shape

```
Year,  Company,   Value
2019,  Apple,     980
2019,  Microsoft, 880
2020,  Apple,     1250
...
```

One row per **time period + category + value**. Optional `Color` column supported.

---

## 🛠 Tech Stack

- **React 18** + **TypeScript**
- **Vite** for lightning-fast dev/build
- **PapaParse** for CSV parsing
- **SheetJS (xlsx)** for Excel parsing
- **MediaRecorder API** for in-browser video export
- Zero backend. Zero dependencies on paid services.

---

## 🗺 Roadmap

- [ ] MP4 export via `ffmpeg.wasm`
- [ ] More chart types (line race, pie race)
- [ ] Custom font picker
- [ ] Share chart via URL (encoded state)
- [ ] Dark/light theme presets gallery

Want to contribute? PRs are very welcome — see below.

---

## 🤝 Contributing

```bash
# Work off the dev branch
git checkout dev
git checkout -b feature/your-feature-name

# Make your changes, then open a PR into dev
```

Please keep PRs focused and include a short description of what changed and why.

---

## 📄 License

MIT — free to use, fork, and build on.

---

<p align="center">If this saved you time, a ⭐ on GitHub goes a long way. Thank you!</p>
