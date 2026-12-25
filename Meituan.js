/*
 * 美团去广告与界面净化（Loon 独立版，适配 12.71.402）
 * 整合自用抓包结论与 TG@ZenMoFiShi（12.67.403）思路：
 *  1) 底部标签栏移除「小团」（可选移除「视频」），含 homepage/mine 防呆校验与角标优先级清理
 *  2) 「我的」页移除订单下方模块：我的钱包、服务与工具栏、问卷调研、底部推荐及弹窗
 *  3) 购物车与「我的」底部推荐瀑布流清空（feedguess.meituan.com/lycoris/scene/gwc_feed1_2265|personalcenter_2154）
 *  4) 购物车顶部横幅清理（mop.meituan.com/mop/entry/shoppingCartEntry）
 *  5) 首页「猜你喜欢」过滤 CPM 广告、直播与话题搜索卡片（feedguess.meituan.com/group/v2/recommend/）
 *  6) 搜索默认词、热词推荐与 AI 搜索气泡清理
 *  7) 小团 AI 技能推荐清空（assistify.meituan.com/assistant/getAppClientHornConfig）
 *  8) 开屏广告配置与开屏图片清空（getColdStartConfig & startupPicture）
 *  9) 首页浮层与活动规则弹窗清空（aop.meituan.com/api/entry/indexLayer）
 */

