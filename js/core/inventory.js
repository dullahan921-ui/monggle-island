// 가방. 칸 배열, 빈칸은 null. 칸: { id, qty, durability? } (Lead 기반 파일, DESIGN.md 8.2)
import { requireItem, stackLimit } from './items.js';

export const INVENTORY_SIZE = 20;

export function createInventory(size = INVENTORY_SIZE) {
  return Array.from({ length: size }, () => null);
}

function newSlot(id, qty) {
  const it = requireItem(id);
  const slot = { id, qty };
  if (typeof it.durability === 'number') slot.durability = it.durability;
  return slot;
}

// 넣을 수 있는 만큼 넣고, 못 넣은 수량을 돌려준다 (0이면 전부 넣음).
export function addItem(inv, id, qty = 1) {
  const limit = stackLimit(id);
  let left = qty;
  if (limit > 1) {
    for (const s of inv) {
      if (left <= 0) break;
      if (s && s.id === id && s.qty < limit) {
        const n = Math.min(limit - s.qty, left);
        s.qty += n;
        left -= n;
      }
    }
  }
  for (let i = 0; i < inv.length && left > 0; i++) {
    if (inv[i] === null) {
      const n = Math.min(limit, left);
      inv[i] = newSlot(id, n);
      left -= n;
    }
  }
  return left;
}

export function canAdd(inv, id, qty = 1) {
  const copy = inv.map((s) => (s ? { ...s } : null));
  return addItem(copy, id, qty) === 0;
}

export function countItem(inv, id) {
  return inv.reduce((n, s) => n + (s && s.id === id ? s.qty : 0), 0);
}

// 충분할 때만 뺀다. 뒤쪽 칸부터.
export function removeItem(inv, id, qty = 1) {
  if (countItem(inv, id) < qty) return false;
  let left = qty;
  for (let i = inv.length - 1; i >= 0 && left > 0; i--) {
    const s = inv[i];
    if (s && s.id === id) {
      const n = Math.min(s.qty, left);
      s.qty -= n;
      left -= n;
      if (s.qty === 0) inv[i] = null;
    }
  }
  return true;
}

export function removeAt(inv, index, qty = 1) {
  const s = inv[index];
  if (!s || s.qty < qty) return false;
  s.qty -= qty;
  if (s.qty === 0) inv[index] = null;
  return true;
}

export function freeSlots(inv) {
  return inv.filter((s) => s === null).length;
}

// 도구 사용 1회. 내구도가 0이 되면 칸을 비우고 broken: true.
export function useDurability(inv, index) {
  const s = inv[index];
  if (!s || typeof s.durability !== 'number') return { broken: false };
  s.durability -= 1;
  if (s.durability <= 0) {
    inv[index] = null;
    return { broken: true, id: s.id };
  }
  return { broken: false };
}
