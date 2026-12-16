import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { analyzeCharacter, computePermanentBonuses } from '../utils/recommendations';
import { App } from '../App';
import type { CharacterProfile, SessionResponse } from '../types/poe2';

const SAMPLE_CHAR: CharacterProfile = {
  id: 'char_test_ranger',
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
  completedQuests: [
    'act1_beira_rotten_pack',
    'act1_ominous_altars',
    'act1_crowbell_arena',
    'act1_unas_lute',
    'act1_candlemass_manor',
    'act2_trial_sekhemas',
  ],
  notes: 'Need lightning resistance for Jamanra.',
  updatedAt: '2026-12-16T00:00:00.000Z',
};

describe('PoE2-ark Personalization Engine', () => {
  it('computes earned permanent campaign bonuses accurately', () => {
    const bonuses = computePermanentBonuses(SAMPLE_CHAR.completedQuests);
    expect(bonuses.passivePoints.earned).toBe(4);
    expect(bonuses.spirit.earned).toBe(30);
    expect(bonuses.elementalRes.earned).toBe(10);
    expect(bonuses.ascendancyPoints.earned).toBe(2);
    expect(bonuses.maxLifeBonus.flat).toBe(20);
  });

  it('flags dangerously low Lightning Resistance in Act 2 and prioritizes Ranger builds', () => {
    const diag = analyzeCharacter(SAMPLE_CHAR);
    expect(diag.lowestEleRes.element).toBe('Lightning');
    expect(diag.resStatus).toBe('critical');
    expect(diag.directives[0].title).toContain('Lightning Resistance');
    expect(diag.recommendedBuilds[0].className).toBe('Ranger');
  });
});

describe('PoE2-ark App Integration', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('renders AuthGate when unauthenticated and enters personalized dashboard on Demo sign-in', async () => {
    const unauthSession: SessionResponse = {
      authenticated: false,
      providers: {
        steamOpenIdEnabled: true,
        steamWebApiConfigured: false,
        gggOAuthConfigured: false,
        latestPatch: '1.0.0c',
        league: 'Conquerors of Wraeclast (1.0)',
      },
    };

    const demoSession: SessionResponse = {
      authenticated: true,
      csrfToken: 'csrf_test_token',
      user: {
        id: 'demo_exile',
        displayName: 'Exile Wanderer',
        avatarUrl: null,
        authProvider: 'demo',
        activeCharacterId: SAMPLE_CHAR.id,
        linkedProviders: {
          steam: { connected: false },
          ggg: { connected: false },
        },
      },
      characters: [SAMPLE_CHAR],
      providers: unauthSession.providers,
    };

    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = String(input);
      if (url.includes('/api/auth/session')) {
        return new Response(JSON.stringify(unauthSession), { status: 200 });
      }
      if (url.includes('/api/auth/demo')) {
        return new Response(JSON.stringify(demoSession), { status: 200 });
      }
      return new Response(JSON.stringify({ ok: true }), { status: 200 });
    });

    render(<App />);

    // Wait for AuthGate
    expect(await screen.findByText(/Authenticate Your Exile/i)).toBeInTheDocument();
    expect(screen.getByText(/Sign in with Steam OpenID/i)).toBeInTheDocument();

    // Enter Instant Demo
    fireEvent.click(screen.getByRole('button', { name: /Enter Instantly/i }));

    // Verify Exile's Compass renders character-specific diagnostics
    expect(await screen.findByText(/Exile’s Compass — Kestrel_Ark/i)).toBeInTheDocument();
    expect(screen.getByText(/Raise Lightning Resistance/i)).toBeInTheDocument();

    // Switch to Acts 1-6 Walkthrough
    fireEvent.click(screen.getAllByRole('button', { name: /Acts 1–6 Walkthrough/i })[0]);
    expect(await screen.findByText(/Act 2 — The Vastiri Desert/i)).toBeInTheDocument();

    // Switch to Patch Chronicles
    fireEvent.click(screen.getAllByRole('button', { name: /Patch Chronicles/i })[0]);
    expect(await screen.findByText(/Full Release — Conquerors of Wraeclast/i)).toBeInTheDocument();

    expect(fetchMock).toHaveBeenCalled();
  });
});
