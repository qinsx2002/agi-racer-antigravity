# AGI Racer — 源码工程复刻（基于 morluto/rea 静态逆向分析）

本项目基于 **`morluto/rea`**（`rea-agents 7.0.0` + `Wakaru 1.14.0` + `Node 26.14.0`）对 [`https://ainthropos.itch.io/agi-racer`](https://ainthropos.itch.io/agi-racer)（嵌入源 `https://html-classic.itch.zone/html/21728356/`）完成全量静态结构恢复、39 段 GLSL 着色器抽离、Rust/WASM 顶点打包器源码重建与模块化 ES Module 重构。

## 一、运行方式

```bash
npm install
npm run dev           # 本地开发预览（Vite）
npm run build                 # 生产构建至 dist/
npm run build:single          # 构建极限瘦身单文件离线 HTML 至 dist-single/agi-racer.html（~425 KiB）
npm run build:single:perf     # 构建极致性能单文件离线 HTML 至 dist-single/agi-racer-perf.html（~3.3 MiB，含 F3/F4 性能面板与自动 DRS）
npm run build:single:lossless # 构建无损原始资产单文件 HTML 至 dist-single/agi-racer-lossless.html（~27.2 MiB）
npm run preview       # 预览 dist/
```

如需重新编译 Rust/WASM 顶点打包器（`public/racer.wasm`）：

```bash
npm run test:wasm
cargo build --manifest-path wasm/Cargo.toml --target wasm32-unknown-unknown --release
cp wasm/target/wasm32-unknown-unknown/release/agi_racer_wasm.wasm public/racer.wasm
```

## 二、键位说明

- `W` / `↑`：油门
- `S` / `↓`：刹车（刹停后持续按住进入倒挡）
- `A` / `D` 或 `←` / `→`：转向（按键即从自动巡航无缝接管）
- `Space`：手刹漂移（过弯积攒漂移能量并在出弯触发短时加速爆发）
- `Shift`：能量推进（Boost）
- `Enter`：交还给自动巡航 AI 观赛
- `P` / `Esc`：暂停 / 恢复
- `R`：重置赛道
- `M`：静音切换
- `F3`：切换实时性能 HUD（仅 `agi-racer-perf.html`）
- `F4`：切换自动动态分辨率 Auto-DRS（默认关闭 100% 原生分辨率，仅 `agi-racer-perf.html`）

## 三、项目架构

| 目录 / 文件 | 职责 |
| :--- | :--- |
| `index.html` | 页面壳与启动加载遮罩（`#boot`、`#c` WebGL 2 画布） |
| `src/main.js` | 启动编排、离屏渲染目标管理、键盘/指针控制与主渲染循环 |
| `src/core/math.js` | 标量数学、`vec3`/`mat4`/`quat`、Mulberry32 PRNG、2D/3D 哈希噪声、FBM 与 Catmull-Rom 样条 |
| `src/core/spring.js` | 隐式欧拉多通道阻尼弹簧解算器（底盘姿态与车内镜头惯性） |
| `src/core/webgl.js` | WebGL 2 上下文、Reversed-Z (`EXT_clip_control`)、异步并行着色器编译队列、纹理/FBO 与贴图加载 |
| `src/core/geometry.js` | 程序化 `MeshBuilder`（曲面、放样、带状、管状、岩石）、32 字节交错顶点打包与玻璃分流 VAO |
| `src/core/wasmBridge.js` | `racer.wasm` 顶点打包桥接器（支持无 WASM 时透明回退至位级一致的 JS 实现） |
| `src/audio/stageAudio.js` | 车辆状态机、护栏碰撞、6 速序列式变速箱与 3D 空间化 Web Audio 引擎（15 路 MP3 音轨 + 车舱早期反射） |
| `src/world/flora.js` | 针叶/阔叶树冠、蕨类莲座、草叶与树干程序化网格生成 |
| `src/world/forestStage.js` | 2048m 雨林循环赛道、湿滑沥青镜面反射、积水、木桥/护栏、屏幕空间接触 AO 与层云天空 |
| `src/cockpit/driverRig.js` | 车手躯干、拉力头盔与面罩、布料褶皱变形袖管、缝线管状结构与手套建模 |
| `src/cockpit/cockpitStage.js` | WRC 级别防滚架、翻毛皮中控、实时数字仪表与换挡灯、方向盘与拨片、雨刷、挡风玻璃水滴粒子物理与胶片合成 |
| `src/simulation/stageSurveyData.js` | 600 采样点赛道 30Hz 颠簸震动（X/Y）与弯道转向勘测数据 |
| `src/simulation/paceProfile.js` | 2048m 赛道三次埃尔米特配速剖面、桩号/时间互转、自动换挡时间表与侧向抓地力曲线 |
| `src/simulation/raceController.js` | 自动巡航与玩家接管切换、轮胎纵横向抓地、手刹漂移、推进、涉水与悬架镜头合成 |
| `src/shaders/` | 全部 **39 个独立 `.glsl` 着色器源码文件**（含 6 个 `#include` 公共库、森林、座舱、挡风玻璃雨滴与后处理）及索引 `src/shaders/index.js` |
| `wasm/src/lib.rs` | 独立重建的 Rust/WASM 源码（导出 `wasm_alloc`、`wasm_free`、`boot_pack_vertices_32`，经自动化对照验证与原 WASM 字节差异为 `0`） |
| `public/art/*.png` | 6 张原始材质贴图（`stage-stock`、`asphalt`、`bitumen`、`wood`、`concrete`、`hide`） |
| `public/audio/*.mp3` | 15 个原始音频干声（引擎、传动、漂移、雨声、水花、雨刷、底盘异响与碰撞） |
| `docs/REA_EVIDENCE.md` | `morluto/rea` 完整分析证据、文件摘要与还原边界说明 |

## 四、版权与使用说明

本项目作为基于 `morluto/rea` 的静态逆向研究与源码架构还原交付，包含原作品的贴图与音频资源用于本地 100% 还原运行；原游戏版权归 Ainthropos 所有，请仅用于个人学习与技术研究，勿用于未经授权的商业分发。
