import { requireEditor } from './access.mjs';

export function editNote(order, actor, note) {
  requireEditor(order, actor);
  order.note = note;
}
