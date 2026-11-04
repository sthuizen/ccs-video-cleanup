# Available versions and archive provenance

[Home](../README.md) · [Artifact manifest](versions.json)

This archive was established on 6 October 2026. There was no pre-existing Git history in the workspace. It initially preserved two versioned installers and their source snapshots and now includes subsequent releases; it does not invent a commit history for earlier unversioned edits.

## Current main source - 4 November 2026, not packaged

Adds the four-stage interface, explicit export confirmation, human-review state,
immediate sample-request loading/failure recovery and interrupted-worker status.
Includes local download/transcription/UK-date work already saved in2beb37d. Current
source passes80 Python tests and ten Deno harnesses. See [validation](validation/source-2026-11-04.md),
[current state](CURRENT_STATE.md) and [next actions](NEXT_ACTIONS.md). Existing installer
bytes/tags are unchanged;1.4.0 remains the recommended tested installer and1.4.1 stays draft.

GitHub currently reports the repository as public. Historical private-release wording
below records its original archive context; it does not describe today's visibility
or assign an open-source/branding licence. See [rights](../RIGHTS.md).

## 1.4.1 - optional login startup (release candidate)

Adds **Start automatically at login** to the Linux and Windows tray dropdowns, off by default. Linux launch/setup stops implicitly enabling units, and the first upgraded tray launch resets legacy enablement. Windows uses an opt-in per-user registry entry with browser-free background launch; updates preserve it and uninstall removes it. Includes updated installers and illustrated guides. [Validation and remaining Windows checks](validation/v1.4.1.md) accompany the draft release. Version 1.4.0 remains the recommended tested release until native Windows validation is complete.

## 1.4.0 - audio review, podcasts and desktop trays

Current Linux/Windows release. Adds three quiet/loud audio comparisons, guided tuning and preset reset; highest-by-default resolution selection; a pinned workflow and progress bar; explicit saved-service selection on launch; confirmed per-service and master Trash/Recycle Bin deletion; Linux and Windows tray status and shutdown; YouTube video and Spotify-compatible MP3 outputs, individually or together. Includes illustrated PDF guides in both installers and release assets. See [release verification](validation/v1.4.0.md).

## 1.3.0 - approved hall audio and detection

Previous Linux/Windows release. Added verified local DeepFilterNet3 cleanup, improved caption/passage/boundary checks and removal of inferred player chapter labels. Its original artifacts and [verification evidence](validation/v1.3.0.md) are preserved unchanged.

## 1.2.0 — Windows church edition

- Windows 10/11 x64 installer built on Linux with NSIS and an isolated embedded Python runtime.
- Church-authorized logo in the app, desktop/Start menu icon and video intro.
- Automatic first-run dependency/model setup with progress, hash checks and retry/checkpoint recovery.
- Direct, publisher-checked Microsoft runtime installation when needed; specialist processing binaries are downloaded separately.
- Cross-platform processing locks, Windows fonts, UTF-8 metadata/paths and direct Python-module downloader invocation.
- Duplicate launch reconnects; update/uninstall refuse active processing; uninstall preserves user data.
- Windows guide, included quick start and build/verification sources retained for maintenance.

Windows 1.2.0 adds a platform edition; Ubuntu/Debian users continue using the preserved 1.1.0 installer. Historical release files remain unchanged. See [Windows validation](validation/v1.2.0.md).

## 1.1.0 — earlier application-only package

- Source-only amd64 `.deb`, with the public-domain Bible asset.
- Standard Python/media dependencies installed through APT.
- Specialist AI/downloader/Deno dependencies and speech model installed separately by the normal user.
- No third-party binaries, model files or church logo embedded in the package.
- First-run checks, protected system-library versions, dependency inventory/notices and a successful setup marker.
- Text branding fallback and authorized optional logo import.
- Validated in Ubuntu 24.04 and Debian 13 isolated userspaces; see [the exact artifact record](validation/v1.1.0.json).

The `v1.1.0` tag records source and the expanded archive documentation. The preserved `.deb` was built before that documentation expansion; source archives may contain additional documentation. Its original bytes and validation checksum have been retained.

## 1.0.0 — legacy bundled prototype

The original installer bundled a Python environment, media/downloader tools, recognition models and the church logo. It was originally retained as a private historical reference; the current repository and its published prerelease are public. It is large and its redistribution audit is unfinished: native-library/FFmpeg source and notice obligations and branding permissions were not fully established. It is not the recommended install or a cleared public release.

The `v1.0.0` snapshot recovers `ccs/`, Bible assets and the packaging builder/instructions directly from the original `.deb`. Supporting wrappers, requirements, setup script and tests are retained from the surviving workspace because their earlier standalone history was unavailable. The tag is a recovered snapshot, not a claim that every supporting file existed in exactly that form at original build time. The packaged Python application is the authoritative historical source; the original installer is the authoritative binary artifact. Rebuilding this snapshot is not guaranteed to reproduce that installer bit for bit.

## Original project installation

The original locally installed workflow remains documented in [LOCAL_INSTALL.md](LOCAL_INSTALL.md), and its wrappers/setup script remain in current source. It is an installation mode, not an invented third release. Jobs, models, downloaded tools and the church logo remain private local data, not source attachments.

## Future work

Use a new version number for each release with changed installer content. Preserve source tags, installer files, checksum sidecars and validation evidence together. `main` can continue changing without altering historical release files. The source repository is deliberately not marked read-only/archived because further work is expected.
