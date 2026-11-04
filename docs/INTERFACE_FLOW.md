# Interface flow

The current source interface uses four stages:

| Stage | Main decision | Continue action |
| --- | --- | --- |
| 1. Choose service | Start a new YouTube service or open a saved service | Download and find the sermon |
| 2. Check clip | Confirm cut points, UK date, passage and intro title | Confirm details and continue to audio |
| 3. Choose audio | Listen to quiet and louder samples in three versions | Continue with the selected version |
| 4. Create & download | Confirm audio and choose video, podcast or both | Create, then preview and download |

## Attention and navigation

The compact header identifies the application. The pinned navigation marks the current stage, availability and completed decisions. A stage heading shows “Step X of 4”, the selected service, and one instruction about the next action. Only the current stage is visible. Moving between stages pauses media, moves keyboard focus to the new section and brings its context heading into view.

New and saved services are alternatives in stage 1. Storage management is inside the saved-service view. File type choices belong to stage 4. The listening cards show their samples and continuation actions before advanced sample timing and reference controls.

After confirming step 2, the interface immediately opens step 3 with a loading indicator. The preset cards remain hidden until sample creation is complete; old samples are hidden during regeneration too. The listening order is Balanced cleanup (Default), Natural voice, then Stronger cleanup.

Audio adjustment is an optional branch of stage 3, with a return to the three versions. Untested custom settings cannot be used. Choosing a version only opens export confirmation; creating files requires the separate final action. Completed files have prominent download links and a separate action for creating different files.

## State rules

Automatic analysis alone does not count as human clip review. Submitting clip details records that review. Unsaved clip changes mark stage 2 and disable later navigation and export creation until confirmed. Polling retains form controls and the explored stage; individual rendering substages do not keep redirecting the user.

Preparing a new service replaces the source form with an explanation and visible progress. During creation, progress remains visible and downloads appear on completion. A saved active status without a running worker is shown as interrupted, with saved files preserved and no live ETA. Reading that status does not rewrite the original job evidence.

## Validation

The Deno checks exercise the shipped form and workflow logic, including explicit export confirmation, review-first routing, optional adjustment, one visible stage, return paths, completed files, precision and UK dates. The Python suite covers media generation and the server, including interrupted-status projection. Firefox walkthroughs cover new/saved entry, review, audio, optional adjustment, export confirmation, completed downloads and clearing/reselecting a service. The walkthrough does not start a new full production export.
