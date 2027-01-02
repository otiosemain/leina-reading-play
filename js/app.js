/* Reading Play - screens: Home (4 doors), Listen & Pick, Fill the Letter, Storybook, Pet picker */
(function () {
  var D = window.RP_DATA, S = window.RPStore, A = window.RPAudio, P = window.RPPets;
  var STORIES = window.RP_STORIES || [], ART = window.RPStoryArt;
  var app = document.getElementById("app"), overlay = document.getElementById("overlay");
  var game = null; /* { mode, level, items, i, firstTry, solved, tried } */
  var shopOpen = false, shopHint = "", boxBusy = false;
  var reader = null; /* { story, pageIdx, view: "page"|"recap"|"question"|"done", cueTimer, solved } */

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function levelWords(l) { return D.words.filter(function (w) { return w.level === l; }); }
  function curLevel() { return S.getSelectedLevel ? S.getSelectedLevel() : 1; }
  function levelInfo(l) { for (var i = 0; i < D.levels.length; i++) if (D.levels[i].id === l) return D.levels[i]; return D.levels[0]; }
  /* Wrap each word so a single word can never break across lines (text-fit helper shrinks if needed). */
  function words(text) {
    return String(text).split(" ").map(function (w) { return w ? '<span class="nw">' + w + '</span>' : ""; }).join(" ");
  }
  function petId() { return S.get().selectedPet; }
  function pet() {
    var p = P.get(petId()) || P.get("kitty"), st = S.get();
    /* always draw the buddy with its equipped colour + accessory */
    return { id: p.id, name: p.name, hello: p.hello, svg: P.render(p.id, st.equippedColor, st.equippedAccessory) };
  }
  function dressedSvg(id) { var st = S.get(); return P.render(id, st.equippedColor, st.equippedAccessory); }

  function clearReaderTimer() {
    if (reader && reader.cueTimer) { clearTimeout(reader.cueTimer); reader.cueTimer = null; }
  }

  function completedStoriesCount() {
    var st = S.get().stories || {}, n = 0;
    STORIES.forEach(function (b) { if (st[b.id] && st[b.id].done > 0) n++; });
    return n;
  }

  function counters() {
    var s = S.get();
    return '<div class="counters"><span class="pill coin" aria-label="Coins">🪙 ' + s.coins + '</span><span class="pill" aria-label="Stars">⭐ ' + s.stars + '</span></div>';
  }
  function topbar() {
    return '<header class="topbar"><div class="brand"><span class="logo" aria-hidden="true">📚</span><span class="nw">Reading Play</span></div>' + counters() + '</header>';
  }

  /* ---------------- Sign-in / cloud save bar (Home only) ---------------- */
  var Y = window.RPSync || null;
  function syncBar() {
    if (!Y) return "";
    var st = Y.status(), inner;
    if (st === "busy") {
      inner = '<span class="sync-pill busy" role="status">☁️ Syncing...</span>';
    } else if (Y.signedIn()) {
      var lab = Y.label();
      var txt = st === "offline" ? "☁️ Offline — saved here" : "☁️ Saved" + (lab ? " · " + esc(lab) : "");
      inner = '<button class="sync-pill ' + (st === "offline" ? "offline" : "saved") + '" type="button" id="syncAccount" aria-haspopup="dialog">' + txt + '</button>';
    } else if (st === "offline" && Y.remembered()) {
      inner = '<button class="sync-pill offline" type="button" id="syncSignIn">☁️ Offline — saved here</button>' +
        '<span class="sync-note">Tap to try syncing again</span>';
    } else {
      inner = '<button class="sync-pill signin" type="button" id="syncSignIn">☁️ Sign in to save</button>' +
        '<span class="sync-note' + (st === "offline" ? " offline" : "") + '">' + (st === "offline" ? "☁️ Offline — saved here" : "Saved on this device") + '</span>';
    }
    return '<div class="syncbar" id="syncBar">' + inner + '</div>';
  }
  function refreshSyncBar() {
    var bar = document.getElementById("syncBar");
    if (!bar) return;
    var tmp = document.createElement("div");
    tmp.innerHTML = syncBar();
    if (tmp.firstChild) { bar.parentNode.replaceChild(tmp.firstChild, bar); wireSyncBar(); }
  }
  function wireSyncBar() {
    var b = document.getElementById("syncSignIn");
    if (b) b.onclick = function () { A.chimeTap(); if (Y) Y.signIn(); };
    var a = document.getElementById("syncAccount");
    if (a) a.onclick = function () { A.chimeTap(); openAccount(); };
  }
  function fmtTime(t) {
    if (!t) return "Not yet";
    try { return new Date(t).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }); } catch (e) { return "Just now"; }
  }
  function accountStatusText() {
    if (!Y) return "";
    var st = Y.status();
    if (st === "busy") return "☁️ Syncing...";
    if (st === "offline") return "☁️ Offline — saved here";
    return "☁️ Saved to the cloud";
  }
  function openAccount() {
    if (!Y) return;
    var lab = Y.label();
    overlay.innerHTML = '<div class="modal account" role="dialog" aria-modal="true" aria-labelledby="acctTitle">' +
      '<h2 id="acctTitle">☁️ Cloud save</h2>' +
      (lab ? '<p class="acct-who">Signed in as ' + esc(lab) + '</p>' : "") +
      '<p class="acct-status' + (Y.status() === "offline" ? " offline" : "") + '" id="acctStatus">' + accountStatusText() + '</p>' +
      '<p class="acct-time">Last synced: <span id="acctTime">' + fmtTime(Y.lastSynced()) + '</span></p>' +
      '<p class="acct-safe">Stars, coins and your buddy are always saved on this device too.</p>' +
      '<div class="acct-actions">' +
        '<button class="btn leaf" type="button" id="acctSync">🔄 Sync now</button>' +
        '<button class="btn soft" type="button" id="acctClose">Done</button>' +
      '</div>' +
      '<div class="acct-signout"><button class="btn soft small-out" type="button" id="acctOut">Sign out</button>' +
        '<span class="sync-note">Grown-ups: signing out keeps everything saved here.</span></div>' +
      '</div>';
    overlay.hidden = false;
    document.getElementById("acctClose").onclick = closeOverlay;
    document.getElementById("acctSync").onclick = function () {
      var el = document.getElementById("acctStatus"); if (el) el.textContent = "☁️ Syncing...";
      Promise.resolve(Y.syncNow()).then(function () {
        var e2 = document.getElementById("acctStatus"); if (e2) e2.textContent = accountStatusText();
        var t2 = document.getElementById("acctTime"); if (t2) t2.textContent = fmtTime(Y.lastSynced());
      });
    };
    document.getElementById("acctOut").onclick = function () {
      Promise.resolve(Y.signOut()).then(function () {
        closeOverlay();
        refreshSyncBar();
        toast("Signed out. Your stars and coins are still saved here ⭐");
      });
    };
    overlay.onclick = function (e) { if (e.target === overlay) closeOverlay(); };
  }

  /* ---------------- Home ---------------- */
  function renderHome() {
    clearReaderTimer();
    game = null; reader = null; shopOpen = false; A.stop();
    var s = S.get(), p = pet(), chosen = !!petId();
    var doneStories = completedStoriesCount();
    var nextDoor = (s.rounds.listen || 0) <= (s.rounds.spell || 0) ? "listen" : (doneStories < STORIES.length ? "story" : "spell");
    var cur = curLevel();
    var lv = D.levels.map(function (l) {
      if (!l.open) return '<button class="lvl locked" type="button" data-locked="' + l.id + '" aria-label="' + l.name + ' coming soon"><span class="nw">🔒 ' + l.name + '</span><small>' + words(l.sub) + '</small></button>';
      var on = l.id === cur;
      return '<button class="lvl' + (on ? " on" : "") + '" type="button" data-level="' + l.id + '" aria-pressed="' + on + '"><span class="nw">' + (on ? "✓ " : "") + l.name + '</span><small>' + words(l.sub) + '</small></button>';
    }).join("");
    var storyMeta = doneStories >= STORIES.length ? (doneStories + " of " + STORIES.length + " ⭐") : (doneStories + " of " + STORIES.length + " stories");
    var lvTag = "Level " + cur + " · ";
    app.innerHTML = topbar() + syncBar() +
      '<section class="stage" aria-label="Your buddy">' +
        '<div class="pet" id="stagePet">' + p.svg + '</div>' +
        '<div class="bubble"><strong>' + (chosen ? esc(p.hello) : "Hi! Let's play!") + '</strong>' +
        '<span>' + (chosen ? "Your buddy: " + p.name : "Pick a buddy to play with!") + '</span><br>' +
        '<button class="btn coral switch" type="button" id="switchPet">' + (chosen ? "Switch Pet 🐾" : "Pick your buddy! 🐾") + '</button></div>' +
      '</section>' +
      '<div class="levels" role="group" aria-label="Levels">' + lv + '</div>' +
      '<p class="level-note" id="levelNote">Level ' + cur + ' · ' + esc(levelInfo(cur).sub) + ' · Tap a level to choose</p>' +
      '<main class="doors" aria-label="Choose a game">' +
        door("listen", "d1", "👂", "Listen &amp; Pick", "Hear it, tap the word", lvTag + (s.rounds.listen || 0) + " rounds", nextDoor === "listen") +
        door("spell", "d2", "✏️", "Fill the Letter", (cur === 2 ? "Find the missing sound" : "Find the missing letter"), lvTag + (s.rounds.spell || 0) + " rounds", nextDoor === "spell") +
        door("story", "d3", "📖", "Storybook", "Silly picture books", storyMeta, nextDoor === "story") +
        door("pets", "d4", "🎁", "Pet &amp; Blind Box", "Dress up &amp; surprises", chosen ? p.name : "Choose one!", false) +
      '</main>';
    document.getElementById("switchPet").onclick = function () { A.chimeTap(); renderShop(); };
    document.getElementById("stagePet").onclick = function () { A.chimeTap(); A.say(p.hello); };
    Array.prototype.forEach.call(app.querySelectorAll(".door"), function (b) {
      b.onclick = function () {
        var d = b.getAttribute("data-door");
        A.chimeTap();
        if (d === "listen" || d === "spell") { if (!petId()) { openPets(true, function () { startRound(d); }); } else startRound(d); }
        else if (d === "story") { if (!petId()) { openPets(true, function () { renderStoryShelf(); }); } else renderStoryShelf(); }
        else if (d === "pets") renderShop();
      };
    });
    Array.prototype.forEach.call(app.querySelectorAll("[data-locked]"), function (b) {
      b.onclick = function () { toast("Level " + b.getAttribute("data-locked") + " is coming soon! ✨"); };
    });
    Array.prototype.forEach.call(app.querySelectorAll("[data-level]"), function (b) {
      b.onclick = function () {
        var l = Number(b.getAttribute("data-level"));
        A.chimeTap();
        S.setSelectedLevel(l);
        renderHome();
        if (l === 2) toast("Level 2 · Digraphs! sh, ch, th, ng, ck ✨");
      };
    });
    wireSyncBar();
    if (!chosen && !sessionStorage.getItem("rp-welcomed")) { try { sessionStorage.setItem("rp-welcomed", "1"); } catch (e) {} openPets(true); }
  }
  function door(id, cls, icon, title, sub, meta, next) {
    return '<button class="door ' + cls + '" type="button" data-door="' + id + '">' +
      (next ? '<span class="nextup"><span class="nw">▶ Next up</span></span>' : "") +
      '<span class="icon" aria-hidden="true">' + icon + '</span><span class="title">' + words(title) + '</span>' +
      '<span class="sub">' + words(sub) + '</span><span class="meta">' + words(meta) + '</span></button>';
  }

  /* ---------------- Overlays ---------------- */
  function closeOverlay() { overlay.hidden = true; overlay.innerHTML = ""; }
  function openPets(welcome, after) {
    var cur = petId();
    overlay.innerHTML = '<div class="modal" role="dialog" aria-modal="true" aria-labelledby="petTitle">' +
      '<h2 id="petTitle">Pick your buddy! 💖</h2>' +
      '<p>Tap a buddy. It stays yours, even after you close the app.</p>' +
      '<div class="petgrid four">' + P.list.map(function (id) {
        var p = P.get(id);
        return '<button class="petchoice' + (cur === id ? " sel" : "") + '" type="button" ' + (id === "piggy" ? 'data-buddy="piggy"' : 'data-pet="' + id + '"') + ' data-pick="' + id + '" aria-pressed="' + (cur === id) + '">' +
          '<span class="art">' + p.svg + '</span><span>' + p.name + '</span><span class="tick">' + (cur === id ? "✓ My buddy" : "") + '</span></button>';
      }).join("") + '</div>' +
      (cur ? '<div class="nextrow"><button class="btn soft" type="button" id="closePets">Done</button></div>' : "") +
      '</div>';
    overlay.hidden = false;
    if (welcome && !cur) A.say("Pick your buddy!");
    Array.prototype.forEach.call(overlay.querySelectorAll("[data-pick]"), function (b) {
      b.onclick = function () {
        var id = b.getAttribute("data-pick");
        S.setPet(id);
        A.chimeOk();
        closeOverlay();
        renderHome();
        toast(P.get(id).name + " is your buddy! 💖");
        if (after) setTimeout(after, 200);
      };
    });
    var done = document.getElementById("closePets");
    if (done) done.onclick = closeOverlay;
    overlay.onclick = function (e) { if (e.target === overlay && petId()) closeOverlay(); };
  }


  /* ---------------- Phase 3: Pet & Blind Box Shop ---------------- */
  function itemName(kind, id) { return kind === "color" ? P.colorName(id) : P.accessoryName(id); }
  function reducedMotion() {
    try { return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return false; }
  }
  function previewSvg(kind, id) {
    var st = S.get(), pid = petId() || "kitty";
    if (kind === "color") return P.render(pid, id, st.equippedAccessory);
    return P.render(pid, st.equippedColor, id);
  }
  function shopHintHtml() {
    return '<div class="shop-hint' + (shopHint ? " show" : "") + '" id="shopHint" role="status">' + (shopHint ? esc(shopHint) : "") + '</div>';
  }
  function renderShop() {
    clearReaderTimer();
    game = null; reader = null; shopOpen = true; A.stop();
    closeOverlay();
    var st = S.get(), p = pet(), cur = petId();
    var locked = S.lockedItems(), price = S.BOX_PRICE;
    var owned = st.unlockedColors.length + st.unlockedAccessories.length;
    var total = P.colors.length + P.accessories.length - 1;

    var buddies = P.list.map(function (id) {
      var b = P.get(id), sel = cur === id;
      return '<button class="buddy-card' + (sel ? " sel" : "") + '" type="button" data-pet="' + id + '" aria-pressed="' + sel + '" aria-label="Pick ' + b.name + '">' +
        '<span class="art">' + dressedSvg(id) + '</span><span class="nm">' + words(esc(b.name)) + '</span>' +
        '<span class="tick">' + (sel ? "✓ My buddy" : "Tap to pick") + '</span></button>';
    }).join("");

    var colors = P.colors.map(function (c) {
      var has = st.unlockedColors.indexOf(c.id) !== -1, eq = st.equippedColor === c.id;
      return '<button class="shop-item color-item' + (has ? "" : " locked") + (eq ? " eq" : "") + '" type="button" data-color="' + c.id + '" aria-pressed="' + eq + '" aria-label="' + esc(c.name) + (has ? "" : ", locked, " + S.ITEM_PRICE + " coins") + '">' +
        '<span class="art">' + previewSvg("color", c.id) + '</span>' +
        '<span class="nm">' + words(esc(c.name)) + '</span>' +
        '<span class="tag' + (eq ? " on" : "") + '">' + (eq ? "✓ Wearing" : has ? "Tap to wear" : "🔒 🪙 " + S.ITEM_PRICE) + '</span></button>';
    }).join("");

    var accs = P.accessories.map(function (a) {
      var has = a.id === "none" || st.unlockedAccessories.indexOf(a.id) !== -1, eq = st.equippedAccessory === a.id;
      return '<button class="shop-item acc-item' + (has ? "" : " locked") + (eq ? " eq" : "") + '" type="button" data-acc="' + a.id + '" aria-pressed="' + eq + '" aria-label="' + esc(a.name) + (has ? "" : ", locked, " + S.ITEM_PRICE + " coins") + '">' +
        '<span class="art">' + (a.id === "none" ? '<span class="none-ico" aria-hidden="true">✖️</span>' : previewSvg("accessory", a.id)) + '</span>' +
        '<span class="nm">' + words(esc(a.name)) + '</span>' +
        '<span class="tag' + (eq ? " on" : "") + '">' + (eq ? "✓ Wearing" : has ? (a.id === "none" ? "Take off" : "Tap to wear") : "🔒 🪙 " + S.ITEM_PRICE) + '</span></button>';
    }).join("");

    var boxSub = locked.length
      ? "Open it to get a new colour or dress-up surprise!"
      : "You collected everything! Open for a Super Sparkle Surprise 🌟";

    app.innerHTML =
      '<div class="story-topbar shop-topbar">' +
        '<button class="btn soft back" type="button" id="closePets" aria-label="Back to Home">🏠 Home</button>' +
        '<strong class="story-title-bar">🎁 Pet Shop</strong>' +
        counters() +
      '</div>' +
      '<section class="shop-stage" aria-label="Your buddy on stage">' +
        '<div class="stage-spot" aria-hidden="true"></div>' +
        '<div class="pet" id="shopPet">' + p.svg + '</div>' +
        '<div class="stage-info"><strong>' + esc(p.name) + '</strong>' +
          '<span>' + esc(P.colorName(st.equippedColor)) + ' · ' + (st.equippedAccessory === "none" ? "No accessory" : esc(P.accessoryName(st.equippedAccessory))) + '</span>' +
          '<span class="collect">Collected ' + owned + ' of ' + total + ' ✨</span></div>' +
      '</section>' +
      shopHintHtml() +
      '<section class="blindbox-card" aria-label="Mystery Blind Box">' +
        '<div class="blindbox' + (boxBusy ? " shaking" : "") + '" id="blindBoxArt" aria-hidden="true"><span class="box-lid"></span><span class="box-body">?</span><span class="box-bow">🎀</span></div>' +
        '<div class="blindbox-info"><h2>Mystery Blind Box</h2><p>' + boxSub + '</p>' +
          '<button class="btn sun big box-btn" type="button" id="openBox">🎁 Open · 🪙 ' + (locked.length ? price : "Free") + '</button></div>' +
      '</section>' +
      '<section class="shop-section" aria-labelledby="buddyHead"><h2 id="buddyHead">🐾 Pick Buddy</h2><p class="shop-sub">All buddies are free. Switch anytime!</p>' +
        '<div class="buddy-row">' + buddies + '</div></section>' +
      '<section class="shop-section" aria-labelledby="colorHead"><h2 id="colorHead">🎨 Colours</h2><p class="shop-sub">Tap to wear. Locked ones cost 🪙 ' + S.ITEM_PRICE + ' or come from the Blind Box.</p>' +
        '<div class="shop-grid">' + colors + '</div></section>' +
      '<section class="shop-section" aria-labelledby="accHead"><h2 id="accHead">👑 Accessories</h2><p class="shop-sub">Dress up your buddy!</p>' +
        '<div class="shop-grid">' + accs + '</div></section>' +
      '<div class="nextrow"><button class="btn soft big" type="button" id="shopHome2">🏠 Home</button></div>';

    document.getElementById("closePets").onclick = renderHome;
    document.getElementById("shopHome2").onclick = renderHome;
    document.getElementById("shopPet").onclick = function () { A.chimeTap(); A.say(p.hello); };

    Array.prototype.forEach.call(app.querySelectorAll("[data-pet]"), function (b) {
      b.onclick = function () {
        var id = b.getAttribute("data-pet");
        S.setPet(id); shopHint = "";
        A.chimeOk(); A.say(P.get(id).hello);
        renderShop();
        toast(P.get(id).name + " is your buddy! 💖");
      };
    });
    Array.prototype.forEach.call(app.querySelectorAll("[data-color]"), function (b) {
      b.onclick = function () { onShopItem("color", b.getAttribute("data-color")); };
    });
    Array.prototype.forEach.call(app.querySelectorAll("[data-acc]"), function (b) {
      b.onclick = function () { onShopItem("accessory", b.getAttribute("data-acc")); };
    });
    document.getElementById("openBox").onclick = onOpenBox;
  }

  function needCoinsHint(need) {
    var games = Math.max(1, Math.ceil(need / 15));
    return "Play " + games + " more game" + (games === 1 ? "" : "s") + " to earn " + need + " more coin" + (need === 1 ? "" : "s") + "! 🌟";
  }
  function showHint(msg) {
    shopHint = msg;
    var el = document.getElementById("shopHint");
    if (el) { el.textContent = msg; el.className = "shop-hint show"; el.scrollIntoView({ block: "nearest", behavior: reducedMotion() ? "auto" : "smooth" }); }
    A.chimeTry();
  }

  function onShopItem(kind, id) {
    if (boxBusy) return;
    var st = S.get();
    var owned = kind === "color" ? (st.unlockedColors.indexOf(id) !== -1) : (id === "none" || st.unlockedAccessories.indexOf(id) !== -1);
    if (owned) {
      if (kind === "color") S.equipColor(id); else S.equipAccessory(id);
      shopHint = "";
      A.chimeTap();
      renderShop();
      return;
    }
    var r = S.buyItem(kind, id);
    if (r.ok) {
      if (kind === "color") S.equipColor(id); else S.equipAccessory(id);
      shopHint = "";
      A.chimeWin();
      renderShop();
      toast("New " + (kind === "color" ? "colour" : "accessory") + ": " + itemName(kind, id) + "! 💖");
    } else if (r.reason === "coins") {
      showHint(needCoinsHint(r.need));
    }
  }

  function confettiHtml() {
    var cols = ["#ff6fa5", "#ffd166", "#8fd3ff", "#b79cff", "#8fe3c0", "#ffb98a"], out = "";
    for (var i = 0; i < 18; i++) {
      var left = 4 + Math.round(Math.random() * 92), delay = (Math.random() * 0.4).toFixed(2), c = cols[i % cols.length];
      out += '<span class="confetti" style="left:' + left + '%;background:' + c + ';animation-delay:' + delay + 's"></span>';
    }
    return '<div class="confetti-wrap" aria-hidden="true">' + out + '</div>';
  }

  function onOpenBox() {
    if (boxBusy) return;
    var st = S.get(), locked = S.lockedItems();
    if (locked.length && st.coins < S.BOX_PRICE) {
      showHint(needCoinsHint(S.BOX_PRICE - st.coins));
      return;
    }
    shopHint = "";
    var hintEl = document.getElementById("shopHint"); if (hintEl) { hintEl.textContent = ""; hintEl.className = "shop-hint"; }
    boxBusy = true;
    var art = document.getElementById("blindBoxArt");
    if (art) art.classList.add("shaking");
    var btn = document.getElementById("openBox"); if (btn) btn.disabled = true;
    A.chimeTap();
    setTimeout(function () { A.chimeTap(); }, 350);
    setTimeout(function () {
      boxBusy = false;
      if (!shopOpen) return;
      var res = S.openBlindBox();
      if (!res.ok) { renderShop(); if (res.reason === "coins") showHint(needCoinsHint(res.need)); return; }
      A.chimeWin();
      renderShop();
      showReveal(res);
    }, reducedMotion() ? 150 : 1200);
  }

  function showReveal(res) {
    var body, actions;
    if (res.allDone) {
      body = '<div class="reveal-pet">' + pet().svg + '</div>' +
        '<h2 id="revealTitle">✨ Super Sparkle Surprise!</h2>' +
        '<p class="reveal-name">You collected everything! 🌟</p>' +
        '<p class="reveal-bonus">+' + res.starsAdded + ' bonus stars ⭐ · no coins used</p>';
      actions = '<button class="btn next" type="button" id="revealOk">Awesome!</button>';
    } else {
      var label = itemName(res.kind, res.id);
      body = '<div class="reveal-pet" id="revealPet">' + previewSvg(res.kind, res.id) + '</div>' +
        '<h2 id="revealTitle">🎉 You got a new ' + (res.kind === "color" ? "colour" : "accessory") + '!</h2>' +
        '<p class="reveal-name">' + esc(label) + '</p>';
      actions = '<button class="btn leaf big" type="button" id="wearNow">Wear it now!</button>' +
        '<button class="btn next" type="button" id="revealOk">Awesome!</button>';
    }
    overlay.innerHTML = '<div class="modal reveal" role="dialog" aria-modal="true" aria-labelledby="revealTitle">' +
      confettiHtml() + body + '<div class="reveal-actions">' + actions + '</div></div>';
    overlay.hidden = false;
    var wear = document.getElementById("wearNow");
    if (wear) wear.onclick = function () {
      if (res.kind === "color") S.equipColor(res.id); else S.equipAccessory(res.id);
      A.chimeOk();
      closeOverlay();
      if (shopOpen) renderShop();
      toast(itemName(res.kind, res.id) + " is on! 💖");
    };
    document.getElementById("revealOk").onclick = function () { A.chimeTap(); closeOverlay(); if (shopOpen) renderShop(); };
    overlay.onclick = function (e) { if (e.target === overlay) { closeOverlay(); if (shopOpen) renderShop(); } };
  }

  var toastT = null;
  function toast(msg) {
    var t = document.getElementById("toast");
    t.textContent = msg; t.hidden = false;
    clearTimeout(toastT); toastT = setTimeout(function () { t.hidden = true; }, 1800);
  }

  /* ---------------- Rounds (Level 1 + Level 2) ---------------- */
  function startRound(mode) {
    clearReaderTimer(); reader = null;
    var lvl = curLevel();
    var pool = levelWords(lvl);
    var items;
    if (lvl === 2 && mode === "spell") {
      /* Level 2 spelling: mostly digraph chunks, with a couple of everyday words mixed in */
      var chunks = shuffle(pool.filter(function (w) { return !!w.chunk; })).slice(0, D.roundSize - 2);
      var every = shuffle(pool.filter(function (w) { return !w.chunk; })).slice(0, 2);
      items = shuffle(chunks.concat(every));
    } else {
      items = shuffle(pool).slice(0, D.roundSize);
    }
    game = { mode: mode, level: lvl, items: items, i: 0, firstTry: 0, solved: false };
    renderGame();
  }

  /* Cute stepping stones: done = star stone, now = glowing heart stone */
  function stepsHtml() {
    var stones = game.items.map(function (_, k) {
      var cls = k < game.i ? " done" : k === game.i ? " now" : "";
      var face = k < game.i ? "⭐" : k === game.i ? "💗" : "";
      return '<span class="dot stone' + cls + '"><span class="stone-face" aria-hidden="true">' + face + '</span></span>';
    }).join("");
    return '<div class="steps"><div class="dots stones" aria-hidden="true">' + stones + '</div><span class="stepnum">' + (game.i + 1) + " of " + game.items.length + '</span></div>';
  }
  function gamebar(title) {
    return '<div class="gamebar"><button class="btn soft home" type="button" id="goHome" aria-label="Home">🏠</button>' +
      '<strong class="game-title"><span class="nw">' + title + '</span><small class="game-level">Level ' + game.level + '</small></strong>' + stepsHtml() + '</div>' +
      '<div class="game-coins">' + counters() + '</div>';
  }
  function listenRow() {
    return '<div class="listen-row"><button class="btn" type="button" id="replay"><span class="nw">🔊 Listen</span></button>' +
      '<button class="btn sun" type="button" id="slow"><span class="nw">🐢 Slow</span></button></div>';
  }
  /* Buddy mascot inside the game: reacts to correct / try again */
  function mascotHtml(msg) {
    var p = pet();
    return '<div class="mascot-row"><div class="mascot" id="mascot" data-mood="idle">' +
        '<span class="mascot-art">' + p.svg + '</span>' +
        '<span class="mascot-hearts" aria-hidden="true">💖</span><span class="mascot-spark" aria-hidden="true">✨</span>' +
      '</div>' +
      '<p class="mascot-bubble" id="mascotMsg">' + msg + '</p></div>';
  }
  function mascotMood(mood, msg) {
    var m = document.getElementById("mascot");
    if (m) { m.setAttribute("data-mood", mood); m.className = "mascot mood-" + mood; void m.offsetWidth; m.classList.add("react"); }
    var b = document.getElementById("mascotMsg");
    if (b && msg) b.innerHTML = msg;
  }
  function wireCommon(w) {
    document.getElementById("goHome").onclick = function () { renderHome(); };
    document.getElementById("replay").onclick = function () { A.playWord(w, false); };
    document.getElementById("slow").onclick = function () { A.playWord(w, true); };
  }
  function optionsFor(w) {
    var pool = levelWords(game.level).filter(function (x) { return x.word !== w.word; });
    /* unique words only */
    var seen = {}, uniq = [];
    shuffle(pool).forEach(function (x) { if (!seen[x.word]) { seen[x.word] = 1; uniq.push(x); } });
    return shuffle([w].concat(uniq.slice(0, 3)));
  }

  function renderGame() {
    if (game.i >= game.items.length) return renderResult();
    game.solved = false; game.tried = false;
    var w = game.items[game.i];
    if (game.mode === "listen") renderListen(w); else renderSpell(w);
    wireCommon(w);
    setTimeout(function () { if (game && !game.solved) A.playWord(w, false); }, 350);
  }

  function renderListen(w) {
    var opts = optionsFor(w);
    app.innerHTML = gamebar("Listen &amp; Pick") +
      '<section class="card play-card">' + mascotHtml("Listen, then tap the word!") + listenRow() +
      '<div class="options pics" id="opts">' + opts.map(function (o) {
        return '<button class="opt pic-opt" type="button" data-id="' + o.id + '" data-word="' + esc(o.word) + '">' +
          '<span class="opt-pic" aria-hidden="true">' + o.emoji + '</span><span class="opt-word nw">' + esc(o.word) + '</span>' +
          '<span class="burst" aria-hidden="true"></span></button>';
      }).join("") + '</div>' +
      '<div class="feedback" id="fb"></div><div class="nextrow" id="nextrow"></div></section>';
    Array.prototype.forEach.call(app.querySelectorAll("#opts .opt"), function (b) {
      b.onclick = function () { answer(b, b.getAttribute("data-word") === w.word, w); };
    });
  }

  function spellPlan(w) {
    /* returns { tiles: [{text, blank}], answer, choices, chunk:boolean } */
    if (w.chunk) {
      var before = w.word.slice(0, w.at).split("");
      var after = w.word.slice(w.at + w.chunk.length).split("");
      var tiles = before.map(function (c) { return { text: c, blank: false }; })
        .concat([{ text: w.chunk, blank: true }])
        .concat(after.map(function (c) { return { text: c, blank: false }; }));
      var others = shuffle(D.digraphs.filter(function (d) { return d !== w.chunk; })).slice(0, 3);
      return { tiles: tiles, answer: w.chunk, choices: [w.chunk].concat(others), chunk: true };
    }
    var letters = w.word.split("");
    return {
      tiles: letters.map(function (c, k) { return { text: c, blank: k === w.blank }; }),
      answer: letters[w.blank], choices: w.choices.slice(), chunk: false
    };
  }

  function renderSpell(w) {
    var plan = spellPlan(w);
    game.plan = plan;
    var tiles = plan.tiles.map(function (t) {
      if (t.blank) return '<span class="lt blank' + (plan.chunk ? " chunk" : "") + '" id="blank" aria-label="' + (plan.chunk ? "missing sound" : "missing letter") + '">?</span>';
      return '<span class="lt">' + esc(t.text) + '</span>';
    }).join("");
    var choices = shuffle(plan.choices);
    var title = plan.chunk ? "Fill the Sound" : "Fill the Letter";
    app.innerHTML = gamebar(title) +
      '<section class="card play-card">' + mascotHtml(plan.chunk ? "Which sound is missing?" : "Which letter is missing?") +
      '<div class="pic" aria-hidden="true">' + w.emoji + '</div>' + listenRow() +
      '<div class="spell" aria-label="Word with a missing ' + (plan.chunk ? "sound" : "letter") + '">' + tiles + '</div>' +
      '<div class="options letters' + (plan.chunk ? " chunks" : "") + '" id="opts">' + choices.map(function (c) {
        return '<button class="opt' + (plan.chunk ? " chunk-opt" : "") + '" type="button" data-ch="' + esc(c) + '"><span class="nw">' + esc(c) + '</span><span class="burst" aria-hidden="true"></span></button>';
      }).join("") + '</div>' +
      '<div class="feedback" id="fb"></div><div class="nextrow" id="nextrow"></div></section>';
    Array.prototype.forEach.call(app.querySelectorAll("#opts .opt"), function (b) {
      b.onclick = function () { answer(b, b.getAttribute("data-ch") === plan.answer, w); };
    });
  }

  /* Sparkle / confetti burst from the tapped card */
  function burstFrom(btn) {
    if (reducedMotion()) return;
    var b = document.getElementById("burstLayer");
    if (!b) { b = document.createElement("div"); b.id = "burstLayer"; b.className = "burst"; b.setAttribute("aria-hidden", "true"); document.body.appendChild(b); }
    var br = btn.getBoundingClientRect();
    b.style.left = (br.left + br.width / 2) + "px";
    b.style.top = (br.top + br.height / 2) + "px";
    var bits = ["⭐", "✨", "💖", "🌟", "💫", "🩷"], html = "";
    for (var i = 0; i < 8; i++) {
      var ang = (Math.PI * 2 * i) / 8 + Math.random() * 0.4, dist = 46 + Math.random() * 26;
      html += '<span class="bit" style="--dx:' + Math.round(Math.cos(ang) * dist) + 'px;--dy:' + Math.round(Math.sin(ang) * dist) + 'px;animation-delay:' + (Math.random() * 0.08).toFixed(2) + 's">' + bits[i % bits.length] + '</span>';
    }
    b.innerHTML = html;
    b.classList.remove("go"); void b.offsetWidth; b.classList.add("go");
  }
  /* Coin flies from the card to the coin counter */
  function flyCoin(btn) {
    if (reducedMotion()) return;
    var target = app.querySelector(".game-coins .pill.coin") || app.querySelector(".pill.coin");
    if (!target) return;
    var a = btn.getBoundingClientRect(), t = target.getBoundingClientRect();
    var el = document.createElement("span");
    el.className = "fly-coin"; el.textContent = "🪙"; el.setAttribute("aria-hidden", "true");
    el.style.left = (a.left + a.width / 2 - 18) + "px";
    el.style.top = (a.top + a.height / 2 - 18) + "px";
    el.style.setProperty("--fx", Math.round(t.left + t.width / 2 - (a.left + a.width / 2)) + "px");
    el.style.setProperty("--fy", Math.round(t.top + t.height / 2 - (a.top + a.height / 2)) + "px");
    document.body.appendChild(el);
    target.classList.remove("bump"); void target.offsetWidth;
    setTimeout(function () { target.classList.add("bump"); }, 650);
    setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 1000);
  }

  function answer(btn, correct, w) {
    if (game.solved || btn.disabled) return;
    var fb = document.getElementById("fb");
    if (!correct) {
      game.tried = true;
      btn.classList.remove("try"); void btn.offsetWidth; btn.classList.add("try");
      fb.className = "feedback try"; fb.textContent = "Try again! 💪";
      mascotMood("try", "Almost! Try again! 💪");
      A.chimeTry();
      setTimeout(function () { if (game && !game.solved) A.playWord(w, false); }, 700);
      return; /* zero penalty: nothing is taken away */
    }
    game.solved = true;
    btn.classList.add("good");
    Array.prototype.forEach.call(app.querySelectorAll("#opts .opt"), function (b) { b.disabled = true; });
    if (game.mode === "spell") {
      var blank = document.getElementById("blank");
      blank.textContent = btn.getAttribute("data-ch");
      blank.className = "lt filled" + (game.plan && game.plan.chunk ? " chunk" : "");
      Array.prototype.forEach.call(app.querySelectorAll(".spell .lt"), function (t) { t.classList.add("filled"); });
    }
    if (!game.tried) game.firstTry++;
    S.addCoins(5); S.master(w.id);
    A.chimeOk();
    burstFrom(btn);
    setTimeout(function () { A.playWord(w, false); }, 450);
    var cheer = D.cheer[Math.floor(Math.random() * D.cheer.length)];
    mascotMood("happy", "🎉 " + cheer);
    fb.className = "feedback good";
    fb.innerHTML = '<span class="cheer-pet">' + pet().svg + '</span><span>🎉 ' + cheer + ' +5 🪙</span>';
    var last = game.i === game.items.length - 1;
    document.getElementById("nextrow").innerHTML = '<button class="btn next" type="button" id="nextBtn">' + (last ? "Finish ⭐" : "Next ➜") + '</button>';
    document.getElementById("nextBtn").onclick = function () { game.i++; renderGame(); };
    refreshCounters();
    flyCoin(btn);
    fitText();
  }
  function refreshCounters() {
    Array.prototype.forEach.call(app.querySelectorAll(".counters"), function (c) { c.outerHTML = counters(); });
  }

  function renderResult() {
    S.finishRound(game.mode);
    var stars = game.firstTry >= 5 ? 3 : game.firstTry >= 3 ? 2 : 1;
    S.addStars(stars);
    A.chimeWin();
    var mode = game.mode, lvl = game.level;
    app.innerHTML = topbar() + '<section class="card result party" aria-label="Round complete">' + confettiHtml() +
      '<div class="party-stars" aria-hidden="true">' + "⭐".repeat(stars) + '</div>' +
      '<div class="pet dance" data-mood="cheer">' + pet().svg + '</div>' +
      '<h2>You did it! 🎉</h2>' +
      '<p class="round-done">Round complete! · Level ' + lvl + '</p>' +
      '<div class="stars-earned">' + "⭐".repeat(stars) + " +" + stars + (stars === 1 ? " star" : " stars") + '</div>' +
      '<p>You read ' + game.items.length + ' words! Total coins: <span class="nw">🪙 ' + S.get().coins + '</span></p>' +
      '<div class="row"><button class="btn next" type="button" id="again">Play Again ➜</button>' +
      '<button class="btn soft big" type="button" id="home2">🏠 Home</button></div></section>';
    game = null;
    document.getElementById("again").onclick = function () { startRound(mode); };
    document.getElementById("home2").onclick = renderHome;
  }

  /* ---------------- Phase 2: Storybook ---------------- */
  function sentenceButtonsHtml(sentence) {
    return sentence.split(" ").map(function (tok, idx) {
      return '<button class="word-tap" type="button" data-word="' + esc(tok) + '" data-widx="' + idx + '"><span class="nw">' + esc(tok) + '</span></button>';
    }).join("");
  }

  function wireWordTaps(container) {
    Array.prototype.forEach.call(container.querySelectorAll(".word-tap"), function (btn) {
      btn.onclick = function () {
        Array.prototype.forEach.call(container.querySelectorAll(".word-tap.speaking"), function (x) { x.classList.remove("speaking"); });
        btn.classList.add("speaking");
        A.playStoryWord(btn.getAttribute("data-word"), false);
        setTimeout(function () { btn.classList.remove("speaking"); }, 650);
      };
    });
  }

  function renderStoryShelf() {
    clearReaderTimer();
    game = null; reader = null; A.stop();
    var cur = curLevel();
    var ordered = STORIES.slice().sort(function (a, b) {
      var al = (a.level || 1) === cur ? 0 : 1, bl = (b.level || 1) === cur ? 0 : 1;
      return al - bl;
    });
    var cards = ordered.map(function (st) {
      var prog = S.getStory(st.id);
      var badge = prog.done > 0
        ? '<span class="book-badge" aria-label="Earned stars">⭐ ' + prog.stars + '</span>'
        : '<span class="book-badge new">New!</span>';
      var lvlBadge = '<span class="book-badge lvl-badge lv' + (st.level || 1) + '">Level ' + (st.level || 1) + '</span>';
      return '<article class="book-card" data-story-card="' + st.id + '" data-level="' + (st.level || 1) + '">' +
        '<button class="book-cover-btn" type="button" data-open-story="' + st.id + '" aria-label="Read ' + esc(st.title) + '">' +
          ART.get(st.coverArt, st.fallbackEmoji, st.title) +
        '</button>' +
        '<div class="book-head"><h2 class="book-title">' + words(esc(st.title)) + '</h2><span class="book-badges">' + lvlBadge + badge + '</span></div>' +
        '<div class="book-actions">' +
          '<button class="btn soft" type="button" data-hear-title="' + st.id + '" aria-label="Hear title ' + esc(st.title) + '">🔊 Hear</button>' +
          '<button class="btn" type="button" data-open-story="' + st.id + '">Read ▶</button>' +
        '</div>' +
      '</article>';
    }).join("");

    app.innerHTML =
      '<div class="story-topbar">' +
        '<button class="btn soft back" type="button" id="shelfHome">🏠 Home</button>' +
        '<strong class="story-title-bar">📖 Storybook</strong>' +
        counters() +
      '</div>' +
      '<div class="shelf-intro"><h1>Pick a silly story!</h1><p>Level 1 &amp; 2 · Tap a book to read!</p></div>' +
      '<section class="shelf" aria-label="Storybook shelf">' + cards + '</section>';

    document.getElementById("shelfHome").onclick = renderHome;
    Array.prototype.forEach.call(app.querySelectorAll("[data-hear-title]"), function (b) {
      b.onclick = function () {
        var id = b.getAttribute("data-hear-title");
        var st = STORIES.filter(function (x) { return x.id === id; })[0];
        if (st) A.playClip(st.titleAudio, st.title, false);
      };
    });
    Array.prototype.forEach.call(app.querySelectorAll("[data-open-story]"), function (b) {
      b.onclick = function () {
        A.chimeTap();
        openStory(b.getAttribute("data-open-story"));
      };
    });
  }

  function openStory(id) {
    var st = STORIES.filter(function (x) { return x.id === id; })[0];
    if (!st) return renderStoryShelf();
    clearReaderTimer();
    reader = { story: st, pageIdx: 0, view: "page", cueTimer: null, solved: false };
    renderStoryPage();
  }

  function storyDotsHtml(total, idx) {
    var dots = [];
    for (var k = 0; k < total; k++) {
      dots.push('<span class="dot' + (k < idx ? " done" : k === idx ? " now" : "") + '"></span>');
    }
    return '<div class="steps"><div class="dots" aria-hidden="true">' + dots.join("") + '</div><span class="stepnum">Page ' + (idx + 1) + ' of ' + total + '</span></div>';
  }

  function renderStoryPage() {
    clearReaderTimer();
    A.stop();
    var st = reader.story, idx = reader.pageIdx, page = st.pages[idx];
    var total = st.pages.length;
    reader.view = "page";

    app.innerHTML =
      '<div class="story-topbar">' +
        '<button class="btn soft back" type="button" id="backShelf">← Books</button>' +
        storyDotsHtml(total, idx) +
        counters() +
      '</div>' +
      '<section class="story-card" aria-label="Story page ' + (idx + 1) + '">' +
        '<div class="story-stage">' + ART.get(page.art, page.emoji, page.text) + '</div>' +
        '<div class="read-cue" id="readCue">🔊 Listen, then read aloud!</div>' +
        '<div class="story-sentence" id="storySentence" aria-label="Story sentence">' + sentenceButtonsHtml(page.text) + '</div>' +
        '<div class="story-controls">' +
          '<button class="btn" type="button" id="storyReplay">🔊 Replay</button>' +
          '<button class="btn sun" type="button" id="storySlow">🐢 Slow</button>' +
        '</div>' +
        '<div class="story-next-row">' +
          '<button class="btn next" type="button" id="storyNext">Next ➜</button>' +
        '</div>' +
      '</section>';

    document.getElementById("backShelf").onclick = renderStoryShelf;
    wireWordTaps(document.getElementById("storySentence"));

    function setYourTurn() {
      var cue = document.getElementById("readCue");
      if (cue) {
        cue.className = "read-cue turn";
        cue.textContent = "🌟 Your turn to read aloud!";
      }
    }

    function playPage(slow) {
      clearReaderTimer();
      var cue = document.getElementById("readCue");
      if (cue) {
        cue.className = "read-cue";
        cue.textContent = slow ? "🐢 Listening slowly..." : "🔊 Listen, then read aloud!";
      }
      A.playClip(page.audio, page.text, slow, function () {
        if (reader && reader.view === "page" && reader.pageIdx === idx) setYourTurn();
      });
      reader.cueTimer = setTimeout(setYourTurn, slow ? 5200 : 3600);
    }

    document.getElementById("storyReplay").onclick = function () { playPage(false); };
    document.getElementById("storySlow").onclick = function () { playPage(true); };
    document.getElementById("storyNext").onclick = function () {
      A.chimeTap();
      if (idx + 1 < total) {
        reader.pageIdx++;
        renderStoryPage();
      } else {
        renderStoryRecap();
      }
    };

    setTimeout(function () {
      if (reader && reader.view === "page" && reader.pageIdx === idx) playPage(false);
    }, 220);
  }

  function renderStoryRecap() {
    clearReaderTimer();
    A.stop();
    var st = reader.story;
    reader.view = "recap";

    var linesHtml = st.pages.map(function (p, i) {
      return '<div class="recap-line"><span class="recap-num" aria-hidden="true">' + (i + 1) + '</span>' +
        '<div class="recap-words">' + sentenceButtonsHtml(p.text) + '</div></div>';
    }).join("");

    app.innerHTML =
      '<div class="story-topbar">' +
        '<button class="btn soft back" type="button" id="backShelf">← Books</button>' +
        '<strong class="story-title-bar">📖 Full Story</strong>' +
        counters() +
      '</div>' +
      '<section class="story-card" aria-label="Full story recap">' +
        '<div class="recap-head">' +
          '<div class="pet">' + pet().svg + '</div>' +
          '<div><h2>' + esc(st.title) + '</h2><p>Read the whole story! Tap any word for help.</p></div>' +
        '</div>' +
        '<div class="story-controls">' +
          '<button class="btn" type="button" id="fullPlay">🔊 Read the whole story</button>' +
          '<button class="btn sun" type="button" id="fullSlow">🐢 Slow</button>' +
        '</div>' +
        '<div class="recap-lines" id="recapLines">' + linesHtml + '</div>' +
        '<div class="story-next-row">' +
          '<button class="btn next" type="button" id="toQuestion">Story Check ⭐</button>' +
        '</div>' +
      '</section>';

    document.getElementById("backShelf").onclick = renderStoryShelf;
    wireWordTaps(document.getElementById("recapLines"));
    document.getElementById("fullPlay").onclick = function () { A.playClip(st.fullAudio, st.pages.map(function (p) { return p.text; }).join(" "), false); };
    document.getElementById("fullSlow").onclick = function () { A.playClip(st.fullAudio, st.pages.map(function (p) { return p.text; }).join(" "), true); };
    document.getElementById("toQuestion").onclick = function () { A.chimeTap(); renderStoryQuestion(); };
  }

  function renderStoryQuestion() {
    clearReaderTimer();
    A.stop();
    var st = reader.story, q = st.question;
    reader.view = "question";
    reader.solved = false;
    var opts = shuffle(q.options);

    app.innerHTML =
      '<div class="story-topbar">' +
        '<button class="btn soft back" type="button" id="backShelf">← Books</button>' +
        '<strong class="story-title-bar">⭐ Story Check</strong>' +
        counters() +
      '</div>' +
      '<section class="story-card" aria-label="Story question">' +
        '<h2 class="q-prompt">' + esc(q.text) + '</h2>' +
        '<div class="story-controls">' +
          '<button class="btn" type="button" id="qListen">🔊 Listen</button>' +
          '<button class="btn sun" type="button" id="qSlow">🐢 Slow</button>' +
        '</div>' +
        '<div class="q-grid" id="qGrid">' + opts.map(function (o) {
          return '<button class="q-opt" type="button" data-qopt="' + o.id + '" data-correct="' + (o.correct ? "1" : "0") + '">' +
            '<span class="q-opt-art">' + ART.get(o.art, o.emoji, o.label) + '</span>' +
            '<span class="q-opt-label nw">' + esc(o.label) + '</span>' +
          '</button>';
        }).join("") + '</div>' +
        '<div class="feedback" id="qFb"></div>' +
      '</section>';

    document.getElementById("backShelf").onclick = renderStoryShelf;
    document.getElementById("qListen").onclick = function () { A.playClip(q.audio, q.text, false); };
    document.getElementById("qSlow").onclick = function () { A.playClip(q.audio, q.text, true); };

    Array.prototype.forEach.call(app.querySelectorAll("#qGrid .q-opt"), function (btn) {
      btn.onclick = function () {
        if (reader.solved) return;
        var fb = document.getElementById("qFb");
        var isRight = btn.getAttribute("data-correct") === "1";
        if (!isRight) {
          btn.classList.remove("try"); void btn.offsetWidth; btn.classList.add("try");
          fb.className = "feedback try";
          fb.textContent = "Try again! 💪";
          A.chimeTry();
          setTimeout(function () {
            if (reader && reader.view === "question" && !reader.solved) A.playClip(q.audio, q.text, false);
          }, 650);
          return; /* zero penalty: stars & coins never decrease */
        }
        reader.solved = true;
        btn.classList.add("good");
        Array.prototype.forEach.call(app.querySelectorAll("#qGrid .q-opt"), function (b) { b.disabled = true; });
        var reward = S.finishStory(st.id, 15, 2, 5);
        A.chimeWin();
        refreshCounters();
        fb.className = "feedback good";
        fb.innerHTML = '<span class="cheer-pet">' + pet().svg + '</span><span>🎉 Yay! You got it!</span>';
        setTimeout(function () {
          if (reader && reader.story.id === st.id) renderStoryDone(st, reward);
        }, 700);
      };
    });

    setTimeout(function () {
      if (reader && reader.view === "question" && !reader.solved) A.playClip(q.audio, q.text, false);
    }, 250);
  }

  function renderStoryDone(st, reward) {
    clearReaderTimer();
    reader.view = "done";
    var rewardLine = reward.isFirst
      ? '⭐⭐ +2 stars · +15 🪙'
      : '⭐ Great re-read! +' + reward.coinsAdded + ' 🪙';

    app.innerHTML = topbar() +
      '<section class="card result" aria-label="Story finished">' +
        '<div class="pet">' + pet().svg + '</div>' +
        '<h2>Story complete! 🎉</h2>' +
        '<div class="stars-earned">' + rewardLine + '</div>' +
        '<p>You finished "' + esc(st.title) + '"! Total coins: <span class="nw">🪙 ' + S.get().coins + '</span></p>' +
        '<div class="row">' +
          '<button class="btn next" type="button" id="moreStories">More Stories 📚</button>' +
          '<button class="btn soft big" type="button" id="storyHome">🏠 Home</button>' +
        '</div>' +
      '</section>';

    document.getElementById("moreStories").onclick = renderStoryShelf;
    document.getElementById("storyHome").onclick = renderHome;
  }

  if (Y) {
    Y.onUI(function () {
      refreshSyncBar();
      var el = document.getElementById("acctStatus");
      if (el) { el.textContent = accountStatusText(); el.className = "acct-status" + (Y.status() === "offline" ? " offline" : ""); }
      var t2 = document.getElementById("acctTime"); if (t2) t2.textContent = fmtTime(Y.lastSynced());
    });
    /* Cloud pull+merge changed local progress: refresh what is on screen right away. */
    Y.onData(function () {
      if (document.querySelector(".doors")) {
        var overlayOpen = !overlay.hidden;
        renderHome();
        if (overlayOpen && document.getElementById("acctTitle")) openAccount();
      } else if (shopOpen && document.querySelector(".shop-stage") && !boxBusy) {
        var revealOpen = !overlay.hidden && !!document.getElementById("revealTitle");
        renderShop();
        if (revealOpen) overlay.hidden = false;
      } else {
        refreshCounters();
      }
    });
  }


  /* ---------------- Text fit: a single word never breaks or overflows ---------------- */
  function fitText() {
    var els = document.querySelectorAll(".nw, .opt-word, .lt, .stepnum, .pill, .sync-pill, .sync-note, .lvl, .book-badge, .read-cue, .nextup, .door .title, .shop-item .nm, .buddy-card .nm, .blindbox-info h2");
    Array.prototype.forEach.call(els, function (el) {
      if (!el.offsetParent && el.tagName !== "BODY") return;
      el.style.fontSize = "";
      var floor = el.classList.contains("opt-word") ? 18 : 14;
      var size = parseFloat(getComputedStyle(el).fontSize);
      var guard = 0;
      while (el.scrollWidth > el.clientWidth + 1 && size - 1 >= floor && guard < 30) {
        size -= 1; guard++;
        el.style.fontSize = size + "px";
      }
      /* also shrink when the box itself grew past its parent (nowrap text in a grid/flex cell) */
      var par = el.parentNode;
      if (par && par.clientWidth && el.getBoundingClientRect().width > par.clientWidth + 1) {
        guard = 0;
        while (el.getBoundingClientRect().width > par.clientWidth && size - 1 >= floor && guard < 30) {
          size -= 1; guard++;
          el.style.fontSize = size + "px";
        }
      }
      /* inline spans have no client width; measure against parent content box */
      if (el.scrollWidth > el.clientWidth + 1 && el.parentNode) {
        var pw = el.parentNode.clientWidth - 8;
        guard = 0;
        while (el.getBoundingClientRect().width > pw && size - 1 >= floor && guard < 30) {
          size -= 1; guard++;
          el.style.fontSize = size + "px";
        }
      }
    });
  }
  var fitTimer = null;
  function scheduleFit() { clearTimeout(fitTimer); fitTimer = setTimeout(fitText, 0); }
  if (window.MutationObserver) {
    new MutationObserver(scheduleFit).observe(document.body, { childList: true, subtree: true });
  }
  window.addEventListener("resize", scheduleFit);
  window.addEventListener("orientationchange", scheduleFit);

  window.RPApp = { home: renderHome, stories: renderStoryShelf, shop: renderShop, store: S };
  renderHome();
})();
