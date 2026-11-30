import { describe, expect, it } from 'vitest';
import { similarity } from './similarity';

describe('similarity (OCR vs dataset text)', () => {
  it('identical text scores 100, ignoring case, punctuation, spacing and Arabic diacritics', () => {
    expect(similarity('Sugar, Cocoa butter; Milk', 'sugar cocoa  butter milk')).toBe(100);
    expect(similarity('بَاقِلَّاء، سكر', 'باقلاء سكر')).toBe(100);
  });
  it('unrelated text scores low, empty text scores 0', () => {
    expect(similarity('sugar cocoa butter', 'zzz qqq www')).toBeLessThan(15);
    expect(similarity('', 'sugar')).toBe(0);
  });
  it('small OCR errors keep a high score', () => {
    expect(similarity('sugar, cocoa butter, skimmed milk powder', 'sugar, cocoa buter, skimed milk powder')).toBeGreaterThan(85);
  });
});