(function () {
  var DEFAULTS = {
    hide_tab_xiaotuan: true,
    hide_tab_video: false,
    mine_hide_wallet: true,
    mine_hide_service: true,
    mine_hide_cem: true,
    mine_hide_recommend: true,
    mine_hide_lycoris: true,
    mine_hide_popup: true,
    cart_hide_recommend: true,
    cart_hide_banner: true,
    feed_hide_all: false,
    feed_hide_ads: true,
    feed_hide_live: true,
    feed_hide_topic: true,
    search_hide_hotword: true,
    hide_ai_skills: true,
    hide_splash_ad: true,
    hide_index_layer: true
  };

  var KEEP_TABS = ["homepage", "mine"];
  var SEARCH_HIDE_PAGES = ["EntranceHotwordsV2Hotwords", "EntranceHotwordsV2ContentCard"];

  function isObj(v) {
    return v !== null && typeof v === "object" && !Array.isArray(v);
  }

  function toBool(val, fallback) {
    if (typeof val === "boolean") return val;
    if (typeof val === "number") return val !== 0;
    if (typeof val === "string") {
      var s = val.replace(/^\s+|\s+$/g, "").toLowerCase();
      if (s === "true" || s === "1" || s === "yes" || s === "on") return true;
      if (s === "false" || s === "0" || s === "no" || s === "off") return false;
    }
    return fallback;
  }

  function parseArgs() {
    var cfg = {};
    var k;
    for (k in DEFAULTS) {
      if (Object.prototype.hasOwnProperty.call(DEFAULTS, k)) {
        cfg[k] = DEFAULTS[k];
      }
    }
    if (typeof $argument === "undefined" || $argument === null || $argument === "") {
      return cfg;
    }
    var raw = $argument;
    if (typeof raw === "string") {
      var trimmed = raw.replace(/^\s+|\s+$/g, "");
      if (!trimmed) return cfg;
      if (trimmed.charAt(0) === "{") {
        try {
          raw = JSON.parse(trimmed);
        } catch (e) {
          var inner = trimmed.replace(/^\{|\}$/g, "");
          var parts = inner.split("&");
          if (parts.length === 1 && inner.indexOf(",") !== -1 && inner.indexOf("=") === -1) {
            return cfg;
          }
          var map = {};
          for (var i = 0; i < parts.length; i++) {
            var idx = parts[i].indexOf("=");
            if (idx > 0) {
              var pk = decodeURIComponent(parts[i].slice(0, idx)).replace(/^\s+|\s+$/g, "");
              var pv = decodeURIComponent(parts[i].slice(idx + 1)).replace(/^\s+|\s+$/g, "");
              map[pk] = pv;
            }
          }
          raw = map;
        }
      } else {
        var qs = trimmed.split("&");
        var qmap = {};
        for (var j = 0; j < qs.length; j++) {
          var eq = qs[j].indexOf("=");
          if (eq > 0) {
            var qk = decodeURIComponent(qs[j].slice(0, eq)).replace(/^\s+|\s+$/g, "");
            var qv = decodeURIComponent(qs[j].slice(eq + 1)).replace(/^\s+|\s+$/g, "");
            qmap[qk] = qv;
          }
        }
        raw = qmap;
      }
    }
    if (isObj(raw)) {
      for (k in DEFAULTS) {
        if (Object.prototype.hasOwnProperty.call(DEFAULTS, k) && Object.prototype.hasOwnProperty.call(raw, k)) {
          cfg[k] = toBool(raw[k], DEFAULTS[k]);
        }
      }
    }
    return cfg;
  }

  function cleanHeaders(headers) {
    var out = {};
    if (!isObj(headers)) return out;
    for (var k in headers) {
      if (!Object.prototype.hasOwnProperty.call(headers, k)) continue;
      var lk = String(k).toLowerCase();
      if (
        lk === "content-length" ||
        lk === "content-encoding" ||
        lk === "transfer-encoding" ||
        lk === "etag"
      ) {
        continue;
      }
      out[k] = headers[k];
    }
    return out;
  }

  function isXiaotuanTab(item) {
    if (!isObj(item)) return false;
    var tabName = String(item.tabName || "").toLowerCase();
    var abTabName = String(item.abTabName || "").toLowerCase();
    var tabNameCN = String(item.tabNameCN || "");
    var target = String(item.target || "");
    var id = String(item.id || "");
    return (
      tabName === "xiaotuan" ||
      abTabName === "xiaotuan" ||
      tabNameCN === "\u5c0f\u56e2" ||
      id === "820069" ||
      target.indexOf("/tab/ai_tuan") !== -1
    );
  }

  function isVideoTab(item) {
    if (!isObj(item)) return false;
    var tabName = String(item.tabName || "").toLowerCase();
    var abTabName = String(item.abTabName || "").toLowerCase();
    return tabName === "video" || abTabName === "video";
  }

  function handleIndexTab(obj, cfg) {
    if (!cfg.hide_tab_xiaotuan && !cfg.hide_tab_video) return false;
    var res = obj && obj.data && obj.data.resource;
    if (!isObj(res) || !Array.isArray(res.tabArea) || res.tabArea.length === 0) return false;
    var tabNames = [];
    for (var i = 0; i < res.tabArea.length; i++) {
      tabNames.push(isObj(res.tabArea[i]) ? String(res.tabArea[i].tabName || "") : "");
    }
    for (var j = 0; j < KEEP_TABS.length; j++) {
      if (tabNames.indexOf(KEEP_TABS[j]) < 0) return false;
    }
    var next = [];
    var changed = false;
    for (var k = 0; k < res.tabArea.length; k++) {
      var item = res.tabArea[k];
      if (cfg.hide_tab_xiaotuan && isXiaotuanTab(item)) {
        changed = true;
      } else if (cfg.hide_tab_video && isVideoTab(item)) {
        changed = true;
      } else {
        next.push(item);
      }
    }
    if (changed && next.length >= KEEP_TABS.length) {
      res.tabArea = next;
      return true;
    }
    return false;
  }

  function handleIndexTabSign(obj, cfg) {
    if (!cfg.hide_tab_xiaotuan) return false;
    var list = obj && obj.resourcesMap && obj.resourcesMap.downTabControl;
    if (!Array.isArray(list) || list.length === 0) return false;
    var next = [];
    var changed = false;
    for (var i = 0; i < list.length; i++) {
      var it = list[i];
      var rName = String((it && it.resourceName) || "");
      var mOne = String((it && it.materialMap && it.materialMap.one) || "").toLowerCase();
      if (rName.indexOf("\u5c0f\u56e2") !== -1 || mOne === "xiaotuan") {
        changed = true;
      } else {
        next.push(it);
      }
    }
    if (changed) {
      obj.resourcesMap.downTabControl = next;
      return true;
    }
    return false;
  }

  function handleLycorisFeed(url, obj, cfg) {
    var m = url.match(/\/lycoris\/scene\/([A-Za-z0-9_]+)/i);
    if (!m) return false;
    var scene = m[1];
    if (scene === "gwc_feed1_2265" && !cfg.cart_hide_recommend) return false;
    if (scene === "personalcenter_2154" && !cfg.mine_hide_lycoris) return false;
    if (scene !== "gwc_feed1_2265" && scene !== "personalcenter_2154") return false;
    if (!isObj(obj) || !Array.isArray(obj.data)) return false;
    if (scene === "gwc_feed1_2265") {
      return "__REJECT_EMPTY_OBJ__";
    }
    obj.data = [];
    obj.bottom = true;
    if (!isObj(obj.ext)) obj.ext = {};
    obj.ext.forbidByExp = true;
    return true;
  }

  function handlePersonalCenter(obj, cfg) {
    if (!isObj(obj) || !Array.isArray(obj.children) || obj.children.length === 0) return false;
    var removeMap = {};
    if (cfg.mine_hide_wallet) removeMap["mine_walletV3"] = true;
    if (cfg.mine_hide_service) removeMap["mine_serviceV3"] = true;
    if (cfg.mine_hide_cem) removeMap["cem_entrance"] = true;
    if (cfg.mine_hide_recommend) removeMap["mine_cross_recommend"] = true;

    var next = [];
    var changed = false;
    for (var i = 0; i < obj.children.length; i++) {
      var ch = obj.children[i];
      var name = ch && typeof ch.name === "string" ? ch.name : "";
      if (name && removeMap[name]) {
        changed = true;
        continue;
      }
      if (name === "popup" && cfg.mine_hide_popup) {
        if (ch.data && Array.isArray(ch.data.popUpList) && ch.data.popUpList.length > 0) {
          ch.data.popUpList = [];
        }
        changed = true;
        continue;
      }
      next.push(ch);
    }
    if (changed) {
      obj.children = next;
      return true;
    }
    return false;
  }

  function handleFeedGuess(obj, cfg) {
    if (!isObj(obj) || !Array.isArray(obj.data)) return false;
    if (cfg.feed_hide_all) {
      var cleared = false;
      if (obj.data.length > 0) {
        obj.data = [];
        cleared = true;
      }
      if (Array.isArray(obj.topData) && obj.topData.length > 0) {
        obj.topData = [];
        cleared = true;
      }
      if (Array.isArray(obj.bottomData) && obj.bottomData.length > 0) {
        obj.bottomData = [];
        cleared = true;
      }
      if (obj.bottom !== true) {
        obj.bottom = true;
        cleared = true;
      }
      if (obj.refresh !== true) {
        obj.refresh = true;
        cleared = true;
      }
      if (obj.grayCardCount !== 0) {
        obj.grayCardCount = 0;
        cleared = true;
      }
      if (obj.preNum !== 0) {
        obj.preNum = 0;
        cleared = true;
      }
      return cleared;
    }
    if (obj.data.length === 0) return false;
    if (!cfg.feed_hide_ads && !cfg.feed_hide_live && !cfg.feed_hide_topic) return false;
    var next = [];
    var changed = false;
    for (var i = 0; i < obj.data.length; i++) {
      var it = obj.data[i];
      if (!isObj(it)) {
        next.push(it);
        continue;
      }
      var t = String(it._type || "").toLowerCase();
      var fr = String(it._from || "").toUpperCase();
      if (cfg.feed_hide_ads && (it.adCard === true || t === "cpm" || fr === "CPM_AD")) {
        changed = true;
        continue;
      }
      if (cfg.feed_hide_live && (t === "live" || fr === "LIVE" || fr === "LIVE_FEED")) {
        changed = true;
        continue;
      }
      if (cfg.feed_hide_topic && (t === "topic_query" || fr === "TOPIC_QUERY")) {
        changed = true;
        continue;
      }
      next.push(it);
    }
    if (changed) {
      obj.data = next;
      return true;
    }
    return false;
  }

  function handleDefaultWord(obj, cfg) {
    if (!cfg.search_hide_hotword) return false;
    var res = obj && obj.searchIntroduceResponse;
    if (!isObj(res)) return false;
    var changed = false;
    var dw = res.defaultWordRes;
    if (isObj(dw) && Array.isArray(dw.defaultWordItems) && dw.defaultWordItems.length > 0) {
      dw.defaultWordItems = [];
      changed = true;
    }
    if (Array.isArray(res.HotWordInfos) && res.HotWordInfos.length > 0) {
      res.HotWordInfos = [];
      changed = true;
    }
    return changed;
  }

  function handleHotRecommend(obj, cfg) {
    if (!cfg.search_hide_hotword) return false;
    var d = obj && obj.data;
    if (!isObj(d)) return false;
    var changed = false;
    if (Array.isArray(d.segmentsV2)) {
      var kept = [];
      for (var i = 0; i < d.segmentsV2.length; i++) {
        var s = d.segmentsV2[i];
        if (!isObj(s) || !Array.isArray(s.hotwordSegments)) {
          kept.push(s);
          continue;
        }
        var hs = [];
        var segChanged = false;
        for (var j = 0; j < s.hotwordSegments.length; j++) {
          var h = s.hotwordSegments[j];
          if (isObj(h) && SEARCH_HIDE_PAGES.indexOf(h.pageName) >= 0) {
            segChanged = true;
          } else {
            hs.push(h);
          }
        }
        if (!segChanged) {
          kept.push(s);
          continue;
        }
        changed = true;
        if (hs.length > 0) {
          s.hotwordSegments = hs;
          kept.push(s);
        }
      }
      if (changed) d.segmentsV2 = kept;
    }
    var b = d.aiSearchBubble;
    if (isObj(b) && Array.isArray(b.bubbleTexts) && b.bubbleTexts.length > 0) {
      b.bubbleTexts = [];
      changed = true;
    }
    return changed;
  }

  function handleAiSkills(obj, cfg) {
    if (!cfg.hide_ai_skills) return false;
    if (!isObj(obj) || typeof obj.data !== "string") return false;
    var d;
    try {
      d = JSON.parse(obj.data);
    } catch (e) {
      return false;
    }
    if (!isObj(d) || !isObj(d.skills) || Object.keys(d.skills).length === 0) return false;
    d.skills = {};
    obj.data = JSON.stringify(d);
    return true;
  }

  function clearArea(root, key) {
    var holders = [root, root && root.data];
    var changed = false;
    for (var i = 0; i < holders.length; i++) {
      var h = holders[i];
      if (!isObj(h)) continue;
      var containers = [h.resourcesMap, h.resource];
      for (var j = 0; j < containers.length; j++) {
        var r = containers[j];
        if (isObj(r) && Array.isArray(r[key]) && r[key].length > 0) {
          r[key] = [];
          changed = true;
        }
      }
    }
    return changed;
  }

  function handleColdStart(obj, cfg) {
    if (!cfg.hide_splash_ad) return false;
    var splash = obj && obj.data && obj.data.splashAdConfig;
    if (!isObj(splash)) return false;
    var changed = false;
    if (splash.enableSplashAd !== false) {
      splash.enableSplashAd = false;
      changed = true;
    }
    if (Array.isArray(splash.scenes) && splash.scenes.length > 0) {
      splash.scenes = [];
      changed = true;
    }
    return changed;
  }

  function handleIndexLayer(obj, cfg) {
    if (!cfg.hide_index_layer) return false;
    var res = obj && obj.data && obj.data.resource;
    if (!isObj(res)) return false;
    var changed = false;
    if (Array.isArray(res.layerArea) && res.layerArea.length > 0) {
      res.layerArea = [];
      changed = true;
    }
    if (Array.isArray(res.rulesArea) && res.rulesArea.length > 0) {
      res.rulesArea = [];
      changed = true;
    }
    return changed;
  }

  try {
    var url = typeof $request !== "undefined" && $request && $request.url ? String($request.url) : "";
    var rawBody = typeof $response !== "undefined" && $response && typeof $response.body === "string" ? $response.body : "";
    if (!url || !rawBody) {
      $done({});
      return;
    }
    var trimmed = rawBody.replace(/^\s+/, "");
    if (!trimmed || (trimmed.charAt(0) !== "{" && trimmed.charAt(0) !== "[")) {
      $done({});
      return;
    }

    var cfg = parseArgs();
    var obj = JSON.parse(rawBody);
    var changed = false;

    if (/^https?:\/\/apimobile\.meituan\.com\/aggroup\/indexTab(\?|$)/i.test(url)) {
      changed = handleIndexTab(obj, cfg);
    } else if (/^https?:\/\/gaea\.meituan\.com\/mop\/entry\/indexTabSign(\?|$)/i.test(url)) {
      changed = handleIndexTabSign(obj, cfg);
    } else if (/^https?:\/\/feedguess\.meituan\.com\/lycoris\/scene\/(gwc_feed1_2265|personalcenter_2154)(\?|$)/i.test(url)) {
      changed = handleLycorisFeed(url, obj, cfg);
    } else if (/^https?:\/\/mt-personalcenter\.meituan\.com\/usercenter\/display(\?|$)/i.test(url)) {
      changed = handlePersonalCenter(obj, cfg);
    } else if (/^https?:\/\/feedguess\.meituan\.com\/group\/v2\/recommend\//i.test(url)) {
      changed = handleFeedGuess(obj, cfg);
    } else if (/^https?:\/\/apimobile\.meituan\.com\/group\/v1\/deal\/searchpage\/defaultword(\?|$)/i.test(url)) {
      changed = handleDefaultWord(obj, cfg);
    } else if (/^https?:\/\/apimobile\.meituan\.com\/group\/v1\/deal\/searchpage\/hotword\/city\/divide\/hotrecommend\//i.test(url)) {
      changed = handleHotRecommend(obj, cfg);
    } else if (/^https?:\/\/assistify\.meituan\.com\/assistant\/getAppClientHornConfig(\?|$)/i.test(url)) {
      changed = handleAiSkills(obj, cfg);
    } else if (/^https?:\/\/mop\.meituan\.com\/mop\/entry\/shoppingCartEntry(\?|$)/i.test(url)) {
      changed = cfg.cart_hide_banner ? clearArea(obj, "topBannerArea") : false;
    } else if (/^https?:\/\/mop\.meituan\.com\/api\/entryModule\/startupPicture(\?|$)/i.test(url)) {
      changed = cfg.hide_splash_ad ? clearArea(obj, "startupPicArea") : false;
    } else if (/^https?:\/\/contents\.meituan\.com\/capi\/getColdStartConfig(\?|$)/i.test(url)) {
      changed = handleColdStart(obj, cfg);
    } else if (/^https?:\/\/aop\.meituan\.com\/api\/entry\/indexLayer(\?|$)/i.test(url)) {
      changed = handleIndexLayer(obj, cfg);
    }

    if (!changed) {
      $done({});
      return;
    }

    var newBody = changed === "__REJECT_EMPTY_OBJ__" ? "{}" : JSON.stringify(obj);
    var headers = cleanHeaders($response.headers);
    $done({ body: newBody, headers: headers });
  } catch (err) {
    if (typeof console !== "undefined" && console && console.log) {
      console.log("[Meituan.js error] " + String(err));
    }
    $done({});
  }
})();
