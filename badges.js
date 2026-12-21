/* ThaiGList — Badges e conquistas (21/12/2026, aprovado pela Nelly)
   Calculado dos dados que o site já tem (profiles, user_drama_list,
   drama_comments, dramas). Compartilhamentos: tabela share_events quando
   existir (ver badges.sql); até lá, registro local com o mesmo anti-spam.
   Regra de ouro: fechado, só abre no clique. */
(function () {
  "use strict";
  var LANG = function () { try { return localStorage.getItem("tg_lang") === "es" ? "es" : "pt"; } catch (e) { return "pt"; } };
  var T = {
    pt: { title: "🏆 Badges e conquistas", of: "de", unlocked: "desbloqueadas", seeAll: "Ver todas ▾", hide: "Fechar ▴",
      locked: "Bloqueada", missing: function (n, u) { return "Faltam " + n + " " + u; }, done: "Conquistada 💜",
      newBadge: "Nova conquista!", newMany: function (n) { return n + " conquistas desbloqueadas! 🏆"; },
      cats: { start: "Começando 🌷", list: "Minha Lista ✓", marathon: "Maratona ▶", community: "Comunidade 💬", share: "Divulgadora 📣", lili: "Especiais da Lili ✦" } },
    es: { title: "🏆 Insignias y logros", of: "de", unlocked: "desbloqueadas", seeAll: "Ver todas ▾", hide: "Cerrar ▴",
      locked: "Bloqueada", missing: function (n, u) { return "Faltan " + n + " " + u; }, done: "¡Lograda! 💜",
      newBadge: "¡Nuevo logro!", newMany: function (n) { return "¡" + n + " logros desbloqueados! 🏆"; },
      cats: { start: "Empezando 🌷", list: "Mi Lista ✓", marathon: "Maratón ▶", community: "Comunidad 💬", share: "Difusora 📣", lili: "Especiales de Lili ✦" } }
  };
  /* icon: símbolo único por badge (v2 aprovada) */
  var CATALOG = [
    { id: "primeira-lista", cat: "start", icon: "➕", pt: ["Primeira Lista", "Adicionou o 1º GL à Minha Lista"], es: ["Primera Lista", "Agregó el 1º GL a Mi Lista"] },
    { id: "ship-coracao", cat: "start", icon: "💞", pt: ["Ship no Coração", "Preencheu o ship favorito"], es: ["Ship en el Corazón", "Completó su ship favorito"] },
    { id: "alerta-ligado", cat: "start", icon: "🔔", pt: ["Alerta Ligado", "Ativou os alertas por e-mail"], es: ["Alerta Activada", "Activó las alertas por correo"] },
    { id: "perfil-completo", cat: "start", icon: "🪪", pt: ["Perfil Completo", "Foto + ship + lista com 5+ títulos"], es: ["Perfil Completo", "Foto + ship + lista con 5+ títulos"] },
    { id: "colecionadora-10", cat: "list", icon: "🗂️", pt: ["Colecionadora 10", "10 GLs na lista"], es: ["Coleccionista 10", "10 GL en la lista"] },
    { id: "colecionadora-50", cat: "list", icon: "🧺", pt: ["Colecionadora 50", "50 GLs na lista"], es: ["Coleccionista 50", "50 GL en la lista"] },
    { id: "colecionadora-100", cat: "list", icon: "🏛️", pt: ["Colecionadora 100", "100 GLs na lista"], es: ["Coleccionista 100", "100 GL en la lista"] },
    { id: "exploradora", cat: "list", icon: "🧭", pt: ["Exploradora", "Lista com 5+ gêneros diferentes"], es: ["Exploradora", "Lista con 5+ géneros distintos"] },
    { id: "cacadora-estreias", cat: "list", icon: "🎯", pt: ["Caçadora de Estreias", "5 títulos “quero assistir” ainda não lançados"], es: ["Cazadora de Estrenos", "5 títulos “quiero ver” aún no estrenados"] },
    { id: "organizada", cat: "list", icon: "🗄️", pt: ["Organizada", "Usou os 3 status da lista"], es: ["Organizada", "Usó los 3 estados de la lista"] },
    { id: "maratonista", cat: "marathon", icon: "▶️", pt: ["Maratonista", "10 GLs concluídos"], es: ["Maratonista", "10 GL terminados"] },
    { id: "maratonista-lenda", cat: "marathon", icon: "🏆", pt: ["Maratonista Lenda", "50 GLs concluídos"], es: ["Maratonista Leyenda", "50 GL terminados"] },
    { id: "final-feliz", cat: "marathon", icon: "🎬", pt: ["Final Feliz", "Concluiu 5 GLs no mesmo mês"], es: ["Final Feliz", "Terminó 5 GL en el mismo mes"] },
    { id: "veterana", cat: "marathon", icon: "📅", pt: ["Veterana", "Conta com 30 dias e uso em 3 semanas diferentes"], es: ["Veterana", "Cuenta de 30 días y uso en 3 semanas distintas"] },
    { id: "primeira-opiniao", cat: "community", icon: "👍", pt: ["Primeira Opinião", "Deu a 1ª avaliação"], es: ["Primera Opinión", "Dio la 1ª calificación"] },
    { id: "avaliadora", cat: "community", icon: "⭐", pt: ["Avaliadora", "20 avaliações dadas"], es: ["Reseñadora", "20 calificaciones dadas"] },
    { id: "comentarista", cat: "community", icon: "💬", pt: ["Comentarista", "10 comentários"], es: ["Comentarista", "10 comentarios"] },
    { id: "lili-reporter", cat: "community", icon: "🎤", pt: ["Lili Repórter", "Comentou num GL na semana da estreia"], es: ["Lili Reportera", "Comentó un GL en la semana del estreno"] },
    { id: "divulgadora", cat: "share", icon: "✈️", pt: ["Divulgadora", "Compartilhou 1 GL com uma amiga"], es: ["Difusora", "Compartió 1 GL con una amiga"] },
    { id: "divulgadora-rosa", cat: "share", icon: "📣", pt: ["Divulgadora Rosa", "5 compartilhamentos"], es: ["Difusora Rosa", "5 veces compartido"] },
    { id: "divulgadora-lilas", cat: "share", icon: "🔗", pt: ["Divulgadora Lilás", "15 compartilhamentos"], es: ["Difusora Lila", "15 veces compartido"] },
    { id: "embaixadora", cat: "share", icon: "👑", pt: ["Embaixadora ThaiGList", "30 compartilhamentos"], es: ["Embajadora ThaiGList", "30 veces compartido"] },
    { id: "fundadora", cat: "lili", icon: "🚩", pt: ["Fundadora", "Entrou no ThaiGList em 2026"], es: ["Fundadora", "Entró a ThaiGList en 2026"] },
    { id: "noite-estreia", cat: "lili", icon: "🌙", pt: ["Noite de Estreia", "Alerta ligado e abriu o site num dia de estreia"], es: ["Noche de Estreno", "Alerta activada y abrió el sitio un día de estreno"] },
    { id: "coracao-thaiglist", cat: "lili", icon: "🐈‍⬛", pt: ["Coração ThaiGList", "Desbloqueou 15 badges"], es: ["Corazón ThaiGList", "Desbloqueó 15 insignias"] }
  ];
  var UNITS = { pt: { gl: "GLs", genre: "gêneros", title: "títulos", rating: "avaliações", comment: "comentários", share: "compartilhamentos", badge: "badges" },
                es: { gl: "GL", genre: "géneros", title: "títulos", rating: "calificaciones", comment: "comentarios", share: "compartidos", badge: "insignias" } };

  function lsGet(k, fb) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : fb; } catch (e) { return fb; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function todayStr() { var d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }

  /* Compartilhamentos locais (fallback) — anti-spam: máx 3/dia, mesmo drama/dia = 1 */
  function localShares(uid) { return lsGet("tg_shares_" + uid, []); }
  function recordShareLocal(uid, dramaId) {
    var ev = localShares(uid), today = todayStr();
    var todays = ev.filter(function (e) { return e.d === today; });
    if (todays.length >= 3) return { counted: false, total: ev.length, reason: "daily-cap" };
    if (todays.some(function (e) { return String(e.drama) === String(dramaId); })) return { counted: false, total: ev.length, reason: "same-drama" };
    ev.push({ d: today, drama: dramaId }); lsSet("tg_shares_" + uid, ev);
    return { counted: true, total: ev.length };
  }

  /* ctx: {profile, rows:[{status,rating,created_at,updated_at,drama:{genre,status,premiere_date}}],
           comments:[{created_at,rating,drama:{premiere_date}}], shares:Number, alertOn:Boolean,
           premiereVisit:Boolean, createdAt} */
  function compute(ctx) {
    var rows = ctx.rows || [], comments = ctx.comments || [], profile = ctx.profile || {};
    var total = rows.length;
    var completed = rows.filter(function (r) { return r.status === "completed"; });
    var statuses = {}; rows.forEach(function (r) { statuses[r.status] = 1; });
    var genres = {};
    rows.forEach(function (r) { String((r.drama && r.drama.genre) || "").split(",").forEach(function (g) { g = g.trim().toLowerCase(); if (g && g !== "girls love") genres[g] = 1; }); });
    var genreCount = Object.keys(genres).length;
    var today = todayStr();
    var unreleasedWant = rows.filter(function (r) {
      if (r.status !== "want_to_watch" || !r.drama) return false;
      var st = String(r.drama.status || "").toLowerCase();
      return st.indexOf("em breve") >= 0 || st.indexOf("teaser") >= 0 || st.indexOf("piloto") >= 0 ||
        (r.drama.premiere_date && String(r.drama.premiere_date).slice(0, 10) > today);
    }).length;
    var ratings = rows.filter(function (r) { return Number(r.rating) > 0; }).length +
                  comments.filter(function (c) { return Number(c.rating) > 0; }).length;
    var byMonth = {};
    completed.forEach(function (r) { var m = String(r.updated_at || r.created_at || "").slice(0, 7); if (m) byMonth[m] = (byMonth[m] || 0) + 1; });
    var bestMonth = Math.max.apply(null, [0].concat(Object.values(byMonth)));
    var weeks = {};
    rows.concat(comments).forEach(function (r) {
      var d = new Date(r.updated_at || r.created_at || ""); if (isNaN(d)) return;
      var jan1 = new Date(d.getFullYear(), 0, 1);
      weeks[d.getFullYear() + "-" + Math.floor(((d - jan1) / 86400000 + jan1.getDay()) / 7)] = 1;
    });
    var created = ctx.createdAt || profile.created_at || null;
    var ageDays = created ? (Date.now() - new Date(created).getTime()) / 86400000 : 0;
    var reporter = comments.some(function (c) {
      if (!c.drama || !c.drama.premiere_date || !c.created_at) return false;
      var diff = (new Date(c.created_at) - new Date(String(c.drama.premiere_date).slice(0, 10) + "T12:00:00")) / 86400000;
      return diff >= -1 && diff <= 7;
    });
    var shares = Number(ctx.shares) || 0;
    var ship = Boolean(String(profile.favorite_ship || profile.favorite_couple || "").trim());
    var prog = {
      "primeira-lista": [total, 1, "gl"], "ship-coracao": [ship ? 1 : 0, 1, null],
      "alerta-ligado": [ctx.alertOn ? 1 : 0, 1, null],
      "perfil-completo": [(profile.avatar_url && ship && total >= 5) ? 1 : 0, 1, null],
      "colecionadora-10": [total, 10, "gl"], "colecionadora-50": [total, 50, "gl"], "colecionadora-100": [total, 100, "gl"],
      "exploradora": [genreCount, 5, "genre"], "cacadora-estreias": [unreleasedWant, 5, "title"],
      "organizada": [Object.keys(statuses).length, 3, null],
      "maratonista": [completed.length, 10, "gl"], "maratonista-lenda": [completed.length, 50, "gl"],
      "final-feliz": [bestMonth, 5, "gl"],
      "veterana": [(ageDays >= 30 && Object.keys(weeks).length >= 3) ? 1 : 0, 1, null],
      "primeira-opiniao": [ratings, 1, "rating"], "avaliadora": [ratings, 20, "rating"],
      "comentarista": [comments.length, 10, "comment"], "lili-reporter": [reporter ? 1 : 0, 1, null],
      "divulgadora": [shares, 1, "share"], "divulgadora-rosa": [shares, 5, "share"],
      "divulgadora-lilas": [shares, 15, "share"], "embaixadora": [shares, 30, "share"],
      "fundadora": [(created && new Date(created).getFullYear() === 2026) ? 1 : 0, 1, null],
      "noite-estreia": [(ctx.alertOn && ctx.premiereVisit) ? 1 : 0, 1, null]
    };
    var out = CATALOG.map(function (b) {
      var p = prog[b.id] || [0, 1, null];
      return { id: b.id, cat: b.cat, icon: b.icon, pt: b.pt, es: b.es,
               current: p[0], goal: p[1], unit: p[2], unlocked: p[0] >= p[1] };
    });
    var unlockedOthers = out.filter(function (b) { return b.unlocked && b.id !== "coracao-thaiglist"; }).length;
    out.forEach(function (b) { if (b.id === "coracao-thaiglist") { b.current = unlockedOthers; b.goal = 15; b.unit = "badge"; b.unlocked = unlockedOthers >= 15; } });
    return out;
  }

  function injectCss() {
    if (document.getElementById("tg-badges-css")) return;
    var s = document.createElement("style"); s.id = "tg-badges-css";
    s.textContent =
      ".tg-badges-head{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px}" +
      ".tg-badges-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:10px 0}" +
      ".tg-badge-chip{width:44px;height:44px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:20px;background:linear-gradient(135deg,#f55dab,#cd66d3);flex:0 0 auto}" +
      ".tg-badge-chip.locked{background:rgba(255,255,255,.08);filter:grayscale(1);opacity:.45}" +
      ".tg-badges-toggle{min-height:44px;padding:10px 16px;border-radius:999px;border:1px solid rgba(245,93,171,.45);background:rgba(245,93,171,.12);color:#fff;font-weight:700;cursor:pointer;white-space:nowrap}" +
      ".tg-badges-cat{margin:16px 0 8px;font-size:14px;color:#ff8cc9}" +
      ".tg-badges-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}" +
      "@media(min-width:700px){.tg-badges-grid{grid-template-columns:repeat(3,minmax(0,1fr))}}" +
      ".tg-badge-item{display:flex;align-items:center;gap:9px;padding:10px;min-height:62px;border-radius:14px;background:rgba(255,255,255,.04)}" +
      ".tg-badge-item.locked{opacity:.55}.tg-badge-item .tg-badge-chip{width:36px;height:36px;font-size:17px}" +
      ".tg-badge-name{font-size:12.5px;font-weight:700;color:#fff}.tg-badge-desc{font-size:10.5px;color:rgba(255,255,255,.65);line-height:1.35}" +
      ".tg-badge-prog{font-size:10.5px;color:#ff8cc9}" +
      ".tg-mini-badges{display:inline-flex;gap:3px;margin-left:6px;vertical-align:middle}" +
      ".tg-mini-badge{width:20px;height:20px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;font-size:11px;background:linear-gradient(135deg,#f55dab,#cd66d3)}" +
      ".tg-badge-toast{position:fixed;left:50%;bottom:84px;transform:translateX(-50%);z-index:9999;background:linear-gradient(135deg,#f55dab,#cd66d3);color:#fff;font-weight:700;padding:12px 18px;border-radius:999px;box-shadow:0 8px 28px rgba(0,0,0,.45);max-width:92vw;text-align:center}";
    document.head.appendChild(s);
  }

  function esc(s) { return String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }

  /* Renderiza seção fechada (regra de ouro): fileira de até 6 + ver todas */
  function render(root, badges) {
    if (!root) return;
    injectCss();
    var lang = LANG(), t = T[lang], units = UNITS[lang];
    var unlocked = badges.filter(function (b) { return b.unlocked; });
    var featured = (unlocked.length ? unlocked : badges).slice(0, 6);
    var html = '<div class="tg-badges-row">' + featured.map(function (b) {
      return '<span class="tg-badge-chip' + (b.unlocked ? "" : " locked") + '" title="' + esc(b[lang][0]) + '">' + b.icon + "</span>";
    }).join("") +
      '<button type="button" class="tg-badges-toggle" aria-expanded="false">' + t.seeAll + "</button></div>" +
      '<div class="tg-badges-all" hidden>';
    ["start", "list", "marathon", "community", "share", "lili"].forEach(function (cat) {
      html += '<h4 class="tg-badges-cat">' + t.cats[cat] + '</h4><div class="tg-badges-grid">';
      badges.filter(function (b) { return b.cat === cat; }).forEach(function (b) {
        var prog = b.unlocked ? t.done
          : (b.unit && b.goal > 1 ? t.missing(Math.max(0, b.goal - b.current), units[b.unit]) + " (" + b.current + "/" + b.goal + ")" : t.locked);
        html += '<div class="tg-badge-item' + (b.unlocked ? "" : " locked") + '">' +
          '<span class="tg-badge-chip' + (b.unlocked ? "" : " locked") + '">' + b.icon + "</span>" +
          '<span><span class="tg-badge-name">' + esc(b[lang][0]) + '</span><br><span class="tg-badge-desc">' +
          esc(b[lang][1]) + '</span><br><span class="tg-badge-prog">' + esc(prog) + "</span></span></div>";
      });
      html += "</div>";
    });
    html += "</div>";
    root.innerHTML = html;
    var btn = root.querySelector(".tg-badges-toggle"), all = root.querySelector(".tg-badges-all");
    btn.addEventListener("click", function () {
      var open = all.hidden; all.hidden = !open;
      btn.setAttribute("aria-expanded", String(open)); btn.textContent = open ? t.hide : t.seeAll;
    });
    return unlocked.length;
  }

  function miniHtml(badges) {
    injectCss();
    var lang = LANG();
    var top = badges.filter(function (b) { return b.unlocked; }).slice(-3);
    if (!top.length) return "";
    return '<span class="tg-mini-badges">' + top.map(function (b) {
      return '<span class="tg-mini-badge" title="' + esc(b[lang][0]) + '">' + b.icon + "</span>";
    }).join("") + "</span>";
  }

  /* Toast uma vez só por badge novo; retroativo em massa vira um aviso só */
  function toastNew(uid, badges) {
    if (!uid) return;
    var lang = LANG(), t = T[lang];
    var seen = lsGet("tg_badges_seen_" + uid, null);
    var unlocked = badges.filter(function (b) { return b.unlocked; });
    var fresh = seen === null ? unlocked : unlocked.filter(function (b) { return seen.indexOf(b.id) < 0; });
    lsSet("tg_badges_seen_" + uid, unlocked.map(function (b) { return b.id; }));
    if (!fresh.length) return;
    injectCss();
    var el = document.createElement("div"); el.className = "tg-badge-toast"; el.setAttribute("role", "status");
    el.textContent = fresh.length === 1
      ? "🐈‍⬛ " + t.newBadge + " " + fresh[0].icon + " " + fresh[0][lang][0]
      : "🐈‍⬛ " + t.newMany(fresh.length);
    document.body.appendChild(el);
    setTimeout(function () { el.remove(); }, 6000);
  }

  /* Busca tudo e calcula. db = cliente Supabase da página. */
  async function loadForUser(db, uid, opts) {
    opts = opts || {};
    var profile = opts.profile || null;
    if (!profile) {
      var pr = await db.from("profiles").select("*").eq("id", uid).maybeSingle();
      profile = pr.data || {};
    }
    var rowsRes = await db.from("user_drama_list")
      .select("drama_id,status,rating,created_at,updated_at,dramas(genre,status,premiere_date)")
      .eq("user_id", uid);
    var rows = (rowsRes.data || []).map(function (r) { return { status: r.status, rating: r.rating, created_at: r.created_at, updated_at: r.updated_at, drama: r.dramas }; });
    var comRes = await db.from("drama_comments")
      .select("drama_id,rating,created_at,dramas(premiere_date)").eq("user_id", uid);
    var comments = (comRes.data || []).map(function (c) { return { rating: c.rating, created_at: c.created_at, drama: c.dramas }; });
    /* shares: tabela quando existir; senão local. Usa o maior. */
    var shares = localShares(uid).length;
    try {
      var sh = await db.from("share_events").select("id", { count: "exact", head: true }).eq("user_id", uid);
      if (!sh.error && typeof sh.count === "number") shares = Math.max(shares, sh.count);
    } catch (e) {}
    var alertOn = false;
    try { alertOn = localStorage.getItem("tg_alert_premieres_" + uid) === "1" || profile.alert_premieres === true; } catch (e) {}
    if (typeof opts.alertOn === "boolean") alertOn = opts.alertOn;
    /* Noite de Estreia: registra visita de hoje se alerta ligado */
    var premiereVisit = false;
    if (alertOn) {
      var visits = lsGet("tg_premiere_visits_" + uid, []);
      if (visits.indexOf(todayStr()) < 0) { visits.push(todayStr()); lsSet("tg_premiere_visits_" + uid, visits.slice(-60)); }
      var prem = await db.from("dramas").select("id").eq("premiere_date", todayStr()).limit(1);
      premiereVisit = Boolean(prem.data && prem.data.length) || lsGet("tg_noite_estreia_" + uid, false);
      if (premiereVisit) lsSet("tg_noite_estreia_" + uid, true);
    } else {
      premiereVisit = lsGet("tg_noite_estreia_" + uid, false);
    }
    var badges = compute({ profile: profile, rows: rows, comments: comments, shares: shares,
                           alertOn: alertOn, premiereVisit: premiereVisit, createdAt: profile.created_at });
    /* Persiste desbloqueios quando a tabela existir (silencioso até lá) */
    try {
      var unlocked = badges.filter(function (b) { return b.unlocked; })
        .map(function (b) { return { user_id: uid, badge_id: b.id }; });
      if (unlocked.length) await db.from("user_badges").upsert(unlocked, { onConflict: "user_id,badge_id", ignoreDuplicates: true });
    } catch (e) {}
    return badges;
  }

  /* Registra compartilhamento do botão oficial (drama.html) */
  async function recordShare(db, dramaId) {
    try {
      var s = await db.auth.getSession();
      var user = s && s.data && s.data.session && s.data.session.user;
      if (!user) return null;
      var local = recordShareLocal(user.id, dramaId);
      if (local.counted) {
        try { await db.from("share_events").insert({ user_id: user.id, drama_id: Number(dramaId) || null }); } catch (e) {}
        var badges = await loadForUser(db, user.id, {});
        toastNew(user.id, badges);
      }
      return local;
    } catch (e) { return null; }
  }

  window.TGBadges = { CATALOG: CATALOG, compute: compute, render: render, miniHtml: miniHtml,
                      toastNew: toastNew, loadForUser: loadForUser, recordShare: recordShare, T: T, LANG: LANG };
})();
