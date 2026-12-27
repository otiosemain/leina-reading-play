/* Reading Play - local save layer (localStorage key: leina-reading-play-v1).
   Cloud sync (js/sync.js) builds on mergeState() / mergeProgress(), which never lets a
   chosen pet revert to a default or an empty value. Phase 2 extends additively with stories.
   Every local change notifies onChange() listeners so cloud sync can save (debounced). */
(function () {
  var KEY = "leina-reading-play-v1";
  var PETS = ["kitty", "rabbit", "unicorn"];

  function fresh() {
    return { v: 1, selectedPet: null, petUpdatedAt: 0, coins: 0, stars: 0,
             mastered: [], rounds: { listen: 0, spell: 0 }, stories: {}, level: 1, updatedAt: 0 };
  }
  function validPet(p) { return PETS.indexOf(p) !== -1; }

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

  function load() {
    var s = fresh();
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) {
        var o = JSON.parse(raw);
        if (o && typeof o === "object") {
          for (var k in s) if (Object.prototype.hasOwnProperty.call(o, k)) s[k] = o[k];
          if (!validPet(s.selectedPet)) s.selectedPet = null;
          s.coins = Math.max(0, Number(s.coins) || 0);
          s.stars = Math.max(0, Number(s.stars) || 0);
          if (!Array.isArray(s.mastered)) s.mastered = [];
          if (!s.rounds || typeof s.rounds !== "object") s.rounds = { listen: 0, spell: 0 };
          s.stories = cleanStories(o.stories);
        }
      }
    } catch (e) { /* storage blocked: play in memory */ }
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

  /* Additive, zero-penalty merge. Pet: newest explicit choice wins; a set pet is
     never replaced by null/empty and never reverts to a default. */
  function isObj(x) { return !!x && typeof x === "object" && !Array.isArray(x); }
  function num(x) { return Math.max(0, Number(x) || 0); }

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
    out.coins = Math.max(num(local.coins), num(cloud.coins));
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
    out.updatedAt = Math.max(num(local.updatedAt), num(cloud.updatedAt), Date.now());
    return out;
  }

  window.RPStore = {
    KEY: KEY, PETS: PETS,
    get: function () { return state; },
    save: save,
    setPet: function (p) {
      if (!validPet(p)) return;
      state.selectedPet = p; state.petUpdatedAt = Date.now(); save();
    },
    addCoins: function (n) { state.coins += Math.max(0, n | 0); save(); },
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
      state.coins += coinsAdded;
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
    mergeState: mergeState,
    mergeProgress: mergeState,
    /* Apply a merged cloud copy: persist locally WITHOUT bumping updatedAt again and
       WITHOUT notifying change listeners (so it does not echo straight back as a local change). */
    applyMerged: function (merged) {
      if (!isObj(merged)) return state;
      state = merged;
      if (!validPet(state.selectedPet)) state.selectedPet = null;
      state.stories = cleanStories(state.stories);
      try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
      notify("cloud");
      return state;
    },
    applyCloud: function (cloud) { state = mergeState(state, cloud); save(); return state; },
    onChange: function (fn) { if (typeof fn === "function") listeners.push(fn); },
    reload: function () { state = load(); return state; }
  };
})();
