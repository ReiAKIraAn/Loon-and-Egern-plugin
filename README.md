# Loon and Egern Plugin

Personal **Loon** & **Egern** plugins and scripts for ad-blocking, tracker rejection, and UI cleanup.  
自用 **Loon** 与 **Egern** 插件及脚本仓库，主要用于去广告、拦截埋点上报与界面净化。

---

## Plugins / 插件列表

| Name / 名称 | Description / 描述 | Tag | System | Updated | Raw Link / 订阅地址 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **阿里巴巴去广告（自用增强版）** | Remove splash, popup, P4P, banner, hotword, and recommendation feed ads in 1688 (supports 12.32.2 `renderbystructure` / `homepage_tabbar_v1` / `tabList`, keeps only Home tab by default). / 移除 1688 开屏、弹窗、P4P、横幅、热词及推荐瀑布流，完整适配 12.32.2 新版首页协议，顶栏默认仅保留「首页」。 | `去广告` | `iOS` | `2026-12-26` | [1688.plugin](https://raw.githubusercontent.com/ReiAKIraAn/Loon-and-Egern-plugin/refs/heads/main/1688.plugin) |
| **Reddit 去广告** | Remove promoted posts and ad comments in Reddit feeds & comment threads (`cf.gql-fed.reddit.com`). / 移除 Reddit 首页/社区信息流推广及评论区广告。 | `去广告` | `iOS` | `2026-12-26` | [Reddit_Remove_Ads.plugin](https://raw.githubusercontent.com/ReiAKIraAn/Loon-and-Egern-plugin/refs/heads/main/Reddit_Remove_Ads.plugin) |
| **美团去广告（自用净化版）** | Block Meituan Shark/mQUIC (`REJECT-DROP` on IPs to prevent retry storms) & private HTTPDNS to enable HTTPS cleanup (`12.71.402`); hide "小团" tab (optional "视频"), cart bottom recs & banner, all Mine modules below Orders, home ad/live/topic cards (full home feed kept by default), search hotwords, AI skills, splash ads & floating layers. / 精准阻断美团 Shark/mQUIC（IP 采用 `REJECT-DROP`）与私有 HTTPDNS 以启用 HTTPS 净化（适配 12.71.402）；移除底栏「小团」（可选「视频」）、购物车底部推荐与横幅、「我的」页订单下方全部模块、首页广告/直播/话题卡片（全部推荐默认保留）、搜索热词、AI 技能、开屏广告与浮层弹窗。 | `去广告` | `iOS` | `2026-12-26` | [Meituan.plugin](https://raw.githubusercontent.com/ReiAKIraAn/Loon-and-Egern-plugin/refs/heads/main/Meituan.plugin) |

---

## Usage / 使用说明

### English
1. Copy the **Raw Link** of the plugin you want from the table above.
2. Open **Loon** -> **Plugins** -> **+** -> paste the Raw URL to install (make sure **MITM**, **Rewrite**, and **Script** are enabled and your CA certificate is trusted).
3. Force-quit and reopen the target app to apply changes.
4. For plugins with `[Argument]` switches (such as `1688.plugin`, `Meituan.plugin`), tap the plugin in Loon to toggle individual modules.

### 中文
1. 复制上方表格中对应插件的 **Raw 订阅地址**。
2. 打开 **Loon** → **插件** → **+** → 粘贴 Raw 链接导入（确保已开启 **MITM**、**重写**、**脚本**，且已信任 CA 证书）。
3. 将目标 App 从后台彻底划掉后重新打开即可生效。
4. 如插件包含 `[Argument]` 开关（如 `1688.plugin`、`Meituan.plugin`），可在 Loon 插件详情页按需开关单个模块。

---

## Plugin Header Format / 插件头部规范

All plugins in this repository follow a unified metadata header:  
本仓库所有插件统一包含以下头部字段（名称、描述、作者、图标、Tag、系统、时间）：

```ini
#!name = <Plugin Name / 插件名称>
#!desc = <Description / 插件描述>
#!author = ReiAKIraAn[https://github.com/ReiAKIraAn/Loon-and-Egern-plugin]
#!icon = <Icon URL / 图标链接>
#!tag = <Tag / 分类标签>
#!system = iOS
#!date = YYYY-MM-DD
```

---

## Notes / 说明
- For personal use and learning/debugging only. / 仅供个人学习、抓包调试与自用。
- Scripts are hosted in the same repository and referenced via `raw.githubusercontent.com`. / 配套脚本存放于本仓库根目录，通过 `raw.githubusercontent.com` 引用。
