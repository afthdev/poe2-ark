import fs from 'node:fs';
import path from 'node:path';
import { generateRandomToken } from './security.js';

export function createDefaultDemoCharacters() {
  return [
    {
      id: 'char_kestrel_ranger',
      name: 'Kestrel_Ark',
      className: 'Ranger',
      ascendancy: 'Deadeye',
      level: 28,
      currentAct: 2,
      league: 'Conquerors of Wraeclast (1.0)',
      source: 'demo',
      targetBuildId: 'build_deadeye_lightning_arrow',
      stats: {
        life: 640,
        energyShield: 45,
        spirit: 30,
        fireRes: 42,
        coldRes: 54,
        lightningRes: 18,
        chaosRes: 0,
      },
      pobData: null,
      completedQuests: [
        'act1_reach_clearfell',
        'act1_beira_rotten_pack',
        'act1_treacherous_ground',
        'act1_ominous_altars',
        'act1_crowbell_arena',
        'act1_unas_lute',
        'act1_finding_the_forge',
        'act1_candlemass_manor',
        'act1_count_geonor',
        'act2_ardura_caravan',
        'act2_trial_sekhemas',
      ],
      notes: 'Sample Act 2 Ranger Deadeye — needs Lightning Resistance before Jamanra.',
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'char_vesper_shadow',
      name: 'Vesper_Nightblade',
      className: 'Shadow',
      ascendancy: 'Assassin',
      level: 66,
      currentAct: 6,
      league: 'Conquerors of Wraeclast (1.0)',
      source: 'demo',
      targetBuildId: 'build_shadow_venom_daggers',
      stats: {
        life: 2150,
        energyShield: 620,
        spirit: 100,
        fireRes: 75,
        coldRes: 72,
        lightningRes: 68,
        chaosRes: 15,
      },
      pobData: null,
      completedQuests: [
        'act1_reach_clearfell',
        'act1_beira_rotten_pack',
        'act1_ominous_altars',
        'act1_crowbell_arena',
        'act1_unas_lute',
        'act1_finding_the_forge',
        'act1_candlemass_manor',
        'act1_count_geonor',
        'act2_ardura_caravan',
        'act2_trial_sekhemas',
        'act2_kabala_queen',
        'act2_clan_relics',
        'act2_jamanra_dreadnought',
        'act3_ziggurat_arrival',
        'act3_ignagduk_bog_witch',
        'act3_venom_draught',
        'act3_trial_chaos',
        'act3_doryani_gateway',
        'act4_kingsmarch_voyage',
        'act4_eye_of_hinekora',
        'act4_karui_tattoos',
        'act5_oriath_hideaway',
        'act5_dear_veronica',
        'act5_blighted_crypt',
        'act5_cistern_wheel',
      ],
      notes: 'Sample Act 6 Shadow Assassin preparing for The Beast and Endgame Waystones.',
      updatedAt: new Date().toISOString(),
    },
  ];
}

export class ArkStore {
  constructor(dataDir) {
    this.dataDir = path.resolve(dataDir);
    this.storePath = path.resolve(this.dataDir, 'store.json');

    // Enforce directory boundary against path traversal
    if (!this.storePath.startsWith(this.dataDir + path.sep)) {
      throw new Error('Store path escaped data directory boundary.');
    }

    fs.mkdirSync(this.dataDir, { recursive: true });
    this.state = this.load();
  }

  load() {
    if (!fs.existsSync(this.storePath)) {
      return { users: {}, sessions: {}, revokedSessions: {} };
    }
    try {
      const raw = fs.readFileSync(this.storePath, 'utf-8');
      const parsed = JSON.parse(raw);
      return {
        users: parsed.users && typeof parsed.users === 'object' ? parsed.users : {},
        sessions: parsed.sessions && typeof parsed.sessions === 'object' ? parsed.sessions : {},
        revokedSessions:
          parsed.revokedSessions && typeof parsed.revokedSessions === 'object'
            ? parsed.revokedSessions
            : {},
      };
    } catch {
      return { users: {}, sessions: {}, revokedSessions: {} };
    }
  }

