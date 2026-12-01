/**
 * Anthology Provider: diziyou
 * Built from src/diziyou/index.js
 * Build: v1.8.45 (anthology build system)
 */
var __getOwnPropNames = Object.getOwnPropertyNames;
var __commonJS = (cb, mod) => function __require() {
  try {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  } catch (e) {
    throw mod = 0, e;
  }
};
var __async = (__this, __arguments, generator) => {
  return new Promise((resolve, reject) => {
    var fulfilled = (value) => {
      try {
        step(generator.next(value));
      } catch (e) {
        reject(e);
      }
    };
    var rejected = (value) => {
      try {
        step(generator.throw(value));
      } catch (e) {
        reject(e);
      }
    };
    var step = (x) => x.done ? resolve(x.value) : Promise.resolve(x.value).then(fulfilled, rejected);
    step((generator = generator.apply(__this, __arguments)).next());
  });
};

// src/shared/quality.js
var require_quality = __commonJS({
  "src/shared/quality.js"(exports2, module2) {
    function getQualityScore(s) {
      if (!s) return 0;
      if (!s.url) return 1;
      var q = ((s.quality || "") + " " + (s.title || "") + " " + (s.name || "")).toLowerCase();
      var score = 0;
      if (/\b(4k|2160p?|uhd)\b/.test(q)) score = 2160;
      else if (/\b(2k|1440p?|qhd)\b/.test(q)) score = 1440;
      else if (/\b(1080p?|fhd)\b/.test(q)) score = 1080;
      else if (/\b(720p?|hd)\b/.test(q)) score = 720;
      else if (/\b(540p?)\b/.test(q)) score = 540;
      else if (/\b(480p?|sd)\b/.test(q)) score = 480;
      else if (/\b(360p?)\b/.test(q)) score = 360;
      else if (/\b(240p?)\b/.test(q)) score = 240;
      if (score === 0 && s.title) {
        var text = s.title.toLowerCase();
        if (/\b(4k|2160p|uhd)\b/.test(text)) score = 2160;
        else if (/\b(2k|1440p|qhd)\b/.test(text)) score = 1440;
        else if (/\b(1080p|fhd)\b/.test(text)) score = 1080;
        else if (/\b(720p|hd)\b/.test(text)) score = 720;
        else if (/\b(480p|sd)\b/.test(text)) score = 480;
        else if (/\b(360p)\b/.test(text)) score = 360;
        else if (/\b(240p)\b/.test(text)) score = 240;
      }
      if (score === 0 && s.url) {
        var u = s.url.toLowerCase();
        if (/[\/_.-](2160p?|4k)[\/_.-]/.test(u)) score = 2160;
        else if (/[\/_.-](1440p?|2k)[\/_.-]/.test(u)) score = 1440;
        else if (/[\/_.-](1080p?|fhd)[\/_.-]/.test(u)) score = 1080;
        else if (/[\/_.-](720p?|hd)[\/_.-]/.test(u)) score = 720;
        else if (/[\/_.-](480p?|sd)[\/_.-]/.test(u)) score = 480;
        else if (/[\/_.-](360p?)[\/_.-]/.test(u)) score = 360;
      }
      var isDirectMp4 = s.format === "mp4" || s.type === "mp4" || !s.isHls && s.url && (s.url.endsWith(".mp4") || s.url.includes(".mp4?"));
      if (isDirectMp4 && score > 0) score += 1;
      return score;
    }
    function sortStreamsByQuality2(streams) {
      if (!Array.isArray(streams) || streams.length === 0) return streams;
      return streams.slice().sort(function(a, b) {
        return getQualityScore(b) - getQualityScore(a);
      });
    }
    module2.exports = {
      getQualityScore,
      sortStreamsByQuality: sortStreamsByQuality2
    };
  }
});

