KAOSTWINS | DEAD FREQUENCY | BLACKGLASS WEBSITE UPDATE
7 December 2026

INSTALLATION (Windows / GitHub Desktop)
1. Extract this ZIP into a NEW folder outside your repository.
2. In GitHub Desktop, select KAOSTWINS/KAOSxTWINS, branch main.
   Fetch/Pull origin and make sure there are no outstanding changes.
3. Double-click INSTALL_BLACKGLASS.cmd in the extracted folder.
   Paste your local repository root path (Repository > Show in Explorer).
   The installer checks the remote, branch, sync status and homepage patch.
4. Review the changes in GitHub Desktop. Expected: new dead-frequency/
   folder and a small addition to root index.html. No other pages should change.
5. Commit to main: Add Dead Frequency Blackglass companion
6. Push origin. Check https://kaostwins.github.io/KAOSxTWINS/dead-frequency/
   after GitHub Pages deploys.

MANUAL ALTERNATIVE
Copy only dead-frequency/ into the repository root. From a Git terminal
in the repository root, run git apply --check with the full path to the
included kaostwins-home-card.patch, then git apply with that same path.
Do not replace the entire root index.html or copy this installer into the repo.

NOTES
This is the latest integrated Second Shift source from Business Gage's
creator handoff. The existing five gated After Dark portraits are included;
new review-stage portraits and superseded artwork remain private. The
raw lorebook, creator handoff, production masters and standalone preview
are intentionally excluded. No database changes. Progress is local only.
The age and spoiler gates are not authentication; static assets are publicly
reachable by URL. Publish only if you accept that visibility.
Dreamjourney botUrl is still null in dead-frequency/data.json because the
verified creation URL has not been supplied. The internal induction still works.
If a check fails, stop rather than overwrite or force-push anything.

The supplied 32 collectible thumbnail artworks are wired into the earned-card
gallery; locked cards retain their existing placeholder and acquisition clue.
JavaScript syntax, JSON, archive integrity and the homepage patch fixture
were checked. Browser smoke test was blocked by the environment; the original
handoff includes prior browser QA. Windows installer not executed here.
