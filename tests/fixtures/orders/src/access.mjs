export function requireEditor(order, actor) {
  if (actor.store !== order.store || (actor.id !== order.owner && actor.role !== 'manager')) {
    throw new Error('forbidden');
  }
}
