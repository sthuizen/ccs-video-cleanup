# Building and checking Sermon Desktop

[Installation and usage](../README.md) · [Media pipeline](../../docs/ARCHITECTURE.md) · [Contribution guide](../../CONTRIBUTING.md)

## What ships together

The desktop entry runs the compiled [Blood launcher](../launcher/main.blood). It starts the two [systemd user units](../linux), asks the loopback server for its app and instance identifiers, and opens the default browser only after both match. A failed check produces a desktop notification. The launcher's `--check` mode starts the services and checks the server without opening a tab.

The server uses the shared [Python application](../../ccs) and four-stage HTML editor. The [tray](../../tools/tray.py) polls `/api/tray` every four seconds and uses the latest finished job's destination settings and validation reports for playback shortcuts. Stopping the desktop tray alone leaves the worker running. Use the tray's quit action to stop both services.

The [installer](../install.py) copies application modules, the tray, the cross icon, Bible data and documentation into the user installation. It prepares an independent virtual environment and speech model. Keep the installer, launcher, unit names, health identifier and port in sync. The desktop installer assumes the default Linux user data and systemd unit locations.

## Test from a checkout

The following commands assume a configured source environment as described in the [development guide](../../docs/DEVELOPMENT.md). Run them from the repository root. Use an empty data directory when experimenting with jobs.

```bash
python3 desktop/install.py --check
(cd desktop/launcher && blood test && blood check && blood lint && blood build)
.venv/bin/python -m unittest discover -s tests -v
for test in tests/*.js; do deno run --allow-read "$test" || exit 1; done
```

## Preview verification · 31 December 2026

| Check | Result |
|---|---|
| Blood 0.0.25 | Two tests passed. Check, lint and native build succeeded. |
| Python | 84 tests passed, including synthetic media, tray filtering, preserving saved jobs and scoped removal. |
| Browser logic | All 11 Deno harnesses passed. |
| Staged Linux install | Built and updated in a temporary home on Omarchy x86-64 using cached speech assets. Validated the menu file and both units with the staged home substituted. |
| Live smoke test | The staged server answered health, jobs and tray requests on a temporary port. Its tray registered alongside the earlier local preview. The staged library was empty and the original exports remained available. |

The earlier local prototype was also checked through its launcher, tray quit and restart, and real-service video and podcast downloads. A split talk required an external edit. The separately named package has not had a clean-machine install, reboot test, or a new full-length service render. Removal tests mock systemd. No Windows or Debian installer was built as part of this preview.

## Before tagging a desktop release

- Test a first install on a clean desktop and a subsequent upgrade with an existing library.
- Launch from the application menu, toggle login startup, log out and back in, then check idle quit and the active-job warning.
- Run a permitted service through both exports. Inspect the intro, speech, final cut, preview, validation reports and tray playback.
- Check removal preserves saved jobs and leaves any original Video Cleanup installation usable.
- Review dependency notices before distributing binaries. Keep user data, downloads, models and local environments out of Git.
