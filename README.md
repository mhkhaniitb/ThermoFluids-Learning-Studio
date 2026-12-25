# ThermoFluids Learning Studio — public platform release 0.2

A unified, static GitHub Pages platform for engineering concept games and virtual laboratories. No build step, database or account is needed to use the site.

## Initial setup (GitHub web interface)
The V0.2 patch is for an existing V0.1 repository. It contains replacement landing pages and this README only; follow the patch instructions, not a new repository setup.
1. Create a **public** repository named `ThermoFluids-Learning-Studio`, with a README. Do not add a license until you decide on reuse permissions.
2. Extract the starter ZIP. Open the extracted directory that contains index.html. In the repository select Add file → Upload files, then drag all the extracted files **and folders** into the upload area. Preserve the folder structure. Do not upload the outer ZIP itself. Include .nojekyll; if missing, create a blank file named .nojekyll in the repository root.
3. Commit the files to main. If the README already exists, the starter README may replace it.
4. Settings → Pages → Build and deployment → Deploy from a branch → main → /(root) → Save.
5. After the initial Pages deployment succeeds, open the address shown under Settings → Pages. If the owner is mhkhaniitb, the expected address is https://mhkhaniitb.github.io/ThermoFluids-Learning-Studio/.
6. Retain your existing Heat-Transfer-Games repository as a backup. Moving the game to this new URL may create a separate browser storage origin/path context; export/import existing progress if needed.

## Catalogue workflow
- Keep permanent IDs and released HTML filenames stable. Use order (10, 20, 30, …) for teaching sequence; ties are sorted by ID.
- Use the separately supplied, self-contained Studio Manager offline HTML utility. Download the current games.json from your repository (or development branch), open the offline utility, then import it. Do not upload the offline utility to the public repository.
- Filter subject/category, edit descriptions/versions/status, add entries, move up/down, export games.json. The offline utility validates identifiers and relative paths, and keeps available entries’ existing paths read-only. It never connects to GitHub or automatically publishes changes.
- Upload new HTML games in the appropriate category folder. Optional SCORM archives live in the subject's scorm folder (create it as needed). In the manager, set the repository-relative paths and version, then set the entry to available only after checking the file. Export and upload games.json to the root. The site automatically reads it; no catalogue HTML edits are needed.
- Planned entries have no working link until released. Keep IDs even if the catalogue order changes. Do not delete entries merely to reorder.
- For subsequent changes create a development branch from main, commit changes there, preview locally, then open a pull request into main. A GitHub Pages site configured to main does not automatically preview the development branch.

## Testing locally
Double-click index.html to open the shell; use the file-picker on each catalogue page to load games.json when file:// fetch is blocked. Better: from this directory run `python -m http.server 8000`, then open http://localhost:8000. The standalone HT-G01 HTML remains offline-capable.

## V0.2 public platform separation
The student site no longer links to the catalogue manager. Delete the obsolete public files catalogue-manager.html and shared/manager.js from the development branch before merging V0.2 into main. This is a presentation/administration change only: retain the existing games.json, shared catalogue scripts, themes, game files and SCORM archives.

## Starter content
- Heat Transfer: HT-G01 The Insulation Paradox, user-approved interface V0.4, HTML and SCORM packages migrated byte-for-byte.
- Planned: HT-G02 Fin Designer, HT-G03 Beat the Clock, HT-G04 Boundary Layer Explorer.
- HT-VL01 Composite Wall: in development, intentionally not published as playable until approved.
- Fluid Mechanics and Thermodynamics: empty categories ready for future releases.
- All four appearance themes retained; shared design tokens in shared/design. See ACCESSIBILITY.md.
- `python tools/check_accessibility.py` verifies selected palette contrast pairs; `node tools/check_preview.cjs` checks the HT-G01 geometry preview. `python tools/sync_design.py` re-embeds the shared design in compatible standalone games and SCORM packages. Run with a clean working tree and review the diff.
- Full browser visual, assistive technology and Moodle testing remain necessary before formal accessibility or LMS claims.
