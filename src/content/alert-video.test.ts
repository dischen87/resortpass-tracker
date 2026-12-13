import { expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import { localeCodes } from '../i18n/locales';
import { alertCaptions, alertVideo, alertVideoSeconds } from './alert-video';

test('each localized Gold tutorial has a matching transcript, captions and continuous chapters', () => {
  const variants = new Set<string>();
  for (const lang of localeCodes) {
    const video = alertVideo(lang);
    const track = alertCaptions(lang);
    variants.add(track);
    expect(video.question).toContain('ResortPass Gold');
    expect(track).toStartWith('WEBVTT\n\n');
    expect(track).toContain('Silver');
    expect(track).toContain('Gold');
    let previous = 0;
    for (const cue of video.chapters) {
      expect(cue.start).toBe(previous);
      expect(cue.end).toBeGreaterThan(cue.start);
      expect(cue.text.length / (cue.end - cue.start)).toBeLessThanOrEqual(15);
      expect(track).toContain(cue.text);
      previous = cue.end;
    }
    expect(previous).toBe(alertVideoSeconds);
  }
  expect(variants.size).toBe(localeCodes.length);
});

test('every text direction has a small local recording and preview', () => {
  for (const dir of ['ltr', 'rtl']) {
    for (const ext of ['mp4', 'png']) {
      const data = readFileSync(new URL(`../../public/video/gold-${dir}.${ext}`, import.meta.url));
      expect(data.byteLength).toBeLessThan(100_000);
      expect(data.subarray(0,12).toString()).toContain(ext === 'mp4' ? 'ftyp' : 'PNG');
    }
  }
});
