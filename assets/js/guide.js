/*
 * Motore della guida: applica config.js a ogni pagina (nome, logo, link, contatti),
 * costruisce intestazione, menu laterale, indice, piè di pagina e i link di download.
 * Le pagine contengono solo il testo dentro <article>; i valori si scrivono come
 * {{name}}, {{company}}, {{supportUrl}} ecc. anche negli attributi href/src.
 */
(function () {
  "use strict";

  var cfg = window.GUIDE_CONFIG || {};
  var str = window.GUIDE_STRINGS || { ui: {}, nav: [] };
  var ui = str.ui || {};
  var root = (document.documentElement.getAttribute("data-root") || ".").replace(/\/$/, "");

  function isAbsolute(url) { return /^(https?:)?\/\//i.test(url) || /^data:/i.test(url); }
  // Guida servita da sito/index.php: i file si chiedono con ?f=<percorso> e i
  // link tra le pagine diventano ?p=<nome>.
  var servedPage = document.documentElement.getAttribute("data-page");
  function fromRoot(path) {
    if (isAbsolute(path)) return path;
    if (servedPage) return path.indexOf("?") === -1 ? "?f=" + path : path;
    return root + "/" + path.replace(/^\.?\//, "");
  }
  function linkPages(node) {
    if (!servedPage) return;
    var links = node.querySelectorAll("a[href]");
    for (var i = 0; i < links.length; i++) {
      var m = /^([a-z0-9-]+)\.html(#.*)?$/.exec(links[i].getAttribute("href"));
      if (m) links[i].setAttribute("href", "?p=" + m[1] + (m[2] || ""));
    }
  }
  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function safeUrl(url) {
    return /^(https?:|mailto:|tel:)/i.test(url || "") ? url : "";
  }
  function storage(action, key, value) {
    try {
      if (action === "get") return window.localStorage.getItem(key);
      window.localStorage.setItem(key, value);
    } catch (e) { /* storage non disponibile: si usa il predefinito */ }
    return null;
  }

  // Siti in siti/<nome>.js: basta `release`, i download sono quelli di clanto.it.
  // [chiave di clantodesk.php o indirizzo https, sistema, testo]
  var PROGRAMS = [
    ["win_x64_exe", "Windows", "Windows (64 bit) — .exe"],
    ["win_x64_msi", "Windows", "Windows (64 bit) — .msi per la distribuzione"],
    ["win_arm_exe", "Windows", "Windows ARM — .exe"],
    ["win_arm_msi", "Windows", "Windows ARM — .msi per la distribuzione"],
    ["mac_arm", "macOS", "macOS Apple Silicon (M1 e successivi)"],
    ["mac_x64", "macOS", "macOS Intel"]
  ];
  // Solo ClantoDesk: le build dei partner esistono per Windows e macOS.
  var CLANTO_PROGRAMS = [
    ["win_x86_sciter", "Windows", "Windows 32 bit — .exe"],
    ["linux_deb_x64", "Linux", "Linux .deb (Debian, Ubuntu)"],
    ["linux_rpm_x64", "Linux", "Linux .rpm (Fedora, RHEL)"],
    ["linux_rpm_suse_x64", "Linux", "Linux .rpm (openSUSE)"],
    ["linux_app_x64", "Linux", "Linux AppImage"],
    ["linux_deb_arm", "Linux", "Linux ARM64 .deb"],
    ["linux_rpm_arm", "Linux", "Linux ARM64 .rpm (Fedora, RHEL)"],
    ["linux_app_arm", "Linux", "Linux ARM64 AppImage"],
    ["https://play.google.com/store/apps/details?id=it.clanto.clantodesk", "Android", "Android — Google Play"]
  ];
  if (cfg.release) {
    var isClanto = cfg.release === "clantodesk";
    cfg.filePrefix = cfg.release;
    cfg.mobileName = cfg.mobileName || "ClantoDesk";
    cfg.mobileLogo = "assets/img/logo-mobile.png";
    cfg.downloads = PROGRAMS.concat(isClanto ? CLANTO_PROGRAMS : []).map(function (p) {
      return {
        os: p[1], label: p[2],
        url: isAbsolute(p[0]) ? p[0] : "https://clanto.it/api/clantodesk.php?dl=" + p[0] + (isClanto ? "" : "&repo=" + cfg.release)
      };
    });
  }

  var repo = /^[\w.-]+\/[\w.-]+$/.test(cfg.repo || "") ? cfg.repo : "";
  var values = {
    name: cfg.name || "",
    mobileName: cfg.mobileName || cfg.name || "",
    company: cfg.company || "",
    companyShort: cfg.companyShort || cfg.company || "",
    logo: fromRoot(cfg.logo || "assets/img/logo.png"),
    mobileLogo: fromRoot(cfg.mobileLogo || cfg.logo || "assets/img/logo.png"),
    website: safeUrl(cfg.website),
    supportUrl: safeUrl(cfg.supportUrl),
    email: cfg.email || "",
    phone: cfg.phone || "",
    privacyUrl: safeUrl(cfg.privacyUrl),
    filePrefix: cfg.filePrefix || "",
    urlScheme: cfg.urlScheme || "clantodesk",
    repoUrl: repo ? "https://github.com/" + repo : "",
    releasesUrl: repo ? "https://github.com/" + repo + "/releases/latest" : "",
    year: String(new Date().getFullYear()),
    root: root
  };
  // data-if="linux": le istruzioni compaiono solo se il programma esiste per Linux.
  values.linux = (cfg.downloads || []).some(function (d) { return d.os === "Linux"; }) ? "Linux" : "";
  values.emailUrl = values.email ? "mailto:" + values.email : "";
  values.phoneUrl = values.phone ? "tel:" + values.phone.replace(/[^\d+]/g, "") : "";

  function fill(text) {
    return text.replace(/\{\{\s*(\w+)\s*\}\}/g, function (m, key) {
      return Object.prototype.hasOwnProperty.call(values, key) ? values[key] : m;
    });
  }

  // Sostituisce i segnaposto nei nodi di testo e negli attributi indicati.
  var ATTRS = ["href", "src", "alt", "title", "content", "placeholder", "aria-label", "value"];
  function applyValues(node) {
    var walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT, null);
    var t;
    while ((t = walker.nextNode())) {
      if (t.nodeValue.indexOf("{{") !== -1) t.nodeValue = fill(t.nodeValue);
    }
    var els = node.querySelectorAll ? node.querySelectorAll("*") : [];
    for (var i = 0; i < els.length; i++) {
      for (var a = 0; a < ATTRS.length; a++) {
        var v = els[i].getAttribute(ATTRS[a]);
        if (v && v.indexOf("{{") !== -1) els[i].setAttribute(ATTRS[a], fill(v));
      }
    }
    // Immagini: data-src="{{logo}}" invece di src, per non chiedere al server il segnaposto.
    var imgs = node.querySelectorAll ? node.querySelectorAll("img[data-src]") : [];
    for (var m = 0; m < imgs.length; m++) imgs[m].setAttribute("src", fill(imgs[m].getAttribute("data-src")));
    // Elementi legati a un valore facoltativo: data-if="email" sparisce se email è vuota.
    var conds = node.querySelectorAll ? node.querySelectorAll("[data-if]") : [];
    for (var c = 0; c < conds.length; c++) {
      if (!values[conds[c].getAttribute("data-if")]) conds[c].remove();
    }
  }

  // Icone (tratto 2px su griglia 24): <i data-icon="monitor"></i>
  var ICONS = {
    monitor: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
    folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>',
    "shield-check": '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    key: '<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M17 6l3 3M15 8l2 2"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.5 3.4-5.5 6.5-5.5s5.7 2 6.5 5.5"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14.5c2 .6 3.2 2.5 3.5 5.5"/>',
    chat: '<path d="M4 5h16v11H9l-5 4z"/>',
    phone: '<path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 5a2 2 0 0 1 2-2"/>',
    camera: '<rect x="2" y="6" width="14" height="12" rx="2"/><path d="M16 10l6-3v10l-6-3"/>',
    network: '<rect x="9" y="2" width="6" height="5" rx="1"/><rect x="2" y="17" width="6" height="5" rx="1"/><rect x="16" y="17" width="6" height="5" rx="1"/><path d="M12 7v5M5 17v-2.5h14V17M12 12v2.5"/>',
    report: '<path d="M6 2h9l5 5v15H6z"/><path d="M14 2v6h6M9 13h8M9 17h8"/>',
    download: '<path d="M12 3v12M7 10l5 5 5-5M4 21h16"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    chevron: '<path d="M6 9l6 6 6-6"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
    check: '<path d="M5 12l5 5 9-10"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    refresh: '<path d="M20 11a8 8 0 0 0-14.6-4.5M4 4v4h4M4 13a8 8 0 0 0 14.6 4.5M20 20v-4h-4"/>',
    dots: '<circle cx="12" cy="5" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="12" cy="19" r="1.3"/>',
    copy: '<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    bolt: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
    terminal: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M6 9l3 3-3 3M12 15h5"/>',
    printer: '<path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M7 14h10v7H7z"/>',
    record: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4" fill="currentColor"/>',
    keyboard: '<rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
    star: '<path d="M12 3l2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9z"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
    book: '<path d="M12 6c-2-1.4-4.6-2-8-2v14c3.4 0 6 .6 8 2 2-1.4 4.6-2 8-2V4c-3.4 0-6 .6-8 2zM12 6v14"/>',
    external: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14M12 17.5v.5"/>',
    pencil: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
    fingerprint: '<path d="M7 12a5 5 0 0 1 10 0v1M12 12v4a6 6 0 0 1-1.5 4M9 21a9 9 0 0 0 1.5-5v-4M15 21c.7-1.5 1-3 1-5M4.5 16c.3-1 .5-2.5.5-4a7 7 0 0 1 12.4-4.5M19 12c0 1 0 2-.2 3"/>',
    mobile: '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>',
    windows: '<path d="M3 5.5l7.5-1v7H3zM12.5 4.3L21 3v8.5h-8.5zM3 12.5h7.5v7L3 18.5zM12.5 12.5H21V21l-8.5-1.2z" fill="currentColor" stroke="none"/>',
    apple: '<path d="M16.5 12.6c0-2.3 1.9-3.4 2-3.5a4.4 4.4 0 0 0-3.4-1.9c-1.4-.1-2.8.9-3.5.9s-1.9-.8-3.1-.8A4.6 4.6 0 0 0 4.6 9.7c-1.7 2.9-.4 7.2 1.2 9.6.8 1.2 1.8 2.5 3 2.4s1.7-.8 3.1-.8 1.8.8 3.1.8 2.1-1.2 2.9-2.4a10 10 0 0 0 1.3-2.7 4.2 4.2 0 0 1-2.7-4zM14.2 5.6a4.3 4.3 0 0 0 1-3.1 4.4 4.4 0 0 0-2.9 1.5 4.1 4.1 0 0 0-1 3 3.6 3.6 0 0 0 2.9-1.4z" fill="currentColor" stroke="none"/>',
    linux: '<path d="M12 3c-2 0-3 1.7-3 4 0 1.5-.5 2.6-1.5 4C6 13 5 15 5.5 17.5 6 20 8.5 21 12 21s6-1 6.5-3.5c.5-2.5-.5-4.5-2-6.5-1-1.4-1.5-2.5-1.5-4 0-2.3-1-4-3-4z"/><circle cx="10.5" cy="7.5" r=".6" fill="currentColor"/><circle cx="13.5" cy="7.5" r=".6" fill="currentColor"/>',
    android: '<path d="M5 10h14v8a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1zM5 9a7 7 0 0 1 14 0zM8 3l1.5 2.5M16 3l-1.5 2.5M2.5 11v5M21.5 11v5M9 19v3M15 19v3"/>',
    home: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    sliders: '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
    list: '<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>',
    watermark: '<path d="M4 20L20 4M4 14l10-10M10 20L20 10"/>',
    display2: '<rect x="2" y="5" width="11" height="8" rx="1.5"/><rect x="11" y="9" width="11" height="8" rx="1.5"/><path d="M6 19h4M16 21h3"/>',
    grid: '<rect x="3" y="3" width="8" height="8" rx="1"/><rect x="13" y="3" width="8" height="8" rx="1"/><rect x="3" y="13" width="8" height="8" rx="1"/><rect x="13" y="13" width="8" height="8" rx="1"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    mouse: '<rect x="6" y="3" width="12" height="18" rx="6"/><path d="M12 7v4"/>',
    pushpin: '<path d="M9 3h6l-1 6 4 4H6l4-4zM12 13v8"/>',
    ticket: '<path d="M3 8a2 2 0 0 0 2-2h14a2 2 0 0 0 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 0-2 2H5a2 2 0 0 0-2-2v-2a2 2 0 0 0 0-4z"/><path d="M13 6v12" stroke-dasharray="2 2"/>'
  };
  function icon(name, cls) {
    var body = ICONS[name];
    if (!body) return "";
    return '<svg class="' + (cls || "icon") + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" ' +
      'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + body + "</svg>";
  }
  function applyIcons(node) {
    var list = node.querySelectorAll("i[data-icon]");
    for (var i = 0; i < list.length; i++) {
      var html = icon(list[i].getAttribute("data-icon"), list[i].className ? "icon " + list[i].className : "icon");
      if (html) list[i].outerHTML = html;
    }
  }

  // Tema: chiaro, scuro o quello del sistema (ricordato nel browser se possibile).
  function setTheme(theme) {
    if (theme === "light" || theme === "dark") document.documentElement.setAttribute("data-theme", theme);
    else document.documentElement.removeAttribute("data-theme");
  }
  function currentDark() {
    var t = document.documentElement.getAttribute("data-theme");
    if (t) return t === "dark";
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  }
  setTheme(storage("get", "guide-theme"));

  // Pagine in ordine, dal menu definito in strings.js della lingua.
  var pages = [];
  (str.nav || []).forEach(function (group) {
    (group.pages || []).forEach(function (p) { pages.push({ file: p.file, title: p.title, keys: p.keys || "" }); });
  });
  var here = servedPage ? servedPage + ".html" : (location.pathname.split("/").pop() || "index.html").replace(/[?#].*$/, "");
  var hereIndex = -1;
  for (var pi = 0; pi < pages.length; pi++) if (pages[pi].file === here) hereIndex = pi;

  function buildHeader() {
    var h = document.createElement("header");
    h.className = "site-header";
    var landingPage = !!document.querySelector("article[data-landing]");
    h.innerHTML =
      '<a class="brand" href="' + (landingPage ? "scarica.html" : "index.html") + '"><img src="' + escapeHtml(values.logo) + '" alt=""><span>' + escapeHtml(values.name) +
      (landingPage ? "" : " <small>" + escapeHtml(ui.guide || "Guida") + "</small>") + "</span></a>" +
      '<span class="header-spacer"></span>' +
      (landingPage ? '<a class="header-link header-cta" href="index.html">' + escapeHtml(ui.guide || "Guida") + "</a>" : "") +
      (values.supportUrl ? '<a class="header-link" href="' + escapeHtml(values.supportUrl) + '">' + escapeHtml(ui.support || "Assistenza") + "</a>" : "") +
      (!landingPage && (cfg.downloads || []).length ? '<a class="header-link header-cta" href="scarica.html">' + escapeHtml(ui.download || "Download") + "</a>" : "") +
      '<button class="icon-btn theme-btn" type="button" aria-label="' + escapeHtml(ui.theme || "Tema") + '"></button>';
    return h;
  }

  // Sugli schermi stretti i comandi stanno in una barra fissa in basso.
  function buildTabBar(nav) {
    var bar = document.createElement("nav");
    bar.className = "tab-bar";
    bar.setAttribute("aria-label", ui.commands || "Comandi");
    function link(file, name, label) {
      return '<a href="' + file + '"' + (file === here ? ' aria-current="page"' : "") + ">" + icon(name) + "<span>" + escapeHtml(label) + "</span></a>";
    }
    bar.innerHTML =
      '<button type="button" class="menu-btn" aria-controls="' + nav.id + '"></button>' +
      ((cfg.downloads || []).length ? link("scarica.html", "download", ui.download || "Scarica") : "") +
      '<a class="tab-logo" href="index.html" aria-label="' + escapeHtml(values.name + " — " + (ui.guide || "Guida")) + '"><img src="' + escapeHtml(values.logo) + '" alt=""></a>' +
      '<button type="button" class="theme-btn"></button>' +
      link("privacy-dati.html", "shield-check", ui.privacyShort || "Privacy");
    var btn = bar.querySelector(".menu-btn");
    function toggle(open) {
      document.body.classList.toggle("nav-open", open);
      btn.setAttribute("aria-expanded", String(open));
      btn.innerHTML = icon(open ? "x" : "menu") + "<span>" + escapeHtml(ui.guide || "Guida") + "</span>";
      var current = open && nav.querySelector('[aria-current="page"]');
      var list = nav.querySelector(".nav-list");
      if (current) list.scrollTop = current.offsetTop - list.clientHeight / 2;
      if (open) pageTop = window.pageYOffset;
      fitKeyboard();
    }
    // Con la tastiera aperta il menu occupa solo la parte visibile: la ricerca resta appena sopra i tasti.
    var pageTop = 0, keyboard = false;
    function fitKeyboard() {
      var view = window.visualViewport;
      if (!view) return;
      var open = document.body.classList.contains("nav-open") && view.scale < 1.05 &&
        document.documentElement.clientHeight - view.height > 120;
      nav.style.top = open ? view.offsetTop + "px" : "";
      nav.style.height = open ? view.height + "px" : "";
      nav.style.bottom = open ? "auto" : "";
      document.body.classList.toggle("keyboard-open", open);
      // Alla chiusura della tastiera alcuni telefoni lasciano la pagina spostata.
      if (keyboard && !open) window.scrollTo(0, pageTop);
      keyboard = open;
    }
    if (window.visualViewport) {
      window.visualViewport.addEventListener("resize", fitKeyboard);
      window.visualViewport.addEventListener("scroll", fitKeyboard);
    }
    nav.addEventListener("guide-close", function () { toggle(false); });
    toggle(false);
    btn.addEventListener("click", function () { toggle(!document.body.classList.contains("nav-open")); });
    document.addEventListener("keydown", function (e) {
      if (e.key !== "Escape" || !document.body.classList.contains("nav-open")) return;
      toggle(false);
      btn.focus();
    });
    return bar;
  }

  // Il tema si cambia dall'intestazione o, sugli schermi stretti, dalla barra in basso.
  function bindThemeButtons() {
    var btns = document.querySelectorAll(".theme-btn");
    function paint() {
      var dark = currentDark();
      for (var i = 0; i < btns.length; i++) {
        btns[i].innerHTML = icon(dark ? "sun" : "moon") +
          (btns[i].classList.contains("icon-btn") ? "" : "<span>" + escapeHtml(ui.themeShort || "Tema") + "</span>");
      }
    }
    function change() {
      var next = currentDark() ? "light" : "dark";
      setTheme(next);
      storage("set", "guide-theme", next);
      paint();
    }
    for (var b = 0; b < btns.length; b++) btns[b].addEventListener("click", change);
    paint();
  }

  function buildSidebar() {
    var nav = document.createElement("nav");
    nav.className = "sidebar";
    nav.id = "menu";
    nav.setAttribute("aria-label", ui.contents || "Indice");
    var html = '<input class="nav-filter" type="search" enterkeyhint="search" autocomplete="off" placeholder="' + escapeHtml(ui.filter || "Cerca nella guida") + '" aria-label="' + escapeHtml(ui.filter || "Cerca nella guida") + '"><div class="nav-list"><div class="nav-results" hidden></div><div class="nav-tree">';
    (str.nav || []).forEach(function (group) {
      html += '<div class="nav-group"><h4>' + escapeHtml(group.title) + "</h4>";
      (group.pages || []).forEach(function (p) {
        html += '<a href="' + escapeHtml(p.file) + '"' + (p.file === here ? ' aria-current="page"' : "") +
          '>' + escapeHtml(p.title) + "</a>";
      });
      html += "</div>";
    });
    nav.innerHTML = fill(html + "</div></div>");
    bindSearch(nav);
    return nav;
  }

  // Ricerca nei titoli e nelle frasi. Le frasi sono in assets/js/ricerca-<lingua>.js, creato da
  // strumenti/indice-ricerca.py e caricato solo quando serve.
  function fold(text) {
    return text.split("").map(function (c) {
      var plain = c === "’" ? "'" : c.normalize("NFD").charAt(0).toLowerCase();
      return plain.length === 1 ? plain : c;
    }).join("");
  }
  // Posizioni in cui una parola del testo inizia con quella cercata.
  function findWord(folded, word) {
    var found = [], at = folded.indexOf(word);
    while (at !== -1) {
      if (at === 0 || !/[a-z0-9]/.test(folded.charAt(at - 1))) found.push(at);
      at = folded.indexOf(word, at + word.length);
    }
    return found;
  }
  function hasAll(folded, words) {
    return words.every(function (w) { return findWord(folded, w).length > 0; });
  }
  function highlight(text, words) {
    var folded = fold(text), marks = [];
    words.forEach(function (w) {
      findWord(folded, w).forEach(function (at) { marks.push([at, at + w.length]); });
    });
    marks.sort(function (a, b) { return a[0] - b[0] || b[1] - a[1]; });
    var from = 0, to = text.length;
    if (marks.length && to > 170) {
      if (marks[0][0] > 70) from = text.indexOf(" ", marks[0][0] - 60) + 1;
      if (from > marks[0][0]) from = marks[0][0];
      if (to - from > 170) to = Math.max(text.lastIndexOf(" ", from + 160), marks[0][1]);
    }
    var html = from ? "…" : "", at = from;
    marks.forEach(function (m) {
      if (m[0] < at || m[1] > to) return;
      html += escapeHtml(text.slice(at, m[0])) + "<mark>" + escapeHtml(text.slice(m[0], m[1])) + "</mark>";
      at = m[1];
    });
    return html + escapeHtml(text.slice(at, to)) + (to < text.length ? "…" : "");
  }
  function bindSearch(nav) {
    var filter = nav.querySelector(".nav-filter");
    var list = nav.querySelector(".nav-list");
    var tree = nav.querySelector(".nav-tree");
    var results = nav.querySelector(".nav-results");
    var index = null, loading = false, timer = 0;

    function load() {
      if (index || loading) return;
      loading = true;
      var script = document.createElement("script");
      script.src = fromRoot("assets/js/ricerca-" + (document.documentElement.lang || "it") + ".js");
      script.onload = script.onerror = function () {
        loading = false;
        index = pages.map(function (p) {
          return ((window.GUIDE_SEARCH || {})[p.file] || []).filter(function (e) {
            // Niente frasi su dati che questo sito non ha, come l'email.
            return (!e[2] || values[e[2]]) && (e[1].match(/\w+(?=\}\})/g) || []).every(function (k) { return values[k] !== ""; });
          })
            .map(function (e) { var text = fill(e[1]); return { id: e[0], text: text, folded: fold(text) }; });
        });
        search();
      };
      document.head.appendChild(script);
    }
    function search() {
      var words = fold(filter.value).split(/[^a-z0-9]+/).filter(Boolean);
      var active = words.length > 0;
      tree.hidden = active;
      results.hidden = !active;
      var html = "";
      if (active) pages.forEach(function (p, i) {
        var title = fill(p.title);
        var phrases = index && words.join("").length > 1 ? index[i].filter(function (e) { return hasAll(e.folded, words); }) : [];
        if (!phrases.length && !hasAll(fold(title + " " + p.keys), words)) return;
        html += '<div class="nav-group"><a class="hit-page" href="' + escapeHtml(p.file) + '">' + highlight(title, words) + "</a>";
        phrases.forEach(function (e) {
          html += '<a class="hit" href="' + escapeHtml(p.file + (e.id ? "#" + e.id : "")) + '" data-page="' + i + '" data-text="' + escapeHtml(e.text) + '">' +
            highlight(e.text, words) + "</a>";
        });
        html += "</div>";
      });
      if (active && !html && index) html = '<p class="nav-none" role="status">' + escapeHtml(ui.noResults || "Nessuna sezione trovata") + "</p>";
      results.innerHTML = html;
      linkPages(results);
      list.scrollTop = 0;
    }
    filter.addEventListener("focus", load);
    filter.addEventListener("input", function () {
      load();
      clearTimeout(timer);
      timer = setTimeout(search, 120);
    });
    filter.addEventListener("keydown", function (e) {
      if (e.key === "Enter" && document.body.classList.contains("nav-open")) filter.blur();
    });
    results.addEventListener("click", function (e) {
      var hit = e.target.closest(".hit");
      if (!hit || e.ctrlKey || e.metaKey || e.shiftKey) return;
      var target = { file: pages[hit.getAttribute("data-page")].file, text: hit.getAttribute("data-text") };
      if (target.file === here) {
        e.preventDefault();
        filter.blur();
        nav.dispatchEvent(new Event("guide-close"));
        showPhrase(target.text);
        return;
      }
      try { window.sessionStorage.setItem("guide-find", JSON.stringify(target)); } catch (err) { /* si apre alla sezione */ }
    });
  }
  // Porta alla frase scelta nella ricerca e la evidenzia.
  function showPhrase(text) {
    function bare(s) { return s.replace(/[\s\u00a0—]+/g, ""); }
    var wanted = bare(text), best = null, size = Infinity;
    var els = document.querySelectorAll("article h2, article h3, article p, article li, article tr, article pre, article .links a, article div");
    for (var i = 0; i < els.length; i++) {
      var own = bare(els[i].textContent);
      if (own.length < size && own.indexOf(wanted) !== -1) { best = els[i]; size = own.length; }
    }
    var old = document.querySelector(".found");
    if (old) old.classList.remove("found");
    if (!best) return false;
    best.classList.add("found");
    best.scrollIntoView({ block: "center" });
    return true;
  }
  function showSavedPhrase() {
    try {
      var saved = JSON.parse(window.sessionStorage.getItem("guide-find") || "null");
      window.sessionStorage.removeItem("guide-find");
      return !!saved && saved.file === here && showPhrase(saved.text);
    } catch (e) { return false; }
  }

  function buildToc(article) {
    var heads = article.querySelectorAll("h2[id]");
    if (heads.length < 2) return null;
    var aside = document.createElement("aside");
    aside.className = "toc";
    var html = "<h4>" + escapeHtml(ui.onThisPage || "In questa pagina") + "</h4>";
    for (var i = 0; i < heads.length; i++) {
      html += '<a href="#' + heads[i].id + '">' + escapeHtml(heads[i].textContent) + "</a>";
    }
    aside.innerHTML = html;
    if ("IntersectionObserver" in window) {
      var links = aside.querySelectorAll("a");
      var obs = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (!e.isIntersecting) return;
          for (var k = 0; k < links.length; k++) {
            links[k].classList.toggle("active", links[k].getAttribute("href") === "#" + e.target.id);
          }
        });
      }, { rootMargin: "-20% 0px -70% 0px" });
      for (var j = 0; j < heads.length; j++) obs.observe(heads[j]);
    }
    return aside;
  }

  function buildPager() {
    if (hereIndex === -1) return null;
    var prev = pages[hereIndex - 1], next = pages[hereIndex + 1];
    if (!prev && !next) return null;
    var div = document.createElement("div");
    div.className = "pager";
    div.innerHTML =
      (prev ? '<a class="prev" href="' + escapeHtml(prev.file) + '"><small>' + escapeHtml(ui.prev || "Precedente") + "</small>" + escapeHtml(prev.title) + "</a>" : "<span></span>") +
      (next ? '<a class="next" href="' + escapeHtml(next.file) + '"><small>' + escapeHtml(ui.next || "Successiva") + "</small>" + escapeHtml(next.title) + "</a>" : "<span></span>");
    return div;
  }

  // L'AGPL chiede di offrire il codice a chi riceve il programma: il link vale anche per i partner.
  var SOURCE_URL = "https://github.com/clantodesk/clantodesk-client";
  function buildFooter() {
    var f = document.createElement("footer");
    f.className = "site-footer";
    var links = [];
    if (values.website) links.push('<a href="' + escapeHtml(values.website) + '">' + escapeHtml(ui.website || "Sito web") + "</a>");
    if (values.supportUrl) links.push('<a href="' + escapeHtml(values.supportUrl) + '">' + escapeHtml(ui.support || "Assistenza") + "</a>");
    if (values.email) links.push('<a href="' + escapeHtml(values.emailUrl) + '">' + escapeHtml(values.email) + "</a>");
    if (values.phone) links.push('<a href="' + escapeHtml(values.phoneUrl) + '">' + escapeHtml(values.phone) + "</a>");
    if (values.privacyUrl) links.push('<a href="' + escapeHtml(values.privacyUrl) + '">' + escapeHtml(ui.privacy || "Informativa privacy") + "</a>");
    f.innerHTML = '<div class="inner"><span>© ' + values.year + " " + escapeHtml(values.company) + "</span>" + links.join("") +
      '<span class="credit">' + escapeHtml(fill(ui.credit || "")) +
      ' <a href="' + SOURCE_URL + '/blob/HEAD/LICENCE">' + escapeHtml(ui.license || "AGPL-3.0") + '</a> · <a href="' + SOURCE_URL + '">' +
      escapeHtml(ui.sourceCode || "Source code") + "</a></span></div>";
    return f;
  }

  // Link di download: cerca i file dell'ultima release su GitHub; se l'API non
  // risponde (limite di richieste, rete) porta alla pagina della release.
  // Con `url` in ogni voce e `version` in config.js non si contatta GitHub.
  function currentSystem() {
    var ua = navigator.userAgent || "";
    if (/Android/i.test(ua)) return "Android";
    if (/iPhone|iPad|iPod/.test(ua) || (/Mac/.test(ua) && navigator.maxTouchPoints > 1)) return "iOS";
    if (/Windows/.test(ua)) return "Windows";
    if (/Mac/.test(ua)) return "macOS";
    return /Linux|X11/.test(ua) ? "Linux" : "";
  }
  var OS_ICONS = { Windows: "windows", macOS: "apple", Linux: "linux", Android: "android" };
  // «Windows (64 bit) — .exe» sotto il titolo Windows diventa «64 bit» e «.exe».
  function splitLabel(d) {
    var text = String(d.label || d.match || "");
    if (d.os && text.indexOf(d.os) === 0) text = text.slice(d.os.length).replace(/^[\s—]+/, "");
    var parts = text.replace(/^\(([^)]*)\)/, "$1").split(" — ");
    return { name: parts[0], format: parts.slice(1).join(" — ") };
  }
  // Con data-for-system mostra solo i file per il sistema di chi legge.
  function buildDownloads(box) {
    var list = Array.isArray(cfg.downloads) ? cfg.downloads : [];
    var guideButton = '<a class="dl-guide" href="index.html">' + icon("book") + escapeHtml(ui.readGuide || "Leggi la guida") + "</a>";
    if (box.hasAttribute("data-for-system")) {
      var os = currentSystem();
      list = list.filter(function (d) { return d.os === os; });
      if (os === "Windows") list = list.slice(0, 1);
      if (!list.length) {
        box.innerHTML = '<p class="dl-other">' + escapeHtml(fill(ui.otherSystem || "")) + ' <a href="#tutti">' + escapeHtml(ui.otherFormats || "") + '</a></p><div class="dl-buttons">' + guideButton + "</div>";
        return;
      }
    }
    var direct = list.length > 0 && list.every(function (d) { return safeUrl(d.url); });
    if (!list.length || (!direct && !values.releasesUrl)) {
      box.innerHTML = "<p>" + escapeHtml(ui.noDownloads || "") + "</p>";
      return;
    }
    function link(d, cls, body) {
      return '<a class="dl ' + cls + '" data-match="' + escapeHtml(d.match) + '" href="' + escapeHtml(safeUrl(d.url) ? d.url : values.releasesUrl) + '">' + body + "</a>";
    }
    function isStore(d) { return /^https:\/\/play\.google\.com\//.test(d.url || ""); }
    var version = '<span class="dl-version" data-version>' + escapeHtml(ui.checking || "") + "</span>";
    var html = "";
    if (box.hasAttribute("data-for-system")) {
      var first = splitLabel(list[0]);
      html = '<div class="dl-buttons">' + link(list[0], "dl-main", icon(OS_ICONS[list[0].os] || "download") +
        "<span><b>" + escapeHtml((ui.downloadFor || "Scarica per") + " " + (list[0].os === "macOS" ? "Mac" : list[0].os)) + "</b>" +
        escapeHtml(first.name + (first.format ? " · " + first.format : "")) + "</span>");
      html += guideButton + '</div><p class="dl-more">' + version;
      // Il browser non dice quale processore ha il Mac: si propongono entrambi.
      if (list[0].os === "macOS") list.slice(1).forEach(function (d) {
        html += link(d, "dl-text", escapeHtml((ui.downloadFor || "Scarica per") + " Mac " + splitLabel(d).name));
      });
      html += '<a href="#tutti">' + escapeHtml(ui.otherFormats || "") + "</a></p>";
    } else {
      var order = [];
      list.forEach(function (d) { if (order.indexOf(d.os) === -1) order.push(d.os); });
      html = '<p class="dl-info">' + version + '</p><div class="dl-groups">';
      order.forEach(function (os) {
        html += '<section class="dl-group"><h3>' + icon(OS_ICONS[os] || "download") + " " + escapeHtml(os) + "</h3>";
        list.forEach(function (d) {
          if (d.os !== os) return;
          var l = splitLabel(d);
          html += link(d, "dl-row", '<span class="dl-label"><b>' + escapeHtml(l.name) + "</b>" + (l.format ? " " + escapeHtml(l.format) : "") +
            '</span><span class="dl-go">' + icon(isStore(d) ? "external" : "download") + '<span class="sr">' + escapeHtml(ui.download || "Scarica") + "</span></span>");
        });
        html += "</section>";
      });
      html += "</div>";
    }
    box.innerHTML = html;
    var versionEl = box.querySelector("[data-version]");
    function showVersion(v) { versionEl.textContent = v ? (ui.version || "Versione") + " " + v : ""; }
    if (direct) { showVersion(list.every(isStore) ? "" : cfg.version); return; }
    if (!window.fetch) { versionEl.textContent = ""; return; }
    fetch("https://api.github.com/repos/" + repo + "/releases/latest", { headers: { Accept: "application/vnd.github+json" } })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (rel) {
        var assets = rel.assets || [];
        var links = box.querySelectorAll("a.dl");
        for (var i = 0; i < links.length; i++) {
          var suffix = "-" + links[i].getAttribute("data-match");
          for (var a = 0; a < assets.length; a++) {
            var n = assets[a].name || "";
            if (n.indexOf(values.filePrefix + "-") === 0 && n.slice(-suffix.length) === suffix &&
                /^https:\/\/github\.com\//.test(assets[a].browser_download_url || "")) {
              links[i].href = assets[a].browser_download_url;
              links[i].title = n;
              break;
            }
          }
        }
        showVersion(rel.tag_name);
      })
      .catch(function () {
        versionEl.innerHTML = escapeHtml(ui.downloadFallback || "") + ' <a href="' + escapeHtml(values.releasesUrl) + '">' +
          escapeHtml(values.releasesUrl) + "</a>";
      });
  }

  function init() {
    var article = document.querySelector("article");
    if (!article) { document.documentElement.classList.add("ready"); return; }

    if (cfg.accentColor && /^#[0-9a-f]{3,8}$/i.test(cfg.accentColor)) {
      document.documentElement.style.setProperty("--accent", cfg.accentColor);
    }
    document.title = fill(document.title);
    var description = document.querySelector('meta[name="description"]');
    if (description) description.content = fill(description.content);
    var fav = document.createElement("link");
    fav.rel = "icon";
    fav.href = values.logo;
    document.head.appendChild(fav);

    applyValues(article);
    applyIcons(article);
    var dl = article.querySelectorAll("[data-downloads]");
    for (var d = 0; d < dl.length; d++) buildDownloads(dl[d]);

    var layout = document.createElement("div");
    var landing = article.hasAttribute("data-landing");
    layout.className = landing ? "layout landing" : "layout";
    var main = document.createElement("main");
    main.className = "content";
    article.parentNode.insertBefore(layout, article);
    main.appendChild(article);
    var pager = landing ? null : buildPager();
    if (pager) article.appendChild(pager);
    var sidebar = buildSidebar();
    layout.appendChild(sidebar);
    layout.appendChild(main);
    var toc = landing ? null : buildToc(article);
    if (toc) layout.appendChild(toc);
    document.body.insertBefore(buildHeader(), layout);
    document.body.appendChild(buildFooter());
    document.body.appendChild(buildTabBar(sidebar));
    bindThemeButtons();
    linkPages(document.body);

    document.documentElement.classList.add("ready");
    if (!showSavedPhrase() && location.hash) {
      var target = document.getElementById(location.hash.slice(1));
      if (target) target.scrollIntoView();
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
