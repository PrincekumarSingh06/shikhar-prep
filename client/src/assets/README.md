# Image assets

Two binary images are referenced by the app but are not committed in this
snapshot (the push channel used for the first upload carries text files only):

- `hero-peak.webp` — original generated illustration for the home hero
  (student climbing toward a peak, indigo/saffron, no text).
- `india-colleges-map.png` — static fallback map image shown if the
  interactive college map cannot load.

Drop files with those names into this folder to build the client as-is, or
replace the imports in `client/src/App.tsx` with your own artwork.
