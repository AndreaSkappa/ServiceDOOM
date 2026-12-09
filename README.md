<p align="center">
  <img src="docs/images/servicedoom-banner.svg" alt="ServiceDOOM" width="720">
</p>

# ServiceDOOM

DOOM, playable inside ServiceNow.

ServiceDOOM is a ServiceNow scoped application (`x_475313_svcdoom`) that runs the original
DOOM engine in the browser, directly on your instance. The engine is compiled to WebAssembly
and plays the free [Freedoom](https://freedoom.github.io) game data, so no commercial id
Software files are needed. Everything ships as ordinary app metadata: no external hosting,
no plugins, no browser extensions.

The monsters are your open incidents. Each one becomes an enemy, and killing it resolves
the incident (see [Incidents as enemies](#incidents-as-enemies)).

<p align="center">
  <img src="docs/images/screenshots/gameplay.gif" alt="Playing ServiceDOOM in the ServiceDOOM workspace: E1M1, then a firefight in E1M2" width="560">
</p>

## Screenshots

All captured on a Personal Developer Instance, in the ServiceDOOM workspace.

| | |
|---|---|
| ![Starting the game: Play button, game data loading, Freedoom title screen](docs/images/screenshots/launch.gif) | ![First level of Freedoom inside the workspace](docs/images/screenshots/gameplay-workspace.jpg) |
| Press **Play**: the game data loads from the instance, then the engine starts. | E1M1 in the workspace's *Play* page. |
| ![Fighting zombies in E1M2](docs/images/screenshots/enemies.jpg) | ![Automap](docs/images/screenshots/automap.jpg) |
| Firefight in E1M2. | Automap (Tab). |

## What it is for

ServiceDOOM is a fun demo, not a business application. It is useful to:

- show what a modern ServiceNow app can do beyond forms and lists: a React UI page, a
  Next Experience workspace and a C engine compiled to WebAssembly, all deployed with the
  ServiceNow SDK;
- serve as a worked example of the SDK (Fluent): tables, roles, ACLs, UI pages, a workspace,
  a dashboard and application menus defined in TypeScript;
- show how to ship binary data that the platform cannot store as a file: the game data is
  split into compressed chunks stored in a table and reassembled in the browser;
- take a break between incidents, or clear the queue with a shotgun.

## Incidents as enemies

When you press **Play**, the page loads the open incidents from the instance. At the start
of every level they replace the level's monsters.

- **Which incidents**: active ones not yet resolved (`active=true^state!=6`), up to 200.
  The incidents you can't read are left out.
- **Where**: the most critical incidents take the spots farthest from the player.
- **Which monster**: it depends on the priority:

  | Priority | Monster |
  |----------|---------|
  | 1 - Critical | Baron |
  | 2 - High | Cacodemon |
  | 3 - Moderate | Imp |
  | 4 - Low | Demon |
  | 5 - Planning | Zombieman |

  A smaller monster is used when the bigger one doesn't fit in the original spot.
- **Too many incidents**: the ones that don't fit on a level, and the ones you leave alive,
  move on to the next level. Monsters without an incident are removed.
- **On the HUD**: at the start of a level the game shows `N INCIDENTS HERE`, followed by
  `, M MORE AHEAD` when some are carried over to the next levels.
- **Levels with no incident left** keep their original monsters.
- **Bosses**: the monsters whose deaths open the exit (such as the E1M8 Barons) are never
  replaced.
- **Killing an enemy** shows `INC… TERMINATED` in the game and sets the incident to
  **Resolved**. The close code is *Solution provided*, and the close notes say on which
  level and by whom. A panel under the game shows the score and the last incidents
  terminated.
- **Permissions**: resolving an incident requires the `itil` role. Without it you can still
  play, but the incidents stay open.
- **Restarts and saved games**: after you die and restart, the level is filled again with
  the incidents still open. A saved game keeps track of its incident monsters, and the
  ones resolved after the save don't come back.
- **Title-screen demos** are never touched.

> [!IMPORTANT]
> The app installs with `x_475313_svcdoom.dry_run` set to `true`: killing an enemy only adds
> a work note to the incident. Set it to `false` (**System Properties**) to really resolve
> incidents. Reinstalling the app resets it to `true`.

The behavior is configured with system properties:

| Property | Default | Purpose |
|----------|---------|---------|
| `x_475313_svcdoom.incident_query` | `active=true^state!=6` | Encoded query on `incident` selecting the incidents that become enemies |
| `x_475313_svcdoom.max_incidents` | `200` | Maximum number of incidents loaded into one game |
| `x_475313_svcdoom.dry_run` | `true` | If true, killing an enemy only adds a work note instead of resolving the incident |

If the incidents can't be loaded, the game runs with its original monsters and says so under
the canvas.

## What gets installed

| Item | Name | Purpose |
|------|------|---------|
| Role | `x_475313_svcdoom.player` | Required to play. Includes `canvas_user`, which the workspace needs. |
| UI page | `x_475313_svcdoom_play.do` | The game itself, full screen. |
| Workspace | `/x/475313/servicedoom` | Next Experience workspace. It opens on a *Play* page that embeds the game; a *Home* dashboard (`/x/475313/servicedoom/home`) embeds it too. |
| Application menu | **ServiceDOOM** → *ServiceDOOM Workspace*, *Play* | Navigation entries, visible to the player role: the workspace's Play page and the full-screen UI page. |
| Scripted REST API | `/api/x_475313_svcdoom/incidents` | `GET /open` lists the incidents that become enemies (player role). `POST /{sys_id}/terminate` resolves one (`itil` role). |
| System properties | `x_475313_svcdoom.incident_query`, `.max_incidents`, `.dry_run` | Configure the incident enemies (see above). |
| Cross-scope privileges | `incident` read and write | Let the app's REST API read and resolve incidents. |
| Table | `x_475313_svcdoom_wad_chunk` | The Freedoom IWAD as 14 gzip+base64 chunks (about 14 MB of text). Readable by players, writable only by admins. |

## Install on an instance

The app is installed from source with the ServiceNow SDK.

### Requirements

- An instance where you have the `admin` role. A free
  [Personal Developer Instance](https://developer.servicenow.com) works.
- A recent release with Next Experience workspaces and dashboards. The workspace dashboard
  uses the out-of-the-box iFrame component (scope `sn_iframe`).
- [Node.js](https://nodejs.org) 20.18 or later and git.

### Steps

1. Clone the repository and install the dependencies:

   ```bash
   git clone https://github.com/AndreaSkappa/ServiceDOOM.git
   cd ServiceDOOM
   npm install
   ```

2. Save credentials for the target instance. You are prompted for username and password;
   they are stored encrypted on your machine, never in the repository:

   ```bash
   npx now-sdk auth --add https://<instance>.service-now.com --type basic --alias myinstance
   npx now-sdk auth --use myinstance
   ```

   Use `--type oauth` instead if the instance has OAuth set up for the SDK.

3. Build, then install. Always build first: `deploy` pushes the last successful build.

   ```bash
   npm run build
   npm run deploy
   ```

   To install the same build on more instances, add an alias for each one and run
   `npx now-sdk install --auth <alias>`.

4. On the instance, give the `x_475313_svcdoom.player` role to the users (or a group) who
   should play. Admins already have access. Players also need `itil` for their kills to
   resolve incidents.

   If the instance doesn't grant the app's cross-scope privileges automatically, approve the
   two on `incident` under **System Applications → Application Cross-Scope Access**.

   To really resolve incidents, set `x_475313_svcdoom.dry_run` to `false` (see
   [Incidents as enemies](#incidents-as-enemies)).

5. Open **ServiceDOOM → Play** in the application navigator, or go to
   `https://<instance>.service-now.com/x_475313_svcdoom_play.do`, and press **Play**.
   The first start downloads the game data (about 14 MB) from the instance.

### Update and uninstall

- To update, pull the latest changes and repeat step 3. The SDK upgrades the app in place.
- To uninstall, remove ServiceDOOM from the instance's application manager (**System
  Applications → My Company Applications** on older releases, **Application Manager** on
  newer ones). This removes the app's records, including the game data table.

### Upgrading from an early build

Early builds of the app included the SDK template's sample client script and business rule
on **Incident** (info messages such as "Table loaded successfully!!"). They have been
removed: upgrading an instance that had them deletes those two records.

## Controls

| Key | Action |
|-----|--------|
| Up, Down / W, S | Move forward and back |
| Left, Right | Turn |
| A, D | Strafe |
| Ctrl | Fire |
| Space / E | Open doors, use switches |
| Shift | Run |
| Alt + arrows | Strafe |
| Tab | Automap |
| 1-7 | Select weapon |
| Esc | Menu |
| Enter | Confirm |
| F1-F12, Pause | Standard DOOM function keys (help, save, load, ...) and pause |

Click the game first so it receives the keyboard. Sound effects and music play through
Web Audio; the music uses a small built-in synthesizer, so it sounds different from DOS DOOM.

## Development

See [`CLAUDE.md`](CLAUDE.md) for the project layout and commands, and
[`components/doom/README.md`](components/doom/README.md) for rebuilding the engine and
re-packing the game data.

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
