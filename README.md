<div align="center">

<img src=".github/icon.png" width="96" height="96" alt="Domain Age Detector">

# Domain Age Detector

**Instantly detect the age and tech stack of any website you visit.**

[![Chrome Web Store](https://img.shields.io/badge/Chrome_Web_Store-v2.0.0-0A84FF?style=for-the-badge&logo=googlechrome&logoColor=white)](https://chrome.google.com/webstore/)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge)](LICENSE)
[![Manifest V3](https://img.shields.io/badge/Manifest-V3-34d399?style=for-the-badge&logo=googlechrome&logoColor=white)]()
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?style=for-the-badge&logo=typescript&logoColor=white)]()

<br>

<img src=".github/screenshot-dark.png" width="520" alt="Domain Age Detector Screenshot">

</div>

---

## ✨ Features

- 🕐 **Domain Age** — See how old any website is with a beautiful animated ring display (years, months, days)
- 📋 **Registration Details** — View creation date, expiration date, last update, and registrar info
- 🔧 **Tech Stack Detection** — Discover frameworks, libraries, CMS, analytics tools, CDN, fonts, and more
- 🌙 **Dark & Light Themes** — Sleek premium UI with dark, light, and system theme support
- 🔒 **Privacy First** — Uses the open RDAP protocol, zero data collection
- ⚡ **Fast & Lightweight** — Minimal permissions, instant results

## 📸 Preview

<div align="center">
<img src=".github/banner.png" width="700" alt="Domain Age Detector Banner">
</div>

## 🚀 Installation

### From Chrome Web Store

1. Visit the [Chrome Web Store page](https://chrome.google.com/webstore/) *(link available after approval)*
2. Click **"Add to Chrome"**
3. Done! Click the extension icon on any website

### From Source (Developer Mode)

```bash
# Clone the repository
git clone https://github.com/suvashsenchuri/domain-age-detector.git
cd domain-age-detector

# Install dependencies
bun install

# Build the extension
bun run build.ts

# Load in Chrome:
# 1. Go to chrome://extensions
# 2. Enable "Developer mode" (top-right toggle)
# 3. Click "Load unpacked"
# 4. Select the `dist` folder
```

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| **Language** | TypeScript 5 |
| **Build Tool** | [Bun](https://bun.sh) |
| **Extension API** | Chrome Manifest V3 |
| **Domain Data** | [RDAP](https://about.rdap.org/) (Registration Data Access Protocol) |
| **Styling** | Vanilla CSS with CSS Custom Properties |
| **Fonts** | [Inter](https://rsms.me/inter/) (Google Fonts) |

## 📁 Project Structure

```
domain-age-detector/
├── src/
│   ├── popup.html          # Extension popup UI
│   ├── popup.css           # Styles (dark/light/system themes)
│   ├── popup.ts            # Popup logic & rendering
│   ├── background.ts       # Service worker (RDAP lookups)
│   ├── detector.ts         # Tech stack detection (injected into pages)
│   ├── detector-globals.ts # Global variable detection patterns
│   └── types.ts            # TypeScript interfaces
├── public/
│   ├── manifest.json       # Chrome extension manifest (MV3)
│   └── icons/              # Extension icons (16, 48, 128)
├── store-assets/           # Chrome Web Store promotional images
├── build.ts                # Build script
├── package.json
└── tsconfig.json
```

## 🔧 Development

### Prerequisites

- [Bun](https://bun.sh) (v1.0+)

### Commands

```bash
# Install dependencies
bun install

# Build for production
bun run build.ts

# The compiled extension is output to `dist/`
```

### Loading in Chrome

1. Run `bun run build.ts`
2. Open `chrome://extensions`
3. Enable **Developer mode**
4. Click **Load unpacked** → select the `dist` folder
5. Make changes → re-run build → click the refresh button on the extension card

## 🔐 Privacy

Domain Age Detector respects your privacy:

- **No data collection** — We don't collect, store, or transmit any personal data
- **No analytics** — No tracking scripts or telemetry
- **No account required** — Works entirely locally
- **Minimal permissions** — Only `activeTab`, `tabs`, `scripting`, `storage`
- **Open protocol** — Domain data is fetched via [RDAP](https://about.rdap.org/), an open standard maintained by IANA

### Permission Details

| Permission | Why It's Needed |
|---|---|
| `activeTab` | Access the current tab's URL to detect its domain |
| `tabs` | Query the active tab for URL information |
| `scripting` | Inject the tech stack detector into web pages |
| `storage` | Save your theme preference (dark/light/system) |
| `host_permissions` (rdap.org) | Fetch domain registration data from RDAP servers |

## 📄 License

This project is licensed under the [MIT License](LICENSE).

---

<div align="center">

**[⭐ Star this repo](https://github.com/suvashsenchuri/domain-age-detector)** if you find it useful!

Made with ❤️ using TypeScript & Bun

</div>
