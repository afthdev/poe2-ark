# PoE2-ark — Path of Exile 2 Companion & Grimoire

**PoE2-ark** is a full-stack, character-personalized **Path of Exile 2 (Patch 1.0 — Conquerors of Wraeclast)** companion superapp designed to take players from **zero to hero**.

## Core Features

1. **Exile’s Compass (Personalized Command Center)**
   - Analyzes your active character’s **Level, Act, completed quests, missing permanent bonuses, and Elemental Resistances**.
   - Surfaces prioritized **"What you need"**, **"What you must go through next"**, and **"Possible ways to achieve it"** directives with direct jumps to the exact Act, Quest, Build, or Codex guide.
   - Tracks all campaign permanent rewards: **24 Weapon Set Passive Points, 100 Permanent Spirit, +10% Cold/Lightning/Fire Resistances, +20 Flat Life, +5% Max Life, +5% Max Mana, +1 Charm Slot, and 8/8 Ascendancy Points**.

2. **Complete 6-Act + Endgame Atlas Walkthrough**
   - Step-by-step instructions for **Acts 1–6** (including 1.0’s Act 5 Oriath *The Hideaway* and Act 6 *All That Remains*) plus the **75-point Endgame Atlas**.
   - Covers every main mission, side quest, Ascendancy trial, zone route, boss tactic box (damage types, recommended resistance, dodge cues), and optional **Pro Speedrun Tips**.
   - Interactive completion checkboxes saved per character on the backend.

3. **Build & Skill Forge (All 10 Classes & 26 Ascendancies)**
   - Curated Zero-to-Hero builds for **Ranger, Mercenary, Warrior, Monk, Witch, Sorceress, Huntress, Druid, Shadow (1.0), and Duelist (1.0)**.
   - Act-by-Act Skill & Support Gem chains, Spirit Auras, Ascendancy Trial unlock order, Passive Tree priorities, and ground-loot Gear Checklists.

4. **Wraeclast Mechanics Codex**
   - Toggle between **Explain Like I’m New**, **Deep Math / Pro**, and **Side-by-Side** explanations.
   - Includes an interactive **Resistance Survival Simulator** showing exact boss hit reduction from `-30%` to `90%`.

5. **Patch Chronicles**
   - Structured timeline of Path of Exile 2 updates up to **`1.0.0c`** and **`1.0.0 Conquerors of Wraeclast`**, with a toggle to highlight changes directly impacting your active character’s class.

6. **Secure BFF Authentication (Steam OpenID + GGG PoE OAuth 2.1 + Instant Demo)**
   - **Steam OpenID 2.0**: Real cryptographic server-side OpenID verification (`/api/auth/steam/start`).
   - **Grinding Gear Games Official OAuth 2.1 + PKCE**: Ready for live PoE 2 character sync via `/character/poe2` once `GGG_CLIENT_ID` and `GGG_CLIENT_SECRET` are added to `backend/.env`.
   - **Instant Demo / Local Exile Roster**: Real signed `HttpOnly` cookie session + CSRF protection with 2 prebuilt 1.0 Exiles and full manual character creation/editing.

## Running Locally

```bash
# 1. Install frontend dependencies
npm install

# 2. Optional: configure Steam Web API / GGG OAuth keys
cp backend/.env.example backend/.env

# 3. Start the secure local BFF backend (listens strictly on 127.0.0.1:4178)
npm run backend:dev

# 4. In another terminal, start the Vite frontend (listens on 127.0.0.1:5178)
npm run dev
```

Open `http://127.0.0.1:5178` in your browser.

## Testing

```bash
npm run typecheck
npm test
npm run test:backend
npm run build
```
