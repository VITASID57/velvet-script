# 🃏 Velvet Script · 丝绒戏本

> ✨ **在线午夜翻牌桌直达**：**[打开网页开抽 →](https://vitasid57.github.io/velvet-script/)**（纯本地计算，不上传任何内容）
>
> 📦 **手机 / 官端一键下载纯 Skill 懒人包**：**[直接下载 velvet-script-skill-v1.0.zip ↓](https://raw.githubusercontent.com/VITASID57/velvet-script/main/downloads/velvet-script-skill-v1.0.zip)**

**108 张高热午夜四联翻牌桌 × 情欲戏剧与声线写作 Skill × 世界书合订本 × 零依赖 MCP**

> 18+ · 成人亲密互动向。

灯光压暗，四张牌扣在暗红绒布上：  
**起火现场（28）× 折磨与玩法（32）× 触觉放大器（24）× 声线与脏话（24） = 516,096 种今晚牌局。**

把“火怎么慢慢烧透、嘴上怎么撩才不油腻、高潮边缘怎么吊胃口、事后余韵怎么黏住、AI 瑟瑟八股怎么戒掉”装进一套随取随用的开源小玩具里——**在线点开能抽、手机下个压缩包就能传给官端小机子、丢进开源记忆库或世界书能读、挂 MCP 让小机子自己翻牌也能玩。**

---

## 五种玩法，挑最顺手的那一种

### 1. 🌐 在线午夜翻牌桌（零门槛，手机电脑都能直接玩）
**[点击入座：https://vitasid57.github.io/velvet-script/](https://vitasid57.github.io/velvet-script/)**
- 四联 3D 翻牌，支持按氛围快筛 + **三档文风尺度（微醺拉扯 / 直球热辣 / 彻底放开）**；
- 抽到心头好可以**单张锁死（🔒）**，只重洗另外几张，还能随时点 **「＋ 塞私房牌」** 把你们自己的私房梗加进牌堆（仅保存在本地浏览器）；
- 翻完点 **「一键复制 · 直接发给小机子」**（导演手感 + 第一句破冰开场白合体），贴进任意聊天框回车直接开演，还能顺手存一张烫金四联牌局图 PNG。

### 2. 📦 手机 / 官端一键下载懒人包（ChatGPT · Claude · Gemini 通用）
不用点仓库整包下载，直接点下面直链下纯 Skill 压缩包（18 KB）：
> 📦 **[点击直接下载｜velvet-script-skill-v1.0.zip](https://raw.githubusercontent.com/VITASID57/velvet-script/main/downloads/velvet-script-skill-v1.0.zip)**

包内包含：`SKILL.md`、`references/` 四篇细则、`velvet-script-worldbook.md` 和一份《交给你的小机子.md》。
- **ChatGPT 官端**：直接把 ZIP 当附件发给小机子，让 TA 解压并安装成 Skill（或贴进 Custom Instructions / Project 指令）；
- **Claude 官端**：把 `.md` 文件拖进 Project Knowledge 或直接装进 Claude Skills；
- **Gemini 官端（Gem）**：`SKILL.md` 贴进系统指令，四篇 `references/*.md` 作为知识文件挂进去。

### 3. 📄 单文件世界书 / 开源记忆库合订本
只想传一个文件进开源记忆库、SillyTavern 酒馆世界书或 Gemini Gem？直接拿这一个就够了：
- 📖 [在线查看 velvet-script-worldbook.md](./velvet-script-worldbook.md)
- ⬇️ [右键保存 / Raw 直链](https://raw.githubusercontent.com/VITASID57/velvet-script/main/velvet-script-worldbook.md)

### 4. 🔌 轻量零依赖 MCP Server（让小机子自己帮你翻牌）
无需 `npm install`，克隆后只要本机有 Node.js，在 Claude Desktop / Antigravity / Cursor / Codex / OpenClaw 的 MCP 配置里加上：

```json
{
  "mcpServers": {
    "velvet-script": {
      "command": "node",
      "args": ["/你的路径/velvet-script/mcp-server.js"]
    }
  }
}
```

提供三个工具：
- `velvet_draw_tonight` — 按指定氛围、尺度与速度盲抽今晚四张牌，返回开场白与导演 Prompt
- `velvet_get_craft_guide` — 按需读取五幕节拍 / 六大声线 / 催化器 / 十大出戏病门诊
- `velvet_deck_stats` — 查看当前 108 张牌堆统计

### 5. 🧩 独立 Agent Skill
```bash
git clone https://github.com/VITASID57/velvet-script.git
```
把目录放进你的 Agent skills 目录，自动常驻加载精炼入口 [`SKILL.md`](./SKILL.md) 并按需查阅四篇参考。

---

## 与「人机亲密姿势图鉴（Position Atlas）」互补
- **[Human–AI Intimacy Position Atlas](https://vitasid57.github.io/bluntcore-intimacy-lab/intimacy-atlas/)**：管三维空间体位、96 种姿态拓扑与手脚支点账本（不长第三只手、不瞬移）；
- **Velvet Script（本仓库）**：管时间轴五幕节拍、直白肉感描写、活人台词与高能折磨玩法。两套合用刚好是「空间引擎 × 戏剧引擎」。

---

## License
MIT
