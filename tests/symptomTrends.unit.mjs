import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import os from 'node:os';
import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const esbuild = require('esbuild');

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'saheli-trends-unit-'));
const bundlePath = path.join(tmpDir, 'trends-bundle.cjs');

await esbuild.build({
  stdin: {
    contents: `
      export * from './src/modules/pregnancy/symptomTrendsAnalytics.ts';
      export { TRANSLATIONS } from './src/services/i18n.ts';
    `,
    resolveDir: process.cwd(),
    loader: 'ts',
  },
  bundle: true,
  platform: 'node',
  format: 'cjs',
  outfile: bundlePath,
});

const mod = require(bundlePath);

function makeCheckIn(overrides) {
  return {
    id: overrides.id,
    pregnancyProfileId: 'pregnancy-profile-primary',
    checkInDate: overrides.checkInDate,
    pregnancyWeek: overrides.pregnancyWeek ?? 20,
    mood: overrides.mood ?? 'calm',
    energyLevel: overrides.energyLevel ?? 'moderate',
    sleepQuality: overrides.sleepQuality ?? 'good',
    symptoms: overrides.symptoms ?? ['none'],
    symptomDescription: '',
    notes: '',
    createdAt: `${overrides.checkInDate}T09:00:00Z`,
    updatedAt: `${overrides.checkInDate}T09:00:00Z`,
  };
}

const SAMPLE_CHECK_INS = [
  makeCheckIn({
    id: 'c1',
    checkInDate: '2026-12-10', // 3 days before 2026-12-13 (in 4w, 8w, 12w)
    pregnancyWeek: 24,
    mood: 'happy',
    energyLevel: 'high',
    sleepQuality: 'very_good',
    symptoms: ['fatigue', 'heartburn'],
  }),
  makeCheckIn({
    id: 'c2',
    checkInDate: '2026-11-10', // 33 days before 2026-12-13 (in 8w, 12w; NOT 4w)
    pregnancyWeek: 20,
    mood: 'calm',
    energyLevel: 'moderate',
    sleepQuality: 'good',
    symptoms: ['fatigue', 'back_discomfort'],
  }),
  makeCheckIn({
    id: 'c3',
    checkInDate: '2026-10-10', // 64 days before 2026-12-13 (in 12w; NOT 4w, 8w)
    pregnancyWeek: 15,
    mood: 'anxious',
    energyLevel: 'low',
    sleepQuality: 'fair',
    symptoms: ['none'],
  }),
  makeCheckIn({
    id: 'c4',
    checkInDate: '2026-09-01', // 103 days before 2026-12-13 (only in 'all')
    pregnancyWeek: 10,
    mood: 'calm',
    energyLevel: 'very_low',
    sleepQuality: 'poor',
    symptoms: ['nausea', 'fatigue'],
  }),
];

test('Symptom frequency counts each symptom accurately and excludes None', () => {
  const freqs = mod.calculateSymptomFrequencies(SAMPLE_CHECK_INS);
  // Total = 4 check-ins: fatigue=3 (75%), heartburn=1 (25%), back_discomfort=1 (25%), nausea=1 (25%); 'none' excluded!
  assert.equal(freqs.some((item) => item.symptom === 'none'), false);
  assert.deepEqual(freqs[0], { symptom: 'fatigue', count: 3, percentage: 75 });
  assert.equal(freqs.length, 4);
});

test('Mood, energy, and sleep distributions sum accurately across recorded check-ins', () => {
  const summary = mod.computeSymptomTrendsSummary(SAMPLE_CHECK_INS);
  assert.equal(summary.totalCheckIns, 4);
  assert.equal(summary.noneOnlyCheckIns, 1);
  assert.equal(summary.hasSufficientTrendData, true);
  assert.deepEqual(
    summary.topSymptoms.map((s) => s.symptom),
    ['fatigue']
  );

  // Mood: happy=1(25%), calm=2(50%), anxious=1(25%)
  const moodMap = Object.fromEntries(
    summary.moodDistribution.map((m) => [m.key, m])
  );
  assert.equal(moodMap.calm.count, 2);
  assert.equal(moodMap.calm.percentage, 50);
  assert.equal(moodMap.happy.count, 1);
  assert.equal(moodMap.anxious.count, 1);

  // Energy: 1 each (25% each)
  const energyMap = Object.fromEntries(
    summary.energyDistribution.map((e) => [e.key, e])
  );
  assert.equal(energyMap.high.percentage, 25);
  assert.equal(energyMap.very_low.percentage, 25);

  // Sleep: 1 each (25% each)
  const sleepMap = Object.fromEntries(
    summary.sleepDistribution.map((s) => [s.key, s])
  );
  assert.equal(sleepMap.very_good.count, 1);
  assert.equal(sleepMap.poor.count, 1);
});

test('Date filters (all, 4w, 8w, 12w) filter strictly on actual checkInDate without mutating records', () => {
  const ref = '2026-12-13';
  const snapshot = JSON.stringify(SAMPLE_CHECK_INS);

  const w4 = mod.filterCheckInsByDateRange(SAMPLE_CHECK_INS, '4w', ref);
  assert.deepEqual(
    w4.map((c) => c.id),
    ['c1']
  );

  const w8 = mod.filterCheckInsByDateRange(SAMPLE_CHECK_INS, '8w', ref);
  assert.deepEqual(
    w8.map((c) => c.id),
    ['c1', 'c2']
  );

  const w12 = mod.filterCheckInsByDateRange(SAMPLE_CHECK_INS, '12w', ref);
  assert.deepEqual(
    w12.map((c) => c.id),
    ['c1', 'c2', 'c3']
  );

  const all = mod.filterCheckInsByDateRange(SAMPLE_CHECK_INS, 'all', ref);
  assert.equal(all.length, 4);

  // Ensure original array & records were never modified
  assert.equal(JSON.stringify(SAMPLE_CHECK_INS), snapshot);
});

test('Empty history and insufficient records (1 record) states are handled without inventing trends', () => {
  const empty = mod.computeSymptomTrendsSummary([]);
  assert.equal(empty.totalCheckIns, 0);
  assert.equal(empty.symptomFrequencies.length, 0);
  assert.equal(empty.hasSufficientTrendData, false);

  const single = mod.computeSymptomTrendsSummary([SAMPLE_CHECK_INS[0]]);
  assert.equal(single.totalCheckIns, 1);
  assert.equal(single.hasSufficientTrendData, false);
  assert.equal(single.chronologicalSeries.length, 1);
  assert.equal(single.symptomFrequencies[0].percentage, 100);
});

test('Chronological series orders oldest-to-newest across check-in dates', () => {
  const summary = mod.computeSymptomTrendsSummary(SAMPLE_CHECK_INS);
  assert.deepEqual(
    summary.chronologicalSeries.map((pt) => pt.id),
    ['c4', 'c3', 'c2', 'c1']
  );
});

test('English, Hindi, and Kannada symptomTrends translations are complete', () => {
  for (const lang of ['en', 'hi', 'kn']) {
    const st = mod.TRANSLATIONS[lang].symptomTrends;
    assert.ok(st.pageTitle.length > 0);
    assert.ok(st.safetyBody.length > 0);
    assert.ok(st.filters.all.length > 0);
    assert.ok(st.filters.w4.length > 0);
    assert.ok(st.filters.w8.length > 0);
    assert.ok(st.filters.w12.length > 0);
    assert.ok(st.emptyTitle.length > 0);
    assert.ok(st.insufficientTitle.length > 0);
  }
});

