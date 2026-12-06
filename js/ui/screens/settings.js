// 설정·저장 코드 화면 (T-015) — 소리/음악/휘어짐/진동/왼손 토글, 저장 코드 내보내기·불러오기, 처음부터(2회 확인)

import {
  el,
  openScreenPanel,
  toastMsg,
} from './common.js';

export const SETTING_ITEMS = Object.freeze([
  { key: 'sound', label: '효과음', desc: '걷기·도구·알림 소리' },
  { key: 'music', label: '배경 음악', desc: '시간대별 잔잔한 화음' },
  { key: 'curve', label: '지형 휘어짐 효과', desc: '멀리 있는 땅이 둥글게 휘어 보여요' },
  { key: 'vibrate', label: '진동', desc: '낚시 입질과 덥석 진동' },
  { key: 'leftHanded', label: '왼손 모드', desc: '조이스틱과 버튼 좌우 바꾸기' },
]);

// 순수 도우미: 설정 값 토글
export function toggleSetting(state, key) {
  if (!state || !state.settings || !(key in state.settings)) return null;
  state.settings[key] = !state.settings[key];
  return state.settings[key];
}

async function copyText(text, textarea) {
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // 폴백으로 진행
  }
  if (textarea && typeof document !== 'undefined') {
    try {
      textarea.focus();
      textarea.select();
      return document.execCommand('copy');
    } catch {
      return false;
    }
  }
  return false;
}

export function open(ctx) {
  let importDraft = '';

  return openScreenPanel(ctx, {
    title: '설정·저장',
    onRender(body, { rerender, close }) {
      const { state, core, ui } = ctx;

      // 1. 게임 설정 토글 5종
      const settingsList = el('div', 'mgs-list');
      for (const item of SETTING_ITEMS) {
        const isOn = Boolean(state.settings?.[item.key]);
        const row = el('div', 'mgs-switch-row');
        const info = el('div', 'mgs-row-main');
        info.append(
          el('div', 'mgs-switch-label', item.label),
          el('div', 'mgs-row-sub', item.desc),
        );

        const btn = el('button', 'mgs-switch-btn' + (isOn ? ' on' : ''), isOn ? '켜짐' : '꺼짐');
        btn.type = 'button';
        btn.setAttribute('aria-pressed', isOn ? 'true' : 'false');
        btn.addEventListener('click', () => {
          toggleSetting(state, item.key);
          ctx.game?.applySettings?.(state.settings);
          ctx.refresh?.();
          ctx.save?.();
          rerender();
        });

        row.append(info, btn);
        settingsList.appendChild(row);
      }
      body.appendChild(settingsList);

      // 2. 저장 코드 내보내기
      const exportCard = el('div', 'mgs-card');
      exportCard.append(
        el('h3', 'mgs-card-title', '저장 코드 내보내기'),
        el('div', 'mgs-row-sub', '다른 기기로 옮기거나 백업할 때 아래 코드를 복사해 두세요.'),
      );

      let exported = '';
      try {
        exported = core.save.exportCode(state);
      } catch {
        exported = '';
      }

      const exportArea = el('textarea', 'mgs-textarea');
      exportArea.readOnly = true;
      exportArea.value = exported;
      exportArea.setAttribute('aria-label', '저장 코드');

      const copyBtn = el('button', 'mgs-btn primary', '저장 코드 복사');
      copyBtn.type = 'button';
      copyBtn.disabled = !exported;
      copyBtn.addEventListener('click', async () => {
        const ok = await copyText(exported, exportArea);
        toastMsg(ctx, ok ? '저장 코드를 복사했어요.' : '복사에 실패했어요. 칸을 길게 눌러 직접 복사해 주세요.');
      });

      exportCard.append(exportArea, copyBtn);
      body.appendChild(exportCard);

      // 3. 저장 코드 불러오기
      const importCard = el('div', 'mgs-card');
      importCard.append(
        el('h3', 'mgs-card-title', '저장 코드 불러오기'),
        el('div', 'mgs-row-sub', '복사해 둔 저장 코드를 붙여넣으면 지금 섬을 덮어쓰고 다시 시작해요.'),
      );

      const importArea = el('textarea', 'mgs-textarea');
      importArea.placeholder = '여기에 저장 코드를 붙여넣으세요';
      importArea.value = importDraft;
      importArea.setAttribute('aria-label', '불러올 저장 코드 입력');
      importArea.addEventListener('input', () => {
        importDraft = importArea.value;
      });

      const importBtn = el('button', 'mgs-btn amber', '불러오기');
      importBtn.type = 'button';
      importBtn.addEventListener('click', async () => {
        const raw = importArea.value.trim();
        if (!raw) {
          toastMsg(ctx, '저장 코드를 먼저 붙여넣어 주세요.');
          return;
        }
        let loaded;
        try {
          loaded = core.save.importCode(raw);
        } catch {
          toastMsg(ctx, '저장 코드가 올바르지 않아요. 빠진 글자가 없는지 확인해 주세요.');
          return;
        }
        const ok = await ui.confirm(
          '지금 섬 데이터를 덮어쓰고 불러온 저장 코드로 다시 시작할까요?',
          { okLabel: '불러오기', danger: true },
        );
        if (!ok) return;

        if (typeof ctx.game?.loadState === 'function') {
          close();
          ctx.game.loadState(loaded);
          toastMsg(ctx, '저장 코드를 불러왔어요!');
        } else if (typeof localStorage !== 'undefined') {
          try {
            localStorage.setItem(core.save.SAVE_KEY, core.save.serialize(loaded));
            close();
            if (typeof location !== 'undefined' && typeof location.reload === 'function') {
              location.reload();
            }
          } catch {
            toastMsg(ctx, '저장에 실패했어요. 브라우저 저장 공간을 확인해 주세요.');
          }
        } else {
          toastMsg(ctx, '저장 코드 불러오기 연결은 준비 중이에요.');
        }
      });

      importCard.append(importArea, importBtn);
      body.appendChild(importCard);

      // 4. 처음부터 하기 (두 번 확인)
      const resetCard = el('div', 'mgs-card');
      resetCard.append(
        el('h3', 'mgs-card-title', '처음부터 하기'),
        el('div', 'mgs-row-sub', '지금 섬을 모두 지우고 새 섬으로 이사 갈 수 있어요.'),
      );

      const resetBtn = el('button', 'mgs-btn danger', '처음부터 하기');
      resetBtn.type = 'button';
      resetBtn.addEventListener('click', async () => {
        const first = await ui.confirm(
          '지금 섬 데이터를 모두 지우고 처음부터 시작할까요?',
          { danger: true, okLabel: '계속' },
        );
        if (!first) return;
        const second = await ui.confirm(
          '정말로 모두 지울까요? 백업하지 않은 기록은 되돌릴 수 없어요.',
          { danger: true, okLabel: '모두 지우기' },
        );
        if (!second) return;

        if (typeof ctx.game?.resetGame === 'function') {
          close();
          ctx.game.resetGame();
        } else if (typeof localStorage !== 'undefined') {
          localStorage.removeItem(core.save.SAVE_KEY);
          close();
          if (typeof location !== 'undefined' && typeof location.reload === 'function') {
            location.reload();
          }
        } else {
          toastMsg(ctx, '처음부터 하기 기능은 준비 중이에요.');
        }
      });

      resetCard.appendChild(resetBtn);
      body.appendChild(resetCard);
    },
  });
}
