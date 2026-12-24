# Profile README

`README.md` is generated. Do not edit it by hand: change the registry and rebuild.

## How it works

Every number on the page is generated at build time. Nothing is hand-typed, so nothing
can go stale. Sources, in order of authority:

1. The GitHub REST API: public repository count, the public repository list (the
   collapsed index), latest release of every repo.
2. The apps site's `data/apps.json`: launch dates for web apps, last-resort fallback.
3. `data/apps.json` in this repo: the app registry, the only human-maintained facts.
4. `data/privacy.json`: one verified privacy line per app id.
5. `data/profile.json`: site URL, GitHub link, contact address, and `hiddenRepos`,
   the names of public repositories to leave out of the repository index. The index
   then says how many are not shown.

Anything that cannot be verified renders as UNKNOWN. It is never guessed and never
silently dropped. A release older than 60 days is tagged dormant, not deleted.

## The registry

`data/apps.json` holds one entry per shipped app. Human-maintained fields only:

| Field | Meaning |
|---|---|
| `id` | App id, matching the site's page slug |
| `name` | Display name |
| `repo` | `owner/repo`, used for the Releases API and code links |
| `kind` | `download` or `web` |
| `demo` | Live demo URL, or null |
| `page` | Optional link for the app name, for an app with no page on the apps site |
| `description` | One line, shown in the detail table |
| `platform` | Short platform line for the ledger |
| `privacyClass` | `LOCAL`, `KEYS`, or `PUBLIC`, matching the repo README |
| `telemetry` | False unless the app has a telemetry endpoint |
| `flagship` | Optional, at most one app |
| `showroom` | Optional object with a unique positive integer `order` and descriptive `alt` text |
| `demoCaption` | Optional short invitation for a web demo. Defaults to the app description. |
| `order` | Tie-break for equal release dates |

Everything else (versions, dates, gaps, repo count, LIVE/UNKNOWN) is derived.

## Software showroom

The opening grid follows `showroom.order` even when new releases reorder the
ledger. Each image links to its app's repository. For a new feature, commit
`assets/showroom/<id>.png` alongside the registry entry. The build checks that
the image exists before calling any APIs. Removing `showroom` from an app
leaves its ledger and privacy entries intact.

The PNGs are static 1200 × 1032 covers displayed at up to 400 × 344 px.
The inner view is 368 × 208 display pixels. Use high-density captures or
typeset examples from real output. Check each cover at 400 and 278 px
wide before publishing. Keep versions and dates out of the captions.
Include the same information in the alt text.

Sources for the first four covers

- Kureksistant pairs its keyboard shortcut with a typeset `bin/kurek-ask`
  prompt. The example shows typed input before submission.
- Browser for Linux uses the native `src/TabStrip.qml` and `src/TabSwitcher.qml`
  components rendered offscreen at 4× with two sample wiki tabs.
- Cascade uses a compact arrangement of the document tabs and export controls
  with an excerpt from `AGENTS.md` compiled locally from
  `tests/fixtures/tauri-break-timer.json`.
- Scratch Pad uses the app's offscreen screenshot mode at 3× with a sample
  Markdown checklist in a temporary home directory.

The first three paths are relative to the corresponding app repositories.
Both demos use the ledger's availability checks. A failed check keeps the
description and shows UNKNOWN without a launch link.

## Build

```bash
npm run build
```

`npm test` runs the self-check: SVG edge cases (empty data, UNKNOWN gaps, a widened
chart window) in both palettes, palette purity, and the Markdown layer (escaping of
untrusted repository text, the repository index's UNKNOWN and count-mismatch states).

Offline, or to preview a date:

```bash
NOW=2026-12-01T06:00:00Z npm run build
```

Fully offline, with the releases and repo count served from a fixture (shape:
`{ "repos": 71, "latest": { "owner/repo": { "tag", "at", "url" } | null }, "index": [ { "name", "url", "description", "language", "fork", "archived" } ] }`;
without `index` the build refuses to publish unless `ALLOW_UNKNOWN=1` is set, and the
repository index then renders as UNKNOWN):

```bash
RELEASES_FILE=fixture.json APPS_FILE=../nodaysidle-apps/data/apps.json npm run build
```

The build refuses to publish when every version is UNKNOWN, the repository count
failed, or the repository list failed three attempts in a row: sources are down, so CI fails and commits nothing. Use `ALLOW_UNKNOWN=1`
for a degraded local preview.

## Light and dark

Every SVG is written twice: `assets/<name>.svg` (dark palette) and
`assets/<name>-light.svg` (light palette). The README picks one with `<picture>` and
`prefers-color-scheme`; the dark file is the `<img>` fallback because it carries its
own background.

## Automation

`.github/workflows/daily-refresh.yml` rebuilds daily at 04:00 UTC and just after the
17:30 Europe/Ljubljana launch slot, and on pushes that change the data or the script.
It commits only when the output changed, and never when the build refused.

## Contracts

The `contracts/` folder holds the Cascade chain for this redesign: IDEA, PRD, ARD,
TRD, TASKS and AGENTS.md. Agents implement the remaining pull requests from there.
