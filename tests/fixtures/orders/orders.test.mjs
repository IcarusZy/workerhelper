import assert from 'node:assert/strict';
import { test } from 'node:test';
import { approve } from './src/orders.mjs';
import { cancel } from './src/cancellation.mjs';
import { editNote } from './src/notes.mjs';

const reviewer = { store: 'east', id: 10, role: 'reviewer' };
const manager = { store: 'east', id: 11, role: 'manager' };

function setup() {
  const order = { id: 1, store: 'east', owner: 12, status: 'pending', quantity: 3, paymentId: 'p7' };
  const stock = { available: 8, holds: new Map() };
  const voids = [];
  return { order, services: { stock, payments: { void: id => voids.push(id) } }, voids };
}

test('approval reserves stock once and leaves payment active', () => {
  const { order, services, voids } = setup();
  assert.throws(() => approve(order, manager, services), /forbidden/);
  approve(order, reviewer, services);
  assert.equal(order.status, 'approved');
  assert.throws(() => approve(order, reviewer, services), /invalid status/);
  assert.deepEqual(services.stock, { available: 5, holds: new Map([[1, 3]]) });
  assert.deepEqual(voids, []);
});

test('notes are editable by the owner and store managers', () => {
  const { order } = setup();
  editNote(order, { store: 'east', id: 12 }, 'pickup');
  assert.equal(order.note, 'pickup');
  editNote(order, manager, 'shipping');
  assert.throws(() => editNote(order, reviewer, 'pickup'), /forbidden/);
  assert.throws(() => editNote(order, { ...manager, store: 'west' }, ''), /forbidden/);
  assert.equal(order.note, 'shipping');
});

test('cancellation frees stock and voids the payment', () => {
  const { order, services, voids } = setup();
  approve(order, reviewer, services);
  cancel(order, manager, services);
  assert.equal(order.status, 'cancelled');
  assert.deepEqual(services.stock, { available: 8, holds: new Map() });
  assert.deepEqual(voids, ['p7']);
});
