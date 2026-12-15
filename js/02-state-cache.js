    // --- 2. State & Fast Cache Management ---
    var state = {
      activeKidId: null,
      isAdmin: false,
      isSupabaseConnected: false,
      directInteraction: true,
      kids: [],
      transactions: [],
      jars: []
    };

    function loadAdminSession() {
      try {
        state.isAdmin = localStorage.getItem('kp_admin_session') === 'true';
      } catch (e) {
        state.isAdmin = false;
      }
    }

    function saveToCache() {
      try {
        localStorage.setItem('kp_kids_cache', JSON.stringify(state.kids));
        localStorage.setItem('kp_tx_cache', JSON.stringify(state.transactions));
        localStorage.setItem('kp_jars_cache', JSON.stringify(state.jars));
      } catch (e) {}
    }

    function loadFromCache() {
      try {
        var k = localStorage.getItem('kp_kids_cache');
        var t = localStorage.getItem('kp_tx_cache');
        if (k) {
          var parsedK = JSON.parse(k);
          if (Array.isArray(parsedK)) state.kids = parsedK;
        }
        if (t) {
          var parsedT = JSON.parse(t);
          if (Array.isArray(parsedT)) state.transactions = parsedT;
        }
        var jr = localStorage.getItem('kp_jars_cache');
        if (jr) {
          var parsedJ = JSON.parse(jr);
          if (Array.isArray(parsedJ)) state.jars = parsedJ;
        }
        var di = localStorage.getItem('kp_direct_interaction');
        if (di !== null) state.directInteraction = di !== 'false';
      } catch (e) {}
    }

    function formatErrorDetail(err) {
      if (!err) return 'خطأ غير محدد';
      if (typeof err === 'string') return err;
      var parts = [];
      if (err.message) parts.push(err.message);
      if (err.details) parts.push('تفاصيل: ' + err.details);
      if (err.hint) parts.push('تلميح: ' + err.hint);
      if (err.code) parts.push('الرمز: ' + err.code);
      return parts.length > 0 ? parts.join(' | ') : JSON.stringify(err);
    }

