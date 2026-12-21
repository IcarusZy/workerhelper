export function reserve(stock, order) {
  if (stock.holds.has(order.id)) throw new Error('already reserved');
  if (stock.available < order.quantity) throw new Error('out of stock');
  stock.available -= order.quantity;
  stock.holds.set(order.id, order.quantity);
}

export function release(stock, order) {
  const quantity = stock.holds.get(order.id);
  if (quantity === undefined) throw new Error('missing reservation');
  stock.holds.delete(order.id);
  stock.available += quantity;
}
