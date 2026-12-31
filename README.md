# Allinea

Plans photographs that line up the Sun or the Moon, monuments and mountains.
Static web app: no build step and no server code.

- `index.html`: the whole app. The `core` script holds geodesy, terrain, ephemerides and solvers; the second script holds the interface.
- `sw.js`: offline cache. Raise the number in `APP` when files other than `index.html` change.
- `manifest.webmanifest`, `icon-*.png`: installation on phones and tablets.

## Settings as JSON or link

"Condividi o salva questa impostazione" copies the whole state (fields, subjects, camera, frame shown) as JSON
or as a link. The link carries it after `#c=`, base64url-encoded, so it is not sent to the server.
`getState`, `cleanState` and `applyState` in `index.html` write, check and restore it.

Data: OpenStreetMap, OpenFreeMap / OpenMapTiles, Mapterhorn, OpenTopoMap, CARTO, Esri. Ephemerides: astronomy-engine.
