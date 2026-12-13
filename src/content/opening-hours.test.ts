import { expect, test } from 'bun:test';
import { localeCodes } from '../i18n/locales';
import { getOpeningHoursPack, officialHoursUrls, openingHoursLocales } from './opening-hours';

test('opening hours preserve seasonal limits, exclusions and uncertainty in every language', () => {
  expect(openingHoursLocales).toEqual(localeCodes);
  const questions = new Set<string>();
  for (const lang of localeCodes) {
    const copy = getOpeningHoursPack(lang);
    expect(copy.intro).toContain('09:00');
    expect(copy.intro).toContain('11:00');
    expect(copy.sourceNote).toContain('ParkQueueTimes.com');
    expect(copy.faq).toHaveLength(4);
    expect(copy.faq[0].answer).toContain('18:00');
    expect(copy.faq[0].answer).toContain('19:00');
    for (const date of ['24', '25', '2026']) expect(copy.faq[1].answer).toContain(date);
    for (const date of ['9', '10', '2027', 'ResortPass']) expect(copy.faq[2].answer).toContain(date);
    for (const { question } of copy.faq) questions.add(question);
    expect(officialHoursUrls[lang] ?? officialHoursUrls.en!).toStartWith('https://www.europapark.de/');
  }
  expect(questions.size).toBe(localeCodes.length * 4);
});
