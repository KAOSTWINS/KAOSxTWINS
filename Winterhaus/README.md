# Winterhaus companion site | KAOSTWINS

A standalone static website made from the curated Website Assets pack. No private lorebook, original archive or Discord stickers are published by this build.

## Install
Copy the entire `Winterhaus/` directory into the desired GitHub Pages publishing root (or place its contents in the existing Winterhaus directory). Preserve relative asset paths and filename case. Serve via HTTP; opening index.html directly may block JSON loading. For local development run `python -m http.server 8000` from the parent directory and open `/Winterhaus/`.

## Before publishing
1. Set `playUrl` in `content.json` to the verified Season’s Cheatings DreamJourney listing URL. Both play links are disabled until it is set.
2. Link to `Winterhaus/` from the existing KAOSTWINS navigation/card if appropriate.
3. On the published path, test the envelope and four RSVPs, four keepsakes, five room buttons and hotspots in day/night modes, four timeline ribbons, four allegations, place-card turn, gallery dismissal and both Play buttons. Check mobile viewport and reduced-motion mode. The browser environment used for this build blocked local HTTP and file navigation, so full visual and interaction validation is still required.

## Files
- `index.html`, `site.css`, `site.js`: page and interactions
- `content.json`: supplied story copy and live listing link
- `assets.json`: supplied asset manifest
- `theme.css`: supplied palette and component styles
- `assets/`: curated runtime art only

Validation performed: JavaScript syntax, JSON parsing, 81 asset manifest paths and file existence. All supplied assets and copy retained. Room labels and short transitional captions added for navigation. No external libraries or network services required beyond the optional DreamJourney link.
