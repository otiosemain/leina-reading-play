/* Reading Play - optional Google sign-in + cloud copy (isolated Firebase app "leina-play").
   Local play never needs this: progress always lives in localStorage ("leina-reading-play-v1").
   The Firebase SDK is lazy-loaded from gstatic ONLY when someone taps "Sign in to save",
   or when this device was signed in before, so signed-out / offline play makes zero
   external requests. Cloud reads/writes touch ONLY users/{uid}/kv/leina-reading-play/v1. */
(function () {
  "use strict";
  var S = window.RPStore;
  var CFG = {
    apiKey: "AIzaSyAufSynGj9GfZfYTGM23cq2ESdKlienaSw",
    authDomain: "keira-study-19aa6.firebaseapp.com",
    databaseURL: "https://keira-study-19aa6-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "keira-study-19aa6",
    storageBucket: "keira-study-19aa6.firebasestorage.app",
    messagingSenderId: "244133783793",
    appId: "1:244133783793:web:0a8e4502cca2877d682150"
  };
  var SDK = "https://www.gstatic.com/firebasejs/13.4.0/";
  var APP_NAME = "leina-play";
  var AUTH_FLAG = "leina-reading-play-auth-v1";
  var PENDING = "leina-reading-play-auth-pending-v1";   /* set right before a redirect sign-in */
  var LAST = "leina-reading-play-synced-v1";
  var CLOUD_SUB = "leina-reading-play/v1";
  var DEBOUNCE = 800;

  var LS = null;
  try { LS = window.localStorage; LS.getItem(AUTH_FLAG); } catch (e) { LS = null; }
  function lsGet(k) { try { return LS ? LS.getItem(k) : null; } catch (e) { return null; } }
  function lsSet(k, v) { try { if (LS) LS.setItem(k, v); } catch (e) {} }
  function lsDel(k) { try { if (LS) LS.removeItem(k); } catch (e) {} }

  var fb = null, loading = null, user = null, signingIn = false, dirty = false, timer = null;
  var lastSynced = Number(lsGet(LAST)) || 0;
  var status = "out";      /* out | busy | on | offline */
  var message = "";
  var uiListeners = [], dataListeners = [];

  function emitUI() { uiListeners.slice().forEach(function (fn) { try { fn(status); } catch (e) {} }); }
  function emitData() { dataListeners.slice().forEach(function (fn) { try { fn(S.get()); } catch (e) {} }); }
  function setStatus(s, msg) { status = s; message = msg || ""; emitUI(); }
  function offlineNow() { return typeof navigator !== "undefined" && navigator.onLine === false; }

  function cloudRef() { return fb.D.ref(fb.db, "users/" + user.uid + "/kv/" + CLOUD_SUB); }

  /* Compare progress ignoring the bookkeeping timestamp. */
  function sameProgress(a, b) {
    function strip(x) { var o = {}; Object.keys(x || {}).forEach(function (k) { if (k !== "updatedAt") o[k] = x[k]; }); return JSON.stringify(o, Object.keys(o).sort()); }
    return strip(a) === strip(b);
  }

  /* Pull cloud copy, merge losslessly into local, persist, re-render, push back if cloud is behind. */
  function pullAndMerge() {
    if (!fb || !user) return Promise.resolve();
    setStatus("busy");
    return fb.D.get(cloudRef()).then(function (snap) {
      var cloud = snap.exists() ? snap.val() : null;
      if (typeof cloud === "string") { try { cloud = JSON.parse(cloud); } catch (e) { cloud = null; } }
      if (cloud && typeof cloud === "object" && cloud.v && typeof cloud.v === "object") cloud = cloud.v; /* tolerate {v:{...}} wrapper */
      var before = S.get();
      var merged = S.mergeProgress(before, cloud && typeof cloud === "object" ? cloud : {});
      var localChanged = !sameProgress(before, merged) || before.selectedPet !== merged.selectedPet;
      S.applyMerged(merged);
      if (localChanged) emitData();
      var needPush = !cloud || !sameProgress(cloud, merged);
      var w = needPush ? fb.D.set(cloudRef(), merged) : Promise.resolve();
      return w.then(function () {
        dirty = false;
        lastSynced = Date.now(); lsSet(LAST, String(lastSynced));
        setStatus("on");
      });
    }).catch(function () { setStatus("offline"); });
  }

  function flush() {
    clearTimeout(timer); timer = null;
    if (!fb || !user || !dirty) return Promise.resolve();
    if (offlineNow()) { setStatus("offline"); return Promise.resolve(); }
    dirty = false;
    var snapshot = JSON.parse(JSON.stringify(S.get()));
    return fb.D.set(cloudRef(), snapshot).then(function () {
      lastSynced = Date.now(); lsSet(LAST, String(lastSynced));
      setStatus("on");
    }).catch(function () { dirty = true; setStatus("offline"); });
  }
  function schedule() {
    if (!user) return;
    dirty = true;
    clearTimeout(timer);
    timer = setTimeout(flush, DEBOUNCE);
  }
  S.onChange(function (reason) { if (reason === "local") schedule(); });
  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden") flush(); });
  window.addEventListener("pagehide", function () { flush(); });
  window.addEventListener("online", function () { if (user) { if (status === "offline") pullAndMerge(); else flush(); } });
  window.addEventListener("offline", function () { if (user || status === "busy") setStatus("offline"); });

  function loadFirebase() {
    if (loading) return loading;
    loading = Promise.all([
      import(SDK + "firebase-app.js"),
      import(SDK + "firebase-auth.js"),
      import(SDK + "firebase-database.js")
    ]).then(function (m) {
      var A = m[0], AU = m[1], D = m[2];
      var app = A.getApps().filter(function (a) { return a.name === APP_NAME; })[0] || A.initializeApp(CFG, APP_NAME);
      var auth = AU.getAuth(app);
      fb = { AU: AU, D: D, app: app, auth: auth, db: D.getDatabase(app) };
      return AU.getRedirectResult(auth).catch(function () { return null; }).then(function () {
        lsDel(PENDING);
        AU.onAuthStateChanged(auth, function (u) {
          user = u || null;
          if (user) {
            lsSet(AUTH_FLAG, "1");
            pullAndMerge();
          } else {
            if (lsGet(AUTH_FLAG) === "1") lsDel(AUTH_FLAG);
            if (!signingIn) setStatus("out");
          }
        });
        return fb;
      });
    });
    loading.catch(function () { loading = null; });
    return loading;
  }

  function signIn() {
    if (user) return Promise.resolve();
    if (offlineNow()) { setStatus("offline", "signin"); return Promise.resolve(); }
    signingIn = true;
    setStatus("busy");
    return loadFirebase().then(function () {
      var p = new fb.AU.GoogleAuthProvider();
      p.setCustomParameters({ prompt: "select_account" });
      return fb.AU.signInWithPopup(fb.auth, p).catch(function (e) {
        var c = (e && e.code) || "";
        if (/popup-blocked|operation-not-supported-in-this-environment|web-storage-unsupported/.test(c)) {
          lsSet(PENDING, "1");
          return fb.AU.signInWithRedirect(fb.auth, p);
        }
        if (/popup-closed-by-user|cancelled-popup-request|user-cancelled/.test(c)) { setStatus("out"); return; }
        throw e;
      });
    }).catch(function () {
      lsDel(PENDING);
      setStatus(offlineNow() ? "offline" : "offline", "signin");
    }).then(function () {
      signingIn = false;
      if (!user && status === "busy") setStatus("out");
    });
  }

  function signOut() {
    var done = flush();
    lsDel(AUTH_FLAG); lsDel(PENDING);
    return done.then(function () {
      if (fb && user) return fb.AU.signOut(fb.auth).catch(function () {});
    }).then(function () {
      user = null;
      setStatus("out");
      /* local "leina-reading-play-v1" progress stays exactly as it is on this device */
    });
  }

  function syncNow() {
    if (!user) return Promise.resolve();
    dirty = true;
    return pullAndMerge();
  }

  function label() {
    if (!user) return "";
    var n = (user.displayName || "").trim().split(/\s+/)[0] || "";
    if (!n && user.email) n = String(user.email).split("@")[0];
    return n.slice(0, 14);
  }

  window.RPSync = {
    status: function () { return status; },
    message: function () { return message; },
    user: function () { return user; },
    label: label,
    lastSynced: function () { return lastSynced; },
    signedIn: function () { return !!user; },
    /* This device was signed in before (auth flag kept even if the SDK could not load offline). */
    remembered: function () { return lsGet(AUTH_FLAG) === "1"; },
    signIn: signIn,
    signOut: signOut,
    syncNow: syncNow,
    flush: flush,
    mergeProgress: function (a, b) { return S.mergeProgress(a, b); },
    onUI: function (fn) { if (typeof fn === "function") uiListeners.push(fn); },
    onData: function (fn) { if (typeof fn === "function") dataListeners.push(fn); },
    APP_NAME: APP_NAME,
    CLOUD_PATH: "users/{uid}/kv/" + CLOUD_SUB
  };

  /* Test-only hooks (used by tests/step3-sync-check.js with ?synctest=1). They never
     contact Firebase: they only drive the UI states and the merge path. */
  window.RPSync._test = {
    setSignedIn: function (fakeUser, cloud) {
      user = fakeUser || { displayName: "", email: "" };
      lsSet(AUTH_FLAG, "1");
      if (cloud) {
        var before = S.get();
        var merged = S.mergeProgress(before, cloud);
        var changed = !sameProgress(before, merged) || before.selectedPet !== merged.selectedPet;
        S.applyMerged(merged);
        if (changed) emitData();
      }
      lastSynced = Date.now(); lsSet(LAST, String(lastSynced));
      setStatus("on");
    },
    setStatus: function (s) { setStatus(s); },
    isLoaded: function () { return !!fb || !!loading; }
  };

  /* Boot: only touch the network for a returning signed-in user or a redirect return. */
  if (LS && (lsGet(AUTH_FLAG) === "1" || lsGet(PENDING) === "1")) {
    setStatus("busy");
    loadFirebase().catch(function () { setStatus("offline"); });
  }
})();
