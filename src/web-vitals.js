import { getCLS, getFID, getLCP, getTTFB, getFCP } from "web-vitals";

const KEY = "ga:user";

function getClientId() {
  const fallback = `${Math.random()}.${Math.random()}`;
  if (typeof window === "undefined") {
    return fallback;
  }

  try {
    const existing = window.localStorage.getItem(KEY);
    if (existing) {
      return existing;
    }
    window.localStorage.setItem(KEY, fallback);
    return fallback;
  } catch {
    return fallback;
  }
}

function onError(err) {
  console.error("[Gatsby_plugin_web_vitals]", err); // eslint-disable-line no-console
}

function onDebug(label, payload) {
  console.log(label, payload); // eslint-disable-line no-console
}

function encode(obj) {
  let str = "https://www.google-analytics.com/collect?v=1";
  for (const k in obj) {
    if (obj[k] !== undefined && obj[k] !== null && obj[k] !== "") {
      str += `&${k}=${encodeURIComponent(obj[k])}`;
    }
  }
  return str;
}

function sendToAnalytics(metric, options) {
  const { name, delta, id, entries } = metric;

  if (!options.metrics.includes(name)) {
    return;
  }

  const opts = {
    ec: options.eventCategory,
    ea: name,
    el: id,
    // Google Analytics metrics must be integers, so the value is rounded.
    ev: Math.round(name === "CLS" ? delta * 1000 : delta),
    dl: window.location.href,
    dp: window.location.pathname,
    ni: true,
  };

  // Calculate the request time by subtracting from TTFB
  // everything that happened prior to the request starting.
  if (name === "TTFB" && entries && entries[0] && entries[0].requestStart) {
    opts.ev = Math.round(delta - entries[0].requestStart);
  }

  const obj = {
    t: "event",
    tid: options.trackingId,
    cid: getClientId(),
    ...opts,
    z: Date.now(),
  };
  const url = encode(obj);

  if (options.debug) {
    onDebug(name, JSON.stringify(obj, null, 2));
    onDebug(`${name} URL`, url);
  }

  if (navigator.sendBeacon) {
    navigator.sendBeacon(url, null);
  } else {
    fetch(url, { method: "POST", keepalive: true }).catch(onError);
  }
}

export async function webVitals({ options }) {
  try {
    getFID((metric) => sendToAnalytics(metric, options));
    getTTFB((metric) => sendToAnalytics(metric, options));
    getLCP((metric) => sendToAnalytics(metric, options));
    getCLS((metric) => sendToAnalytics(metric, options));
    getFCP((metric) => sendToAnalytics(metric, options));
  } catch (err) {
    onError(err);
  }
}