  persist() {
    const tmpPath = path.resolve(this.dataDir, `store.${process.pid}.${Date.now()}.tmp`);
    if (!tmpPath.startsWith(this.dataDir + path.sep)) {
      throw new Error('Temp path escaped data directory boundary.');
    }
    try {
      fs.writeFileSync(tmpPath, JSON.stringify(this.state, null, 2), { mode: 0o600 });
      fs.renameSync(tmpPath, this.storePath);
    } catch {
      // Fallback gracefully if serverless container disk is unavailable
    }
  }

  pruneExpiredSessions() {
    const now = Date.now();
    let changed = false;
    for (const [sid, session] of Object.entries(this.state.sessions)) {
      if (!session || session.expiresAt <= now) {
        delete this.state.sessions[sid];
        changed = true;
      }
    }
    for (const [sid, exp] of Object.entries(this.state.revokedSessions)) {
      if (!exp || exp <= now) {
        delete this.state.revokedSessions[sid];
        changed = true;
      }
    }
    if (changed) this.persist();
  }

  createSession(userId, ttlMs = 1000 * 60 * 60 * 24 * 7) {
    this.pruneExpiredSessions();
    const sessionId = generateRandomToken(24);
    const csrfToken = generateRandomToken(24);
    const now = Date.now();
    const session = {
      sessionId,
      userId,
      csrfToken,
      createdAt: now,
      expiresAt: now + ttlMs,
    };
    this.state.sessions[sessionId] = session;
    this.persist();
    return session;
  }

  getSession(sessionId) {
    if (!sessionId || typeof sessionId !== 'string') return null;
    if (this.state.revokedSessions[sessionId]) return null;
    const session = this.state.sessions[sessionId];
    if (!session) return null;
    if (session.expiresAt <= Date.now()) {
      delete this.state.sessions[sessionId];
      this.persist();
      return null;
    }
    return session;
  }

  isSessionRevoked(sessionId) {
    return Boolean(this.state.revokedSessions[sessionId]);
  }

  invalidateUserSessions(userId, currentSid = null) {
    const revokeUntil = Date.now() + 1000 * 60 * 60 * 24;
    if (currentSid) {
      this.state.revokedSessions[currentSid] = revokeUntil;
    }
    for (const [sid, session] of Object.entries(this.state.sessions)) {
      if (session?.userId === userId) {
        this.state.revokedSessions[sid] = revokeUntil;
        delete this.state.sessions[sid];
      }
    }
    this.persist();
  }

  hydrateFromStatelessClaims(claims, rosterSnapshot = null) {
    if (!claims?.uid || !claims?.sid || !claims?.csrf) return null;
    if (this.isSessionRevoked(claims.sid)) return null;

    let user = this.state.users[claims.uid];
    if (!user) {
      const hasRoster = Array.isArray(rosterSnapshot?.characters);
      const characters = hasRoster
        ? rosterSnapshot.characters
        : claims.md === 'demo'
          ? createDefaultDemoCharacters()
          : [];
      const activeCharacterId =
        rosterSnapshot?.activeCharacterId &&
        characters.some((c) => c.id === rosterSnapshot.activeCharacterId)
          ? rosterSnapshot.activeCharacterId
          : characters[0]?.id ?? null;

      user = {
        id: claims.uid,
        displayName: claims.dn || 'Exile',
        mode: claims.md || 'exile',
        activeCharacterId,
        characters,
        rosterUpdatedAt: rosterSnapshot?.updatedAt || new Date().toISOString(),
        createdAt: new Date().toISOString(),
      };
      this.state.users[claims.uid] = user;
    } else if (
      Array.isArray(rosterSnapshot?.characters) &&
      rosterSnapshot.updatedAt &&
      (!user.rosterUpdatedAt || rosterSnapshot.updatedAt > user.rosterUpdatedAt)
    ) {
      user.characters = rosterSnapshot.characters;
      user.activeCharacterId = rosterSnapshot.activeCharacterId || user.characters[0]?.id || null;
      user.rosterUpdatedAt = rosterSnapshot.updatedAt;
    }

    const session = {
      sessionId: claims.sid,
      userId: claims.uid,
      csrfToken: claims.csrf,
      createdAt: (claims.iat || Math.floor(Date.now() / 1000)) * 1000,
      expiresAt: claims.exp * 1000,
    };
    this.state.sessions[claims.sid] = session;
    return { session, user };
  }

