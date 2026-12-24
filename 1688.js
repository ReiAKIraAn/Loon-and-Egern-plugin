/*
 * 1688 去广告与首页净化（Loon 独立版，兼容 12.32.2 新版首页协议）
 * 基于 xingjiu29/1688 逻辑整合，新增适配：
 *  1) mtop.alibaba.cbu.app.protocol.renderbystructure/1.0/
 *  2) homepage_tabbar_v1 + categoryConfig.tabList（顶栏 19 项仅保留「首页」，可按项开关）
 *  3) homepage_searchbar_v1 + componentId 449249270964800（搜索框滚动热词）
 *  4) 新版首页营销卡片与异步 componentId：
 *     - home_dc_banner_card_v3 (449310471147000) 大促横幅
 *     - home_aplus_card (449310471147100) 超级品牌日
 *     - home_new_user_exclusive_nayang_card_v2 (449310471168500 / 449310471168600) 新人专享 / 0元拿样
 *     - home_v3_doorway (449310470978300) 常逛频道
 *     - home_yanxuan_card (449310471236000) 严选闭眼采
 */

(function () {
  var APPKEY_1688 = "21622010";

  var LEGACY_TABS = [
    ["tab_hide_maozi", "202505260030000000000000069981", "\u5e3d\u5b50/\u5934\u5dfe"],
    ["tab_hide_shoushi", "202505260030000000000000069066", "\u624b\u9970"],
    ["tab_hide_gongzai", "202505260030000000000000069622", "\u516c\u4ed4\u73a9\u5076"],
    ["tab_hide_chufang", "202505260030000000000000069727", "\u53a8\u623f\u5de5\u5177"],
    ["tab_hide_jujia", "202505260030000000000000069107", "\u5c45\u5bb6\u65e5\u7528"],
    ["tab_hide_jiajufu", "202505260030000000000000069117", "\u5bb6\u5c45\u670d"],
    ["tab_hide_gaodian", "202505260030000000000000069221", "\u7cd5\u70b9\u70b9\u5fc3"],
    ["tab_hide_shipin", "202505260030000000000000069940", "\u9970\u54c1\u914d\u4ef6"],
    ["tab_hide_zhuomian", "202505260030000000000000069790", "\u684c\u9762\u7528\u54c1"],
    ["tab_hide_qingjie", "202505260030000000000000069204", "\u8eab\u4f53\u6e05\u6d01"],
    ["tab_hide_zhipin", "202505260030000000000000069632", "\u7eb8\u54c1\u6e7f\u5dfe"],
    ["tab_hide_nvxie", "202505260030000000000000069591", "\u5973\u978b"],
    ["tab_hide_fashi", "202505260030000000000000069232", "\u53d1\u9970/\u5934\u9970"],
    ["tab_hide_shouna", "202505260030000000000000069896", "\u6536\u7eb3\u9632\u5c18"],
    ["tab_hide_baodai", "202505260030000000000000070023", "\u5973\u58eb\u5305\u888b"]
  ];

  var DEFAULTS = {
    home_hide_zgc: true,
    home_hide_gyp: true,
    home_hide_live: true,
    home_hide_cate_tabs: true,
    tab_hide_maozi: true,
    tab_hide_shoushi: true,
    tab_hide_gongzai: true,
    tab_hide_chufang: true,
    tab_hide_jujia: true,
    tab_hide_jiajufu: true,
    tab_hide_gaodian: true,
    tab_hide_shipin: true,
    tab_hide_zhuomian: true,
    tab_hide_qingjie: true,
    tab_hide_zhipin: true,
    tab_hide_nvxie: true,
    tab_hide_fashi: true,
    tab_hide_shouna: true,
    tab_hide_baodai: true,
    tab_hide_other: true,
    home_hide_dc_banner: true,
    home_hide_aplus_card: true,
    home_hide_newuser_card: true,
    home_hide_doorway: true,
    home_hide_yanxuan_card: true,
    home_hide_maybe_like: true,
    search_hide_hotword: true,
    search_hide_discovery: true,
    search_hide_hotrank: true,
    mine_hide_newuser_card: true,
    zgc_hide_modules: true,
    gyp_hide_modules: true
  };

  var HOME_BASE_REMOVES = ["rhb_pop", "home_goodsfestival_minibanner"];
  var HOME_NEWUSER_REMOVES = ["home_new_user_exclusive_nayang_card", "home_tiaohuo_newuser_redpocket_card"];
  var HOME_DOORWAY_REMOVES = ["home_v3_doorway", "home_v3_placeholder", "home_newb_zc_business_icon_card", "home_newb_zc_central_card"];
  var MINE_BASE_REMOVES = ["workbench_dc_countdown_add_space", "workbench_promotion_rebate", "workbench_dc_banner_card"];
  var MINE_NEWUSER_REMOVES = ["workbench_new_user_exclusivity_card"];

  var ZGC_TYPES = {
    "zgc_home_top_hole_new": true,
    "v9_home_five_tv_v4": true,
    "home_find_factory_newcomer": true,
    "zgc_home_s_active_dacu": true,
    "zgc_home_wow_and_sdny_dacu": true,
    "zgc_home_wow_and_sdny": true,
    "zgc_home_alevel_active_rank_list": true
  };

  var GYP_TYPES = {
    "home_industry_qomolangma_card_v1": true,
    "home_industry_activity_module_v2": true,
    "home_industry_expert_card_v8": true,
    "home_industry_brand_card_v4": true,
    "industrial_home_new_user_card": true
  };

  var SEARCH_DISCOVERY_TYPES = {
    "search_input_find_hotword_list": true,
    "search_input_ai_long_word_roll": true
  };

  var SEARCH_HOTRANK_TYPES = {
    "search_input_trending_rank": true,
    "search_input_rank_list_scroll": true,
    "search_input_business_opportunity": true
  };

  var SEARCHBAR_COMPONENT_IDS = {
    "393705157211400": true,
    "449249270964800": true
  };

  var ALWAYS_EMPTY_COMPONENT_IDS = {
    "394672858904200": true,
    "394672871334800": true,
    "394672871335000": true
  };

  var NEWUSER_COMPONENT_IDS = {
    "394672865616900": true,
    "394672860914200": true,
    "449310471168500": true,
    "449310471168600": true
  };

  var DOORWAY_COMPONENT_IDS = {
    "394672857742900": true,
    "394672863071600": true,
    "394672858803500": true,
    "394672863071500": true,
    "449310470978300": true
  };

  var DC_BANNER_COMPONENT_IDS = {
    "449310471147000": true
  };

  var APLUS_COMPONENT_IDS = {
    "449310471147100": true
  };

  var YANXUAN_COMPONENT_IDS = {
    "449310471236000": true
  };

  var ZGC_COMPONENT_IDS = {
    "364313710472342": true,
    "364313710472343": true,
    "364313710472344": true,
    "364313710472345": true,
    "364313710472346": true,
    "364313710472198": true,
    "364313710472200": true
  };

  var GYP_COMPONENT_IDS = {
    "400201465803800": true,
    "400201471589000": true,
    "400201459821000": true
  };

  function toBool(v, fallback) {
    if (typeof v === "boolean") return v;
    if (typeof v === "number") return v !== 0;
    if (typeof v === "string") {
      var s = v.trim().toLowerCase();
      if (!s || s.indexOf("{{{") === 0) return fallback;
      if (s === "true" || s === "1" || s === "on" || s === "yes") return true;
      if (s === "false" || s === "0" || s === "off" || s === "no") return false;
    }
    return fallback;
  }

  function parseQueryArgs(str) {
    var out = {};
    var clean = str.replace(/^\?/, "");
    if (!clean) return out;
    var parts = clean.split("&");
    for (var i = 0; i < parts.length; i++) {
      var seg = parts[i];
      if (!seg) continue;
      var eq = seg.indexOf("=");
      var k = eq >= 0 ? seg.slice(0, eq) : seg;
      var v = eq >= 0 ? seg.slice(eq + 1) : "";
      try { k = decodeURIComponent(k.replace(/\+/g, " ")); } catch (e) {}
      try { v = decodeURIComponent(v.replace(/\+/g, " ")); } catch (e) {}
      out[k] = v.replace(/"/g, "");
    }
    return out;
  }

  function loadArgs() {
    var cfg = Object.assign({}, DEFAULTS);
    if (typeof $argument === "undefined" || $argument === null) return cfg;
    var parsed = null;
    if (typeof $argument === "string") {
      var s = $argument.trim();
      if (!s) return cfg;
      try {
        parsed = s.indexOf("{") === 0 ? JSON.parse(s) : parseQueryArgs(s);
      } catch (e) {
        parsed = parseQueryArgs(s);
      }
    } else if (typeof $argument === "object") {
      parsed = $argument;
    }
    if (parsed && typeof parsed === "object") {
      var keys = Object.keys(DEFAULTS);
      for (var i = 0; i < keys.length; i++) {
        var k = keys[i];
        if (Object.prototype.hasOwnProperty.call(parsed, k)) {
          var raw = parsed[k];
          if (typeof raw === "string" && raw.trim().indexOf("{{{") === 0) continue;
          cfg[k] = toBool(raw, DEFAULTS[k]);
        }
      }
    }
    return cfg;
  }

  function getHeader(headers, name) {
    if (!headers || typeof headers !== "object") return "";
    var target = name.toLowerCase();
    var keys = Object.keys(headers);
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      if (k.toLowerCase() === target) {
        return headers[k] === undefined || headers[k] === null ? "" : String(headers[k]);
      }
    }
    return "";
  }

  function utf8Length(str) {
    if (typeof TextEncoder !== "undefined") return new TextEncoder().encode(str).length;
    var n = 0;
    for (var i = 0; i < str.length; i++) {
      var c = str.charCodeAt(i);
      if (c < 128) n += 1;
      else if (c < 2048) n += 2;
      else if (c >= 55296 && c <= 56319) { n += 4; i++; }
      else n += 3;
    }
    return n;
  }

  function finishWithBody(newBody, origBody) {
    var src = $response && $response.headers;
    if (!src || typeof src !== "object") {
      $done({ body: newBody });
      return;
    }
    var out = {};
    var keys = Object.keys(src);
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      var l = k.toLowerCase();
      if (
        l === "content-length" ||
        l === "content-encoding" ||
        l === "transfer-encoding" ||
        l === "etag" ||
        l === "mtop-ali-etag"
      ) {
        continue;
      }
      if (l === "x-bin-length") {
        var oldN = Number(src[k]);
        var useCharLen = typeof origBody === "string" && oldN === origBody.length;
        out[k] = String(useCharLen ? newBody.length : utf8Length(newBody));
        continue;
      }
      out[k] = src[k];
    }
    $done({ headers: out, body: newBody });
  }

  function isOtherApp() {
    var ak = getHeader($request && $request.headers, "x-appkey").trim();
    return Boolean(ak && ak !== APPKEY_1688);
  }

  function parseJsonObject(v) {
    if (v && typeof v === "object") return v;
    if (typeof v === "string" && v.trim().indexOf("{") === 0) {
      try { return JSON.parse(v); } catch (e) {}
    }
    return null;
  }

  function getRequestData() {
    var url = ($request && $request.url) || "";
    var q = url.indexOf("?");
    if (q >= 0) {
      var mq = url.slice(q + 1).match(/(?:^|&)data=([^&]+)/);
      if (mq) {
        try { return JSON.parse(decodeURIComponent(mq[1].replace(/\+/g, "%20"))); } catch (e) {}
      }
    }
    var body = $request && $request.body;
    if (typeof body === "string" && body.length > 0) {
      var mb = body.match(/(?:^|&)data=([^&]+)/);
      if (mb) {
        try { return JSON.parse(decodeURIComponent(mb[1].replace(/\+/g, "%20"))); } catch (e) {}
      }
      if (body.trim().indexOf("{") === 0) {
        try { return JSON.parse(body); } catch (e) {}
      }
    }
    return {};
  }

  function stripPlaceholder(url) {
    if (typeof url !== "string" || url.indexOf("placeholder") < 0) return url;
    return url
      .replace(/(?:%2526|%253F)placeholder%253D(?:(?!(?:%2526|%26|&)).)*/gi, "")
      .replace(/(?:%26|%3F)placeholder%3D(?:(?!(?:%26|&)).)*/gi, "")
      .replace(/[?&]placeholder=[^&]*/gi, "");
  }

  function matchPrefix(name, prefixes) {
    if (!name || typeof name !== "string") return false;
    for (var i = 0; i < prefixes.length; i++) {
      var p = prefixes[i];
      if (name === p || name.indexOf(p) === 0) return true;
    }
    return false;
  }

  function getHomeRemovePrefixes(cfg) {
    var list = HOME_BASE_REMOVES.slice();
    if (cfg.home_hide_dc_banner) list.push("home_dc_banner_card");
    if (cfg.home_hide_aplus_card) list.push("home_aplus_card");
    if (cfg.home_hide_newuser_card) list = list.concat(HOME_NEWUSER_REMOVES);
    if (cfg.home_hide_doorway) list = list.concat(HOME_DOORWAY_REMOVES);
    if (cfg.home_hide_yanxuan_card) list.push("home_yanxuan_card");
    return list;
  }

  function pruneStructureChildren(structure, prefixes, removedKeys) {
    if (!structure || typeof structure !== "object") return false;
    var changed = false;
    var emptySlots = {};
    var hasEmpty = false;
    var keys = Object.keys(structure);
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      var node = structure[k];
      if (!node || !Array.isArray(node.children)) continue;
      var before = node.children.length;
      node.children = node.children.filter(function (cid) {
        if (removedKeys && removedKeys[cid]) return false;
        return !matchPrefix(cid, prefixes);
      });
      if (node.children.length !== before) {
        changed = true;
        if (k.indexOf("Cyber-Slot_") === 0 && node.children.length === 0) {
          emptySlots[k] = true;
          hasEmpty = true;
        }
      }
    }
    if (hasEmpty) {
      for (var j = 0; j < keys.length; j++) {
        var node2 = structure[keys[j]];
        if (!node2 || !Array.isArray(node2.children)) continue;
        var before2 = node2.children.length;
        node2.children = node2.children.filter(function (cid) {
          return !emptySlots[cid];
        });
        if (node2.children.length !== before2) changed = true;
      }
    }
    return changed;
  }

  function removeComponentsHard(layout, prefixes) {
    if (!layout || typeof layout !== "object") return false;
    var changed = false;
    var removedKeys = {};
    if (layout.component && typeof layout.component === "object") {
      var keys = Object.keys(layout.component);
      for (var i = 0; i < keys.length; i++) {
        var k = keys[i];
        var ct = (layout.component[k] && layout.component[k].template && layout.component[k].template.componentType) || "";
        if (matchPrefix(k, prefixes) || matchPrefix(ct, prefixes)) {
          removedKeys[k] = true;
          delete layout.component[k];
          changed = true;
        }
      }
    }
    if (pruneStructureChildren(layout.structure, prefixes, removedKeys)) changed = true;
    if (layout.global && layout.global.extraInfo && pruneStructureChildren(layout.global.extraInfo.structure, prefixes, removedKeys)) {
      changed = true;
    }
    return changed;
  }

  function removeComponentsSoftAndPrune(layout, prefixes) {
    if (!layout || typeof layout !== "object") return false;
    var changed = false;
    var deletedTypes = [];
    var removedKeys = {};
    if (layout.component && typeof layout.component === "object") {
      var keys = Object.keys(layout.component);
      for (var i = 0; i < keys.length; i++) {
        var k = keys[i];
        var comp = layout.component[k];
        if (!comp || typeof comp !== "object") continue;
        var tpl = comp.template;
        var ct = (tpl && tpl.componentType) || "";
        if (matchPrefix(k, prefixes) || matchPrefix(ct, prefixes)) {
          removedKeys[k] = true;
          if (ct) deletedTypes.push(ct);
          if (comp.data && typeof comp.data === "object" && Object.keys(comp.data).length > 0) {
            comp.data = {};
            changed = true;
          } else if (comp.data === undefined) {
            comp.data = {};
            changed = true;
          }
          if (tpl && typeof tpl === "object") {
            if ("dataBinding" in tpl) { delete tpl.dataBinding; changed = true; }
            if ("rhbBinding" in tpl) { delete tpl.rhbBinding; changed = true; }
          }
        }
      }
    }
    if (pruneStructureChildren(layout.structure, prefixes, removedKeys)) changed = true;
    if (deletedTypes.length > 0) {
      var rm = layout.global && layout.global.globalExperienceResult && layout.global.globalExperienceResult.resultModel;
      if (rm && typeof rm === "object") {
        if (!Array.isArray(rm.deleteComponents)) rm.deleteComponents = [];
        for (var j = 0; j < deletedTypes.length; j++) {
          if (rm.deleteComponents.indexOf(deletedTypes[j]) < 0) {
            rm.deleteComponents.push(deletedTypes[j]);
            changed = true;
          }
        }
      }
    }
    return changed;
  }

  function cleanLegacyTopBar(comp, cfg) {
    if (!comp || (!cfg.home_hide_zgc && !cfg.home_hide_gyp)) return false;
    var changed = false;
    function hideItems(items) {
      if (!Array.isArray(items)) return;
      for (var i = 0; i < items.length; i++) {
        var it = items[i];
        if (!it || typeof it !== "object") continue;
        var spmd = String(it.spmd || it.spmD || "");
        var title = String(it.title || "");
        var hideZgc = cfg.home_hide_zgc && (spmd === "zhaogongchang" || spmd === "factory" || title === "\u627e\u5de5\u5382");
        var hideGyp = cfg.home_hide_gyp && (spmd === "gongyepin" || title === "\u5de5\u4e1a\u54c1");
        if ((hideZgc || hideGyp) && it.title !== "") {
          it.title = "";
          changed = true;
        }
      }
    }
    if (typeof comp.componentData === "string" && comp.componentData.indexOf("categoryConfig") >= 0) {
      var parsed = parseJsonObject(comp.componentData);
      if (parsed && parsed.categoryConfig && parsed.categoryConfig.items) {
        hideItems(parsed.categoryConfig.items);
        if (changed) comp.componentData = JSON.stringify(parsed);
      }
    } else if (comp.data && comp.data.categoryConfig && comp.data.categoryConfig.items) {
      hideItems(comp.data.categoryConfig.items);
    } else if (comp.data && comp.data.data && comp.data.data.categoryConfig && comp.data.data.categoryConfig.items) {
      hideItems(comp.data.data.categoryConfig.items);
    }
    return changed;
  }

  function shouldHideV2Tab(it, cfg) {
    if (!it || typeof it !== "object") return false;
    var spmD = String(it.spmD || it.spmd || "");
    var sceneId = String(it.sceneId || "");
    var scene = String(it.scene || "");
    var bVersion = String(it.bVersion || "");
    var title = String(it.title || "");
    if (
      spmD === "shouye" ||
      sceneId === "homepage_tuijian_v2" ||
      scene === "homepage_tuijian_v2" ||
      title === "\u9996\u9875" ||
      it.isFixedPos === true ||
      it.isFixedPos === "true"
    ) {
      return false;
    }
    if (spmD === "factory" || spmD === "zhaogongchang" || sceneId === "homepage_zgc" || scene === "homepage_zgc" || title === "\u627e\u5de5\u5382") {
      return Boolean(cfg.home_hide_zgc);
    }
    if (spmD === "live" || sceneId === "homepage_zhibo" || scene === "homepage_zhibo" || title === "\u76f4\u64ad") {
      return Boolean(cfg.home_hide_live);
    }
    if (bVersion === "industrialgoods" || spmD === "gongyepin" || title === "\u5de5\u4e1a\u54c1") {
      return Boolean(cfg.home_hide_gyp);
    }
    if (spmD === "cate" || scene === "homepage_hangye") {
      return Boolean(cfg.home_hide_cate_tabs);
    }
    return Boolean(cfg.home_hide_cate_tabs || cfg.tab_hide_other);
  }

  function filterV2TabList(tabList, cfg) {
    if (!Array.isArray(tabList) || tabList.length <= 1) return null;
    var kept = tabList.filter(function (it) {
      return !shouldHideV2Tab(it, cfg);
    });
    var next = kept.length > 0 ? kept : [tabList[0]];
    return next.length === tabList.length ? null : next;
  }

  function cleanV2Tabbar(comp, cfg) {
    if (!comp) return false;
    var changed = false;
    if (typeof comp.componentData === "string" && comp.componentData.indexOf("tabList") >= 0) {
      var parsed = parseJsonObject(comp.componentData);
      var list = parsed && parsed.categoryConfig && parsed.categoryConfig.tabList;
      var next = filterV2TabList(list, cfg);
      if (next) {
        parsed.categoryConfig.tabList = next;
        comp.componentData = JSON.stringify(parsed);
        changed = true;
      }
    }
    var nested = comp.data && comp.data.categoryConfig && comp.data.categoryConfig.tabList;
    var nextNested = filterV2TabList(nested, cfg);
    if (nextNested) {
      comp.data.categoryConfig.tabList = nextNested;
      changed = true;
    }
    var nested2 = comp.data && comp.data.data && comp.data.data.categoryConfig && comp.data.data.categoryConfig.tabList;
    var nextNested2 = filterV2TabList(nested2, cfg);
    if (nextNested2) {
      comp.data.data.categoryConfig.tabList = nextNested2;
      changed = true;
    }
    return changed;
  }

  function shouldHideLegacyChannelTab(tab, cfg) {
    var type = String((tab && tab.type) || "");
    var title = String((tab && tab.title) || "");
    if (type === "tuijian" || title === "\u63a8\u8350" || tab.isFixedPos === "true" || tab.isFixedPos === true) {
      return false;
    }
    for (var i = 0; i < LEGACY_TABS.length; i++) {
      var entry = LEGACY_TABS[i];
      if (type === entry[1] || title === entry[2]) return Boolean(cfg[entry[0]]);
    }
    return Boolean(cfg.tab_hide_other);
  }

  function cleanSearchbarData(data, cfg) {
    if (!data || typeof data !== "object" || !cfg.search_hide_hotword) return false;
    var changed = false;
    var staticRaw = (data.searchBarStaticData && data.searchBarStaticData.searchLink) || "";
    var staticClean = stripPlaceholder(staticRaw);
    if (data.searchBarStaticData && staticClean !== staticRaw) {
      data.searchBarStaticData.searchLink = staticClean;
      changed = true;
    }
    var c = data.config;
    if (c && typeof c === "object") {
      var keys = ["goodsHotWords", "factoryHotWords", "industryHotWords"];
      for (var i = 0; i < keys.length; i++) {
        var key = keys[i];
        var arr = c[key];
        if (!Array.isArray(arr) || arr.length === 0) continue;
        var first = arr[0];
        if (first && typeof first === "object") {
          var copy = Object.assign({}, first);
          copy.linkUrl = typeof copy.linkUrl === "string" ? stripPlaceholder(copy.linkUrl) : staticClean;
          if (copy.word && typeof copy.word === "object") {
            copy.word = Object.assign({}, copy.word, {
              text: "",
              keyword: "",
              aliasQuery: "",
              url: staticClean || copy.linkUrl || ""
            });
          }
          c[key] = [copy];
        } else {
          c[key] = [];
        }
        changed = true;
      }
    }
    return changed;
  }

  function filterComponentArray(arr, cfg) {
    if (!Array.isArray(arr)) return false;
    var prefixes = getHomeRemovePrefixes(cfg);
    var before = arr.length;
    var kept = arr.filter(function (c) {
      var ct = String((c && c.componentType) || "");
      if (matchPrefix(ct, prefixes)) return false;
      if (cfg.zgc_hide_modules && ZGC_TYPES[ct]) return false;
      if (cfg.gyp_hide_modules && GYP_TYPES[ct]) return false;
      return true;
    });
    if (kept.length !== before) {
      arr.length = 0;
      for (var i = 0; i < kept.length; i++) arr.push(kept[i]);
      return true;
    }
    return false;
  }

  function handleSsrGatewayV2(obj, cfg) {
    var data = obj && obj.data;
    if (!data || typeof data !== "object") return false;
    var changed = false;
    if (Array.isArray(data.components)) {
      for (var i = 0; i < data.components.length; i++) {
        var c = data.components[i];
        var ct = c && c.componentType;
        if (ct === "v12_homepage_tab") {
          if (cleanLegacyTopBar(c, cfg)) changed = true;
          if (c.prefetchPageLayout && filterComponentArray(c.prefetchPageLayout.components, cfg)) changed = true;
        } else if (ct === "homepage_tabbar_v1") {
          if (cleanV2Tabbar(c, cfg)) changed = true;
          if (c.prefetchPageLayout && removeComponentsSoftAndPrune(c.prefetchPageLayout, getHomeRemovePrefixes(cfg))) changed = true;
        }
      }
      if (filterComponentArray(data.components, cfg)) changed = true;
    }
    if (data.parentLayout && data.parentLayout.component && typeof data.parentLayout.component === "object") {
      var pkeys = Object.keys(data.parentLayout.component);
      for (var j = 0; j < pkeys.length; j++) {
        var pk = pkeys[j];
        var pc = data.parentLayout.component[pk];
        if (pk.indexOf("v12_homepage_tab") === 0 && cleanLegacyTopBar(pc, cfg)) changed = true;
        if (pk.indexOf("homepage_tabbar_v1") === 0 && cleanV2Tabbar(pc, cfg)) changed = true;
        if (pk.indexOf("homepage_searchbar_v1") === 0 && cleanSearchbarData(pc && pc.data, cfg)) changed = true;
      }
    }
    if (data.prefetchPageLayout && data.prefetchPageLayout.component && typeof data.prefetchPageLayout.component === "object") {
      var fkeys = Object.keys(data.prefetchPageLayout.component);
      for (var m = 0; m < fkeys.length; m++) {
        var fk = fkeys[m];
        if (fk.indexOf("home_multi_tab") !== 0) continue;
        var comp = data.prefetchPageLayout.component[fk];
        if (comp && comp.data && Array.isArray(comp.data.tabs) && comp.data.tabs.length > 1) {
          var origTabs = comp.data.tabs;
          var kept = origTabs.filter(function (t) { return !shouldHideLegacyChannelTab(t, cfg); });
          if (kept.length !== origTabs.length) {
            var res = (kept.length > 0 ? kept : [origTabs[0]]).map(function (t, idx) {
              return idx === 0 ? t : Object.assign({}, t, { index: String(idx) });
            });
            if (res.length <= 6 && origTabs.length > 1) {
              var dummy = null;
              for (var d = 0; d < origTabs.length; d++) {
                var cand = origTabs[d];
                var exists = res.some(function (x) { return x.type === cand.type; });
                if (!exists) { dummy = cand; break; }
              }
              if (!dummy) dummy = origTabs[origTabs.length - 1];
              res.push(Object.assign({}, dummy, {
                type: "dummy_spacer",
                title: "",
                virtualCateName: "",
                titleColor: "#00000000",
                selectedTitleColor: "#00000000",
                titleFontSize: "0",
                selectedTitleFontSize: "0",
                index: String(res.length)
              }));
            }
            comp.data.tabs = res;
            changed = true;
          }
        }
      }
    }
    if (data.thirdLayout && removeComponentsSoftAndPrune(data.thirdLayout, getHomeRemovePrefixes(cfg))) {
      changed = true;
    }
    return changed;
  }

  function handleSsrGatewayV1(body, cfg) {
    var removes = MINE_BASE_REMOVES.slice();
    if (cfg.mine_hide_newuser_card) removes = removes.concat(MINE_NEWUSER_REMOVES);
    var blkSep = body.indexOf("\r\n\r\n") >= 0 ? "\r\n\r\n" : "\n\n";
    var lineSep = body.indexOf("\r\n") >= 0 ? "\r\n" : "\n";
    var blocks = body.split(blkSep);
    var out = [];
    var changed = false;

    for (var i = 0; i < blocks.length; i++) {
      var blk = blocks[i];
      if (!blk.trim()) { out.push(blk); continue; }
      var lines = blk.split(lineSep);
      var dataIdx = -1;
      var isTrailer = false;
      for (var j = 0; j < lines.length; j++) {
        if (lines[j].indexOf("event:") === 0 && lines[j].indexOf("trailer") >= 0) isTrailer = true;
        if (lines[j].indexOf("data:") === 0) { dataIdx = j; break; }
      }
      if (dataIdx < 0) { out.push(blk); continue; }
      var jsonStr = lines[dataIdx].slice(5).trim();
      if (jsonStr.indexOf("{") !== 0) { out.push(blk); continue; }
      var parsed;
      try { parsed = JSON.parse(jsonStr); } catch (e) { out.push(blk); continue; }
      if (isTrailer && parsed && typeof parsed["x-bin-length"] !== "undefined") {
        out.push(blk);
        continue;
      }
      var inner = parsed && parsed.data && parsed.data.data;
      if (inner && typeof inner === "object") {
        var mod = false;
        if (removeComponentsHard(inner, removes)) mod = true;
        if (inner.component && typeof inner.component === "object") {
          var ckeys = Object.keys(inner.component);
          for (var c = 0; c < ckeys.length; c++) {
            var ck = ckeys[c];
            if (ck.indexOf("workbench_feed_tab") !== 0) continue;
            var params = inner.component[ck] && inner.component[ck].template && inner.component[ck].template.dataBinding && inner.component[ck].template.dataBinding.param && inner.component[ck].template.dataBinding.param.params;
            if (params && typeof params.experienceCustomData === "string" && params.experienceCustomData.indexOf('"selectedType":"recommend"') >= 0) {
              params.experienceCustomData = params.experienceCustomData.replace('"selectedType":"recommend"', '"selectedType":"favourite"');
              mod = true;
            }
          }
        }
        var hasStruct = Boolean(inner.structure && Object.keys(inner.structure).length > 0);
        var compCount = inner.component ? Object.keys(inner.component).length : 0;
        if (!hasStruct && mod && compCount === 0) {
          changed = true;
          continue;
        }
        if (mod) {
          lines[dataIdx] = "data: " + JSON.stringify(parsed);
          changed = true;
        }
      }
      out.push(lines.join(lineSep));
    }

    if (!changed) return null;
    for (var t = out.length - 1; t >= 0; t--) {
      if (out[t].indexOf("event:") >= 0 && out[t].indexOf("trailer") >= 0) {
        var prefix = out.slice(0, t).join(blkSep) + blkSep;
        var byteLen = utf8Length(prefix);
        var tLines = out[t].split(lineSep);
        for (var l = 0; l < tLines.length; l++) {
          if (tLines[l].indexOf("data:") === 0) {
            try {
              var tObj = JSON.parse(tLines[l].slice(5).trim());
              if (tObj && typeof tObj["x-bin-length"] !== "undefined") {
                tObj["x-bin-length"] = String(byteLen);
                tLines[l] = "data: " + JSON.stringify(tObj);
              }
            } catch (e) {}
          }
        }
        out[t] = tLines.join(lineSep);
        break;
      }
    }
    return out.join(blkSep);
  }

  function handleHomepageOrRender(obj, cfg) {
    var data = obj && obj.data;
    if (!data || typeof data !== "object") return false;
    var changed = false;
    var prefixes = getHomeRemovePrefixes(cfg);

    if (Array.isArray(data.components)) {
      for (var i = 0; i < data.components.length; i++) {
        var c = data.components[i];
        var ct = c && c.componentType;
        if (ct === "v12_homepage_tab") {
          if (cleanLegacyTopBar(c, cfg)) changed = true;
        } else if (ct === "homepage_tabbar_v1") {
          if (cleanV2Tabbar(c, cfg)) changed = true;
          if (c.prefetchPageLayout && removeComponentsSoftAndPrune(c.prefetchPageLayout, prefixes)) changed = true;
        } else if (ct === "homepage_searchbar_v1") {
          if (cleanSearchbarData(c.data, cfg)) changed = true;
        }
      }
    }

    if (data.parentLayout && data.parentLayout.component && typeof data.parentLayout.component === "object") {
      var pkeys = Object.keys(data.parentLayout.component);
      for (var j = 0; j < pkeys.length; j++) {
        var k = pkeys[j];
        var pc = data.parentLayout.component[k];
        var pct = pc && pc.template && pc.template.componentType;
        if (k.indexOf("homepage_tabbar_v1") === 0 || pct === "homepage_tabbar_v1") {
          if (cleanV2Tabbar(pc, cfg)) changed = true;
        } else if (k.indexOf("v12_homepage_tab") === 0) {
          if (cleanLegacyTopBar(pc, cfg)) changed = true;
        }
        if (k.indexOf("homepage_searchbar_v1") === 0 || pct === "homepage_searchbar_v1") {
          if (cleanSearchbarData(pc && pc.data, cfg)) changed = true;
        }
      }
    }

    if (data.prefetchPageLayout && removeComponentsSoftAndPrune(data.prefetchPageLayout, prefixes)) {
      changed = true;
    }
    return changed;
  }

  function handleCybertLayout(obj, cfg) {
    var data = obj && obj.data;
    if (!data || typeof data !== "object" || !Array.isArray(data.components)) return false;
    var scene = String(data.sceneName || "");
    var changed = false;
    function shouldKeep(c) {
      var ct = String((c && c.componentType) || "");
      if (scene === "pegasus_1107035") {
        if (cfg.search_hide_discovery && SEARCH_DISCOVERY_TYPES[ct]) return false;
        if (cfg.search_hide_hotrank && SEARCH_HOTRANK_TYPES[ct]) return false;
      } else if (scene === "pegasus_2384660") {
        if (cfg.zgc_hide_modules && ZGC_TYPES[ct]) return false;
      } else if (scene === "pegasus_2906876") {
        if (ct === "v8_guess_prefer_tab" || ct.indexOf("recommend") >= 0) return false;
      } else if (scene === "pegasus_3277945" || scene === "pegasus_3271198") {
        if (ct === "orderlist_recommend_component" || ct === "v8_guess_prefer_tab" || ct === "guess_empty_margin") return false;
      } else if (scene === "pegasus_3789494") {
        if (ct === "v8_guess_prefer_tab") return false;
      }
      return true;
    }
    function walk(arr) {
      if (!Array.isArray(arr)) return;
      var before = arr.length;
      var kept = arr.filter(shouldKeep);
      if (kept.length !== before) {
        arr.length = 0;
        for (var i = 0; i < kept.length; i++) arr.push(kept[i]);
        changed = true;
      }
      for (var j = 0; j < arr.length; j++) {
        var it = arr[j];
        if (it && typeof it === "object") {
          if (Array.isArray(it.components)) walk(it.components);
          if (Array.isArray(it.children)) walk(it.children);
        }
      }
    }
    walk(data.components);
    return changed;
  }

  function handlePureComponentData(obj, reqData, cfg) {
    var cid = String((reqData && reqData.componentId) || "");
    if (!obj || typeof obj.data !== "object" || obj.data === null) return false;
    if (SEARCHBAR_COMPONENT_IDS[cid] && cfg.search_hide_hotword) {
      return cleanSearchbarData(obj.data, cfg);
    }
    if (ALWAYS_EMPTY_COMPONENT_IDS[cid]) { obj.data = {}; return true; }
    if (NEWUSER_COMPONENT_IDS[cid] && cfg.home_hide_newuser_card) { obj.data = {}; return true; }
    if (DOORWAY_COMPONENT_IDS[cid] && cfg.home_hide_doorway) { obj.data = {}; return true; }
    if (DC_BANNER_COMPONENT_IDS[cid] && cfg.home_hide_dc_banner) { obj.data = {}; return true; }
    if (APLUS_COMPONENT_IDS[cid] && cfg.home_hide_aplus_card) { obj.data = {}; return true; }
    if (YANXUAN_COMPONENT_IDS[cid] && cfg.home_hide_yanxuan_card) { obj.data = {}; return true; }
    if (ZGC_COMPONENT_IDS[cid] && cfg.zgc_hide_modules) { obj.data = {}; return true; }
    if (GYP_COMPONENT_IDS[cid] && cfg.gyp_hide_modules) { obj.data = {}; return true; }
    return false;
  }

  function handleWorkbenchTpp(obj, reqData) {
    var svc = String((reqData && reqData.serviceName) || "");
    if (svc && svc !== "feedTabListService") return false;
    var data = obj && obj.data;
    if (!data || !Array.isArray(data.tabs)) return false;
    var before = data.tabs.length;
    data.tabs = data.tabs.filter(function (t) {
      return t && t.type !== "recommend" && t.title !== "\u63a8\u8350" && t.subTitle !== "\u731c\u4f60\u559c\u6b22";
    });
    var changed = data.tabs.length !== before;
    if (data.selectedType === "recommend" && data.tabs.length > 0) {
      data.selectedType = data.tabs[0].type || "favourite";
      changed = true;
    }
    return changed;
  }

  function isAdCard(item) {
    var d = item && item.data;
    if (d && typeof d === "object") {
      if (
        d.isAd === true || d.isAd === "true" ||
        d.isFmAd === true || d.isFmAd === "true" ||
        d.fmAd === true || d.fmAd === "true" ||
        d.isP4P === true || d.isP4P === "true" ||
        d.isP4p === true || d.isP4p === "true"
      ) {
        return true;
      }
    }
    var ct = String((item && item.template && item.template.componentType) || "");
    return ct.indexOf("home_guess_questionnaire") === 0;
  }

  function handleRecommend(obj, reqData, cfg) {
    var data = obj && obj.data;
    if (!data || typeof data !== "object") return false;
    var appId = String((reqData && reqData.appId) || "");
    var params = parseJsonObject(reqData && reqData.params) || {};
    var bizName = String(params.bizName || (reqData && reqData.bizName) || "");
    var sceneName = String(params.sceneName || (reqData && reqData.sceneName) || "");
    var spmc = String(params.spmc || "");

    if (appId === "39799" || bizName) {
      if (bizName === "input_hotKeyword" && cfg.search_hide_discovery) {
        data.hotKeywordResultNew = {};
        if (Array.isArray(data.result)) data.result = [];
        return true;
      }
      if ((bizName === "trending_search_list" || bizName === "input_billboard" || bizName === "business_opportunity" || bizName === "recommend_search") && cfg.search_hide_hotrank) {
        obj.data = { result: [] };
        return true;
      }
      if (bizName === "home_search" && cfg.search_hide_hotword) {
        data.homeSearchData = [];
        return true;
      }
      if (bizName === "page" && cfg.search_hide_hotword && data.page && Array.isArray(data.page.tabs)) {
        var mod = false;
        for (var i = 0; i < data.page.tabs.length; i++) {
          var tab = data.page.tabs[i];
          var urlKeys = ["contentPageUrl", "suggestPageUrl"];
          for (var j = 0; j < urlKeys.length; j++) {
            var uk = urlKeys[j];
            if (typeof tab[uk] === "string" && tab[uk].indexOf("placeholder") >= 0) {
              tab[uk] = stripPlaceholder(tab[uk]);
              mod = true;
            }
          }
        }
        return mod;
      }
    }

    if (appId === "38046" && cfg.search_hide_hotword) {
      obj.data = { result: [] };
      return true;
    }

    if (appId === "42435") {
      if (sceneName === "pegasus_3979195" || spmc.indexOf("a26319.27966781") >= 0) {
        data.items = [];
        data.hasMore = false;
        return true;
      }
      if (Array.isArray(data.items)) {
        var before = data.items.length;
        data.items = data.items.filter(function (it) {
          if (isAdCard(it)) return false;
          var ct = String((it && it.template && it.template.componentType) || "");
          if (cfg.home_hide_maybe_like && ct.indexOf("new_v10_hotwords_image_text") === 0) return false;
          return true;
        });
        return data.items.length !== before;
      }
    }

    if (appId === "32517" && data.innerMap && Array.isArray(data.innerMap.items)) {
      var before2 = data.innerMap.items.length;
      data.innerMap.items = data.innerMap.items.filter(function (it) { return !isAdCard(it); });
      return data.innerMap.items.length !== before2;
    }

    return false;
  }

  try {
    if (typeof $request === "undefined") { $done({}); return; }
    if (typeof $response === "undefined") {
      var reqH = $request.headers;
      if (!reqH || typeof reqH !== "object") { $done({}); return; }
      var outH = {};
      var rkeys = Object.keys(reqH);
      for (var i = 0; i < rkeys.length; i++) {
        var rk = rkeys[i];
        var rl = rk.toLowerCase();
        if (rl === "available-dictionary" || rl === "x-zstd" || rl === "accept-encoding") continue;
        outH[rk] = reqH[rk];
      }
      outH["Accept-Encoding"] = "gzip";
      $done({ headers: outH });
      return;
    }

    if (isOtherApp()) { $done({}); return; }
    var url = $request.url || "";
    var body = $response.body;
    if (!body || typeof body !== "string") { $done({}); return; }

    var cfg = loadArgs();
    if (/\/gw\/mtop\.alibaba\.cbu\.app\.page\.protocol\.ssrgateway\/1\.0\//i.test(url) && (body.indexOf("id:") === 0 || body.indexOf("\ndata:") >= 0)) {
      var sseOut = handleSsrGatewayV1(body, cfg);
      if (sseOut !== null) finishWithBody(sseOut, body);
      else $done({});
      return;
    }

    var obj;
    try { obj = JSON.parse(body); } catch (e) { $done({}); return; }
    var changed = false;

    if (/\/gw\/mtop\.taobao\.upp\.service\.gateway\//i.test(url)) {
      if (obj.data && typeof obj.data === "object") {
        obj.data.policies = [];
        obj.data.globalControlPolicies = [];
        obj.data.plan = {};
        obj.data.schemeMapCache = {};
        changed = true;
      }
    } else if (/\/gw\/mtop\.alibaba\.cbu\.rehoboam\.getprotocol\//i.test(url)) {
      if (obj.data && typeof obj.data === "object") { obj.data.result = []; changed = true; }
    } else if (/\/gw\/mtop\.alibaba\.cbu\.rehoboam\.taskinstance\.makedecision\//i.test(url)) {
      if (obj.data && typeof obj.data === "object") { obj.data.decisionResult = { success: false }; changed = true; }
    } else if (/\/gw\/mtop\.alibaba\.cbu\.app\.homepage\.startup\//i.test(url)) {
      if (obj.data && typeof obj.data === "object") { obj.data = { mind: {} }; changed = true; }
    } else if (/\/gw\/mtop\.alibaba\.cbu\.app\.page\.protocol\.ssrgateway\/2\.0\//i.test(url)) {
      changed = handleSsrGatewayV2(obj, cfg);
    } else if (/\/gw\/mtop\.alibaba\.cbu\.app\.(?:homepage\.protocol|protocol\.renderbystructure)\//i.test(url)) {
      changed = handleHomepageOrRender(obj, cfg);
    } else if (/\/gw\/mtop\.alibaba\.cybert\.getlayoutprotocols\//i.test(url)) {
      changed = handleCybertLayout(obj, cfg);
    } else if (/\/gw\/mtop\.alibaba\.wcs\.getpurecomponentdata\//i.test(url)) {
      changed = handlePureComponentData(obj, getRequestData(), cfg);
    } else if (/\/gw\/mtop\.alibaba\.cbu\.app\.workbench\.tpp\//i.test(url)) {
      changed = handleWorkbenchTpp(obj, getRequestData());
    } else if (/\/gw\/mtop\.1688\.wirelesscenter\.recommend\.getpokerirecomcard\//i.test(url)) {
      if (obj.data && typeof obj.data === "object") {
        obj.data.result = [];
        if ("hasMore" in obj.data) obj.data.hasMore = false;
        changed = true;
      }
    } else if (/\/gw\/mtop\.relationrecommend\.wirelessrecommend\.recommend\//i.test(url)) {
      changed = handleRecommend(obj, getRequestData(), cfg);
    } else if (/\/gw\/mtop\.1688\.buyerservice\.promotion\.qomolangma\.card\.build\//i.test(url)) {
      if (cfg.gyp_hide_modules && obj.data && typeof obj.data === "object") { obj.data.data = []; changed = true; }
    } else if (/\/gw\/mtop\.1688\.industry\.app\.homepage\.v5\.topcontrol\//i.test(url)) {
      if (cfg.gyp_hide_modules && obj.data && typeof obj.data === "object") { obj.data.result = {}; changed = true; }
    }

    if (changed) finishWithBody(JSON.stringify(obj), body);
    else $done({});
  } catch (err) {
    console.log("[1688_plus] ERROR: " + String(err));
    $done({});
  }
})();
