import { describe, expect, it } from 'vitest';
import {
  AA_LARGE,
  AA_NORMAL,
  contrastRatio,
  ensureContrast,
  isLargeText,
  mix,
  parseColor,
  passesAA,
  readableTextOn,
  relativeLuminance,
  toHex,
  wcagRating,
} from '../../src/core/contrast';

describe('parseColor', () => {
  it('parses 3- and 6-digit hex', () => {
    expect(parseColor('#fff')).toEqual({ r: 255, g: 255, b: 255 });
    expect(parseColor('#1b1b1b')).toEqual({ r: 27, g: 27, b: 27 });
  });

  it('parses rgb() and rgba()', () => {
    expect(parseColor('rgb(0, 128, 255)')).toEqual({ r: 0, g: 128, b: 255 });
    expect(parseColor('rgba(10 20 30 / 0.5)')).toEqual({ r: 10, g: 20, b: 30 });
  });

  it('rejects nonsense', () => {
    expect(parseColor('chartreuse')).toBeNull();
    expect(parseColor('#12')).toBeNull();
    expect(parseColor('rgb(300, 0, 0)')).toBeNull();
  });
});

describe('relative luminance and ratio', () => {
  it('knows black and white are 21:1', () => {
    expect(contrastRatio('#000000', '#ffffff')).toBe(21);
    expect(contrastRatio('#ffffff', '#ffffff')).toBe(1);
  });

  it('matches the WCAG reference for #767676 on white', () => {
    expect(contrastRatio('#767676', '#ffffff')).toBeCloseTo(4.54, 1);
  });

  it('computes the luminance endpoints', () => {
    expect(relativeLuminance({ r: 0, g: 0, b: 0 })).toBe(0);
    expect(relativeLuminance({ r: 255, g: 255, b: 255 })).toBeCloseTo(1, 5);
  });
});

describe('WCAG helpers', () => {
  it('classifies large text', () => {
    expect(isLargeText(24)).toBe(true);
    expect(isLargeText(18.66, 700)).toBe(true);
    expect(isLargeText(18.66, 400)).toBe(false);
  });

  it('passes AA at the right thresholds', () => {
    expect(passesAA(4.5)).toBe(true);
    expect(passesAA(4.49)).toBe(false);
    expect(passesAA(3, { large: true })).toBe(true);
    expect(passesAA(2.9, { large: true })).toBe(false);
  });

  it('labels levels', () => {
    expect(wcagRating(7.1)).toBe('AAA');
    expect(wcagRating(5)).toBe('AA');
    expect(wcagRating(3)).toBe('fail');
    expect(wcagRating(3, { large: true })).toBe('AA');
    expect(wcagRating(4.6, { large: true })).toBe('AAA');
  });
});

describe('colour repair', () => {
  it('picks readable text on light and dark backgrounds', () => {
    expect(readableTextOn('#ffffff')).toBe('#000000');
    expect(readableTextOn('#101010')).toBe('#ffffff');
  });

  it('nudges a failing foreground until it passes', () => {
    const fixed = ensureContrast('#bbbbbb', '#ffffff', AA_NORMAL);
    expect(contrastRatio(fixed, '#ffffff')).toBeGreaterThanOrEqual(AA_NORMAL);
  });

  it('leaves a passing foreground alone', () => {
    expect(ensureContrast('#000000', '#ffffff', AA_NORMAL)).toBe('#000000');
  });

  it('keeps large thresholds distinct', () => {
    const fixed = ensureContrast('#9a9a9a', '#ffffff', AA_LARGE);
    expect(contrastRatio(fixed, '#ffffff')).toBeGreaterThanOrEqual(AA_LARGE);
  });

  it('mixes and formats colours', () => {
    expect(mix('#000000', '#ffffff', 0.5)).toBe('#808080');
    expect(toHex({ r: 255, g: 0, b: 16 })).toBe('#ff0010');
  });
});