  createWorkspaceUser({ mode = 'exile', initialCharacters = [] } = {}) {
    const userId = `exile_${generateRandomToken(10)}`;
    const characters =
      mode === 'demo'
        ? createDefaultDemoCharacters()
        : Array.isArray(initialCharacters)
          ? initialCharacters
          : [];

    const user = {
      id: userId,
      displayName: mode === 'demo' ? 'Sample Roster' : 'My Exile Grimoire',
      mode,
      activeCharacterId: characters[0]?.id ?? null,
      characters,
      rosterUpdatedAt: new Date().toISOString(),
      createdAt: new Date().toISOString(),
    };
    this.state.users[userId] = user;
    this.persist();
    return user;
  }

  getUser(userId) {
    return this.state.users[userId] || null;
  }

  getSafeUserView(user) {
    if (!user) return null;
    return {
      id: user.id,
      displayName: user.displayName,
      mode: user.mode || 'exile',
      activeCharacterId: user.activeCharacterId,
    };
  }

  createCharacter(userId, payload) {
    const user = this.state.users[userId];
    if (!user) return null;

    const char = {
      id: `char_${generateRandomToken(8)}`,
      name: payload.name,
      className: payload.className,
      ascendancy: payload.ascendancy || 'None',
      level: payload.level ?? 1,
      currentAct: payload.currentAct ?? 1,
      league: payload.league || 'Conquerors of Wraeclast (1.0)',
      source: payload.source === 'pob' ? 'pob' : payload.source === 'demo' ? 'demo' : 'manual',
      targetBuildId: payload.targetBuildId ?? null,
      stats: payload.stats || {
        life: Math.max(80, 50 + (payload.level ?? 1) * 18),
        energyShield: 0,
        spirit: (payload.currentAct ?? 1) >= 5 ? 100 : (payload.currentAct ?? 1) >= 3 ? 60 : 30,
        fireRes: 20,
        coldRes: 20,
        lightningRes: 20,
        chaosRes: 0,
      },
      pobData: payload.pobData || null,
      completedQuests: payload.completedQuests || [],
      notes: payload.notes || '',
      updatedAt: new Date().toISOString(),
    };

    user.characters.unshift(char);
    user.activeCharacterId = char.id;
    user.rosterUpdatedAt = char.updatedAt;
    this.persist();
    return char;
  }

  updateCharacter(userId, characterId, patch) {
    const user = this.state.users[userId];
    if (!user) return null;
    const target = user.characters.find((c) => c.id === characterId);
    if (!target) return null;

    if (patch.name !== undefined) target.name = patch.name;
    if (patch.className !== undefined) target.className = patch.className;
    if (patch.ascendancy !== undefined) target.ascendancy = patch.ascendancy;
    if (patch.level !== undefined) target.level = patch.level;
    if (patch.currentAct !== undefined) target.currentAct = patch.currentAct;
    if (patch.league !== undefined) target.league = patch.league;
    if (patch.targetBuildId !== undefined) target.targetBuildId = patch.targetBuildId;
    if (patch.stats !== undefined) target.stats = { ...target.stats, ...patch.stats };
    if (patch.completedQuests !== undefined) target.completedQuests = patch.completedQuests;
    if (patch.pobData !== undefined) target.pobData = patch.pobData;
    if (patch.notes !== undefined) target.notes = patch.notes;
    if (patch.source !== undefined) target.source = patch.source;
    if (patch.setActive) user.activeCharacterId = target.id;
    target.updatedAt = new Date().toISOString();
    user.rosterUpdatedAt = target.updatedAt;

    this.persist();
    return target;
  }

  deleteCharacter(userId, characterId) {
    const user = this.state.users[userId];
    if (!user) return false;
    const idx = user.characters.findIndex((c) => c.id === characterId);
    if (idx === -1) return false;
    user.characters.splice(idx, 1);
    if (user.activeCharacterId === characterId) {
      user.activeCharacterId = user.characters[0]?.id ?? null;
    }
    user.rosterUpdatedAt = new Date().toISOString();
    this.persist();
    return true;
  }
}
