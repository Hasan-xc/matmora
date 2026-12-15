    // --- 15. Realistic Glass Jar Lid Sounds (Web Audio, mobile-friendly) ---
    (function() {
      'use strict';

      var SOUND_URLS = {
        open: 'assets/audio/jar-lid-open.wav',
        close: 'assets/audio/jar-lid-close.wav'
      };

      // Comfortable output levels for children. The two files are loudness-matched,
      // and these gains keep peaks well below clipping on phone speakers.
      var SOUND_GAINS = {
        open: 0.60,
        close: 0.55
      };

      var rawRequests = {};
      var decodedBuffers = { open: null, close: null };
      var decodePromises = {};
      var activeSources = { open: null, close: null };
      var fallbackAudios = {};
      var closeTimer = null;
      var closeToken = 0;

      function getAudioContext() {
        try {
          if (window.audioCtx) return window.audioCtx;
          var AudioCtor = window.AudioContext || window.webkitAudioContext;
          if (!AudioCtor) return null;
          window.audioCtx = new AudioCtor();
          return window.audioCtx;
        } catch (e) {
          return null;
        }
      }

      function requestSoundData(name) {
        if (rawRequests[name]) return rawRequests[name];
        if (typeof window.fetch !== 'function') {
          return Promise.reject(new Error('fetch unavailable'));
        }
        rawRequests[name] = window.fetch(SOUND_URLS[name]).then(function(response) {
          if (!response.ok) throw new Error('HTTP ' + response.status);
          return response.arrayBuffer();
        });
        return rawRequests[name];
      }

      function decodeSound(name) {
        if (decodedBuffers[name]) return Promise.resolve(decodedBuffers[name]);
        if (decodePromises[name]) return decodePromises[name];
        var ctx = getAudioContext();
        if (!ctx) return Promise.resolve(null);
        decodePromises[name] = requestSoundData(name).then(function(arrayBuffer) {
          return new Promise(function(resolve) {
            var resolved = false;
            var finish = function(buffer) {
              if (resolved) return;
              resolved = true;
              if (buffer) decodedBuffers[name] = buffer;
              resolve(buffer || null);
            };
            try {
              var maybePromise = ctx.decodeAudioData(
                arrayBuffer,
                function(buffer) { finish(buffer); },
                function() { finish(null); }
              );
              if (maybePromise && typeof maybePromise.then === 'function') {
                maybePromise.then(finish, function() { finish(null); });
              }
            } catch (e) {
              finish(null);
            }
          });
        }).catch(function() {
          decodePromises[name] = null;
          return null;
        });
        decodePromises[name] = decodePromises[name].then(function(buffer) {
          if (!buffer) decodePromises[name] = null;
          return buffer;
        });
        return decodePromises[name];
      }

      function stopSound(name) {
        var entry = activeSources[name];
        if (!entry) return;
        activeSources[name] = null;
        try { entry.source.onended = null; } catch (e) {}
        try { entry.source.stop(0); } catch (e) {}
        try { if (entry.gain && entry.gain.disconnect) entry.gain.disconnect(); } catch (e) {}
        try { if (entry.source && entry.source.disconnect) entry.source.disconnect(); } catch (e) {}
      }

      function stopFallback(name) {
        var audio = fallbackAudios[name];
        if (!audio) return;
        try {
          audio.pause();
          audio.currentTime = 0;
        } catch (e) {}
      }

      function playBuffer(name, volume) {
        var ctx = getAudioContext();
        if (!ctx || !decodedBuffers[name]) return false;
        try {
          if (ctx.state === 'suspended') {
            var resumeResult = ctx.resume();
            if (resumeResult && typeof resumeResult.catch === 'function') {
              resumeResult.catch(function() {});
            }
          }
          var source = ctx.createBufferSource();
          source.buffer = decodedBuffers[name];
          var gain = ctx.createGain();
          gain.gain.value = volume;
          source.connect(gain);
          gain.connect(ctx.destination);
          var entry = { source: source, gain: gain };
          activeSources[name] = entry;
          source.onended = function() {
            if (activeSources[name] === entry) activeSources[name] = null;
            try { source.disconnect(); } catch (e) {}
            try { gain.disconnect(); } catch (e) {}
          };
          source.start(0);
          return true;
        } catch (e) {
          activeSources[name] = null;
          return false;
        }
      }

      function playFallback(name) {
        var audio = fallbackAudios[name];
        if (!audio) return false;
        try {
          audio.volume = Math.min(1, SOUND_GAINS[name] * 1.15);
          audio.currentTime = 0;
          var playResult = audio.play();
          if (playResult && typeof playResult.catch === 'function') {
            playResult.catch(function() {});
          }
          return true;
        } catch (e) {
          return false;
        }
      }

      function playSound(name) {
        stopFallback(name);
        if (playBuffer(name, SOUND_GAINS[name])) return;
        playFallback(name);
      }

      function clearCloseTimer() {
        if (closeTimer) {
          clearTimeout(closeTimer);
          closeTimer = null;
        }
      }

      function cancelClose() {
        closeToken++;
        clearCloseTimer();
        stopSound('close');
      }

      function unlock() {
        var ctx = getAudioContext();
        if (!ctx) return;
        try {
          if (ctx.state === 'suspended') {
            var resumeResult = ctx.resume();
            if (resumeResult && typeof resumeResult.catch === 'function') {
              resumeResult.catch(function() {});
            }
          }
        } catch (e) {}
        // Decode while we are still inside a user gesture so the first sound is instant.
        if (!decodedBuffers.open) decodeSound('open');
        if (!decodedBuffers.close) decodeSound('close');
      }

      function playOpen() {
        cancelClose();
        stopSound('open');
        stopSound('close');
        playSound('open');
      }

      function startClose(delayMs, onComplete) {
        clearCloseTimer();
        closeToken++;
        var token = closeToken;
        var delay = Math.max(0, Number(delayMs) || 0);
        stopSound('close');
        closeTimer = setTimeout(function() {
          closeTimer = null;
          if (token !== closeToken) return;
          stopSound('open');
          stopSound('close');
          playSound('close');
          if (typeof onComplete === 'function') {
            try { onComplete(); } catch (e) {}
          }
        }, delay);
      }

      function prepareFallback(name) {
        if (typeof window.Audio !== 'function') return;
        try {
          var audio = new window.Audio(SOUND_URLS[name]);
          audio.preload = 'auto';
          audio.setAttribute('playsinline', '');
          try { audio.load(); } catch (e) {}
          fallbackAudios[name] = audio;
        } catch (e) {}
      }

      function init() {
        prepareFallback('open');
        prepareFallback('close');

        // Eagerly fetch + decode both tiny clips so playback has zero network/decode delay.
        requestSoundData('open').catch(function() {});
        requestSoundData('close').catch(function() {});
        if (getAudioContext()) {
          decodeSound('open');
          decodeSound('close');
        }

        // Mobile browsers (especially Android Chrome / iOS Safari) require a user gesture
        // to unlock audio. Capture every likely first interaction and resume the shared context.
        var gestures = ['pointerdown', 'touchstart', 'mousedown', 'keydown', 'click'];
        for (var i = 0; i < gestures.length; i++) {
          window.addEventListener(gestures[i], unlock, { capture: true, passive: true });
        }
      }

      window.JarLidSound = {
        unlock: unlock,
        playOpen: playOpen,
        startClose: startClose,
        cancelClose: cancelClose,
        stopAll: function() {
          cancelClose();
          stopSound('open');
          stopSound('close');
          stopFallback('open');
          stopFallback('close');
        }
      };

      init();
    })();
