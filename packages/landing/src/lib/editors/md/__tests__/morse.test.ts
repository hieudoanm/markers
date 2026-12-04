import { morsify, applyMorse, playMorse } from '../morse';
import { vi } from 'vitest';

describe('morsify', () => {
  it('converts a single letter', () => {
    expect(morsify('a')).toBe('.-');
  });

  it('converts SOS', () => {
    expect(morsify('SOS')).toBe('... --- ...');
  });

  it('handles spaces between words', () => {
    expect(morsify('a b')).toBe('.- / -...');
  });

  it('handles mixed case', () => {
    expect(morsify('Hello')).toBe('.... . .-.. .-.. ---');
  });

  it('returns empty string for empty input', () => {
    expect(morsify('')).toBe('');
  });

  it('filters unknown characters', () => {
    expect(morsify('hi@')).toBe('.... ..');
  });

  it('handles digits', () => {
    expect(morsify('123')).toBe('.---- ..--- ...--');
  });
});

describe('applyMorse', () => {
  it('converts entire document when no selection', () => {
    const result = applyMorse('hi', 2, 2);
    expect(result.text).toBe('.... ..');
  });

  it('converts selected range only', () => {
    const result = applyMorse('hi world', 0, 2);
    expect(result.text).toBe('.... .. world');
  });

  it('places cursor at start when no selection', () => {
    const result = applyMorse('ab', 2, 2);
    expect(result.selectionStart).toBe(0);
    expect(result.selectionEnd).toBe(result.text.length);
  });
});

describe('playMorse', () => {
  beforeAll(() => {
    const mockOsc = {
      connect: vi.fn(),
      start: vi.fn(),
      stop: vi.fn(),
      frequency: { value: 0 },
    };
    const mockGain = {
      connect: vi.fn(),
      gain: { setValueAtTime: vi.fn() },
    };
    const mockCtx = {
      currentTime: 0,
      destination: {},
      createOscillator: vi.fn(() => mockOsc),
      createGain: vi.fn(() => mockGain),
    };
    (globalThis as unknown as { AudioContext: unknown }).AudioContext = vi.fn(
      function () {
        return mockCtx;
      }
    );
    (
      globalThis as unknown as { webkitAudioContext?: unknown }
    ).webkitAudioContext = undefined;
  });

  vi.useFakeTimers();

  it('calls onDone after playback', () => {
    const onDone = vi.fn();
    playMorse('a', onDone);
    vi.runAllTimers();
    expect(onDone).toHaveBeenCalledTimes(1);
  });

  it('does not throw for empty string', () => {
    const onDone = vi.fn();
    expect(() => playMorse('', onDone)).not.toThrow();
    vi.runAllTimers();
    expect(onDone).toHaveBeenCalledTimes(1);
  });

  it('handles word gaps and slashes during playback', () => {
    const onDone = vi.fn();
    playMorse('a b', onDone);
    vi.runAllTimers();
    expect(onDone).toHaveBeenCalledTimes(1);
  });
});
