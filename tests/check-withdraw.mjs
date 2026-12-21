import assert from 'node:assert/strict';
import { join } from 'node:path';
import { test } from 'node:test';
import { pathToFileURL } from 'node:url';

const project = process.argv[2];
if (!project) throw new Error('Usage: node tests/check-withdraw.mjs <orders-directory>');
const { approve, withdraw } = await import(pathToFileURL(join(project, 'src/orders.mjs')));
assert.equal(typeof withdraw, 'function', 'Missing withdraw export in src/orders.mjs');

const owner = { store: 'north', id: 21, role: 'seller' };
const manager = { store: 'north', id: 22, role: 'manager' };
const reviewer = { store: 'north', id: 23, role: 'reviewer' };

function setup(status = 'approved') {
  const order = {
    id: 42, store: 'north', owner: 21, status: 'pending',
    quantity: 4, note: 'pickup', paymentId: 'pay-42',
  };
  const stock = { available: 10, holds: new Map([[41, 2]]) };
  const voids = [];
  const services = { stock, payments: { void: id => voids.push(id) } };
  if (status === 'approved') approve(order, reviewer, services);
  else order.status = status;
  return { order, services, voids };
}

function expectRejected({ order, services, voids }, actor, error) {
  const before = structuredClone({ order, stock: services.stock });
  assert.throws(() => withdraw(order, actor, services), error);
  assert.deepEqual({ order, stock: services.stock }, before);
  assert.deepEqual(voids, []);
}

for (const actor of [owner, manager]) {
  test(`${actor.role} can withdraw once, preserving payment and other orders`, () => {
    const sample = setup();
    const { order, services, voids } = sample;
    const approved = structuredClone(order);
    withdraw(order, actor, services);
    assert.deepEqual(order, { ...approved, status: 'pending' });
    assert.deepEqual(services.stock, { available: 10, holds: new Map([[41, 2]]) });
    assert.deepEqual(voids, []);
    expectRejected(sample, actor, /invalid status/);
    approve(order, reviewer, services);
    assert.deepEqual(order, approved);
    assert.deepEqual(services.stock, { available: 6, holds: new Map([[41, 2], [42, 4]]) });
    assert.deepEqual(voids, []);
  });
}

test('other staff and out-of-store editors cannot withdraw', () => {
  for (const actor of [reviewer, { ...owner, id: 24 }, { ...manager, store: 'south' }, { ...owner, store: 'south' }]) {
    expectRejected(setup(), actor, /forbidden/);
  }
});

test('pending and cancelled orders stay unchanged', () => {
  for (const status of ['pending', 'cancelled']) {
    expectRejected(setup(status), owner, /invalid status/);
  }
});
