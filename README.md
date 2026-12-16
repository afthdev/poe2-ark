# PoE2-ark — Path of Exile 2 Visual Companion & Grimoire

**PoE2-ark** is a full-stack, character-personalized **Path of Exile 2 (Patch 1.0 — Conquerors of Wraeclast)** companion superapp designed to take players from **zero to hero** — with **zero login walls** and instant **Path of Building 2 (`PoB2`) / `poe.ninja` / `pobb.in`** character syncing.

## Core Features

1. **Instant PoB2 / `poe.ninja` / `pobb.in` Character Sync (Zero Login Required)**
   - Paste your PoB2 Export Code (copied directly from `poe.ninja/poe2` in any browser on Mac/Windows, or from Path of Building 2) or a `https://pobb.in/...` share link.
   - Automatically imports your real **Class, Ascendancy, Level, Estimated Act, Life, Energy Shield, Spirit, Fire/Cold/Lightning/Chaos Resistances, DPS, Equipped Skill & Support Gems, and Equipped Gear**.
   - Re-sync anytime in-place as you level up without losing checked-off campaign quests.

2. **Exile’s Compass (Visual Character HUD)**
   - PoE-inspired Crimson Life + Sapphire ES Globe, Violet Spirit Orb, Campaign Mastery Ring, Elemental Resistance Shield Medallions, and Permanent Bonus Trophy Shelf.
   - Side-by-side **My PoB2 Gems** vs. **Recommended Build Gems** socket comparison + **Equipped Gear** overview.

3. **Complete 6-Act + Endgame Atlas Visual Walkthrough**
   - Artwork-backed Act gallery covering **Acts 1–6** plus the **75-point Endgame Atlas**, connected waypoint trail, zone path chips, boss tactics, and permanent reward tracking (**24 Passive Points, 100 Spirit, +30% Elemental Res, +20 Flat Life, +5% Max Life, +5% Max Mana, and 8/8 Ascendancy Points**).

4. **Build & Skill Socket Forge (All 10 Classes & 26 Ascendancies)**
   - Visual 10-Class Crest selector, faceted linked Skill + Support Gem socket chains, Spirit Aura crystals, 4-Trial Ascendancy stepper, and Gear Slot checklists.

5. **Wraeclast Mechanics Codex & Patch Chronicles**
   - Live animated **Boss-Hit Resistance Survival Simulator**, **Currency Orb Crafting Ladder**, **1.0 Ailment Matrix**, and class-filtered **1.0.0c / 1.0.0 Patch Chronicles**.

## Running Locally

```bash
cd /Users/avows/Developer/vibers/projects/poe2-ark

# Install frontend dependencies
npm install

# Terminal 1 — Start local BFF backend (http://127.0.0.1:4178)
npm run backend:dev

# Terminal 2 — Start Vite frontend (http://127.0.0.1:5178)
npm run dev
```

## Testing

```bash
npm run typecheck
npm test
npm run test:backend
npm run build
```
