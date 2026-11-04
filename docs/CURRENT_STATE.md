# Current source and release state

Updated4November2026. Read with [next actions](NEXT_ACTIONS.md).

## Current source

The local download, caption-verification and UK-date improvements were already committed
in2beb37d. The latest saved source adds a four-stage interface: Choose service, Check
clip, Choose audio, Create & download. Optional tuning belongs to audio; choosing audio
does not render until the final Create action. Sample requests show immediate loading,
retain it while work runs, hide old samples and return errors to clip review. Unsaved
clip changes gate creation. Abandoned active statuses display Interrupted without
rewriting saved job evidence. Source/evidence caches and production work are preserved.

## Verification

80 Python tests and ten Deno harnesses pass. See [source verification](validation/source-2026-11-04.md)
and [flow rules](INTERFACE_FLOW.md). This sync did not repeat native install tests,
restart services or start a production export. Earlier walkthrough/installer evidence
remains dated evidence, not a claim of new Windows validation.

## Release boundary

Recommended tested installers:1.4.0. Existing1.4.1 startup-control candidate is an
unpublished draft, with native Windows validation pending. Latest source changes are
not in those preserved installer bytes or illustrated PDF screenshots. No new release,
version tag, installer rebuild or artifact replacement is part of this sync.

## Repository and data

GitHub reports this repository public; sync preserves that setting. Current documentation
now reflects it. No new application licence or branding permission assigned. Historical
release records retain their original privacy/rights context; RIGHTS.md explains current
visibility. Local jobs, recordings/transcripts, cookies, models/environments and logo
stay excluded. GitHub source sync is not a backup of private service media.
