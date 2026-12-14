// 화면을 미리 연결한다. 메뉴를 누른 뒤 추가 다운로드를 기다리며 입력이 막히지 않는다.
import { settleInRoom } from './scenes.js';
import { open as bag } from '../ui/screens/bag.js';
import { open as dex } from '../ui/screens/dex.js';
import { open as goals } from '../ui/screens/goals.js';
import { open as map } from '../ui/screens/map.js';
import { open as tutorial } from '../ui/screens/tutorial.js';
import { open as settings } from '../ui/screens/settings.js';
import { open as newgame } from '../ui/screens/newgame.js';
import { open as shop } from '../ui/screens/shop.js';
import { open as office } from '../ui/screens/office.js';
import { open as museum } from '../ui/screens/museum.js';
import { open as craft } from '../ui/screens/craft.js';
import { open as storage } from '../ui/screens/storage.js';
import { open as decorate } from '../ui/screens/decorate.js';
import { fillMenu } from '../ui/menu.js';

const screens = { bag, dex, goals, map, tutorial, settings, newgame, shop, office, museum, craft, storage, decorate };
export const menu = { bag: '가방', dex: '도감', goals: '별도장', map: '지도', tutorial: '도움말', settings: '설정·저장' };

export function createScreens(game) {
  let active = null;
  function finish(entry) {
    if (entry.name === 'decorate') {
      game.clearSelectedFurniture();
      game.dragPreview = null;
      settleInRoom(game.state);
    }
    if (entry !== active) return; // 메뉴 사이를 이동할 때는 조작을 다시 켜지 않는다.
    active = null;
    game.controls.setVisible(Boolean(game.state) && !game.ui.isBlocking());
    game.refresh();
    game.save();
  }
  function openScreen(name, extra, fromMenu = false) {
    const previous = active;
    const entry = { name };
    active = entry;
    const close = () => finish(entry);
    try {
      game.controls.setVisible(false);
      previous?.handle?.close();
      game.audio.sfx('menu');
      if (name === 'menu') {
        entry.handle = game.ui.openPanel({ title: '메뉴', onClose: close, content(body) {
          const choices = { ...menu };
          if (game.state.player.scene === 'home') choices.decorate = '집 꾸미기';
          fillMenu(body, game, choices, key => {
            if (active !== entry) return;
            if (key === 'decorate') game.enterDecorate();
            else openScreen(key, undefined, true);
          });
        } });
      } else {
        const backToMenu = fromMenu ? () => { if (active === entry) openScreen('menu'); } : null;
        entry.handle = screens[name]({ state: game.state, game, core: game.core, ui: game.ui,
          now: game.now, save: game.save, refresh: game.refresh, close, extra, backToMenu });
      }
    } catch (error) {
      close();
      console.error('화면을 열지 못했어요.', name, error);
      game.ui.toast('화면을 열지 못했어요. 다시 눌러 주세요.');
    }
  }
  return { openScreen, get name() { return active?.name; },
    update: () => active?.handle?.refresh?.(),
    updateClock: () => {
      if (['shop','goals','dex','office'].includes(active?.name)) active.handle?.rerender?.();
    },
    close: () => { if (active && !active.handle) finish(active); else active?.handle?.close(); } };
}
