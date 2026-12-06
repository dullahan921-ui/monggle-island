// iOS Safari(WebKit) 호환성 폴리필 및 전역 오류 토스트 (T-023)
// ES 모듈보다 먼저 일반 스크립트로 실행되므로 구형 문법(ES5/ES6 기본)만 사용한다.
(function (global) {
  'use strict';

  if (typeof global.structuredClone !== 'function') {
    global.structuredClone = function structuredClone(value) {
      if (value === undefined) return undefined;
      return JSON.parse(JSON.stringify(value));
    };
  }

  if (typeof Array.prototype.findLast !== 'function') {
    Object.defineProperty(Array.prototype, 'findLast', {
      value: function findLast(predicate, thisArg) {
        if (this == null) {
          throw new TypeError('Array.prototype.findLast called on null or undefined');
        }
        if (typeof predicate !== 'function') {
          throw new TypeError(String(predicate) + ' is not a function');
        }
        var list = Object(this);
        var len = list.length >>> 0;
        for (var i = len - 1; i >= 0; i--) {
          var val = list[i];
          if (predicate.call(thisArg, val, i, list)) return val;
        }
        return undefined;
      },
      writable: true,
      configurable: true,
    });
  }

  if (typeof Array.prototype.at !== 'function') {
    Object.defineProperty(Array.prototype, 'at', {
      value: function at(index) {
        if (this == null) {
          throw new TypeError('Array.prototype.at called on null or undefined');
        }
        var list = Object(this);
        var len = list.length >>> 0;
        var n = Number(index);
        if (n !== n || n === 0) n = 0;
        else n = Math.trunc ? Math.trunc(n) : (n < 0 ? Math.ceil(n) : Math.floor(n));
        if (n < 0) n = len + n;
        if (n < 0 || n >= len) return undefined;
        return list[n];
      },
      writable: true,
      configurable: true,
    });
  }

  if (typeof Object.hasOwn !== 'function') {
    Object.defineProperty(Object, 'hasOwn', {
      value: function hasOwn(obj, prop) {
        if (obj == null) {
          throw new TypeError('Cannot convert undefined or null to object');
        }
        return Object.prototype.hasOwnProperty.call(Object(obj), prop);
      },
      writable: true,
      configurable: true,
    });
  }

  function extractErrorText(val) {
    if (!val) return '';
    if (typeof val === 'string') return val;
    if (typeof val.message === 'string' && val.message) return val.message;
    if (val.error) return extractErrorText(val.error);
    if (val.reason !== undefined) return extractErrorText(val.reason);
    try {
      return String(val);
    } catch (e) {
      return '';
    }
  }

  var boundKey = typeof Symbol === 'function' ? Symbol.for('monggle.compat.errorBound') : '__monggleCompatErrorBound';
  if (typeof global.addEventListener === 'function' && !global[boundKey]) {
    Object.defineProperty(global, boundKey, { value: true, configurable: true });
    var seenMessages = new Set();
    var stackEl = null;

    var getStack = function (doc) {
      if (stackEl && (stackEl.parentNode || stackEl.parent)) return stackEl;
      var host = doc.body || doc.documentElement;
      if (!host || typeof host.appendChild !== 'function') return null;
      stackEl = doc.createElement('div');
      stackEl.className = 'mg-error-stack';
      if (stackEl.style) {
        stackEl.style.position = 'fixed';
        stackEl.style.top = 'calc(env(safe-area-inset-top, 0px) + 12px)';
        stackEl.style.left = '50%';
        stackEl.style.transform = 'translateX(-50%)';
        stackEl.style.display = 'flex';
        stackEl.style.flexDirection = 'column';
        stackEl.style.alignItems = 'center';
        stackEl.style.gap = '6px';
        stackEl.style.width = 'min(92vw, 380px)';
        stackEl.style.pointerEvents = 'none';
        stackEl.style.zIndex = '9999';
      }
      host.appendChild(stackEl);
      return stackEl;
    };

    var showError = function (raw) {
      var clean = extractErrorText(raw).replace(/\s+/g, ' ').trim();
      var summary = (clean || '알 수 없는 오류').slice(0, 120);
      var label = '오류: ' + summary;
      if (seenMessages.has(label)) return;
      seenMessages.add(label);

      var doc = global.document;
      if (!doc || typeof doc.createElement !== 'function') return;
      var stack = getStack(doc);
      if (!stack) return;

      var item = doc.createElement('div');
      item.className = 'mg-error-toast';
      if (typeof item.setAttribute === 'function') item.setAttribute('role', 'alert');
      item.textContent = label;
      if (item.style) {
        item.style.padding = '10px 16px';
        item.style.borderRadius = '16px';
        item.style.background = 'rgba(180, 48, 38, 0.94)';
        item.style.color = '#fff9ec';
        item.style.fontSize = '13px';
        item.style.fontWeight = '700';
        item.style.lineHeight = '1.4';
        item.style.textAlign = 'center';
        item.style.boxShadow = '0 6px 20px rgba(0, 0, 0, 0.28)';
        item.style.wordBreak = 'break-word';
      }
      stack.appendChild(item);

      if (typeof global.setTimeout === 'function') {
        var timer = global.setTimeout(function () {
          if (typeof item.remove === 'function') item.remove();
          else if (item.parentNode) item.parentNode.removeChild(item);
        }, 6000);
        if (timer && typeof timer.unref === 'function') timer.unref();
      }
    };

    global.addEventListener('error', function (event) {
      showError(event && (event.error || event.message || event));
    });

    global.addEventListener('unhandledrejection', function (event) {
      showError(event && ('reason' in event ? event.reason : event));
    });
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof window !== 'undefined' ? window : this));
