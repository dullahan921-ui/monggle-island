import { getItem } from '../core/items.js';
import { moveFurniture, placeFurniture } from '../core/housing.js';

export function furnitureAt(items, x, y, floorOnly = false) {
  return items?.findLast(piece => {
    const item = getItem(piece.id);
    if (!item || (floorOnly && item.wall)) return false;
    const [w,h] = item.size;
    const rotated = piece.rot % 2;
    return x >= piece.x && y >= piece.y && x < piece.x + (rotated?h:w) && y < piece.y + (rotated?w:h);
  });
}

export function bindDecoration(game) {
  const { canvas } = game;
  let pending = null, drag = null;
  game.selectedFurniture = null;
  Object.defineProperty(game,'currentRoom',{get:()=>game.state?.player.roomIndex ?? 0});
  function cancelDrag(event) {
    if (!drag || (event && event.pointerId !== drag.pointer)) return;
    const id = drag.pointer;
    drag = game.dragPreview = null;
    try { if (canvas.hasPointerCapture?.(id)) canvas.releasePointerCapture(id); } catch {}
  }
  game.controls.on('reset', () => cancelDrag());
  game.clearSelectedFurniture = () => { cancelDrag(); game.selectedFurniture = null; pending = null; };
  game.setRoom = idx => {
    if (game.state.player.scene !== 'home' || !game.state.house.rooms[idx]) return;
    const room = game.state.house.rooms[idx];
    game.state.player.roomIndex = idx;
    game.state.player.x = Math.floor(room.w/2)+0.5;
    game.state.player.y = room.h-0.5;
    game.clearSelectedFurniture();
    game.view = null;
    game.refresh();
    game.save();
  };
  game.enterDecorate = async (idx = game.currentRoom) => {
    if (game.state?.player.scene !== 'home') return;
    if (idx !== game.currentRoom) game.setRoom(idx);
    game.clearSelectedFurniture();
    await game.openScreen('decorate');
  };
  game.exitDecorate = () => {
    game.clearSelectedFurniture();
    game.screens.close();
  };
  game.startPlaceFurniture = idx => {
    if (getItem(game.state.player.inventory[idx]?.id)?.category !== 'furniture') return;
    game.clearSelectedFurniture();
    pending = idx;
    game.ui.toast('놓을 칸을 눌러 주세요.');
  };
  game.placeFurnitureFromBag = async idx => {
    await game.enterDecorate();
    game.startPlaceFurniture(idx);
  };

  function cell(event) {
    const rect = canvas.getBoundingClientRect();
    const p = game.renderer.screenToTile(event.clientX-rect.left,event.clientY-rect.top,game.view);
    return {x:Math.floor(p.x),y:Math.floor(p.y)};
  }
  canvas.addEventListener('pointerdown', event => {
    if (game.screens.name !== 'decorate' || !game.view || game.ui.isBlocking() || drag) return;
    const {x,y} = cell(event), room = game.state.house.rooms[game.currentRoom];
    if (pending !== null) {
      const result = placeFurniture(game.state,game.currentRoom,pending,x,y,0);
      if (result.ok) {
        pending = null;
        game.selectedFurniture = room.items.at(-1).uid;
        game.save();
      }
      game.applyEvents(result.events);
      return;
    }
    const piece = furnitureAt(room.items,x,y);
    game.selectedFurniture = piece?.uid ?? null;
    if (piece) {
      drag = { piece, dx:x-piece.x, dy:y-piece.y, pointer:event.pointerId, x:piece.x, y:piece.y };
      try { canvas.setPointerCapture?.(event.pointerId); } catch {}
    }
    game.refresh();
  });
  function position(event) {
    if (drag?.pointer !== event.pointerId) return;
    const {x,y} = cell(event);
    drag.x = x-drag.dx;
    drag.y = y-drag.dy;
    game.dragPreview = {uid:drag.piece.uid,x:drag.x,y:drag.y};
  }
  canvas.addEventListener('pointermove',position);
  canvas.addEventListener('pointerup',event => {
    if (drag?.pointer !== event.pointerId) return;
    position(event);
    const {piece,x,y} = drag;
    drag = game.dragPreview = null;
    if (piece.x === x && piece.y === y) return;
    const result = moveFurniture(game.state,game.currentRoom,piece.uid,x,y);
    game.applyEvents(result.events);
    if (result.ok) game.save();
  });
  canvas.addEventListener('pointercancel', cancelDrag);
  canvas.addEventListener('lostpointercapture', cancelDrag);
}
