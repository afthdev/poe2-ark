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

  it('renders PoB2-first Entry Hub with poe.ninja guide and enters personalized dashboard on Sample Preview', async () => {
    const emptySession: SessionResponse = {
      active: false,
      meta: {
        latestPatch: '1.0.0c',
        league: 'Conquerors of Wraeclast (1.0)',
        importMode: 'pob2',
      },
    };

    const demoSession: SessionResponse = {
      active: true,
      csrfToken: 'csrf_test_token',
      user: {
        id: 'exile_sample',
        displayName: 'Sample Roster',
        mode: 'demo',
        activeCharacterId: SAMPLE_CHAR.id,
      },
      characters: [SAMPLE_CHAR],
      meta: emptySession.meta,
    };

    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = String(input);
      if (url.includes('/api/session/start')) {
        return new Response(JSON.stringify(demoSession), { status: 200 });
      }
      if (url.includes('/api/session')) {
        return new Response(JSON.stringify(emptySession), { status: 200 });
      }
      return new Response(JSON.stringify({ ok: true }), { status: 200 });
    });

    render(<App />);

    // Verify PoB2-first Entry Hub renders with poe.ninja steps and zero Steam/GGG login buttons
    expect(await screen.findByText(/How to Get Your PoB2 Export Code/i)).toBeInTheDocument();
    expect(screen.queryByText(/Sign in with Steam/i)).not.toBeInTheDocument();

    // Enter Sample Preview
    fireEvent.click(screen.getByRole('button', { name: /Preview with Sample Exiles/i }));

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
