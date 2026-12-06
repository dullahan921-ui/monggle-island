import { settleInRoom } from './scenes.js';

export const menu = { bag: '가방', dex: '도감', goals: '별도장', map: '지도', tutorial: '도움말', settings: '설정·저장' };

export function createScreens(game) {
  let active = null;
  function finish(entry) {
    if (entry !== active) return;
    active = null;
    if (entry.name === 'decorate') {
      game.clearSelectedFurniture();
      game.dragPreview = null;
      settleInRoom(game.state);
    }
    game.controls.closeToolRing();
    game.controls.setVisible(Boolean(game.state));
    game.refresh();
    game.save();
  }
  async function openScreen(name, extra) {
    active?.handle?.close();
    const entry = { name };
    active = entry;
    game.controls.closeToolRing();
    game.controls.setVisible(false);
    game.audio.sfx('menu');
    const close = () => finish(entry);
    try {
      if (name === 'menu') {
        entry.handle = game.ui.openPanel({ title: '메뉴', onClose: close, content(body, dismiss) {
          const choices = { ...menu };
          if (game.state.player.scene === 'home') choices.decorate = '집 꾸미기';
          for (const [key, label] of Object.entries(choices)) {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'mgs-btn';
            button.textContent = label;
            button.onclick = () => { dismiss(); if (key === 'decorate') game.enterDecorate(); else openScreen(key); };
            body.append(button);
          }
        } });
      } else {
        let screen;
        try { screen = await import('../ui/screens/' + name + '.js'); }
        catch { if (active === entry) { close(); game.ui.toast('준비 중'); } return; }
        if (active !== entry) return;
        entry.handle = screen.open({ state: game.state, game, core: game.core, ui: game.ui,
          now: game.now, save: game.save, refresh: game.refresh, close, extra });
      }
    } catch (error) {
      close();
      game.ui.toast('화면을 열지 못했어요.');
      throw error;
    }
  }
  return { openScreen, get name() { return active?.name; },
    update: () => active?.handle?.refresh?.(),
    updateClock: () => {
      if (['shop','goals','dex','office'].includes(active?.name)) active.handle?.rerender?.();
    },
    close: () => { if (active && !active.handle) finish(active); else active?.handle?.close(); } };
}
