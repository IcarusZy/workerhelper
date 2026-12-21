import { release } from './inventory.mjs';

export function clearReservation(order, services) {
  release(services.stock, order);
  if (order.paymentId) services.payments.void(order.paymentId);
}

export function cancel(order, actor, services) {
  if (actor.store !== order.store || actor.role !== 'manager') throw new Error('forbidden');
  if (order.status !== 'approved') throw new Error('invalid status');
  clearReservation(order, services);
  order.status = 'cancelled';
}
