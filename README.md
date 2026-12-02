# Glyph games

Puzzle games of bright cut-out tiles. Plain HTML and JavaScript, no dependencies, built for phones and desktop browsers.

**Play:** https://tvidas.github.io/GlyphFall/

## Glyphfall
A falling-block puzzle game.

- **Classic** – clear full lines.
- **Bonus** – lines with lots of one color or one glyph score extra; 2×2 mega tiles pay big.
- **Pop** – lines clear, and 8+ touching tiles of one color pop and cascade into chains.

**Touch:** drag sideways to move · tap to rotate · drag down to soft drop · flick down to hard drop · swipe up (or tap HOLD) to hold. Optional on-screen buttons in the menu.
**Keyboard:** ←/→ move · ↑/X rotate · Z rotate back · ↓ soft drop · ↓↓ or Space hard drop · C/Shift hold · P pause · M sound.

## Glyphshift
Swipe along a row or column to push a new tile in from the edge. Three or more touching tiles of one color merge, and the glyph steps up: slot → dot → diamond → flower → star. Merging stars bursts their row and column. Pushing into a full line shoves a tile off the board — three strikes and the game is over. Levels win strikes back and add colors.

**Touch:** swipe along a row or column.
**Keyboard:** point at a line with the mouse (or move with W/A/S/D), push with the arrow keys · P pause · M sound.

## Files
- `index.html` – game picker
- `glyphfall.html`, `glyphshift.html` – the games
- `glyph.js` – shared tiles, sounds and background

## Run locally
Serve the folder (for example `python3 -m http.server`) and open it in a browser.

## License
[MIT](LICENSE)
