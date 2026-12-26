/* Reading Play - screens: Home (4 doors), Listen & Pick, Fill the Letter, Pet picker */
(function () {
  var D = window.RP_DATA, S = window.RPStore, A = window.RPAudio, P = window.RPPets;
  var app = document.getElementById("app"), overlay = document.getElementById("overlay");
  var game = null; /* { mode, level, items, i, wrong, solved, tries } */

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function levelWords(l) { return D.words.filter(function (w) { return w.level === l; }); }
  function petId() { return S.get().selectedPet; }
  function pet() { return P.get(petId()) || P.get("kitty"); }

  function counters() {
    var s = S.get();
    return '<div class="counters"><span class="pill coin" aria-label="Coins">🪙 ' + s.coins + '</span><span class="pill" aria-label="Stars">⭐ ' + s.stars + '</span></div>';
  }
  function topbar() {
    return '<header class="topbar"><div class="brand"><span class="logo" aria-hidden="true">📚</span><span>Reading Play</span></div>' + counters() + '</header>';
  }

  /* ---------------- Home ---------------- */
  function renderHome() {
    game = null; A.stop();
    var s = S.get(), p = pet(), chosen = !!petId();
    var nextDoor = (s.rounds.listen || 0) <= (s.rounds.spell || 0) ? "listen" : "spell";
    var lv = D.levels.map(function (l) {
      if (!l.open) return '<button class="lvl locked" type="button" data-locked="' + l.id + '" aria-label="' + l.name + ' coming soon">🔒 ' + l.name + '<small>' + l.sub + '</small></button>';
      return '<button class="lvl on" type="button" aria-pressed="true">' + l.name + '<small>' + l.sub + '</small></button>';
    }).join("");
    var n1 = levelWords(1).length;
    app.innerHTML = topbar() +
      '<section class="stage" aria-label="Your buddy">' +
        '<div class="pet" id="stagePet">' + p.svg + '</div>' +
        '<div class="bubble"><strong>' + (chosen ? esc(p.hello) : "Hi! Let's play!") + '</strong>' +
        '<span>' + (chosen ? "Your buddy: " + p.name : "Pick a buddy to play with!") + '</span><br>' +
        '<button class="btn coral switch" type="button" id="switchPet">' + (chosen ? "Switch Pet 🐾" : "Pick your buddy! 🐾") + '</button></div>' +
      '</section>' +
      '<div class="levels" role="group" aria-label="Levels">' + lv + '</div>' +
      '<main class="doors" aria-label="Choose a game">' +
        door("listen", "d1", "👂", "Listen &amp; Pick", "Hear it, tap the word", "Level 1 · " + (s.rounds.listen || 0) + " rounds", nextDoor === "listen") +
        door("spell", "d2", "✏️", "Fill the Letter", "Find the missing letter", "Level 1 · " + (s.rounds.spell || 0) + " rounds", nextDoor === "spell") +
        door("story", "d3 soon", "📖", "Storybook", "Silly stories", "Coming next!", false) +
        door("pets", "d4", "🎁", "Pet &amp; Blind Box", "Pick your buddy", chosen ? p.name : "Choose one!", false) +
      '</main>';
    document.getElementById("switchPet").onclick = function () { openPets(false); };
    document.getElementById("stagePet").onclick = function () { A.chimeTap(); A.say(p.hello); };
    Array.prototype.forEach.call(app.querySelectorAll(".door"), function (b) {
      b.onclick = function () {
        var d = b.getAttribute("data-door");
        A.chimeTap();
        if (d === "listen" || d === "spell") { if (!petId()) { openPets(true, function () { startRound(d); }); } else startRound(d); }
        else if (d === "story") openStoryPreview();
        else if (d === "pets") openPets(false);
      };
    });
    Array.prototype.forEach.call(app.querySelectorAll("[data-locked]"), function (b) {
      b.onclick = function () { toast("Level " + b.getAttribute("data-locked") + " is coming soon! ✨"); };
    });
    if (!chosen && !sessionStorage.getItem("rp-welcomed")) { try { sessionStorage.setItem("rp-welcomed", "1"); } catch (e) {} openPets(true); }
  }
  function door(id, cls, icon, title, sub, meta, next) {
    return '<button class="door ' + cls + '" type="button" data-door="' + id + '">' +
      (next ? '<span class="nextup">▶ Next up</span>' : "") +
      '<span class="icon" aria-hidden="true">' + icon + '</span><span class="title">' + title + '</span>' +
      '<span class="sub">' + sub + '</span><span class="meta">' + meta + '</span></button>';
  }

  /* ---------------- Overlays ---------------- */
  function closeOverlay() { overlay.hidden = true; overlay.innerHTML = ""; }
  function openPets(welcome, after) {
    var cur = petId();
    overlay.innerHTML = '<div class="modal" role="dialog" aria-modal="true" aria-labelledby="petTitle">' +
      '<h2 id="petTitle">' + (welcome && !cur ? "Pick your buddy! 💖" : "Pet &amp; Blind Box Shop 🐾") + '</h2>' +
      '<p>Tap a buddy. It stays yours, even after you close the app.</p>' +
      '<div class="petgrid">' + P.list.map(function (id) {
        var p = P.get(id);
        return '<button class="petchoice' + (cur === id ? " sel" : "") + '" type="button" data-pet="' + id + '" aria-pressed="' + (cur === id) + '">' +
          '<span class="art">' + p.svg + '</span><span>' + p.name + '</span><span class="tick">' + (cur === id ? "✓ My buddy" : "") + '</span></button>';
      }).join("") + '</div>' +
      '<div class="shop-soon"><div class="icons" aria-hidden="true">🎀 👑 🎁</div>Colour Swaps, Accessories &amp; Mystery Blind Box coming soon!</div>' +
      (cur ? '<div class="nextrow"><button class="btn soft" type="button" id="closePets">Done</button></div>' : "") +
      '</div>';
    overlay.hidden = false;
    if (welcome && !cur) A.say("Pick your buddy!");
    Array.prototype.forEach.call(overlay.querySelectorAll("[data-pet]"), function (b) {
      b.onclick = function () {
        var id = b.getAttribute("data-pet");
        S.setPet(id); A.chimeOk(); A.say(P.get(id).hello);
        closeOverlay();
        if (after) after(); else if (!game) renderHome(); else renderGame();
      };
    });
    var c = document.getElementById("closePets"); if (c) c.onclick = closeOverlay;
  }
  function openStoryPreview() {
    overlay.innerHTML = '<div class="modal" role="dialog" aria-modal="true"><h2>Storybook 📖</h2>' +
      '<div class="icons" style="font-size:56px" aria-hidden="true">🦄 🍰 😂</div>' +
      '<p>Silly illustrated stories with funny jokes are coming next! Your buddy can\'t wait.</p>' +
      '<div class="nextrow"><button class="btn next" type="button" id="closeStory">OK!</button></div></div>';
    overlay.hidden = false;
    document.getElementById("closeStory").onclick = closeOverlay;
  }
  var toastT;
  function toast(msg) {
    var t = document.getElementById("toast"); t.textContent = msg; t.hidden = false;
    clearTimeout(toastT); toastT = setTimeout(function () { t.hidden = true; }, 1800);
  }

  /* ---------------- Rounds ---------------- */
  function startRound(mode) {
    var items = shuffle(levelWords(1)).slice(0, D.roundSize);
    game = { mode: mode, level: 1, items: items, i: 0, firstTry: 0, solved: false };
    renderGame();
  }
  function stepsHtml() {
    var dots = game.items.map(function (_, k) {
      return '<span class="dot' + (k < game.i ? " done" : k === game.i ? " now" : "") + '"></span>';
    }).join("");
    return '<div class="steps"><div class="dots" aria-hidden="true">' + dots + '</div><span class="stepnum">' + (game.i + 1) + " of " + game.items.length + '</span></div>';
  }
  function gamebar(title) {
    return '<div class="gamebar"><button class="btn soft home" type="button" id="goHome" aria-label="Home">🏠</button>' +
      '<strong style="font-size:var(--text-lg)">' + title + '</strong>' + stepsHtml() + '</div>';
  }
  function listenRow() {
    return '<div class="listen-row"><button class="btn" type="button" id="replay">🔊 Listen</button>' +
      '<button class="btn sun" type="button" id="slow">🐢 Slow</button></div>';
  }
  function wireCommon(w) {
    document.getElementById("goHome").onclick = function () { renderHome(); };
    document.getElementById("replay").onclick = function () { A.playWord(w, false); };
    document.getElementById("slow").onclick = function () { A.playWord(w, true); };
  }
  function optionsFor(w) {
    var pool = levelWords(1).filter(function (x) { return x.id !== w.id; });
    return shuffle([w].concat(shuffle(pool).slice(0, 3)));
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
      '<section class="card"><p class="prompt">Listen, then tap the word!</p>' + listenRow() +
      '<div class="options" id="opts">' + opts.map(function (o) {
        return '<button class="opt" type="button" data-id="' + o.id + '">' + esc(o.word) + '</button>';
      }).join("") + '</div>' +
      '<div class="feedback" id="fb"></div><div class="nextrow" id="nextrow"></div></section>';
    Array.prototype.forEach.call(app.querySelectorAll("#opts .opt"), function (b) {
      b.onclick = function () { answer(b, b.getAttribute("data-id") === w.id, w); };
    });
  }

  function renderSpell(w) {
    var letters = w.word.split("");
    var tiles = letters.map(function (ch, k) {
      return k === w.blank ? '<span class="lt blank" id="blank" aria-label="missing letter">?</span>' : '<span class="lt">' + esc(ch) + '</span>';
    }).join("");
    var choices = shuffle(w.choices);
    app.innerHTML = gamebar("Fill the Letter") +
      '<section class="card"><p class="prompt">Which letter is missing?</p>' +
      '<div class="pic" aria-hidden="true">' + w.emoji + '</div>' + listenRow() +
      '<div class="spell" aria-label="Word with a missing letter">' + tiles + '</div>' +
      '<div class="options letters" id="opts">' + choices.map(function (c) {
        return '<button class="opt" type="button" data-ch="' + esc(c) + '">' + esc(c) + '</button>';
      }).join("") + '</div>' +
      '<div class="feedback" id="fb"></div><div class="nextrow" id="nextrow"></div></section>';
    Array.prototype.forEach.call(app.querySelectorAll("#opts .opt"), function (b) {
      b.onclick = function () { answer(b, b.getAttribute("data-ch") === letters[w.blank], w); };
    });
  }

  function answer(btn, correct, w) {
    if (game.solved || btn.disabled) return;
    var fb = document.getElementById("fb");
    if (!correct) {
      game.tried = true;
      btn.classList.remove("try"); void btn.offsetWidth; btn.classList.add("try");
      fb.className = "feedback try"; fb.textContent = "Try again! 💪";
      A.chimeTry();
      setTimeout(function () { if (game && !game.solved) A.playWord(w, false); }, 700);
      return; /* zero penalty: nothing is taken away */
    }
    game.solved = true;
    btn.classList.add("good");
    Array.prototype.forEach.call(app.querySelectorAll("#opts .opt"), function (b) { b.disabled = true; });
    if (game.mode === "spell") {
      var blank = document.getElementById("blank");
      blank.textContent = btn.getAttribute("data-ch"); blank.className = "lt filled";
      Array.prototype.forEach.call(app.querySelectorAll(".spell .lt"), function (t) { t.classList.add("filled"); });
    }
    if (!game.tried) game.firstTry++;
    S.addCoins(5); S.master(w.id);
    A.chimeOk();
    setTimeout(function () { A.playWord(w, false); }, 450);
    var cheer = D.cheer[Math.floor(Math.random() * D.cheer.length)];
    fb.className = "feedback good";
    fb.innerHTML = '<span class="cheer-pet">' + pet().svg + '</span><span>🎉 ' + cheer + ' +5 🪙</span>';
    var last = game.i === game.items.length - 1;
    document.getElementById("nextrow").innerHTML = '<button class="btn next" type="button" id="nextBtn">' + (last ? "Finish ⭐" : "Next ➜") + '</button>';
    document.getElementById("nextBtn").onclick = function () { game.i++; renderGame(); };
    refreshCounters();
  }
  function refreshCounters() {
    var c = app.querySelector(".counters"); if (c) c.outerHTML = counters();
  }

  function renderResult() {
    var s = S.get();
    S.finishRound(game.mode);
    var stars = game.firstTry >= 5 ? 3 : game.firstTry >= 3 ? 2 : 1;
    S.addStars(stars);
    A.chimeWin();
    var mode = game.mode;
    app.innerHTML = topbar() + '<section class="card result"><div class="pet">' + pet().svg + '</div>' +
      '<h2>Round complete! 🎉</h2>' +
      '<div class="stars-earned">' + "⭐".repeat(stars) + " +" + stars + (stars === 1 ? " star" : " stars") + '</div>' +
      '<p>You read ' + game.items.length + ' words! Total coins: 🪙 ' + S.get().coins + '</p>' +
      '<div class="row"><button class="btn next" type="button" id="again">Play Again ➜</button>' +
      '<button class="btn soft big" type="button" id="home2">🏠 Home</button></div></section>';
    game = null;
    document.getElementById("again").onclick = function () { startRound(mode); };
    document.getElementById("home2").onclick = renderHome;
  }

  window.RPApp = { home: renderHome, store: S };
  renderHome();
})();
