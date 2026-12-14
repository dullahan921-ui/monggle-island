// 파일 내용은 기존 v1 저장 코드와 같다. 파일은 사용자가 고른 기기에서만 읽는다.
import { el, toastMsg } from './screens/common.js';

export function downloadButton(ctx) {
  const btn = el('button','mgs-btn primary','백업 파일 저장');
  btn.type = 'button';
  btn.addEventListener('click', () => {
    let url;
    try {
      const code = ctx.core.save.exportCode(ctx.state);
      url = URL.createObjectURL(new Blob([code],{type:'text/plain;charset=utf-8'}));
      const link = document.createElement('a');
      link.href = url;
      link.download = 'monggle-'+ctx.state.day.key+'.txt';
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch {
      toastMsg(ctx,'파일을 저장하지 못했어요. 아래 저장 코드를 복사해 주세요.');
    } finally {
      if (url) setTimeout(()=>URL.revokeObjectURL(url),60000);
    }
  });
  return btn;
}

export async function restoreCode(ctx, code, close, isOpen) {
  let saved;
  try {
    saved = ctx.core.save.importCode(code);
  } catch {
    toastMsg(ctx,'올바른 몽글섬 저장 코드인지 확인해 주세요.');
    return;
  }
  if (!isOpen()) return;
  const name = saved.player.name;
  const warning = ctx.state ? ' 지금 플레이 중인 섬을 덮어써요.' : '';
  const ok = await ctx.ui.confirm(name+'의 섬을 불러올까요? ('+saved.day.key+')'+warning,
    {okLabel:'불러오기',danger:true});
  if (!ok || !isOpen()) return;
  close();
  ctx.game.loadState(saved);
  if (ctx.game.lastSave) toastMsg(ctx,'섬을 불러와 저장했어요.');
}

export function restoreButton(ctx, close) {
  const wrap = el('div','mg-file-picker');
  const pick = el('button','mgs-btn','백업 파일 열기');
  pick.type = 'button';
  const input = el('input');
  input.type = 'file';
  input.accept = '.txt,text/plain';
  input.hidden = true;
  pick.addEventListener('click',() => input.click());
  input.addEventListener('change',async () => {
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    if (file.size > 5*1024*1024) {
      toastMsg(ctx,'5MB 이하의 몽글섬 백업 파일을 선택해 주세요.');
      return;
    }
    pick.disabled = true;
    try {
      const raw = await file.text();
      await restoreCode(ctx,raw,close,() => wrap.isConnected);
    } catch {
      toastMsg(ctx,'파일을 읽지 못했어요. 저장 코드를 확인해 주세요.');
    } finally { pick.disabled = false; }
  });
  wrap.append(pick,input);
  return wrap;
}
