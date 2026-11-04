# Maintenance and recovery

[Home](../README.md) · [Installation and migration](../packaging/README.md)

## Storage and backup

The package defaults to `${XDG_DATA_HOME:-$HOME/.local/share}/ccs-video-cleanup`. The original app stores jobs in its project directory. The GitHub repository is an archive of application versions, **not a backup of your services or job data**.

Back up the complete `jobs/` directory while no job is writing to it. This retains sources, evidence, manual corrections and outputs. For local-file jobs, also back up the original media path recorded in `source-path.json`; it may be outside the job folder. Back up your authorized `assets/` directory separately. Model caches and `venv/` are replaceable downloads; `setup.json` alone is not an installation or a backup.

Example package backup after processing finishes:

```bash
backup_data="${XDG_DATA_HOME:-$HOME/.local/share}/ccs-video-cleanup"
tar -czf "$HOME/ccs-jobs-backup-$(date +%F).tar.gz" -C "$backup_data" jobs
```

Keep the backup on another disk as appropriate. Check that it can be listed/restored. Do not commit it to Git. Jobs can take many gigabytes; archive or remove a whole completed job only after you have checked and backed up the required media. Do not remove caches inside an active job.

## Routine updates

Use APT's normal update mechanism for system packages. YouTube support changes more frequently than the app:

```bash
ccs-video-cleanup setup --update-downloader
```

The update refreshes yt-dlp/Deno and their inventory without replacing speech models. The AI versions are deliberately selected by the application setup. Review and test changes rather than upgrading every pip package indiscriminately or replacing APT-provided NumPy/Pillow/SciPy/PyAV/OpenCV with wheels.

A newer app `.deb` can be installed with `sudo apt install ./PACKAGE.deb`. Finish active processing and use the tray to stop the packaged server and tray before switching versions; run setup afterward. Record the installer checksum and retain the previous known-good installer. The historical 1.0 archive is not the recommended rollback target: it uses a different bundled runtime. Prefer a tested application-only version.

## Recovery on a new machine

1. Install the recommended release and complete normal-user setup.
2. Finish/stop any processing on the destination.
3. Restore job folders to the destination's `jobs/` directory and import an authorized logo with `setup --logo` if desired.
4. Restore referenced local media and update paths if they moved. Do not assume old absolute paths work on a new computer.
5. Reopen the app and inspect a restored job and its finished output. Re-render only when required.

For migration from the project installation, follow the [service-switching instructions](../packaging/README.md). The old project's jobs and model cache are left intact. Only one default web server can own port 8765.

## Keep the GitHub archive useful

`main` holds current source and documentation. Tags preserve published source snapshots; Releases preserve original installers and checksum files. Do not overwrite an existing release installer with a rebuild under the same filename. Bump the version, test it, update `docs/versions.json` and attach new validation evidence. Keep a clone plus downloaded release assets for an independent offline archive: `git clone` alone does not download installer attachments.

The source repository is currently public. Keep job media, transcripts, cookies,
credentials, model caches and local environments excluded; use a separate private backup
for those files. Published release assets are separately accessible. Drafts remain
maintainer-only. Visibility does not assign additional rights: see [RIGHTS.md](../RIGHTS.md).
Current source/release differences and remaining work are in [current state](CURRENT_STATE.md)
and [next actions](NEXT_ACTIONS.md).

## Windows data and recovery

Use **Video files and evidence** in the Start menu to open `%LOCALAPPDATA%\CCSVideoCleanup`. Back up `jobs`, manual corrections and any original videos referenced outside that folder. Installed application files live separately in `%LOCALAPPDATA%\Programs\CCSVideoCleanup` by default.

Finish processing before running a newer installer or uninstalling. The installer refuses to interrupt a held processing lock. The tray can stop active desktop work after explicit confirmation; unfinished output may need recreating. Uninstall keeps data, models and downloaded tools. Reinstall the same version and reopen the shortcut to reuse completed setup. To reclaim retained data, first make a verified backup, then remove the data folder manually after uninstalling.

Dependency pins change only through a new tested release. First-run notices and `setup.json` record installed versions. A changed lock triggers private dependency refresh while retaining jobs/models. Use the setup log and retry button for recoverable setup failures. See the [Windows guide](../packaging/windows/README.md).
