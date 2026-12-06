// 집 보관함 화면 (T-015) — 가방 ↔ 보관함 두 칸 목록 옮기기

import {
  applyCoreResult,
  countUsedSlots,
  el,
  getItemMeta,
  itemIconEl,
  openScreenPanel,
  qtyPicker,
  toastMsg,
} from './common.js';

// 순수 도우미: 가방·보관함 사용 칸 요약
export function getStorageSummary(state) {
  const bag = state?.player?.inventory || [];
  const storage = state?.player?.storage || [];
  return {
    bagUsed: countUsedSlots(bag),
    bagCap: state?.player?.bagSize || bag.length,
    storageUsed: countUsedSlots(storage),
    storageCap: storage.length,
  };
}

export function open(ctx) {
  let selected = null; // { side: 'bag'|'storage', index: number, qty: number }

  return openScreenPanel(ctx, {
    title: '보관함',
    onRender(body, { rerender }) {
      const { state, core, ui } = ctx;
      const bag = state.player.inventory || [];
      const storage = state.player.storage || [];
      const summary = getStorageSummary(state);

      // 선택 항목 유효성 확인
      if (selected) {
        const list = selected.side === 'bag' ? bag : storage;
        const slot = list[selected.index];
        if (!slot) selected = null;
        else if (selected.qty > slot.qty) selected.qty = slot.qty;
      }

      const panes = el('div', 'mgs-storage-panes');

      // 가방 영역
      const bagPane = el('div', 'mgs-storage-pane');
      const bagHead = el('div', 'mgs-storage-pane-head');
      bagHead.append(el('span', '', '가방'), el('span', 'mgs-sub-count', `${summary.bagUsed} / ${summary.bagCap}`));
      const bagScroll = el('div', 'mgs-storage-scroll');
      if (summary.bagUsed === 0) {
        bagScroll.appendChild(el('div', 'mgs-empty', '가방이 비어 있어요.'));
      } else {
        bagScroll.appendChild(
          ui.itemGrid(bag, {
            showEmpty: false,
            selectedIndex: selected?.side === 'bag' ? selected.index : -1,
            getItem: (id) => getItemMeta(ctx, id),
            onTap(slot, idx) {
              if (selected?.side === 'bag' && selected.index === idx) selected = null;
              else selected = { side: 'bag', index: idx, qty: slot.qty || 1 };
              rerender();
            },
          }),
        );
      }
      bagPane.append(bagHead, bagScroll);

      // 보관함 영역
      const storagePane = el('div', 'mgs-storage-pane');
      const storageHead = el('div', 'mgs-storage-pane-head');
      storageHead.append(
        el('span', '', '보관함'),
        el('span', 'mgs-sub-count', `${summary.storageUsed} / ${summary.storageCap}`),
      );
      const storageScroll = el('div', 'mgs-storage-scroll');
      if (summary.storageUsed === 0) {
        storageScroll.appendChild(el('div', 'mgs-empty', '보관함이 비어 있어요.'));
      } else {
        storageScroll.appendChild(
          ui.itemGrid(storage, {
            showEmpty: false,
            selectedIndex: selected?.side === 'storage' ? selected.index : -1,
            getItem: (id) => getItemMeta(ctx, id),
            onTap(slot, idx) {
              if (selected?.side === 'storage' && selected.index === idx) selected = null;
              else selected = { side: 'storage', index: idx, qty: slot.qty || 1 };
              rerender();
            },
          }),
        );
      }
      storagePane.append(storageHead, storageScroll);

      panes.append(bagPane, storagePane);
      body.appendChild(panes);

      // 하단 옮기기 막대
      if (selected) {
        const fromBag = selected.side === 'bag';
        const slot = (fromBag ? bag : storage)[selected.index];
        const meta = getItemMeta(ctx, slot.id) || { id: slot.id, name: slot.id };

        const foot = el('div', 'mgs-sticky-foot');
        const info = el('div', 'mgs-detail-head');
        const iconBox = el('div', 'mgs-row-icon');
        iconBox.appendChild(itemIconEl(meta, 32, meta.name));
        const text = el('div', 'mgs-row-main');
        text.append(
          el('div', 'mgs-row-title', meta.name),
          el('div', 'mgs-row-sub', `${fromBag ? '가방' : '보관함'} · 보유 ${slot.qty}개`),
        );
        info.append(iconBox, text);

        const controls = el('div', 'mgs-btn-wrap');
        if (slot.qty > 1) {
          controls.appendChild(
            qtyPicker({
              min: 1,
              max: slot.qty,
              value: selected.qty,
              onChange(next) {
                if (selected) selected.qty = next;
              },
            }),
          );
        }

        const moveBtn = el(
          'button',
          'mgs-btn primary',
          fromBag ? '보관함에 넣기' : '가방으로 꺼내기',
        );
        moveBtn.type = 'button';
        moveBtn.addEventListener('click', () => {
          const qty = selected.qty || 1;
          const res = fromBag
            ? core.economy.storeItem(state, selected.index, qty)
            : core.economy.takeItem(state, selected.index, qty);
          if (applyCoreResult(ctx, res)) {
            toastMsg(
              ctx,
              `${meta.name} ${qty}개를 ${fromBag ? '보관함에 넣었어요.' : '가방으로 꺼냈어요.'}`,
            );
            selected = null;
            rerender();
          }
        });
        controls.appendChild(moveBtn);

        foot.append(info, controls);
        body.appendChild(foot);
      } else {
        body.appendChild(el('div', 'mgs-empty', '가방이나 보관함에서 물건을 눌러 옮겨 보세요.'));
      }
    },
  });
}
