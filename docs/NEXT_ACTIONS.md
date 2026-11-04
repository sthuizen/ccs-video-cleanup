# Next actions

Updated4November2026. Source and documentation sync is complete when remote verification
passes; see [current state](CURRENT_STATE.md).

1. Use the four-stage source interface and retain operator listening/review before Create.
   Verify any real finished output with validation.json and its intro before delivery.
2. Before a new installer release, choose a new version and rebuild platform installers
   and illustrated guides from the tested source; do not overwrite historical artifacts.
3. Complete native Windows install/upgrade/uninstall, tray/login startup and opt-out
   tests for the candidate. Earlier mocked-registry/Linux checks are not substitutes.
   Revalidate Ubuntu/Debian packaging and source hashes for the new package content.
4. Render and inspect every updated guide page when screenshots/labels change. Existing
   PDFs are preserved installer guides, not illustrations of the current four-stage source.
5. Update artifact sizes/hashes, source tag, validation and release notes together only
   after those checks. Keep1.4.0 recommended and1.4.1 draft until promotion is supported.
6. Back up jobs/media separately when no worker is writing. Never commit them or attach
   cookies, local models/environments or VM images to GitHub. Publishing finished church
   content remains a separate explicit user action.

No source-sync operation authorises restarting an active render or publishing a release.
