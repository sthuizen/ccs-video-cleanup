# Christ Church Video Cleanup

Prepare a full church-service recording into a sermon video and/or podcast audio: video adds a five-second introduction before the selected Bible reading and sermon; podcast audio starts directly with the clip, with cleaned mono audio and optional camera stabilization. A local browser interface lets you review the date, passage, title and cut points before creating the finished video.

**Choose the installer for your computer:** [Windows 10/11](https://github.com/sthuizen/ccs-video-cleanup/releases/tag/v1.4.0) or [Ubuntu/Debian](https://github.com/sthuizen/ccs-video-cleanup/releases/tag/v1.4.0). This repository preserves earlier versions too. Version 1.0.0 is a legacy archive.

## Separate Linux desktop app

[**Christ Church Sermon Desktop**](desktop/README.md) is a source preview for x86-64 Linux. Its Blood launcher opens the four-stage editor in your browser. Follow processing from the tray, play the latest video or podcast, and choose whether the app starts at login. It has its own user services, local port and saved-service library.

[Install and use the desktop app](desktop/README.md#install) · [See the interface](desktop/docs/workspace.png) · [Build and test notes](desktop/docs/DEVELOPMENT.md)

## Install on Windows 10 or 11

1. Download `ccs-video-cleanup_1.4.0_windows_x64_setup.exe` and its `.exe.sha256` checksum from the [Windows release](https://github.com/sthuizen/ccs-video-cleanup/releases/tag/v1.4.0).
2. To check the download, run `Get-FileHash .\ccs-video-cleanup_1.4.0_windows_x64_setup.exe -Algorithm SHA256` in PowerShell and compare it with the checksum file. Run the installer and follow the wizard. It installs for your user account and creates a branded desktop and Start menu shortcut.
3. Open **Christ Church Video Cleanup**. Keep the PC online and awake during the first setup. The browser shows progress and retry controls; no Python installation or AI account is needed. Approve the Microsoft C++ prerequisite prompt if it appears.
4. When the app opens, follow **Prepare a sermon** below.

The church logo is included for the church's requested use. This installer supports 64-bit Intel/AMD PCs, with 8 GB RAM recommended. It is currently unsigned, so Windows may show an unknown-publisher or SmartScreen prompt. See the [Windows guide](packaging/windows/README.md) for checksums, troubleshooting, dependencies, file locations and removal.

## Install on Ubuntu or Debian

Validated targets are **Ubuntu 24.04 LTS and Debian 13, amd64/x86-64**. Other distributions, release versions and ARM systems require separate validation. Ubuntu needs its `universe` repository enabled.

1. Open the [recommended release](https://github.com/sthuizen/ccs-video-cleanup/releases/tag/v1.4.0) and download the `.deb` and its `.deb.sha256` file into the same folder.
2. Open a terminal in that folder and run:

   ```bash
   sha256sum -c ccs-video-cleanup_1.4.0_amd64.deb.sha256
   sudo apt install ./ccs-video-cleanup_1.4.0_amd64.deb
   ccs-video-cleanup setup
   ```

3. Run setup as your normal desktop user. It downloads and checks the specialist tools and models; internet access is required. Allow several minutes and roughly 1–2 GB for those tools, plus system packages and video storage.
4. Open **Christ Church Video Cleanup** from your applications menu. The browser opens at `http://127.0.0.1:8765`.

The package uses APT for standard dependencies. Specialist AI packages, the YouTube downloader, Deno and the speech model are downloaded separately into your own user account. The church logo is excluded; an intro uses the church name as text unless you supply an authorized logo. See the [complete installation, migration and removal instructions](packaging/README.md).

## Current source and handover

The four-stage editor in this checkout is newer than the published installers.
The [desktop test record](desktop/docs/DEVELOPMENT.md) covers the new launcher,
tray, installer and shared editor. See the [interface flow](docs/INTERFACE_FLOW.md)
and [November baseline](docs/validation/source-2026-11-04.md) for background.
Version 1.4.0 remains the recommended tested installer; the existing 1.4.1 startup-control
candidate remains an unpublished draft. This source sync does not rebuild or promote it.

## Prepare a sermon

The current source interface follows four stages. Published installer guides may show earlier button labels.

1. **Choose service.** Use **New service** to paste the completed service’s YouTube URL, check resolutions and choose **Download and find the sermon**. Use **Saved services** to search by title, passage or date and reopen a job.
2. **Check clip.** Play near the proposed reading and ending. Use **Set start here** and **Set end here** to capture the current playback position, or edit the times directly. Check the cut points, date (DD/MM/YYYY), Bible passage and intro title, then choose **Confirm details and continue to audio**.
3. **Choose audio.** Listen to quiet and louder speech in **Balanced cleanup** (Default), **Natural voice** and **Stronger cleanup**. Continue with your preferred version. **Adjust this version** opens optional controls within this stage; recreate and listen to a test before continuing with an adjustment.
4. **Create & download.** Check the chosen audio, select video for YouTube, audio for Spotify, or both, then choose **Create**. When processing finishes, preview and download the finished files. Upload them manually to the appropriate platform.

The pinned navigation shows your current stage and which stages are available. Only one stage is shown at a time; use the navigation or Back buttons to revisit it. The stage heading explains the next action. Polling preserves unsaved controls and does not pull you back from a stage you are exploring. Saved-service management stays inside **Choose service → Open saved service → Manage storage**. Delete controls require two-stage confirmation. See [interface flow](docs/INTERFACE_FLOW.md) for the interaction rules.

Both desktop packages include a system tray icon. Closing the browser keeps processing running. Open the tray menu to inspect progress, reopen the app or choose **Quit and stop services**. Quitting active desktop work asks first. Windows may keep the icon in the hidden-icons overflow. Linux needs a desktop tray host and user systemd for the packaged tray.

Version 1.4.1 adds an optional **Start automatically at login** checkbox to the Linux and Windows tray menus, off by default. Clear the checkmark to disable it without stopping current work. Opening the app starts services for that session and preserves your login preference. On Linux, open the updated app once after upgrading to reset 1.4.0's implicit startup enablement. Windows login startup starts the tray and server without opening a browser. The [1.4.1 validation record](docs/validation/v1.4.1.md) lists completed checks and pending native Windows validation; its installers and updated guides are uploaded as a draft release. The recommended tested release remains 1.4.0.

There is no publishing or upload step. See the [operator guide](docs/USER_GUIDE.md) for review examples, file locations and CLI commands.

## What runs locally?

Speech recognition uses faster-whisper `small.en` on the CPU when usable English captions are unavailable. The app also checks short audio excerpts when captions omit reading or closing evidence, and uses a separately downloaded local DeepFilterNet3 model for speech cleanup. Slide reading uses RapidOCR. Passage matching and selection rules are conventional code; FFmpeg handles further audio filtering, constant playback gain and stabilization. **There are no cloud AI API calls, API keys or subscriptions.** Installation contacts dependency/model providers; YouTube processing contacts YouTube and may use locally read browser cookies. Cached local recordings and models support offline processing.

The app preserves the source and analysis evidence. It checks stereo phase before mixing so opposed channels do not cancel the voice. It asks for uncertain metadata instead of inventing an official title or treating an upload date as the service date. These checks improve reliability, but the operator still needs to check the result.

Version 1.4.0 adds guided audio comparisons and tuning, resolution selection, safe saved-service deletion, Linux and Windows tray control, and YouTube/Spotify exports. The Balanced preset retains the previously approved 20 dB suppression and -20 LUFS target; the chosen preset or adjustment is applied to both outputs. See [audio tuning](docs/AUDIO_TUNING.md), [detection evidence](docs/DETECTION_VALIDATION.md) and [release verification](docs/validation/v1.4.0.md). All speech recognition, OCR and enhancement run locally.

## Documentation

| You need to… | Read |
|---|---|
| Install, migrate, add a logo or uninstall | [Windows instructions](packaging/windows/README.md) or [Ubuntu/Debian instructions](packaging/README.md) |
| Illustrated step-by-step instructions | [Linux PDF](output/pdf/CCS-Video-Cleanup-Linux-Guide.pdf) or [Windows PDF](output/pdf/CCS-Video-Cleanup-Windows-Guide.pdf) |
| Prepare a service and correct uncertain information | [Operator guide](docs/USER_GUIDE.md) |
| Resolve setup, download, review or rendering problems | [Troubleshooting](docs/TROUBLESHOOTING.md) |
| Back up jobs, maintain tools or recover an installation | [Maintenance and recovery](docs/MAINTENANCE.md) |
| Understand the pipeline, caches and configuration | [Architecture](docs/ARCHITECTURE.md) |
| Change the app, test it or build a new package | [Development guide](docs/DEVELOPMENT.md) |
| Find earlier versions and understand archive provenance | [Version history](docs/VERSION_HISTORY.md) |
| Review dependency licences and branding restrictions | [Third-party components](packaging/THIRD_PARTY.md) and [rights](RIGHTS.md) |
| Maintain the original project-folder installation | [Original local installation](docs/LOCAL_INSTALL.md) |

## Versions and verification

| Version | Status | Packaging |
|---|---|---|
| `main` | Current source, unreleased | Four-stage workflow and explicit creation; see source verification above |
| 1.4.1 | Draft candidate; native Windows checks pending | Optional login startup; published installers unchanged |
| [1.4.0](https://github.com/sthuizen/ccs-video-cleanup/releases/tag/v1.4.0) | Recommended tested Linux and Windows | Audio review/tuning, tray, storage controls, YouTube and Spotify exports |
| [1.3.0](https://github.com/sthuizen/ccs-video-cleanup/releases/tag/v1.3.0) | Previous Linux and Windows | Approved hall audio; improved detection; player labels disabled |
| [1.2.0](https://github.com/sthuizen/ccs-video-cleanup/releases/tag/v1.2.0) | Windows edition | Branded x64 installer; automatic user setup |
| [1.1.0](https://github.com/sthuizen/ccs-video-cleanup/releases/tag/v1.1.0) | Previous Ubuntu/Debian release | Small application-only `.deb`; APT libraries and user setup |
| [1.0.0](https://github.com/sthuizen/ccs-video-cleanup/releases/tag/v1.0.0) | Legacy archive; redistribution review unfinished | Large bundled runtime; redistribution audit unfinished |

Version 1.2.0 was tested in actual Windows 10/11 KVM guests, including real OCR, offline speech inference, synthetic media rendering, 23 Python tests, four browser-interface checks and installation/update/uninstall data retention. See the [Windows validation record](docs/validation/v1.2.0.md) and [reproduction guide](docs/WINDOWS_TESTING.md) for exact scope and network limits.

Version 1.1.0 passed all 19 Python tests, a synthetic media render, real OCR, offline speech-model loading, repeat setup and web/API checks in isolated Ubuntu 24.04 and Debian 13 userspaces. Those tests shared the host kernel; graphical desktop login/autostart was not exercised. The [validation record](docs/validation/v1.1.0.json) identifies the exact tested installer. [Artifact checksums and byte sizes](docs/versions.json) distinguish original installers from future rebuilds.

Source code and documentation are tracked in Git. Installer binaries are release attachments. Service recordings, transcripts, cookies, user environments and models are excluded from the source repository. GitHub currently reports this source repository as public. No new open-source licence or branding permission is assigned by that visibility. Read [RIGHTS.md](RIGHTS.md) for the retained component and church-use restrictions. Draft releases still require maintainer access.
