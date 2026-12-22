/* ThaiGList — topo da conta (22/12/2026)
   Uma única fonte de verdade pro cabeçalho em todas as páginas:
   - o estado inicial já vem pintado pelo script inline logo após o menu
     (sessão salva, mesmo com access token vencido aguardando renovação),
     então quem está logada nunca vê "Entrar / Cadastrar" piscando;
   - aqui a sessão é validada/renovada no Supabase e o topo acompanha
     login, logout, renovação de token e troca de conta em outra aba;
   - foto e nome vêm do perfil (profiles), não só dos metadados do login. */
(function () {
  "use strict";

  var SUPABASE_URL = "https://jjybnidhwfimcdwygafk.supabase.co";
  var SUPABASE_KEY = "sb_publishable_DyikY0WSJJ4apDc0_ZwfOw_x6LvfqM-";
  var PROFILE_CACHE_PREFIX = "tg_header_profile_";

  var login = document.getElementById("login-link");
  var profileLink = document.getElementById("profile-link");
  var avatarImg = document.getElementById("profile-avatar");
  var myList = document.getElementById("my-list-link");
  var logout = document.getElementById("logout-link");
  var userName = document.getElementById("user-name");
  var navMyList = document.getElementById("nav-my-list"); /* botão extra da Minha Conta */
  if (!login || !profileLink || !myList || !logout) return;

  var currentUserId = null;
  var lastRenderKey = "";
  var client = null;
  var clientPromise = null;
  var signingOut = false;

  function storedSession() {
    var best = null;
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (!k || !/^sb-.*-auth-token$/.test(k)) continue;
        var raw = localStorage.getItem(k);
        if (!raw) continue;
        var data = JSON.parse(raw);
        var s = data && data.currentSession ? data.currentSession : data;
        /* Token vencido com refresh token ainda é sessão: o Supabase renova.
           Tratar como deslogada aqui era o bug do topo na Minha Conta. */
        if (s && s.user && s.user.id && (s.access_token || s.refresh_token)) {
          if (!best || (s.expires_at || 0) > (best.expires_at || 0)) best = s;
        }
      }
    } catch (e) {}
    return best;
  }

  function cachedProfile(userId) {
    try {
      var raw = localStorage.getItem(PROFILE_CACHE_PREFIX + userId);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }

  function cacheProfile(userId, profile) {
    try {
      localStorage.setItem(PROFILE_CACHE_PREFIX + userId, JSON.stringify({
        display_name: profile.display_name || "",
        avatar_url: profile.avatar_url || ""
      }));
    } catch (e) {}
  }

  function clearProfileCaches() {
    try {
      var keys = [];
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (k && k.indexOf(PROFILE_CACHE_PREFIX) === 0) keys.push(k);
      }
      keys.forEach(function (k) { localStorage.removeItem(k); });
    } catch (e) {}
  }

  function displayName(user, profile) {
    var meta = (user && user.user_metadata) || {};
    return (profile && profile.display_name) ||
      meta.display_name || meta.full_name || meta.name ||
      ((user && user.email) || "").split("@")[0] || "";
  }

  function avatarUrl(user, profile) {
    var meta = (user && user.user_metadata) || {};
    return (profile && profile.avatar_url) || meta.avatar_url || meta.picture || "";
  }

  function setAvatar(url, userId) {
    if (!avatarImg) return;
    if (!url) {
      profileLink.classList.remove("has-photo");
      avatarImg.removeAttribute("src");
      return;
    }
    if (avatarImg.getAttribute("src") === url && profileLink.classList.contains("has-photo")) return;
    var probe = new Image();
    probe.onload = function () {
      if (currentUserId !== userId) return;
      avatarImg.src = url;
      profileLink.classList.add("has-photo");
    };
    probe.onerror = function () {
      if (currentUserId !== userId) return;
      profileLink.classList.remove("has-photo");
      avatarImg.removeAttribute("src");
    };
    probe.src = url;
  }

  function render(user, profile) {
    if (signingOut) user = null;
    var userId = user && user.id ? user.id : null;
    var effectiveProfile = profile || (userId ? cachedProfile(userId) : null);
    var name = userId ? displayName(user, effectiveProfile) : "";
    var foto = userId ? avatarUrl(user, effectiveProfile) : "";
    var key = [userId || "", name, foto].join("|");
    currentUserId = userId;
    if (key === lastRenderKey) return;
    lastRenderKey = key;

    login.hidden = !!userId;
    profileLink.hidden = !userId;
    myList.hidden = !userId;
    logout.hidden = !userId;
    if (navMyList) navMyList.hidden = !userId;
    if (userName) {
      userName.hidden = !userId;
      if (userId) userName.textContent = name ? "Olá, " + name + " 🌷" : "";
      else userName.textContent = "";
    }
    if (userId) setAvatar(foto, userId);
    else {
      profileLink.classList.remove("has-photo");
      if (avatarImg) avatarImg.removeAttribute("src");
    }
  }

  function fetchProfile(user) {
    if (!user || !user.id || !client) return;
    var userId = user.id;
    client.from("profiles")
      .select("display_name, avatar_url")
      .eq("id", userId)
      .maybeSingle()
      .then(function (res) {
        if (currentUserId !== userId || !res || res.error || !res.data) return;
        cacheProfile(userId, res.data);
        render(user, res.data);
      })
      .catch(function () {});
  }

  function existingClient() {
    try {
      if (typeof db !== "undefined" && db && db.auth && db.from) return db;
    } catch (e) {}
    return null;
  }

  function loadSupabaseLibrary() {
    if (window.supabase && window.supabase.createClient) return Promise.resolve();
    return new Promise(function (resolve, reject) {
      var s = document.createElement("script");
      s.src = "https://unpkg.com/@supabase/supabase-js@2/dist/umd/supabase.js";
      s.onload = resolve;
      s.onerror = reject;
      document.head.appendChild(s);
    });
  }

  function ensureClient() {
    if (client) return Promise.resolve(client);
    if (clientPromise) return clientPromise;
    var found = existingClient();
    if (found) {
      client = found;
      clientPromise = Promise.resolve(client);
      return clientPromise;
    }
    /* Páginas sem cliente próprio (links, lojinha, planner, brincadeira):
       cria um só pro topo validar/renovar a sessão e buscar a foto. */
    clientPromise = loadSupabaseLibrary().then(function () {
      client = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, {
        auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false }
      });
      return client;
    }).catch(function () { return null; });
    return clientPromise;
  }

  function validate() {
    return ensureClient().then(function (c) {
      if (!c) return null;
      return c.auth.getSession().then(function (res) {
        var session = res && res.data ? res.data.session : null;
        if (session && session.user) {
          render(session.user);
          fetchProfile(session.user);
        } else if (res && res.error && storedSession()) {
          /* Falha de rede na renovação: mantém o estado logado já pintado
             em vez de piscar "Entrar / Cadastrar"; tenta de novo ao voltar. */
          var s = storedSession();
          render(s.user);
        } else {
          clearProfileCaches();
          render(null);
        }
        return session;
      }).catch(function () {
        var s = storedSession();
        if (s) render(s.user);
        return null;
      });
    });
  }

  function bindAuthEvents(c) {
    if (!c || c.__tglHeaderBound) return;
    c.__tglHeaderBound = true;
    c.auth.onAuthStateChange(function (event, session) {
      if (event === "SIGNED_OUT") {
        clearProfileCaches();
        render(null);
        return;
      }
      if (session && session.user) {
        render(session.user);
        if (event === "SIGNED_IN" || event === "USER_UPDATED" || event === "INITIAL_SESSION") {
          fetchProfile(session.user);
        }
        return;
      }
      /* INITIAL_SESSION vazio enquanto a renovação ainda roda não derruba
         o estado logado pintado a partir da sessão salva. */
      if (!storedSession()) render(null);
    });
  }

  function clearStoredSessions() {
    try {
      var keys = [];
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (k && /^sb-.*-auth-token$/.test(k)) keys.push(k);
      }
      keys.forEach(function (k) { localStorage.removeItem(k); });
    } catch (e) {}
  }

  logout.addEventListener("click", function (ev) {
    ev.preventDefault();
    if (signingOut) return;
    signingOut = true;
    render(null);
    function finish() {
      clearStoredSessions();
      clearProfileCaches();
      location.reload();
    }
    ensureClient().then(function (c) {
      if (!c) { finish(); return; }
      return c.auth.signOut().then(finish).catch(finish);
    }).catch(finish);
  });

  /* Outra aba entrou/saiu: acompanha sem recarregar. */
  window.addEventListener("storage", function (ev) {
    if (ev.key && !/^sb-.*-auth-token$/.test(ev.key)) return;
    var s = storedSession();
    if (s) { render(s.user); validate(); }
    else { clearProfileCaches(); render(null); }
  });

  /* Voltando pra aba/página (bfcache do iPhone incluso): confere de novo. */
  function recheck() {
    var s = storedSession();
    var storedId = s && s.user ? s.user.id : null;
    if (storedId !== currentUserId) {
      if (s) render(s.user);
      else { clearProfileCaches(); render(null); }
    }
    if (s) validate();
  }
  window.addEventListener("pageshow", recheck);
  window.addEventListener("focus", recheck);
  document.addEventListener("visibilitychange", function () {
    if (!document.hidden) recheck();
  });
  window.addEventListener("online", function () {
    if (storedSession()) validate();
  });

  window.TGLAuthHeader = {
    render: function (user) {
      render(user || null);
      if (user) ensureClient().then(function (c) { if (c) { bindAuthEvents(c); fetchProfile(user); } });
    },
    refresh: validate,
    storedUser: function () {
      var s = storedSession();
      return s ? s.user : null;
    }
  };

  /* Estado imediato (o inline já pintou; isto só confirma) + validação. */
  var initial = storedSession();
  render(initial ? initial.user : null);
  ensureClient().then(function (c) {
    if (!c) return;
    bindAuthEvents(c);
    validate();
  });
})();