// src/shared/config.js
var require_config = __commonJS({
  "src/shared/config.js"(exports2, module2) {
    var CONFIG_URL = "https://raw.githubusercontent.com/falsisdev/anthology/main/config.json";
    var CONFIG_TTL_MS = 10 * 60 * 1e3;
    var _cfg = null;
    var _cfgTime = 0;
    var _cfgInFlight = null;
    function _cfgLocalRead() {
      try {
        if (typeof require === "undefined") return null;
        var fs = require("fs");
        var path = require("path");
        if (!fs || !path || typeof fs.existsSync !== "function") return null;
        var dir = typeof __dirname !== "undefined" ? __dirname : "";
        var candidates = [
          path.resolve(dir, "..", "config.json"),
          // providers/<name>.js
          path.resolve(dir, "..", "..", "config.json"),
          // src/<name>/index.js
          path.resolve(dir, "config.json")
        ];
        for (var i = 0; i < candidates.length; i++) {
          if (fs.existsSync(candidates[i])) {
            return JSON.parse(fs.readFileSync(candidates[i], "utf8"));
          }
        }
      } catch (e) {
        return null;
      }
      return null;
    }
    function _cfgFetch() {
      var sig;
      try {
        if (typeof AbortSignal !== "undefined" && typeof AbortSignal.timeout === "function") {
          sig = AbortSignal.timeout(1500);
        } else if (typeof AbortController !== "undefined") {
          var ctrl = new AbortController();
          setTimeout(function() {
            try {
              ctrl.abort();
            } catch (e) {
            }
          }, 1500);
          sig = ctrl.signal;
        }
      } catch (e) {
      }
      return fetch(CONFIG_URL, {
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36",
          "Accept": "application/json"
        },
        signal: sig
      }).then(function(res) {
        if (!res || !res.ok) throw new Error("config.json " + (res && res.status));
        if (typeof res.json === "function") return res.json();
        return res.text().then(function(t) {
          return JSON.parse(t);
        });
      });
    }
    function loadConfig2() {
      var now = Date.now();
      if (_cfg && now - _cfgTime < CONFIG_TTL_MS) return Promise.resolve(_cfg);
      if (_cfgInFlight) return _cfgInFlight;
      var local = _cfgLocalRead();
      if (local && typeof local === "object") {
        _cfg = local;
        _cfgTime = now;
        return Promise.resolve(_cfg);
      }
      _cfgInFlight = _cfgFetch().then(function(c) {
        _cfg = c && typeof c === "object" ? c : {};
        _cfgTime = Date.now();
        _cfgInFlight = null;
        return _cfg;
      }).catch(function() {
        _cfg = _cfg || null;
        _cfgTime = Date.now();
        _cfgInFlight = null;
        return _cfg;
      });
      return _cfgInFlight;
    }
    function val2(pathStr) {
      if (!_cfg || !pathStr) return void 0;
      var parts = String(pathStr).split(".");
      var cur = _cfg;
      for (var i = 0; i < parts.length; i++) {
        if (cur == null || typeof cur !== "object") return void 0;
        cur = cur[parts[i]];
      }
      return cur;
    }
    function wrapAll2(obj, pre) {
      var out = {};
      for (var k in obj) {
        if (Object.prototype.hasOwnProperty.call(obj, k)) {
          if (typeof obj[k] === "function") {
            (function(name, fn) {
              out[name] = function() {
                var self = this;
                var args = arguments;
                var chain = pre ? pre() : Promise.resolve();
                return chain.then(function() {
                  return fn.apply(self, args);
                });
              };
            })(k, obj[k]);
          } else {
            out[k] = obj[k];
          }
        }
      }
      return out;
    }
    if (typeof module2 !== "undefined" && module2.exports) {
      module2.exports = { loadConfig: loadConfig2, val: val2, wrapAll: wrapAll2 };
    }
  }
});

