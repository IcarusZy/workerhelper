import { reserve } from './inventory.mjs';

export function approve(order, actor, services) {
  if (actor.store !== order.store || actor.role !== 'reviewer') throw new Error('forbidden');
  if (order.status !== 'pending') throw new Error('invalid status');
  reserve(services.stock, order);
  order.status = 'approved';
}
