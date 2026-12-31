# Christ Church Sermon Desktop

**0.1.0 preview · Linux x86-64 · Source install**

Turn a recorded service into a sermon video or a podcast. Open the app from your desktop, check the reading and cut points, compare speech samples, then choose which files to create. You can close the browser while the job runs and follow it from the tray.

![Service selection with four review stages and resolution controls](docs/workspace.png)

The Blood launcher starts two user services. One runs the Python media workflow on [localhost port 8876](http://127.0.0.1:8876). The other provides a GTK tray menu. The editor opens in your default browser. Speech recognition, slide reading, audio cleanup and rendering run on your computer.

| | Sermon Desktop | Existing Video Cleanup |
|---|---|---|
| Entry point | Christ Church Sermon Desktop | [Original installers](../README.md) |
| Local port | 8876 | 8765 |
| Service name | ccs-sermon-desktop | ccs-video-cleanup or packaged equivalent |
| Jobs | Separate per-user library | Existing library stays in place |

## Install

Use a normal Linux desktop account with systemd user services, a graphical session and an AppIndicator-compatible tray. The preview targets Omarchy on x86-64. Windows users should use the [existing installer](../packaging/windows/README.md).

You need the following tools on your PATH.

- [Blood 0.0.25](https://github.com/anomalyco/blood) and its compiler toolchain, plus [uv](https://github.com/astral-sh/uv).
- System Python 3 with PyGObject and GTK 3, Ayatana AppIndicator 3, fontconfig, FFmpeg with libvidstab and libx264, ffprobe, curl, libnotify, GLib utilities, xdg-utils and desktop-file-utils.

From the repository root, run these commands without sudo.

```sh
python3 desktop/install.py --check
python3 desktop/install.py
```

The first command checks dependencies. The second builds the launcher, prepares Python 3.12, installs Deno with yt-dlp, downloads the speech tools and model, then registers the menu entry. Keep the computer online during setup. Allow several GB for tools and additional space for the recording and exports. If setup stops, correct the reported dependency and rerun the installer.

**Already using a local preview on port 8876?** Quit it first. Only one instance can listen there. Installation leaves that preview's services, jobs and credentials alone. Keep using the earlier installation to access its library. Copying a job directory alone can invalidate saved file paths.

## Prepare a service

1. Open **Christ Church Sermon Desktop** in the application launcher. On Omarchy, press Super + Space and search for “Sermon”.
2. Paste a completed YouTube service link. Press Enter to check resolutions, then start preparation. Use **Saved services** to return by title, date or passage.
3. Check both ends in the player. **Set start here** and **Set end here** capture the playhead. Confirm the date, passage and title before continuing. If no official title is available, use an approved descriptive title.
4. Compare the quiet and louder samples in each audio preset. Check that soft words remain audible and the voice sounds natural.
5. Select video, podcast or both. Choose **Create**, preview the result, then download. Video adds a five-second intro. Podcast audio begins directly with the clip. Publishing is manual.

**One continuous selection per job.** If a hymn separates two sections of a talk, check the proposed boundaries carefully. The editor cannot remove a middle section or join separate ranges. Review any unresolved cut points before creating media.

## Tray controls

Click the orange cross or right-click it, depending on your panel. The menu shows the running task, available progress and estimated time. It can reopen the editor, show the saved-services folder, play the latest completed video or podcast, and reveal its folder. Playback uses your system's default media applications.

**Start automatically at login** is off by default. Enabling it starts the services without opening a browser. **Quit and stop services** warns if processing is active. Closing just the browser leaves the job running.

## Maintenance

Files live in `~/.local/share/ccs-sermon-desktop/`. Back up the `jobs/` directory while idle. Keep logs, service metadata, recordings, browser data and exports private. Only use recordings you have permission to process.

To check startup without opening a browser, inspect status or read recent logs, run the following.

```sh
~/.local/share/ccs-sermon-desktop/.tools/bin/ccs-sermon-desktop --check
systemctl --user status ccs-sermon-desktop{,-tray}.service
journalctl --user -u ccs-sermon-desktop.service -u ccs-sermon-desktop-tray.service -n 50
```

If the tray is missing, check that the desktop panel supports StatusNotifierItem and that the tray service is running. If port 8876 is occupied, quit the conflicting app and relaunch. If an export is missing, check the selected destinations and current review in the editor.

**Update** by quitting from the tray, updating the checkout and rerunning the installer. The installer refreshes the code and dependencies in place. Keep the source checkout available for maintenance.

**Remove** by quitting from the tray and running `python3 desktop/install.py --uninstall`. This disables login startup and removes both units and the application menu entry. It keeps the runtime, settings, models and recordings. Only remove the data directory yourself after checking your backups.

See [development and verification](docs/DEVELOPMENT.md), [third-party components](../packaging/THIRD_PARTY.md) and [rights](../RIGHTS.md). This preview distributes source only. Install external tools under their respective terms. No church logo, recordings or prebuilt toolchain is included.
