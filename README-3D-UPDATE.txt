TradeScrap 3D Hero Update

This version keeps the existing TradeScrap purple / indigo / cyan / navy palette and existing app functionality.

Updated:
- src/App.tsx: redesigned the right side of the dashboard hero into a 3D-style network globe with orbit rings, nodes, particles, and floating match cards.
- src/index.css: added the supporting 3D/glow animations and responsive styles.

The existing stats, workflow, recent matches, navigation, and page logic are preserved.

To run:
1. Open this folder in VS Code.
2. Open Terminal in the project folder.
3. Run: npm install
4. Run: npm run dev

Note: node_modules is intentionally not included in this ZIP. The source passes TypeScript checking (npx tsc -b). A full Vite build could not be completed in this Linux packaging environment because the supplied macOS native rolldown binding is not usable here; this does not indicate a TypeScript/JSX error.
