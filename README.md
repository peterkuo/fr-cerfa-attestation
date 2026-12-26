# Attestation sur l'honneur — French Sworn Statement (FR)

Generates clean, print-ready French **Attestation sur l'honneur** and **Attestation d'hébergement** documents locally in your browser with zero personal data upload.

- **Region scope**: France (`FR`, Category A region-locked administrative format)
- **UI languages (Beta)**: French (`fr`) and English (`en`), falling back to English for other browser locales
- **Status**: `v001 · Beta`

## Features

- Two French administrative document modes:
  - **Attestation sur l'honneur** (with quick templates for *Vie commune*, *Attestation de domicile*, and *Perte de document*)
  - **Attestation d'hébergement** (includes *« à titre gratuit »* clause and a checklist of supporting documents)
- Real-time A4 print-ready letter preview formatted with Article 441-7 of the French *Code pénal* notice and Service-Public.fr wording (2026)
- One-click **Print / PDF**, **Copy text**, **Share**, **Sample** fill, and **Clear** with 4.5-second **Undo**
- 100% local `localStorage` draft persistence — zero servers, zero tracking of personal entries, works offline and as a single portable HTML file

## Disclaimer

This tool generates indicative draft documents locally for convenience and does not constitute official legal advice. Always verify required wording and supporting documents with the receiving French administration (*Service-Public.fr*, *Code pénal* art. 441-7).

## Page views

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/fr-cerfa-attestation/`. The request uses a fixed title and a random cache buster. It excludes URL parameters, fragments, user input, and actions. Local previews, offline launches, and downloaded files skip counting.

## Updates and offline use

Browser tabs check for a new release each time you open or reload the page. An installed app keeps a separate copy. Use **? → Check for updates and install** in the installed app to upgrade it.

To keep a version, download its offline HTML via **Ctrl+S**, **⌘S**, or **? → Download offline HTML**.

## Development

Use Node.js 22.15+ or 24+ and Git from the project root:

```sh
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
