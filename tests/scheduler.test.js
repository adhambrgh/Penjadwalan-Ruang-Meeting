import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { detectConflicts, findAvailableSlot } from '../src/scheduler.js';

const soal = JSON.parse(readFileSync(new URL('../data.json', import.meta.url), 'utf8'));

test('deteksi bentrok data soal -> B1 & B2', () => {
  assert.deepEqual(detectConflicts(soal), [['B1', 'B2']]);
});

test('jadwal kosong ruang A 120 menit -> 11:00-13:00 (B1+B2 digabung)', () => {
  assert.deepEqual(findAvailableSlot(soal, 'A', 120), { mulai: '11:00', selesai: '13:00' });
});

test('ruang A 240 menit -> ruangan penuh', () => {
  assert.throws(() => findAvailableSlot(soal, 'A', 240), /Ruangan penuh/);
});

test('data tak berurutan & pemesanan bersambung tidak dianggap bentrok', () => {
  const data = [
    { id: 'C2', ruang: 'A', mulai: '14:00', selesai: '15:00' },
    { id: 'C1', ruang: 'A', mulai: '13:00', selesai: '14:00' },
    { id: 'D1', ruang: 'B', mulai: '09:00', selesai: '10:00' },
  ];
  assert.deepEqual(detectConflicts(data), []);
});

test('ruang tak dikenal & durasi tidak valid -> error terpisah', () => {
  assert.throws(() => findAvailableSlot(soal, 'Z', 60), /Ruang tidak dikenal/);
  assert.throws(() => findAvailableSlot(soal, 'A', 0), /Durasi tidak valid/);
});
