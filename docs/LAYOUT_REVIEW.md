# Layout verification — 20 December 2026

## Automated checks

- `npm ci --ignore-scripts --no-audit --no-fund`: completed using the existing package lock.
- `npm run build`: passed (Vite 8.2.2).
- `npm test`: 96 passed, 0 failed.
- Compared final source with the saved v9 baseline: only three existing frontend files changed and three new Our Work files added. No baseline source files were removed. No API/server/shared module changed for this correction.

## Browser checks

Chrome review used the production build. Responsive iframe frames were tested at 360, 390, 768, 1024 and 1440px. The main desktop tab was 1348px wide. A vertical scrollbar reduces the document width within each iframe by 15px.

- No horizontal document overflow at the tested sizes.
- No horizontal overflow in measured hero, industries, problem grid, service text, Our Work, concept text, process, FAQ, contact or footer containers.
- All three service cards remain 245px wide in layout before the existing mobile scale. Each card footer ends at the same internal card baseline (0px bottom gap); numbers remain 01, 02, 03.
- Checked visible service text and card footer alignment on desktop.
- Verified Our Work precedes Concepts and both appear in the footer navigation.
- Verified actual PR Learning Lab screenshot loads and Visit Website points to https://prlearninglab.com/.
- Visually checked Our Work on a phone-sized screen and in desktop light/dark themes.
- Mobile contact input widths and submit button align at the measured narrow viewport.
- Mobile menu opened and selecting Our Work closed it.
- FAQ expanded correctly.
- Service card keyboard ArrowRight moved it by 24px; Escape reset it to 0px.

## Limits

This is verified source and a local browser preview, not a deployment. No live email was sent, no AI-provider request was made, and no production owner-account action was performed. Provider/database environment settings must remain configured in the existing deployment. Zoom at 200% was not separately tested. No claim is made that every possible device/browser combination is free of layout defects.

The public live CSS matched the saved v9 baseline except the six additional existing Instagram contact style rules. The original repository commit predates the saved animated v9 version; the full repository source was compared and retained.
