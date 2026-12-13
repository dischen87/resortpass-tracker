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
