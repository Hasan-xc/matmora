    // --- 13. Legendary Customization, Direct Interaction & Goal Celebration ---

    // Curated avatar gallery (animals, heroes, fantasy, nature, sports...)
    var AVATAR_OPTIONS = [
      '👦', '👧', '🧒', '👶', '👸', '🤴',
      '🦁', '🐯', '🐻', '🐼', '🐨', '🐸',
      '🐵', '🦊', '🐺', '🐱', '🐶', '🐮',
      '🐷', '🐰', '🐭', '🐹', '🐔', '🐧',
      '🦉', '🦄', '🐉', '🦖', '🦕', '🐢',
      '🐬', '🐳', '🦈', '🐙', '🦋', '🦅',
      '🦚', '🕊️', '🐝', '🐞', '🦸‍♂️', '🦸‍♀️',
      '🦹‍♂️', '🦹‍♀️', '🧙‍♂️', '🧙‍♀️', '🧚‍♀️', '🧜‍♂️',
      '🧝‍♀️', '🥷', '🤖', '👻', '👽', '🤠',
      '🧑‍🚀', '👨‍🚀', '👩‍🚀', '🎅', '🎯', '⚽',
      '🏀', '🏆', '🚀', '🚗', '🌟', '🔥',
      '🌈', '⚡', '🌙', '☀️', '🌊', '🍀',
      '🌻', '🎨', '🎸', '🎮'
    ];

    var THEME_OPTIONS = [
      { value: 'boy', label: 'ولد (أزرق)', emoji: '👦' },
      { value: 'girl', label: 'بنت (وردي)', emoji: '👧' },
      { value: 'green', label: 'بطل (أخضر)', emoji: '🦁' },
      { value: 'galaxy', label: 'المجرّة', emoji: '🚀' },
      { value: 'ocean', label: 'المحيط', emoji: '🐬' },
      { value: 'sunset', label: 'الغروب', emoji: '🔥' },
      { value: 'forest', label: 'الغابة', emoji: '🦊' },
      { value: 'candy', label: 'الحلوى', emoji: '🍭' },
      { value: 'royal', label: 'الملكي', emoji: '👑' },
      { value: 'neon', label: 'النيون', emoji: '🤖' },
      { value: 'desert', label: 'الصحراء', emoji: '🐪' },
      { value: 'ice', label: 'الجليد', emoji: '🐧' },
      { value: 'aurora', label: 'الشفق القطبي', emoji: '🦄' }
    ];

    var DEFAULT_THEME_AVATARS = {
      boy: '👦', girl: '👧', green: '🦁',
      galaxy: '🚀', ocean: '🐬', sunset: '🔥',
      forest: '🦊', candy: '🍭', royal: '🤴',
      neon: '🤖', desert: '🐪', ice: '🐧',
      aurora: '🦄'
    };

    function escapeHtmlValue(value) {
      return String(value == null ? '' : value).replace(/[&<>"']/g, function(ch) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
      });
    }

    function renderAvatarPicker(containerId, hiddenId, selectedAvatar, previewId) {
      var container = document.getElementById(containerId);
      if (!container) return;
      var options = AVATAR_OPTIONS.slice();
      if (selectedAvatar && options.indexOf(selectedAvatar) === -1) {
        options.unshift(selectedAvatar);
      }
      container._options = options;
      container.dataset.hiddenId = hiddenId;
      container.dataset.previewId = previewId || '';
      container.innerHTML = options.map(function(avatar, idx) {
        var selected = avatar === selectedAvatar ? ' selected' : '';
        return '<button type="button" class="avatar-option' + selected + '" data-idx="' + idx + '" title="' + escapeHtmlValue(avatar) + '" onclick="selectAvatarOption(\'' + containerId + '\',' + idx + ')">' + escapeHtmlValue(avatar) + '</button>';
      }).join('');
      var hidden = document.getElementById(hiddenId);
      if (hidden) hidden.value = selectedAvatar || options[0] || '👦';
      var preview = previewId ? document.getElementById(previewId) : null;
      if (preview) preview.textContent = selectedAvatar || options[0] || '👦';
    }

    function renderThemePicker(containerId, hiddenId, selectedTheme) {
      var container = document.getElementById(containerId);
      if (!container) return;
      var options = THEME_OPTIONS.slice();
      var valid = options.some(function(t) { return t.value === selectedTheme; });
      if (!valid) selectedTheme = 'boy';
      container._options = options;
      container.dataset.hiddenId = hiddenId;
      container.innerHTML = options.map(function(theme, idx) {
        var selected = theme.value === selectedTheme ? ' selected' : '';
        return '<button type="button" class="theme-option' + selected + '" data-idx="' + idx + '" onclick="selectThemeOption(\'' + containerId + '\',' + idx + ')">' +
          '<span class="theme-swatch theme-' + theme.value + '"></span>' +
          '<span class="theme-option-name">' + theme.emoji + ' ' + theme.label + '</span>' +
          '</button>';
      }).join('');
      var hidden = document.getElementById(hiddenId);
      if (hidden) hidden.value = selectedTheme;
    }

    window.selectAvatarOption = function(containerId, idx) {
      var container = document.getElementById(containerId);
      if (!container || !container._options) return;
      var avatar = container._options[idx];
      if (!avatar) return;
      var hiddenId = container.dataset.hiddenId;
      var hidden = hiddenId ? document.getElementById(hiddenId) : null;
      if (hidden) hidden.value = avatar;
      var buttons = container.querySelectorAll('.avatar-option');
      for (var i = 0; i < buttons.length; i++) {
        buttons[i].classList.toggle('selected', Number(buttons[i].getAttribute('data-idx')) === idx);
      }
      var previewId = container.dataset.previewId;
      var preview = previewId ? document.getElementById(previewId) : null;
      if (preview) preview.textContent = avatar;
    };

    window.selectThemeOption = function(containerId, idx) {
      var container = document.getElementById(containerId);
      if (!container || !container._options) return;
      var theme = container._options[idx];
      if (!theme) return;
      var hiddenId = container.dataset.hiddenId;
      var hidden = hiddenId ? document.getElementById(hiddenId) : null;
      if (hidden) hidden.value = theme.value;
      var buttons = container.querySelectorAll('.theme-option');
      for (var i = 0; i < buttons.length; i++) {
        buttons[i].classList.toggle('selected', Number(buttons[i].getAttribute('data-idx')) === idx);
      }
    };

    window.resetAddKidPickers = function() {
      renderAvatarPicker('kidAvatarPicker', 'kidAvatarInput', '👦', 'kidAvatarPreview');
      renderThemePicker('kidThemePicker', 'kidThemeInput', 'boy');
    };

    window.openAddKidModal = function() {
      if (!state.isAdmin) {
        window.showStatusToast('إضافة المطامير متاحة للأدمن فقط', true);
        return;
      }
      resetAddKidPickers();
      window.showModal('addKidModal');
    };

    window.prepareEditKidPickers = function(kid) {
      if (!kid) return;
      var theme = (kid.theme && THEME_OPTIONS.some(function(t) { return t.value === kid.theme; })) ? kid.theme : 'boy';
      var avatar = kid.avatar || DEFAULT_THEME_AVATARS[theme] || '👦';
      renderAvatarPicker('editKidAvatarPicker', 'editKidAvatarInput', avatar, 'editKidAvatarPreview');
      renderThemePicker('editKidThemePicker', 'editKidThemeInput', theme);
    };

    // --- Appearance / Theme modal (admin only) ---
    window.openAppearanceModal = function() {
      if (!state.isAdmin) {
        window.showStatusToast('الإعدادات متاحة للأدمن فقط', true);
        return;
      }
      if (!state.kids || state.kids.length === 0) {
        alert('لا توجد مطامير لتخصيصها بعد!');
        return;
      }
      var select = document.getElementById('appearanceKidSelect');
      if (!select) return;
      select.innerHTML = state.kids.map(function(kid) {
        return '<option value="' + escapeHtmlValue(kid.id) + '">' + escapeHtmlValue((kid.avatar || '👦') + ' ' + kid.name) + '</option>';
      }).join('');
      window.populateAppearanceFields();
      window.showModal('appearanceModal');
    };

    window.populateAppearanceFields = function() {
      var select = document.getElementById('appearanceKidSelect');
      var kidId = select ? select.value : null;
      var kid = state.kids.find(function(k) { return String(k.id) === String(kidId); });
      if (!kid) return;
      var theme = (kid.theme && THEME_OPTIONS.some(function(t) { return t.value === kid.theme; })) ? kid.theme : 'boy';
      var avatar = kid.avatar || DEFAULT_THEME_AVATARS[theme] || '👦';
      renderAvatarPicker('appearanceAvatarPicker', 'appearanceAvatarInput', avatar, 'appearanceAvatarPreview');
      renderThemePicker('appearanceThemePicker', 'appearanceThemeInput', theme);
    };

    window.handleSaveAppearance = function(e) {
      if (e && e.preventDefault) e.preventDefault();
      if (!state.isAdmin) return;
      var select = document.getElementById('appearanceKidSelect');
      var kidId = select ? select.value : null;
      var kid = state.kids.find(function(k) { return String(k.id) === String(kidId); });
      if (!kid) return;

      var avatarInput = document.getElementById('appearanceAvatarInput');
      var themeInput = document.getElementById('appearanceThemeInput');
      var newAvatar = avatarInput && avatarInput.value.trim() ? avatarInput.value.trim() : (kid.avatar || '👦');
      var newTheme = themeInput && themeInput.value ? themeInput.value : (kid.theme || 'boy');
      if (!THEME_OPTIONS.some(function(t) { return t.value === newTheme; })) newTheme = 'boy';

      var prev = { avatar: kid.avatar, theme: kid.theme };
      kid.avatar = newAvatar;
      kid.theme = newTheme;
      saveToCache();

      window.hideModal('appearanceModal');
      renderShelfView();
      if (String(state.activeKidId) === String(kid.id)) {
        refreshActiveChildView(true);
      }
      window.showStatusToast('تم تحديث الأفاتار والثيم بنجاح ✨');

      (async function() {
        try {
          await dbService.updateKid(kid.id, { avatar: newAvatar, theme: newTheme });
        } catch (err) {
          console.error('❌ Background appearance sync failed:', err);
          Object.assign(kid, prev);
          saveToCache();
          renderShelfView();
          if (String(state.activeKidId) === String(kid.id)) {
            refreshActiveChildView(true);
          }
          window.showStatusToast('فشل حفظ المظهر في السحابة!', true);
          alert('تعذر تحديث الأفاتار والثيم في Supabase:\n' + formatErrorDetail(err));
        }
      })();
    };

    // --- Direct interaction setting (admin only, saved per browser) ---
    window.syncDirectInteractionUI = function() {
      var on = !!state.directInteraction;
      var toggle = document.getElementById('directInteractionToggle');
      if (toggle) toggle.checked = on;
      var hint = document.getElementById('jarInteractionHint');
      if (hint) {
        hint.style.display = (on && state.activeKidId) ? 'flex' : 'none';
        hint.textContent = on ? '✋ اضغط ٣ ثوانٍ على ورقة ثم اسحبها إلى الجرة • وحرّك النقود بداخلها' : '';
      }
      var shelfHint = document.getElementById('depositShelfHint');
      if (shelfHint) {
        shelfHint.textContent = on
          ? '🪙 اضغط مطولاً ٣ ثوانٍ على العملة ثم اسحبها إلى داخل الجرة:'
          : '🪙 انقر على العملة للإيداع الفوري في السحابة والجار:';
      }
      var childView = document.getElementById('childView');
      if (childView) childView.classList.toggle('direct-mode', on);
      var canvas = document.querySelector('#physicsContainer canvas');
      if (canvas) {
        canvas.style.touchAction = on ? 'none' : '';
        canvas.style.cursor = on ? 'grab' : 'default';
      }
      if (typeof updateShelfScrollUI === 'function') {
        setTimeout(updateShelfScrollUI, 80);
      }
    };

    window.setDirectInteraction = function(on) {
      if (!state.isAdmin) {
        window.syncDirectInteractionUI();
        return;
      }
      state.directInteraction = !!on;
      try {
        localStorage.setItem('kp_direct_interaction', state.directInteraction ? 'true' : 'false');
      } catch (e) {}
      if (!state.directInteraction) {
        if (typeof cancelDragInteraction === 'function') cancelDragInteraction();
        if (typeof cancelShelfInteraction === 'function') cancelShelfInteraction();
      }
      window.syncDirectInteractionUI();
      window.showStatusToast(state.directInteraction ? 'تم تشغيل التفاعل المباشر ✋' : 'تم إيقاف التفاعل المباشر');
    };

    // --- Goal reached grand celebration ---
    var celebrationHideTimer = null;
    var celebrationBurstTimers = [];

    function clearCelebrationTimers() {
      if (celebrationHideTimer) {
        clearTimeout(celebrationHideTimer);
        celebrationHideTimer = null;
      }
      celebrationBurstTimers.forEach(function(t) { clearTimeout(t); });
      celebrationBurstTimers = [];
    }

    function confettiBurst(options) {
      if (!window.confetti) return;
      try {
        options.zIndex = 2000005;
        window.confetti(options);
      } catch (e) {}
    }

    function fireCelebrationBursts() {
      var colors = ['#fbbf24', '#f97316', '#f472b6', '#a78bfa', '#38bdf8', '#34d399', '#ffffff'];
      confettiBurst({
        particleCount: 190,
        spread: 115,
        startVelocity: 46,
        origin: { y: 0.56 },
        colors: colors,
        ticks: 240
      });
      celebrationBurstTimers.push(setTimeout(function() {
        confettiBurst({ particleCount: 95, angle: 60, spread: 72, startVelocity: 55, origin: { x: 0, y: 0.68 }, colors: colors, ticks: 220 });
        confettiBurst({ particleCount: 95, angle: 120, spread: 72, startVelocity: 55, origin: { x: 1, y: 0.68 }, colors: colors, ticks: 220 });
      }, 160));
      celebrationBurstTimers.push(setTimeout(function() {
        confettiBurst({
          particleCount: 150,
          spread: 130,
          startVelocity: 38,
          origin: { y: 0.38 },
          shapes: ['star', 'circle'],
          scalar: 1.15,
          colors: colors,
          ticks: 240
        });
      }, 620));
      celebrationBurstTimers.push(setTimeout(function() {
        confettiBurst({ particleCount: 120, spread: 100, startVelocity: 42, origin: { x: 0.2, y: 0.7 }, colors: colors, ticks: 220 });
        confettiBurst({ particleCount: 120, spread: 100, startVelocity: 42, origin: { x: 0.8, y: 0.7 }, colors: colors, ticks: 220 });
      }, 1180));
      celebrationBurstTimers.push(setTimeout(function() {
        confettiBurst({
          particleCount: 170,
          spread: 140,
          startVelocity: 36,
          origin: { y: 0.32 },
          shapes: ['star', 'circle'],
          colors: colors,
          ticks: 260
        });
      }, 1850));
      celebrationBurstTimers.push(setTimeout(function() {
        confettiBurst({ particleCount: 110, spread: 120, startVelocity: 34, origin: { y: 0.65 }, colors: colors, ticks: 220 });
      }, 2550));
    }

    function playCelebrationSound() {
      try {
        if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        if (audioCtx.state === 'suspended') audioCtx.resume();
        var ctx = audioCtx;
        var now = ctx.currentTime;

        // Victory fanfare
        var fanfare = [
          { f: 523.25, t: 0.00, d: 0.18 },
          { f: 659.25, t: 0.15, d: 0.18 },
          { f: 783.99, t: 0.30, d: 0.22 },
          { f: 1046.50, t: 0.49, d: 0.55 },
          { f: 783.99, t: 0.78, d: 0.18 },
          { f: 1046.50, t: 0.94, d: 0.72 }
        ];
        fanfare.forEach(function(n) {
          var osc = ctx.createOscillator();
          var gain = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(n.f, now + n.t);
          gain.gain.setValueAtTime(0.0001, now + n.t);
          gain.gain.exponentialRampToValueAtTime(0.16, now + n.t + 0.025);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + n.t + n.d);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now + n.t);
          osc.stop(now + n.t + n.d + 0.06);
        });

        // Crowd / applause texture
        var crowdDuration = 3.4;
        var crowdSize = Math.floor(ctx.sampleRate * crowdDuration);
        var crowdBuffer = ctx.createBuffer(1, crowdSize, ctx.sampleRate);
        var crowdData = crowdBuffer.getChannelData(0);
        for (var i = 0; i < crowdSize; i++) crowdData[i] = Math.random() * 2 - 1;
        var crowd = ctx.createBufferSource();
        crowd.buffer = crowdBuffer;
        var crowdFilter = ctx.createBiquadFilter();
        crowdFilter.type = 'bandpass';
        crowdFilter.frequency.value = 1150;
        crowdFilter.Q.value = 0.55;
        var crowdGain = ctx.createGain();
        crowdGain.gain.setValueAtTime(0.0001, now + 0.12);
        crowdGain.gain.linearRampToValueAtTime(0.07, now + 0.35);
        crowdGain.gain.setValueAtTime(0.07, now + 2.35);
        crowdGain.gain.exponentialRampToValueAtTime(0.0001, now + 3.5);
        crowd.connect(crowdFilter);
        crowdFilter.connect(crowdGain);
        crowdGain.connect(ctx.destination);
        crowd.start(now + 0.12);
        crowd.stop(now + 3.6);

        // Individual claps
        for (var c = 0; c < 30; c++) {
          var t = now + 0.18 + Math.random() * 2.75;
          var clapLen = Math.floor(ctx.sampleRate * 0.055);
          var clapBuffer = ctx.createBuffer(1, clapLen, ctx.sampleRate);
          var clapData = clapBuffer.getChannelData(0);
          for (var j = 0; j < clapLen; j++) {
            clapData[j] = (Math.random() * 2 - 1) * Math.pow(1 - j / clapLen, 3);
          }
          var clap = ctx.createBufferSource();
          clap.buffer = clapBuffer;
          var clapFilter = ctx.createBiquadFilter();
          clapFilter.type = 'bandpass';
          clapFilter.frequency.value = 900 + Math.random() * 1400;
          clapFilter.Q.value = 1.1;
          var clapGain = ctx.createGain();
          clapGain.gain.value = 0.075 + Math.random() * 0.075;
          clap.connect(clapFilter);
          clapFilter.connect(clapGain);
          clapGain.connect(ctx.destination);
          clap.start(t);
        }

        // Cheering voice (when supported by browser)
        try {
          if ('speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined') {
            window.speechSynthesis.cancel();
            var utter = new SpeechSynthesisUtterance('أحسنت! أحسنت! وصلت إلى هدفك! مبروك!');
            utter.lang = 'ar-SA';
            utter.rate = 1.02;
            utter.pitch = 1.15;
            utter.volume = 1;
            var voices = window.speechSynthesis.getVoices();
            var arVoice = voices.find(function(v) { return v.lang && v.lang.toLowerCase().indexOf('ar') === 0; });
            if (arVoice) utter.voice = arVoice;
            window.speechSynthesis.speak(utter);
          }
        } catch (e) {}
      } catch (e) {}
    }

    window.hideGoalCelebration = function() {
      var el = document.getElementById('goalCelebration');
      if (el) {
        el.classList.remove('active', 'playing');
        el.setAttribute('aria-hidden', 'true');
      }
      document.body.classList.remove('celebration-open');
      clearCelebrationTimers();
      try {
        if ('speechSynthesis' in window) window.speechSynthesis.cancel();
      } catch (e) {}
    };

    window.showGoalCelebration = function(kid) {
      var el = document.getElementById('goalCelebration');
      if (!el) return;
      kid = kid || {};
      var avatarEl = document.getElementById('celebrationAvatar');
      var titleEl = document.getElementById('celebrationTitle');
      var subEl = document.getElementById('celebrationSub');
      if (avatarEl) avatarEl.textContent = kid.avatar || '👦';
      if (titleEl) titleEl.textContent = 'أحسنت! وصلت لهدفك 🎉';
      var goal = Number(kid.goal) || 0;
      var subText = 'مبروك! أنت بطل التوفير 🏆';
      if (kid.name && goal > 0) {
        subText = 'مبروك يا ' + kid.name + '! أكملت هدف ' + goal.toLocaleString() + ' ₺ 🏆';
      } else if (kid.name) {
        subText = 'مبروك يا ' + kid.name + '! أنت بطل التوفير 🏆';
      }
      if (subEl) subEl.textContent = subText;

      clearCelebrationTimers();
      el.classList.remove('active', 'playing');
      void el.offsetWidth;
      el.classList.add('active', 'playing');
      el.setAttribute('aria-hidden', 'false');
      document.body.classList.add('celebration-open');

      playCelebrationSound();
      fireCelebrationBursts();
      celebrationHideTimer = setTimeout(function() {
        window.hideGoalCelebration();
      }, 8000);
    };

    window.checkGoalCelebration = function(kidId, beforeBalance, afterBalance) {
      var kid = state.kids.find(function(k) { return String(k.id) === String(kidId); });
      if (!kid) return false;
      var goal = Number(kid.goal) || 0;
      if (goal > 0 && beforeBalance < goal && afterBalance >= goal) {
        window.showGoalCelebration(kid);
        return true;
      }
      return false;
    };

    window.previewGoalCelebration = function() {
      if (!state.isAdmin) return;
      var kid = null;
      if (state.activeKidId) {
        kid = state.kids.find(function(k) { return String(k.id) === String(state.activeKidId); });
      }
      if (!kid && state.kids && state.kids.length > 0) kid = state.kids[0];
      if (!kid) {
        kid = { name: 'بطل التوفير', avatar: '🦁', goal: 1200 };
      }
      window.showGoalCelebration(kid);
    };

    window.addEventListener('keydown', function(e) {
      if (e.key === 'Escape') {
        var el = document.getElementById('goalCelebration');
        if (el && el.classList.contains('active')) window.hideGoalCelebration();
      }
    });
