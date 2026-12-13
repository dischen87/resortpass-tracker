import { expect, test } from 'bun:test';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { archivePhotos } from './news-archive';
import { getParkNews, parkDate } from './park-news';

test('archival photos have a source, the correct license and an unchanged local copy', () => {
  for (const photo of Object.values(archivePhotos)) {
    const file = readFileSync(new URL('../../public' + photo.path, import.meta.url));
    expect(createHash('sha1').update(file).digest('hex')).toEqual(photo.sha1);
    expect(photo.source).toStartWith('https://commons.wikimedia.org/wiki/File:');
    expect<string>(photo.url).toEqual('https://creativecommons.org/licenses/by-sa/' + photo.license.slice(-3) + '/');
  }
});

test('park news rotates at local midnight, including both January expiry dates', () => {
  const december = getParkNews('2026-12-12');
  expect(december).toHaveLength(3);
  for (const story of december) {
    for (const copy of Object.values(story.copy)) {
      expect(copy.source).toStartWith('https://www.europapark.de/');
      expect(copy.alt.length).toBeGreaterThan(12);
    }
  }
  const january = getParkNews(parkDate(new Date('2026-12-25T23:00:00Z')));
  expect(january[0]!.copy.de.headline).not.toEqual(december[0]!.copy.de.headline);
  expect(getParkNews('2027-01-09')).toHaveLength(3);
  expect(getParkNews('2027-01-10')).toHaveLength(2);
  expect(getParkNews('2027-01-11')).toHaveLength(1);
});

import { localeCodes } from '../i18n/locales';
import { newsEditions } from './park-news-copy';

test('all 17 park news editions preserve dates, conditions and localized source labels', () => {
  const december = getParkNews('2026-12-25');
  const january = getParkNews('2026-12-26');
  for (const { copy } of december) {
    expect(new Set(Object.values(copy).map(story => story.answer)).size).toBe(localeCodes.length);
  }
  for (const lang of localeCodes) {
    const [winter, euroMir, renewal] = december.map(story => story.copy[lang]);
    expect(winter.lead).toContain('24');
    expect(winter.lead).toContain('25');
    expect(winter.lead).toContain('2026');
    expect(winter.question).toContain('10');
    expect(winter.answer).toContain('ResortPass');
    expect(january[0].copy[lang].lead).not.toContain('2026');
    expect(january[0].copy[lang].lead).toContain('2027');
    expect(january[0].copy[lang].headline).not.toBe(winter.headline);
    expect(euroMir.lead).toContain('30');
    expect(euroMir.lead).toContain('2027');
    expect(renewal.lead).toContain('14');
    expect(newsEditions[lang].credit).toHaveLength(4);
    for (const story of [winter, euroMir, renewal]) {
      const sourceLang = ['de', 'fr', 'it', 'en', 'nl'].includes(lang) ? lang : 'en';
      expect<string>(story.sourceLang).toBe(sourceLang);
      expect(story.source).toStartWith(`https://www.europapark.de/${sourceLang}/`);
    }
  }
});
