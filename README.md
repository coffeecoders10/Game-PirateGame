# Dead Reckoning

A multiplayer pirate treasure hunt for 2–5 players, built with Next.js. Roll, sail, grab a key, reach the chest — and watch your back.

```bash
npm install
npm run dev   # http://localhost:3000 (the socket server only accepts localhost:3000 / coffeecoders.cc)
```

## How the game works

- **Turn:** roll a d6 → that many movement points (MP). Tap a highlighted tile to step there (6 directions, hexagon tiles). Steps and item uses are planned first; the turn ends when you press *Confirm*.
- **Cost:** land 1, water 2 — or 1 with a ship. Visit any harbour to get a ship. It lasts one trip: it is lost on coming ashore anywhere but a harbour.
- **Pick-ups:** keys and powerups are collected just by passing over them. Keys can start on land or at sea; powerups start on land.
- **Win:** step on the chest while carrying a key. There are always N−1 keys for N players.
- **Powerups** (picking up a duplicate adds its uses; a used-up one returns to the tile it was found on):

| Item | Cost (MP) | Uses | Effect |
| --- | --- | --- | --- |
| Sword | 1 | 3 | 2 damage, range 1 |
| Pistol | 2 | 3 | 3 damage, range 2 |
| Cannon | 3 | 2 | 4 damage, range 4 |
| Eyepatch | 0 | 2 | doubles the roll for the turn, once per turn |
| Potion | 1 | 1 | restores full health |

- **Misses:** a weapon can be used with nobody in range; the use and MP are still spent.
- **Knocked out:** at 0 health (of 6) you lose all items and your ship, hurl any key up to 4 tiles, and miss your next turn. A greyed-out pirate cannot be hit and gets up with full health once the missed turn has gone by.

## Decisions I made (easy to change)

All numbers are at the top of [lib/rules.ts](lib/rules.ts); the map is in [lib/map.ts](lib/map.ts).

| Topic | Decision |
| --- | --- |
| Map | Fixed 17×20 hexagon chart of separate islands (coordinates A–Q, 1–20), 9 harbours, 5 spawns (one per seat). Edit the `LAYOUT` rows to reshape it. Coastlines are drawn from the tile boundary, smoothed in [lib/coast.ts](lib/coast.ts); gameplay always uses the exact tile grid. |
| Random setup | The chest, N−1 keys and the powerups (21 at five players: 5 swords, 4 pistols, 3 cannons, 5 eyepatches, 4 potions) are placed randomly, never on a spawn or harbour: keys on any tile, everything else on land. The chest goes as far from the active spawns as the map allows. |
| Chest | Visible from the start — the race is for the scarce keys. Reaching it without a key just tells you it's locked. |
| Distance | Weapon "radius" and movement both use hex distance (any of the 6 neighbouring tiles is 1 tile away). |
| Eyepatch | Free to use. Adds the die value to the MP once more, so a roll of 4 gives 8 MP in total. |
| Low rolls | A step or item use needs enough MP. If nothing is affordable, the player presses *Confirm* to end the turn. |
| Combat | The victim stays on the tile where they fell. Their gear returns to the tiles it came from. A thrown key is picked up by whoever passes over it. |
| Leaving | A player who quits drops their keys where they stood. |
| Shared tiles | Pirates may share a tile. |
| Zoom | The chart is large, so "Zoom in" shows a 9×9 window that follows the active pirate. It is the default on phones. |

## Design

An Admiralty-chart look: dark slate UI, one brass accent reserved for things you can act on (reachable tiles, selected item, whose turn), muted chart colours, hairline dividers. Players are abstract tokens, each a different shape and colour with an initial, so they read without relying on colour alone. Icons are drawn monoline SVG ([components/ItemIcon.tsx](components/ItemIcon.tsx)). Type: Newsreader (italic wordmark and headings) with Instrument Sans for the interface.

## Multiplayer architecture

The Socket.IO server only relays messages ([docs/sop-socket.md](docs/sop-socket.md)), so the **host** (first present player) is the authority: [lib/roomClient.ts](lib/roomClient.ts) receives intents (`roll`, `step`, `use`, `end`, …), validates each one with the pure rules in [lib/rules.ts](lib/rules.ts) — turn, stage, adjacency, movement points, weapon range, charges — and broadcasts the full state. Invalid or out-of-turn intents are ignored. If the host disconnects, the next player in join order takes over from their copy of the state. Disconnected players are skipped after a short grace period; players who quit drop their keys back onto the map.

Layout: `lib/` rules, map, coastline geometry and room client · `components/Board.tsx` the SVG map · `Table.tsx` the play screen (dice, gear, pirates) · Radix UI Dialog/Tooltip for the rules, win screen and item tooltips. Players are shown as shaped tokens (`Token.tsx`).
