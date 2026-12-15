    // --- 14. Direct Interaction: Long-press banknote pick + animated jar lid ---

    var LID_LONG_PRESS_MS = 3000;
    var LID_MOVE_CANCEL_PX = 18;
    var shelfPress = null;

    function getJarLidElement() {
      return document.getElementById('jarLid');
    }

    function getJarWrapperElement() {
      return document.getElementById('activeJarWrapper');
    }

    function openJarLid() {
      var lid = getJarLidElement();
      var wrapper = getJarWrapperElement();
      var neck = document.querySelector('.jar-neck');
      if (lid) lid.classList.add('open');
      if (neck) neck.classList.add('open');
      if (wrapper) wrapper.classList.add('jar-mouth-glow');
    }

    function closeJarLid() {
      var lid = getJarLidElement();
      var wrapper = getJarWrapperElement();
      var neck = document.querySelector('.jar-neck');
      if (lid) lid.classList.remove('open');
      if (neck) neck.classList.remove('open');
      if (wrapper) wrapper.classList.remove('jar-mouth-glow');
    }

    function playLidOpenSound() {
      try {
        var ctx = (typeof audioCtx !== 'undefined' && audioCtx) ? audioCtx : null;
        if (!ctx && (window.AudioContext || window.webkitAudioContext)) {
          ctx = new (window.AudioContext || window.webkitAudioContext)();
          audioCtx = ctx;
        }
        if (!ctx) return;
        if (ctx.state === 'suspended') ctx.resume();
        var now = ctx.currentTime;
        [659.25, 880, 1318.51].forEach(function(freq, idx) {
          var osc = ctx.createOscillator();
          var gain = ctx.createGain();
          var t = now + idx * 0.07;
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, t);
          gain.gain.setValueAtTime(0.0001, t);
          gain.gain.exponentialRampToValueAtTime(0.085, t + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.34);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(t);
          osc.stop(t + 0.38);
        });
      } catch (e) {}
    }

    function createDragGhost(item, amount, clientX, clientY) {
      var ghost = document.createElement('div');
      ghost.id = 'dragDepositGhost';
      ghost.className = 'drag-deposit-ghost';
      var sourceBill = item ? item.firstElementChild : null;
      if (sourceBill) {
        var clone = sourceBill.cloneNode(true);
        clone.style.pointerEvents = 'none';
        ghost.appendChild(clone);
      } else {
        ghost.textContent = amount + ' ₺';
      }
      ghost.style.left = clientX + 'px';
      ghost.style.top = clientY + 'px';
      document.body.appendChild(ghost);
      return ghost;
    }

    function updateShelfGhostPosition(press, clientX, clientY) {
      if (!press || !press.selection || !press.selection.ghost) return;
      var sel = press.selection;
      var wrapper = getJarWrapperElement();
      if (!wrapper) return;
      var rect = wrapper.getBoundingClientRect();
      var overJar =
        clientX >= rect.left + 12 &&
        clientX <= rect.right - 12 &&
        clientY >= rect.top - 46 &&
        clientY <= rect.bottom - 8;

      if (overJar) sel.insideJar = true;

      var gx = clientX;
      var gy = clientY;
      if (sel.insideJar) {
        // Once the note enters the jar, clamp it inside so it can never leave the jar
        var minX = rect.left + 40;
        var maxX = rect.right - 40;
        var minY = rect.top + 20;
        var maxY = rect.bottom - 34;
        gx = Math.max(minX, Math.min(maxX, clientX));
        gy = Math.max(minY, Math.min(maxY, clientY));
        sel.ghost.classList.add('over-jar');
      } else {
        sel.ghost.classList.remove('over-jar');
      }
      sel.ghost.style.left = gx + 'px';
      sel.ghost.style.top = gy + 'px';
    }

    function cleanupShelfPress(press, keepGhost) {
      if (!press) return;
      if (press.timer) {
        clearTimeout(press.timer);
        press.timer = null;
      }
      if (press.item) {
        press.item.classList.remove('holding', 'selected-source');
        try {
          if (press.item.hasPointerCapture && press.item.hasPointerCapture(press.pointerId)) {
            press.item.releasePointerCapture(press.pointerId);
          }
        } catch (e) {}
      }
      if (press.selection && press.selection.ghost && !keepGhost) {
        var ghost = press.selection.ghost;
        if (ghost.parentNode) ghost.parentNode.removeChild(ghost);
      }
      if (press.locked) {
        press.locked = false;
        if (typeof window.unlockInteractionScroll === 'function') window.unlockInteractionScroll();
      }
      if (shelfPress === press) shelfPress = null;
    }

    function cancelShelfInteraction() {
      var hadSelection = !!(shelfPress && shelfPress.selection);
      if (shelfPress) {
        cleanupShelfPress(shelfPress, false);
      }
      closeJarLid();
      if (hadSelection) {
        window._suppressShelfClickUntil = Date.now() + 500;
      }
    }
    window.cancelShelfInteraction = cancelShelfInteraction;

    function finishShelfSelection(press) {
      if (!press || !press.selection) {
        cancelShelfInteraction();
        return;
      }
      var sel = press.selection;
      var amount = press.amount;
      var wrapper = getJarWrapperElement();
      var rect = wrapper ? wrapper.getBoundingClientRect() : null;
      var ghost = sel.ghost;

      if (sel.insideJar) {
        var dropX = 150;
        if (rect && ghost) {
          var ghostX = parseFloat(ghost.style.left);
          if (!isNaN(ghostX)) {
            dropX = ((ghostX - rect.left) / rect.width) * 300;
          }
        }
        cleanupShelfPress(press, true);
        closeJarLid();
        window._suppressShelfClickUntil = Date.now() + 650;

        if (ghost) {
          var targetX = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
          var targetY = rect ? rect.bottom - 72 : window.innerHeight / 2;
          ghost.classList.add('dropping');
          ghost.style.left = targetX + 'px';
          ghost.style.top = targetY + 'px';
          setTimeout(function() {
            if (ghost && ghost.parentNode) ghost.parentNode.removeChild(ghost);
          }, 460);
        }
        if (typeof window.depositMoney === 'function') {
          window.depositMoney(amount, dropX);
        }
      } else {
        cancelShelfInteraction();
      }
    }

    function startShelfPress(evt, item, amount) {
      if (!state.directInteraction) return;
      if (!state.isAdmin) return; // Let the click handler show the admin-only message
      if (evt.pointerType === 'mouse' && evt.button !== 0) return;
      if (shelfPress) cancelShelfInteraction();

      evt.preventDefault();
      evt.stopPropagation();

      if (typeof window.lockInteractionScroll === 'function') {
        window.lockInteractionScroll();
      }

      var press = {
        pointerId: evt.pointerId,
        item: item,
        amount: amount,
        startX: evt.clientX,
        startY: evt.clientY,
        x: evt.clientX,
        y: evt.clientY,
        locked: true,
        timer: null,
        selection: null,
        swipeMode: false,
        swipeLastX: evt.clientX,
        startedAt: Date.now()
      };
      shelfPress = press;
      item.classList.add('holding');
      try { item.setPointerCapture(evt.pointerId); } catch (e) {}

      press.timer = setTimeout(function() {
        if (shelfPress !== press || !state.directInteraction) return;
        press.timer = null;
        item.classList.remove('holding');
        item.classList.add('selected-source');
        openJarLid();
        playLidOpenSound();
        var ghost = createDragGhost(item, amount, press.x, press.y);
        press.selection = { ghost: ghost, insideJar: false };
        updateShelfGhostPosition(press, press.x, press.y);
        window.showStatusToast('الغطاء انفتح ✨ اسحب الورقة إلى داخل الجرة');
      }, LID_LONG_PRESS_MS);
    }

    function getShelfLeftScrollSign(el) {
      if (!el) return -1;
      if (el._leftScrollSign === 1 || el._leftScrollSign === -1) return el._leftScrollSign;
      var sign = -1;
      try {
        var dir = window.getComputedStyle ? window.getComputedStyle(el).direction : 'rtl';
        if (dir === 'rtl') {
          var orig = el.scrollLeft;
          el.scrollLeft = orig - 1;
          var canNeg = el.scrollLeft !== orig;
          el.scrollLeft = orig;
          if (canNeg) {
            sign = -1;
          } else {
            el.scrollLeft = orig + 1;
            var canPos = el.scrollLeft !== orig;
            el.scrollLeft = orig;
            sign = canPos ? 1 : -1;
          }
        }
      } catch (e) {}
      el._leftScrollSign = sign;
      return sign;
    }

    function scrollCurrencyShelf(direction) {
      var el = document.getElementById('depositCoinsContainer');
      if (!el) return;
      var leftSign = getShelfLeftScrollSign(el);
      var step = Math.max(160, Math.min(230, Math.round(el.clientWidth * 0.62)));
      var goLeft = direction === 'left' || direction === -1;
      el.scrollBy({ left: leftSign * (goLeft ? step : -step), behavior: 'smooth' });
      setTimeout(updateShelfScrollUI, 340);
    }
    window.scrollCurrencyShelf = scrollCurrencyShelf;

    function updateShelfScrollUI() {
      var el = document.getElementById('depositCoinsContainer');
      var leftBtn = document.getElementById('shelfArrowLeft');
      var rightBtn = document.getElementById('shelfArrowRight');
      if (!el) return;
      var maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
      var hasOverflow = maxScroll > 6;
      var leftSign = hasOverflow ? getShelfLeftScrollSign(el) : -1;
      var pos = Math.max(0, Math.min(maxScroll, el.scrollLeft * leftSign));

      if (leftBtn) {
        var leftDisabled = !hasOverflow || pos >= maxScroll - 3;
        leftBtn.disabled = leftDisabled;
        leftBtn.classList.toggle('is-disabled', leftDisabled);
        leftBtn.style.display = hasOverflow ? 'flex' : 'none';
      }
      if (rightBtn) {
        var rightDisabled = !hasOverflow || pos <= 3;
        rightBtn.disabled = rightDisabled;
        rightBtn.classList.toggle('is-disabled', rightDisabled);
        rightBtn.style.display = hasOverflow ? 'flex' : 'none';
      }
    }
    window.updateShelfScrollUI = updateShelfScrollUI;

    function onShelfPointerMove(evt) {
      if (!shelfPress || evt.pointerId !== shelfPress.pointerId) return;
      evt.preventDefault();
      shelfPress.x = evt.clientX;
      shelfPress.y = evt.clientY;

      if (shelfPress.selection) {
        updateShelfGhostPosition(shelfPress, evt.clientX, evt.clientY);
        return;
      }

      var dx = evt.clientX - shelfPress.startX;
      var dy = evt.clientY - shelfPress.startY;
      var absX = Math.abs(dx);
      var absY = Math.abs(dy);

      if (shelfPress.swipeMode) {
        var shelf = document.getElementById('depositCoinsContainer');
        if (shelf) {
          var leftSign = getShelfLeftScrollSign(shelf);
          var deltaX = evt.clientX - shelfPress.swipeLastX;
          shelfPress.swipeLastX = evt.clientX;
          if (deltaX !== 0) {
            shelf.scrollBy({ left: leftSign * deltaX, behavior: 'auto' });
          }
        }
        return;
      }

      // Horizontal swipe before the 3s hold scrolls the banknote shelf
      if (absX > 12 && absX > absY * 1.15 && (Date.now() - shelfPress.startedAt) < LID_LONG_PRESS_MS) {
        if (shelfPress.timer) {
          clearTimeout(shelfPress.timer);
          shelfPress.timer = null;
        }
        shelfPress.item.classList.remove('holding');
        shelfPress.swipeMode = true;
        shelfPress.swipeLastX = evt.clientX;
        var swipeShelf = document.getElementById('depositCoinsContainer');
        if (swipeShelf) {
          var swipeSign = getShelfLeftScrollSign(swipeShelf);
          swipeShelf.scrollBy({ left: swipeSign * dx, behavior: 'auto' });
        }
        return;
      }

      if (Math.sqrt(dx * dx + dy * dy) > LID_MOVE_CANCEL_PX) {
        cancelShelfInteraction();
      }
    }

    function onShelfPointerUp(evt) {
      if (!shelfPress || evt.pointerId !== shelfPress.pointerId) return;
      var press = shelfPress;
      if (evt.type === 'pointercancel') {
        cancelShelfInteraction();
        return;
      }
      if (press.swipeMode) {
        cleanupShelfPress(press, false);
        closeJarLid();
        window._suppressShelfClickUntil = Date.now() + 450;
        return;
      }
      if (press.selection) {
        finishShelfSelection(press);
      } else {
        var wasQuickTap = Date.now() - press.startedAt < LID_LONG_PRESS_MS;
        cleanupShelfPress(press, false);
        closeJarLid();
        if (wasQuickTap && state.isAdmin && state.directInteraction) {
          window._suppressShelfClickUntil = Date.now() + 450;
          window.showStatusToast('اضغط مطولاً ٣ ثوانٍ على الورقة ثم اسحبها للجرة ✋');
        }
      }
    }

    window.handleShelfMoneyClick = function(event, amount) {
      if (event) {
        event.preventDefault();
        event.stopPropagation();
      }
      if (Date.now() < (window._suppressShelfClickUntil || 0)) return;
      if (!state.isAdmin) {
        alert('الإيداع متاح للأدمن فقط!');
        return;
      }
      if (state.directInteraction) {
        window.showStatusToast('اضغط مطولاً ٣ ثوانٍ على الورقة ثم اسحبها للجرة ✋');
        return;
      }
      if (typeof window.depositMoney === 'function') {
        window.depositMoney(amount);
      }
    };

    function initShelfDirectInteraction() {
      var items = document.querySelectorAll('#childView .money-shelf-item');
      for (var i = 0; i < items.length; i++) {
        (function(item) {
          var amount = Number(item.getAttribute('data-amount')) || 0;
          item.addEventListener('pointerdown', function(evt) {
            if (!state.directInteraction) return;
            startShelfPress(evt, item, amount);
          }, { passive: false });
          item.addEventListener('contextmenu', function(evt) {
            if (state.directInteraction) evt.preventDefault();
          });
          item.addEventListener('dragstart', function(evt) {
            evt.preventDefault();
          });
        })(items[i]);
      }

      var shelf = document.getElementById('depositCoinsContainer');
      if (shelf) {
        shelf.addEventListener('scroll', function() {
          if (window.requestAnimationFrame) {
            window.requestAnimationFrame(window.updateShelfScrollUI);
          } else {
            window.updateShelfScrollUI();
          }
        }, { passive: true });
        shelf.addEventListener('wheel', function(evt) {
          var maxScroll = shelf.scrollWidth - shelf.clientWidth;
          if (maxScroll <= 2) return;
          var amount = Math.abs(evt.deltaX) > Math.abs(evt.deltaY) ? evt.deltaX : evt.deltaY;
          if (!amount) return;
          evt.preventDefault();
          var leftSign = getShelfLeftScrollSign(shelf);
          shelf.scrollBy({ left: leftSign * amount, behavior: 'auto' });
        }, { passive: false });
      }

      window.addEventListener('pointermove', onShelfPointerMove, { passive: false });
      window.addEventListener('pointerup', onShelfPointerUp);
      window.addEventListener('pointercancel', onShelfPointerUp);
      window.addEventListener('blur', function() {
        if (shelfPress) cancelShelfInteraction();
      });
      document.addEventListener('visibilitychange', function() {
        if (document.hidden && shelfPress) cancelShelfInteraction();
      });
      window.addEventListener('resize', function() {
        setTimeout(window.updateShelfScrollUI, 120);
      });
      setTimeout(window.updateShelfScrollUI, 200);
    }

    initShelfDirectInteraction();
