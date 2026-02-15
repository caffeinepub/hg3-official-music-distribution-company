# Specification

## Summary
**Goal:** Build the core HG3 Music Distribution app flow: authenticate with Internet Identity, create/manage per-user releases, upload media, render a static-image + audio video via ffmpeg.wasm, and upload to YouTube via OAuth2, all within a consistent HG3 visual theme.

**Planned changes:**
- Add Internet Identity authentication UX (sign in/sign out) with persistent session and route protection for release features.
- Implement a single-actor Motoko backend with per-user release data models and APIs to create, list, view, and delete releases (no release date required; no approval states).
- Build frontend pages: releases dashboard, create-release form, and release detail page showing metadata, artwork/audio, conversion status, and YouTube upload status.
- Add artwork + audio upload, persistence, and replacement per release, with basic file-type validation in the UI.
- Implement in-browser ffmpeg.wasm conversion from artwork + audio to a playable video, with progress, error handling, preview, and persistence of the generated video for the release.
- Add YouTube settings UI (API key, OAuth client ID/secret, redirect URI), OAuth connect flow, and programmatic upload of the generated video with progress and success/failure reporting.
- Persist and display per-release YouTube distribution status (including stored YouTube video ID/URL when uploaded) across refreshes.
- Add a “Manual distribution links” section with outbound links to Audiomack, SoundCloud, and Bandcamp upload pages (no automated uploads).
- Apply a coherent HG3 visual theme across all pages and add generated static brand assets (logo + favicon) used in the UI and browser tab.

**User-visible outcome:** Users can sign in with Internet Identity, create releases with metadata, upload/replace artwork and audio, generate a video from them in the browser, connect a YouTube account via OAuth2, upload the generated video to YouTube, and see persistent per-release statuses and links—along with manual upload links for other platforms.