// src/diziyou/index.js
var { sortStreamsByQuality } = require_quality();
var { loadConfig, val, wrapAll } = require_config();
var _cfgReady = null;
function cfgReady() {
  if (!_cfgReady) {
    _cfgReady = loadConfig().then(function() {
      var v;
      v = val("urls.series.diziyou.base");
      if (v && String(v).indexOf("diziyou.one") === -1) BASE_URL = String(v).replace(/\/+$/, "");
      v = val("urls.series.diziyou.storage");
      if (v) STORAGE_URL = String(v).replace(/\/+$/, "");
      if (WORKING_HEADERS) WORKING_HEADERS.Referer = BASE_URL + "/";
    });
  }
  return _cfgReady;
}
var cheerio = require("cheerio-without-node-native");
var BASE_URL = "https://diziyou.net";
var STORAGE_URL = "https://storage.diziyou.one";
var TMDB_API_KEY = "500330721680edb6d5f7f12ba7cd9023";
var WORKING_HEADERS = {
  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML like Gecko) Chrome/120.0.0.0 Safari/537.36",
  "Referer": BASE_URL + "/",
  "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8"
};
function resolveTmdbInfo(id, mediaType) {
  return __async(this, null, function* () {
    try {
      let cleanId = String(id || "").trim();
      if (cleanId.includes(":")) cleanId = cleanId.split(":")[0];
      let numericId = null;
      let title = "";
      let origTitle = "";
      if (cleanId.startsWith("tt")) {
        const findRes = yield fetch(`https://api.themoviedb.org/3/find/${cleanId}?api_key=${TMDB_API_KEY}&external_source=imdb_id`);
        if (findRes.ok) {
          const fData = yield findRes.json();
          const item = fData.tv_results && fData.tv_results[0];
          if (item) {
            numericId = item.id;
            title = item.name || "";
            origTitle = item.original_name || "";
          }
        }
      } else {
        numericId = cleanId;
      }
      if (numericId && (!title || !origTitle)) {
        const tRes = yield fetch(`https://api.themoviedb.org/3/tv/${numericId}?api_key=${TMDB_API_KEY}&language=tr-TR`);
        if (tRes.ok) {
          const tData = yield tRes.json();
          title = tData.name || title;
          origTitle = tData.original_name || origTitle;
        }
      }
      return { title, origTitle, numericId };
    } catch (e) {
      return { title: "", origTitle: "", numericId: id };
    }
  });
}
function getStreams(tmdbId, mediaType, seasonNum, episodeNum) {
  return __async(this, null, function* () {
    try {
      const info = yield resolveTmdbInfo(tmdbId, mediaType);
      const trTitle = (info.title || "").trim();
      const orgTitle = (info.origTitle || "").trim();
      const displayTitle = trTitle || orgTitle || "Dizi";
      const searchCandidates = [trTitle];
      if (orgTitle && orgTitle !== trTitle) searchCandidates.push(orgTitle);
      let foundLink = null;
      let matchedQuery = displayTitle;
      for (const q of searchCandidates) {
        if (!q) continue;
        const searchUrl = `${BASE_URL}/?s=` + encodeURIComponent(q);
        const res = yield fetch(searchUrl, { headers: WORKING_HEADERS });
        if (!res.ok) continue;
        const html = yield res.text();
        const $2 = cheerio.load(html);
        const searchTitleLower = q.toLowerCase().trim();
        const orgTitleLower = (orgTitle || "").toLowerCase().trim();
        const results = $2('#list-series a, .list-series a, .cat-img a, .post-title a, #categorytitle a, .entry-title a, article a[href*="/dizi/"]');
        results.each(function() {
          const rawText = $2(this).text().trim() || $2(this).attr("title") || "";
          const textTitle = rawText.toLowerCase().replace(/\s*izle\s*$/i, "").replace("izle", "").trim();
          const currentHref = $2(this).attr("href");
          if (!currentHref || currentHref.includes("/kategori/") || currentHref.includes("post_type=") || /[?&]p=\d+/i.test(currentHref)) return;
          const hrefTitle = currentHref.split("/").filter(Boolean).pop().replace(/\d+$/, "").replace(/-/g, " ").trim().toLowerCase();
          const currentTitle = textTitle || hrefTitle;
          const isExact = currentTitle === searchTitleLower || currentTitle === orgTitleLower || hrefTitle === searchTitleLower || hrefTitle === orgTitleLower;
          const isBrackets = currentTitle.includes(searchTitleLower + " (") || currentTitle.includes(orgTitleLower + " (");
          const isDiziSuffix = currentTitle.includes(searchTitleLower + " dizi") || currentTitle.includes(orgTitleLower + " dizi");
          if (isExact || isBrackets || isDiziSuffix) {
            foundLink = currentHref;
            matchedQuery = q;
            return false;
          }
        });
        if (foundLink) break;
        if (!foundLink && results.length > 0 && results.length < 5) {
          foundLink = results.first().attr("href");
          matchedQuery = q;
          break;
        }
      }
      if (!foundLink) return [];
      const slug = foundLink.split("/").filter(Boolean).pop();
      let epUrl = `${BASE_URL}/${slug}-${seasonNum}-sezon-${episodeNum}-bolum/`;
      let epRes = yield fetch(epUrl, { headers: WORKING_HEADERS });
      if (!epRes.ok) {
        const baseSlug = slug.replace(/\d+$/, "");
        if (baseSlug && baseSlug !== slug) {
          const altUrl = `${BASE_URL}/${baseSlug}-${seasonNum}-sezon-${episodeNum}-bolum/`;
          const altRes = yield fetch(altUrl, { headers: WORKING_HEADERS });
          if (altRes.ok) {
            epUrl = altUrl;
            epRes = altRes;
          }
        }
      }
      if (!epRes.ok) {
        try {
          const showRes = yield fetch(foundLink, { headers: WORKING_HEADERS });
          if (showRes.ok) {
            const showHtml = yield showRes.text();
            const epMatch = showHtml.match(new RegExp('href="([^"]*?' + seasonNum + "-sezon-" + episodeNum + '-bolum[^"]*)"', "i"));
            if (epMatch) {
              epUrl = epMatch[1].startsWith("http") ? epMatch[1] : BASE_URL + epMatch[1];
              epRes = yield fetch(epUrl, { headers: WORKING_HEADERS });
            }
          }
        } catch (e) {
        }
      }
      if (!epRes.ok) return [];
      const epHtml = yield epRes.text();
      const $ = cheerio.load(epHtml);
      const ksdSrc = $('iframe[src*="ksdpictures.site"]').attr("src") || (epHtml.match(/https?:\/\/ksdpictures\.site\/dzembed\.php\?[^"'\s<>]+/i) || [])[0];
      if (ksdSrc) {
        try {
          const ksdUrl = ksdSrc.startsWith("http") ? ksdSrc : BASE_URL + ksdSrc;
          const ksdRes = yield fetch(ksdUrl, { headers: WORKING_HEADERS });
          if (ksdRes.ok) {
            const ksdHtml = yield ksdRes.text();
            const m3Match = ksdHtml.match(/https?:\/\/[^\s"'<>\\]+\.m3u8[^\s"'<>\\]*/i);
            if (m3Match) {
              const ksdHdrs = { "User-Agent": WORKING_HEADERS["User-Agent"], "Referer": "https://ksdpictures.site/" };
              const subs = [];
              const seenSub = /* @__PURE__ */ new Set();
              const subRe = /https?:\/\/[^\s"'<>\\]+\.(?:vtt|srt)(?:\?[^\s"'<>\\]*)?/gi;
              let sm;
              while ((sm = subRe.exec(ksdHtml)) !== null) {
                const su = sm[0];
                if (!su || seenSub.has(su) || /thumb/i.test(su)) continue;
                seenSub.add(su);
                const isTr = /_tr[_.]|turk/i.test(su);
                subs.push({
                  id: isTr ? "tur" : "eng",
                  lang: isTr ? "tur" : "eng",
                  language: isTr ? "tr" : "en",
                  label: isTr ? "T\xFCrk\xE7e" : "English",
                  url: su,
                  format: su.includes(".srt") ? "srt" : "vtt",
                  headers: ksdHdrs
                });
              }
              return [{
                name: displayTitle,
                title: "\u231C DiziYou \u231F | 1080p HLS",
                url: m3Match[0].replace(/\\\//g, "/"),
                quality: "1080p",
                type: "hls",
                format: "hls",
                isHls: true,
                provider: "diziyou",
                headers: ksdHdrs,
                behaviorHints: {
                  notWebReady: true,
                  proxyHeaders: { request: ksdHdrs }
                },
                subtitles: subs
              }];
            }
          }
        } catch (e) {
        }
      }
      const playerSrc = $("#diziyouPlayer").attr("src");
      if (!playerSrc) return [];
      const itemId = playerSrc.split("/").pop().replace(".html", "").split("?")[0];
      const streams = [];
      const hasSub = epHtml.indexOf("turkceAltyazili") !== -1;
      const hasDub = epHtml.indexOf("turkceDublaj") !== -1;
      const dyHeaders = { "Referer": BASE_URL + "/" };
      if (hasSub) {
        streams.push({
          name: displayTitle,
          title: "\u231C DiziYou \u231F | \u{1F310} T\xFCrk\xE7e Altyaz\u0131l\u0131",
          url: `${STORAGE_URL}/episodes/${itemId}/play.m3u8`,
          quality: "1080p",
          type: "hls",
          provider: "diziyou",
          headers: dyHeaders,
          behaviorHints: {
            notWebReady: true,
            proxyHeaders: { request: dyHeaders }
          },
          subtitles: [{ label: "Turkish", url: `${STORAGE_URL}/subtitles/${itemId}/tr.vtt` }]
        });
      }
      if (hasDub) {
        streams.push({
          name: displayTitle,
          title: "\u231C DiziYou \u231F | \u{1F1F9}\u{1F1F7} T\xFCrk\xE7e Dublaj",
          url: `${STORAGE_URL}/episodes/${itemId}_tr/play.m3u8`,
          quality: "1080p",
          type: "hls",
          provider: "diziyou",
          headers: dyHeaders,
          behaviorHints: {
            notWebReady: true,
            proxyHeaders: { request: dyHeaders }
          },
          subtitles: [{ label: "Turkish", url: `${STORAGE_URL}/subtitles/${itemId}/tr.vtt` }]
        });
      }
      if (streams.length === 0) {
        streams.push({
          name: displayTitle,
          title: "\u231C DiziYou \u231F | \u{1F310} Video",
          url: `${STORAGE_URL}/episodes/${itemId}/play.m3u8`,
          quality: "1080p",
          type: "hls",
          provider: "diziyou",
          headers: dyHeaders,
          behaviorHints: {
            notWebReady: true,
            proxyHeaders: { request: dyHeaders }
          }
        });
      }
      return streams;
    } catch (err) {
      return [];
    }
  });
}
if (typeof getStreams === "function") {
  _origGetStreams = getStreams;
  getStreams = function() {
    return __async(this, arguments, function* () {
      var res = yield _origGetStreams.apply(this, arguments);
      return sortStreamsByQuality(res);
    });
  };
}
var _origGetStreams;
if (typeof module !== "undefined" && module.exports) {
  module.exports = wrapAll({ getStreams }, cfgReady);
}
if (typeof globalThis !== "undefined") {
  globalThis.getStreams = getStreams;
}

if (typeof globalThis !== 'undefined' && typeof module !== 'undefined' && module.exports) {
    if (module.exports.getStreams) globalThis.getStreams = module.exports.getStreams;
    if (module.exports.getCatalog) globalThis.getCatalog = module.exports.getCatalog;
    if (module.exports.getMeta) globalThis.getMeta = module.exports.getMeta;
    if (module.exports.getSubtitles) globalThis.getSubtitles = module.exports.getSubtitles;
}

