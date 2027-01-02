/* Reading Play - local save layer (localStorage key: leina-reading-play-v1).
   Cloud sync (js/sync.js) builds on mergeState() / mergeProgress(), which never lets a
   chosen pet revert to a default or an empty value. Phase 2 extends additively with stories.
   Phase 3 extends additively with the Pet & Blind Box Shop (unlocked colours/accessories,
   equipped colour/accessory, blind boxes opened, coins earned/spent).
   Every local change notifies onChange() listeners so cloud sync can save (debounced). */
(function () {
  var KEY = "leina-reading-play-v1";
  var PETS = ["kitty", "rabbit", "unicorn", "piggy"];
  var VALID_PETS = PETS;
  var COLORS = ["classic", "strawberry", "lavender", "mint", "buttercup", "sky", "peachy"];
  var ACCESSORIES = ["bow", "crown", "starglasses", "flower", "heartshades", "halo"];
  var BOX_PRICE = 25, ITEM_PRICE = 20, ALL_DONE_STARS = 3;

  function fresh() {
    return { v: 1, selectedPet: null, petUpdatedAt: 0, coins: 0, stars: 0,
             mastered: [], rounds: { listen: 0, spell: 0 }, stories: {}, level: 1, updatedAt: 0,
             unlockedColors: ["classic"], unlockedAccessories: [],
             equippedColor: "classic", colorUpdatedAt: 0,
             equippedAccessory: "none", accessoryUpdatedAt: 0,
             blindBoxesOpened: 0, coinsSpent: 0, coinsEarned: 0,
             selectedLevel: 1, levelUpdatedAt: 0 };
  }
  function validPet(p) { return VALID_PETS.indexOf(p) !== -1; }
  function isObj(x) { return !!x && typeof x === "object" && !Array.isArray(x); }
  function num(x) { return Math.max(0, Number(x) || 0); }

  function cleanStories(obj) {
    var out = {};
    if (!obj || typeof obj !== "object" || Array.isArray(obj)) return out;
    Object.keys(obj).forEach(function (id) {
      var v = obj[id];
      if (v && typeof v === "object") {
        out[id] = {};
        for (var f in v) if (Object.prototype.hasOwnProperty.call(v, f)) out[id][f] = v[f];
        out[id].done = Math.max(0, Number(v.done) || 0);
        out[id].stars = Math.max(0, Number(v.stars) || 0);
        if (v.lastAt !== undefined) out[id].lastAt = Math.max(0, Number(v.lastAt) || 0);
      }
    });
    return out;
  }

  function unionList(a, b, allowed, base) {
    var out = (base || []).slice(), seen = {};
    out.forEach(function (x) { seen[x] = 1; });
    [a, b].forEach(function (arr) {
      if (!Array.isArray(arr)) return;
      arr.forEach(function (x) {
        if (typeof x === "string" && !seen[x] && (!allowed || allowed.indexOf(x) !== -1)) { seen[x] = 1; out.push(x); }
      });
    });
    /* keep unknown future ids too (lossless) */
    [a, b].forEach(function (arr) {
      if (!Array.isArray(arr)) return;
      arr.forEach(function (x) { if (typeof x === "string" && !seen[x]) { seen[x] = 1; out.push(x); } });
    });
    return out;
  }

  /* Coins model: coinsEarned and coinsSpent only ever grow; coins = coinsEarned - coinsSpent.
     Older saves (no coinsEarned) migrate as coinsEarned = coins + coinsSpent. Taking the max
     with coins + coinsSpent also picks up coins earned by an older app version that only
     knows the "coins" field. */
  function earnedOf(x) {
    if (!isObj(x)) return 0;
    return Math.max(num(x.coinsEarned), num(x.coins) + num(x.coinsSpent));
  }
  function normalizeCoins(s) {
    s.coinsSpent = num(s.coinsSpent);
    s.coinsEarned = earnedOf(s);
    s.coins = Math.max(0, s.coinsEarned - s.coinsSpent);
  }
  function normalizeShop(s) {
    s.unlockedColors = unionList(s.unlockedColors, [], COLORS, ["classic"]);
    s.unlockedAccessories = unionList(s.unlockedAccessories, [], ACCESSORIES, []);
    /* an equipped item is, by definition, owned */
    if (COLORS.indexOf(s.equippedColor) !== -1 && s.unlockedColors.indexOf(s.equippedColor) === -1) s.unlockedColors.push(s.equippedColor);
    if (ACCESSORIES.indexOf(s.equippedAccessory) !== -1 && s.unlockedAccessories.indexOf(s.equippedAccessory) === -1) s.unlockedAccessories.push(s.equippedAccessory);
    if (typeof s.equippedColor !== "string" || COLORS.indexOf(s.equippedColor) === -1) s.equippedColor = "classic";
    if (s.unlockedColors.indexOf(s.equippedColor) === -1) s.equippedColor = "classic";
    if (typeof s.equippedAccessory !== "string" || (s.equippedAccessory !== "none" && s.unlockedAccessories.indexOf(s.equippedAccessory) === -1)) s.equippedAccessory = "none";
    s.colorUpdatedAt = num(s.colorUpdatedAt);
    s.accessoryUpdatedAt = num(s.accessoryUpdatedAt);
    s.blindBoxesOpened = num(s.blindBoxesOpened);
    normalizeCoins(s);
  }

  /* Level 2: selectedLevel (1 or 2) is the level chip she last tapped; newest explicit tap wins.
     Missing/invalid values fall back to 1. The older "level" field is left untouched. */
  function validLevel(n) { n = Number(n); return n === 1 || n === 2; }
  function normalizeLevel(s) {
    if (!validLevel(s.selectedLevel)) s.selectedLevel = 1;
    s.selectedLevel = Number(s.selectedLevel);
    s.levelUpdatedAt = num(s.levelUpdatedAt);
  }

  function load() {
    var s = fresh();
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) {
        var o = JSON.parse(raw);
        if (o && typeof o === "object") {
          for (var k in s) if (Object.prototype.hasOwnProperty.call(o, k)) s[k] = o[k];
          for (var k2 in o) if (Object.prototype.hasOwnProperty.call(o, k2) && !Object.prototype.hasOwnProperty.call(s, k2)) s[k2] = o[k2];
          if (!validPet(s.selectedPet)) s.selectedPet = null;
          s.coins = Math.max(0, Number(s.coins) || 0);
          s.stars = Math.max(0, Number(s.stars) || 0);
          if (!Array.isArray(s.mastered)) s.mastered = [];
          if (!s.rounds || typeof s.rounds !== "object") s.rounds = { listen: 0, spell: 0 };
          s.stories = cleanStories(o.stories);
          normalizeShop(s);
        }
      }
    } catch (e) { /* storage blocked: play in memory */ }
    normalizeShop(s);
    normalizeLevel(s);
    return s;
  }

  var state = load();
  var listeners = [];
  function notify(reason) {
    listeners.slice().forEach(function (fn) { try { fn(reason, state); } catch (e) {} });
  }

  function save() {
    state.updatedAt = Date.now();
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
    notify("local");
  }

  /* Newest explicit choice wins; ties keep local. */
  function newerChoice(lv, lt, cv, ct, valid, dflt) {
    var lok = valid(lv), cok = valid(cv);
    if (lok && cok) return ct > lt ? { v: cv, t: ct } : { v: lv, t: Math.max(lt, ct) };
    if (lok) return { v: lv, t: lt };
    if (cok) return { v: cv, t: ct };
    return { v: dflt, t: 0 };
  }

  /* Additive, zero-penalty merge. Pet: newest explicit choice wins; a set pet is
     never replaced by null/empty and never reverts to a default. */
  function mergeMastered(a, b) {
    a = a == null ? [] : a; b = b == null ? [] : b;
    if (Array.isArray(a) && Array.isArray(b)) {
      var seen = {}, out = [];
      a.concat(b).forEach(function (w) { if (w != null && !seen[w]) { seen[w] = 1; out.push(w); } });
      return out;
    }
    /* count maps (or mixed): union of keys, Math.max per word count */
    function toMap(x) {
      var m = {};
      if (Array.isArray(x)) x.forEach(function (w) { if (w != null) m[w] = Math.max(m[w] || 0, 1); });
      else if (isObj(x)) Object.keys(x).forEach(function (w) { m[w] = Math.max(m[w] || 0, num(x[w])); });
      return m;
    }
    var ma = toMap(a), mb = toMap(b), mo = {};
    Object.keys(ma).concat(Object.keys(mb)).forEach(function (w) { mo[w] = Math.max(ma[w] || 0, mb[w] || 0); });
    return mo;
  }

  function mergeState(local, cloud) {
    var out = fresh(), k;
    local = isObj(local) ? local : fresh(); cloud = isObj(cloud) ? cloud : {};
    /* keep unknown/extra fields (lossless): cloud first, then local wins on conflicts */
    for (k in cloud) if (Object.prototype.hasOwnProperty.call(cloud, k) && cloud[k] !== undefined) out[k] = cloud[k];
    for (k in local) if (Object.prototype.hasOwnProperty.call(local, k) && local[k] !== undefined) out[k] = local[k];
    out.v = 1;
    out.stars = Math.max(num(local.stars), num(cloud.stars));
    out.mastered = mergeMastered(local.mastered, cloud.mastered);
    var lr = isObj(local.rounds) ? local.rounds : {}, cr = isObj(cloud.rounds) ? cloud.rounds : {}, ro = {};
    Object.keys(lr).concat(Object.keys(cr)).forEach(function (m) { ro[m] = Math.max(num(lr[m]), num(cr[m])); });
    if (ro.listen === undefined) ro.listen = 0;
    if (ro.spell === undefined) ro.spell = 0;
    out.rounds = ro;
    var ls = isObj(local.stories) ? local.stories : {}, cs = isObj(cloud.stories) ? cloud.stories : {}, ms = {};
    Object.keys(ls).concat(Object.keys(cs)).forEach(function (id) {
      if (ms[id]) return;
      var a = isObj(ls[id]) ? ls[id] : {}, b = isObj(cs[id]) ? cs[id] : {}, o = {};
      for (var f in b) if (Object.prototype.hasOwnProperty.call(b, f)) o[f] = b[f];
      for (var g in a) if (Object.prototype.hasOwnProperty.call(a, g)) o[g] = a[g];
      o.done = Math.max(num(a.done), num(b.done));
      o.stars = Math.max(num(a.stars), num(b.stars));
      if (a.lastAt !== undefined || b.lastAt !== undefined) o.lastAt = Math.max(num(a.lastAt), num(b.lastAt));
      ms[id] = o;
    });
    out.stories = ms;
    var lp = validPet(local.selectedPet) ? local.selectedPet : null;
    var cp = validPet(cloud.selectedPet) ? cloud.selectedPet : null;
    var lt = num(local.petUpdatedAt), ct = num(cloud.petUpdatedAt);
    if (lp && cp) {
      out.selectedPet = ct > lt ? cp : lp;          /* tie keeps the local choice */
      out.petUpdatedAt = Math.max(lt, ct);
    } else if (lp || cp) {
      out.selectedPet = lp || cp;                  /* a real choice is never replaced by empty */
      out.petUpdatedAt = lp ? lt : ct;
    } else { out.selectedPet = null; out.petUpdatedAt = 0; }
    var ll = num(local.level), cl = num(cloud.level);
    if (ll || cl) out.level = Math.max(ll, cl, 1);

    /* Phase 3 shop: unlocks are unions (never lost), counters are monotonic maxima,
       coins = max(earned) - max(spent) so spending on one device is never undone. */
    out.unlockedColors = unionList(local.unlockedColors, cloud.unlockedColors, COLORS, ["classic"]);
    out.unlockedAccessories = unionList(local.unlockedAccessories, cloud.unlockedAccessories, ACCESSORIES, []);
    out.coinsEarned = Math.max(earnedOf(local), earnedOf(cloud));
    out.coinsSpent = Math.max(num(local.coinsSpent), num(cloud.coinsSpent));
    out.coins = Math.max(0, out.coinsEarned - out.coinsSpent);
    out.blindBoxesOpened = Math.max(num(local.blindBoxesOpened), num(cloud.blindBoxesOpened));
    var col = newerChoice(local.equippedColor, num(local.colorUpdatedAt), cloud.equippedColor, num(cloud.colorUpdatedAt),
      function (c) { return typeof c === "string" && COLORS.indexOf(c) !== -1; }, "classic");
    out.equippedColor = col.v; out.colorUpdatedAt = col.t;
    var acc = newerChoice(local.equippedAccessory, num(local.accessoryUpdatedAt), cloud.equippedAccessory, num(cloud.accessoryUpdatedAt),
      function (c) { return typeof c === "string" && (c === "none" || ACCESSORIES.indexOf(c) !== -1); }, "none");
    out.equippedAccessory = acc.v; out.accessoryUpdatedAt = acc.t;
    normalizeShop(out);
    var lvl = newerChoice(local.selectedLevel, num(local.levelUpdatedAt), cloud.selectedLevel, num(cloud.levelUpdatedAt), validLevel, 1);
    out.selectedLevel = Number(lvl.v); out.levelUpdatedAt = lvl.t;

    out.updatedAt = Math.max(num(local.updatedAt), num(cloud.updatedAt), Date.now());
    return out;
  }

  function earn(n) {
    n = Math.max(0, n | 0);
    normalizeCoins(state);
    state.coinsEarned += n;
    state.coins = Math.max(0, state.coinsEarned - state.coinsSpent);
  }
  function spend(n) {
    normalizeCoins(state);
    if (state.coins < n) return false;
    state.coinsSpent += n;
    state.coins = Math.max(0, state.coinsEarned - state.coinsSpent);
    return true;
  }
  function lockedPool() {
    var pool = [];
    COLORS.forEach(function (c) { if (state.unlockedColors.indexOf(c) === -1) pool.push({ kind: "color", id: c }); });
    ACCESSORIES.forEach(function (a) { if (state.unlockedAccessories.indexOf(a) === -1) pool.push({ kind: "accessory", id: a }); });
    return pool;
  }

  window.RPStore = {
    KEY: KEY, PETS: PETS, VALID_PETS: VALID_PETS, COLORS: COLORS, ACCESSORIES: ACCESSORIES,
    BOX_PRICE: BOX_PRICE, ITEM_PRICE: ITEM_PRICE,
    get: function () { return state; },
    save: save,
    setPet: function (p) {
      if (!validPet(p)) return;
      state.selectedPet = p; state.petUpdatedAt = Date.now(); save();
    },
    addCoins: function (n) { earn(n); save(); },
    addStars: function (n) { state.stars += Math.max(0, n | 0); save(); },
    master: function (id) { if (state.mastered.indexOf(id) === -1) state.mastered.push(id); save(); },
    finishRound: function (mode) { state.rounds[mode] = (state.rounds[mode] || 0) + 1; save(); },
    getStory: function (id) {
      return (state.stories && state.stories[id]) ? state.stories[id] : { done: 0, stars: 0 };
    },
    finishStory: function (id, firstCoins, firstStars, replayCoins) {
      if (!state.stories || typeof state.stories !== "object") state.stories = {};
      var prev = state.stories[id] || { done: 0, stars: 0 };
      var isFirst = prev.done === 0;
      var coinsAdded = isFirst ? (firstCoins || 15) : (replayCoins || 5);
      var starsAdded = isFirst ? (firstStars || 2) : 0;
      earn(coinsAdded);
      state.stars += starsAdded;
      state.stories[id] = {
        done: prev.done + 1,
        stars: Math.max(prev.stars, firstStars || 2),
        lastAt: Date.now()
      };
      save();
      return { isFirst: isFirst, coinsAdded: coinsAdded, starsAdded: starsAdded, done: state.stories[id].done };
    },
    setLevel: function (l) { state.level = l; save(); },
    getSelectedLevel: function () { return validLevel(state.selectedLevel) ? Number(state.selectedLevel) : 1; },
    setSelectedLevel: function (l) {
      if (!validLevel(l)) return;
      state.selectedLevel = Number(l); state.levelUpdatedAt = Date.now(); save();
    },

    /* ---- Phase 3 shop ---- */
    lockedItems: lockedPool,
    equipColor: function (c) {
      if (COLORS.indexOf(c) === -1 || state.unlockedColors.indexOf(c) === -1) return false;
      state.equippedColor = c; state.colorUpdatedAt = Date.now(); save(); return true;
    },
    equipAccessory: function (a) {
      if (a !== "none" && (ACCESSORIES.indexOf(a) === -1 || state.unlockedAccessories.indexOf(a) === -1)) return false;
      state.equippedAccessory = a; state.accessoryUpdatedAt = Date.now(); save(); return true;
    },
    /* Buy a locked colour/accessory directly for ITEM_PRICE coins. */
    buyItem: function (kind, id) {
      var list = kind === "color" ? state.unlockedColors : state.unlockedAccessories;
      var allowed = kind === "color" ? COLORS : ACCESSORIES;
      if (allowed.indexOf(id) === -1) return { ok: false, reason: "unknown" };
      if (list.indexOf(id) !== -1) return { ok: false, reason: "owned" };
      if (!spend(ITEM_PRICE)) return { ok: false, reason: "coins", need: ITEM_PRICE - state.coins };
      list.push(id); save();
      return { ok: true, kind: kind, id: id };
    },
    /* Mystery Blind Box: costs BOX_PRICE, always gives a NEW locked item.
       When everything is collected it costs nothing and gives bonus stars instead. */
    openBlindBox: function (rand) {
      normalizeShop(state);
      var pool = lockedPool();
      if (!pool.length) {
        state.stars += ALL_DONE_STARS;
        state.blindBoxesOpened += 1;
        save();
        return { ok: true, allDone: true, starsAdded: ALL_DONE_STARS };
      }
      if (state.coins < BOX_PRICE) return { ok: false, reason: "coins", need: BOX_PRICE - state.coins };
      spend(BOX_PRICE);
      var pick = pool[Math.floor((typeof rand === "number" ? rand : Math.random()) * pool.length) % pool.length];
      (pick.kind === "color" ? state.unlockedColors : state.unlockedAccessories).push(pick.id);
      state.blindBoxesOpened += 1;
      save();
      return { ok: true, kind: pick.kind, id: pick.id };
    },

    mergeState: mergeState,
    mergeProgress: mergeState,
    /* Apply a merged cloud copy: persist locally WITHOUT bumping updatedAt again and
       WITHOUT notifying change listeners (so it does not echo straight back as a local change). */
    applyMerged: function (merged) {
      if (!isObj(merged)) return state;
      state = merged;
      if (!validPet(state.selectedPet)) state.selectedPet = null;
      state.stories = cleanStories(state.stories);
      normalizeShop(state);
      normalizeLevel(state);
      try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
      notify("cloud");
      return state;
    },
    applyCloud: function (cloud) { state = mergeState(state, cloud); save(); return state; },
    onChange: function (fn) { if (typeof fn === "function") listeners.push(fn); },
    reload: function () { state = load(); return state; }
  };
})();
