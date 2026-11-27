# ServiceDOOM

DOOM running inside ServiceNow: a scoped application (`x_475313_svcdoom`) built with the
ServiceNow SDK (Fluent) whose UI page `x_475313_svcdoom_play.do` plays the original DOOM
engine compiled to WebAssembly, with the free [Freedoom](https://freedoom.github.io) game data.

See [`components/doom/README.md`](components/doom/README.md) for how the engine and game data
are built and packed.

## License

Copyright (C) 2026 ServiceDOOM contributors

This program is free software; you can redistribute it and/or modify it under the terms of
the GNU General Public License as published by the Free Software Foundation; either
version 2 of the License, or (at your option) any later version. See [`LICENSE`](LICENSE).

This program is distributed in the hope that it will be useful, but WITHOUT ANY WARRANTY;
without even the implied warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.

### Third-party components

| Component | Copyright | License |
|-----------|-----------|---------|
| DOOM engine, via [doomgeneric](https://github.com/ozkl/doomgeneric) and [Chocolate Doom](https://www.chocolate-doom.org) (`components/doom/engine/`, compiled into `src/client/doom/doom-engine.js`) | id Software, Inc.; Simon Howard and contributors | GPL-2.0-or-later ([`components/doom/LICENSE`](components/doom/LICENSE)) |
| [Freedoom](https://freedoom.github.io) Phase 1 IWAD (`src/fluent/doom/wad/freedoom1/`) | Contributors to the Freedoom project | BSD-3-Clause ([`components/doom/FREEDOOM-COPYING.txt`](components/doom/FREEDOOM-COPYING.txt)) |

The source for the compiled engine is in `components/doom/`; rebuild it with
`components/doom/build.sh`.

### Trademarks

DOOM is a registered trademark of ZeniMax Media Inc. ServiceNow is a trademark of
ServiceNow, Inc. This project is not affiliated with or endorsed by either company, and
it contains no id Software game data. Never commit the commercial `doom.wad` / `doom2.wad`.
