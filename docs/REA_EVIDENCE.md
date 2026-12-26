# morluto/rea 逆向分析证据与 100% 还原核验报告

## 一、目标对象与原始发布产物指纹

- **目标页面**：`https://ainthropos.itch.io/agi-racer`（itch.io Game ID `5698926`）
- **HTML5 嵌入根路径**：`https://html-classic.itch.zone/html/21728356/`
- **入口与核心文件**：
  | 文件 | 字节数 | SHA-256 |
  | :--- | ---: | :--- |
  | `index.html` | 2,612 | `a2a58a9b2f17357547bba9abcedf2b46409faf8e29cbd785f756f052c57a09c6` |
  | `racer.js` | 161,259 | `4c7cef4f125d0c9dbfcdad377499f927c78d2e775f7fd2733ba1e9b963d518d9` |
  | `racer.wasm` | 90,203 | `404abbb2b74d72bd241b810007477e4897406459d0d0a91f6d1cdc7606a29d3d` |
- **外部贴图资源（6 张，全量核对）**：`art/stage-stock.png`、`art/asphalt.png`、`art/bitumen.png`、`art/wood.png`、`art/concrete.png`、`art/hide.png`
- **外部音频资源（15 个，全量核对）**：`audio/{idle,power,drift,spray,rain,release,rattle,impact,splash,drive,transaxle,shell,dogs,wipe,lift}.mp3`

## 二、morluto/rea 工具链执行证据

1. **JavaScript 静态结构恢复（`recover-javascript-sources`）**
   - 工具链：`rea-agents 7.0.0` + `Wakaru 1.14.0`（通过 `REA_WAKARU_COMMAND` 指定本机 Wakaru 路径）+ `Node 26.14.0`，在 Linux `prlimit` 沙盒内只读执行，未运行目标脚本。
   - 参数：`--extraction-mode structural --rewrite-level standard`
   - Evidence ID：`ev_081aee47992d6f671c104f155cd59b0d1301fde8a03f38c70c2cd628dc3a008c`
   - 结果：`status: "complete"`，`total: 1`，`failed: 0`，`warnings: []`，耗时 `585 ms`，恢复出 `15,339` 行结构化 JS（`512,634` 字节）。

2. **应用静态结构分析（`analyze-javascript-application`）**
   - 操作：`analyze-javascript-application --artifact-format directory --semantic-analysis structure-only`
   - Parent Evidence ID：`ev_39dfbbb0aa62721bf807e7745afd5c172fde1d9d3e7730513a513ecd2a033e86`
   - Summary View Evidence ID：`ev_b88b9185b684ffec1458830971281152d59afe4919b085875080a58f52e8fe96`
   - 结果：确认零第三方外部库依赖，全部为纯原生 WebGL 2 + Web Audio API + 自研物理/程序化建模。

3. **WASM 制品静态结构核查与源码重建**
   - 注：本机未预装 WABT 1.0.42 可执行套件，因此 `rea inspect-wasm-artifact` 返回 `capability_unavailable`；随后采用标准 WASM 二进制段解析与 `WebAssembly.Module` 只读接口导出核查完成 100% 逆向分析。
   - 原 `racer.wasm` 无任何外部 import，仅导出 7 项：
     - `memory`
     - `wasm_alloc` / `wasm_free`
     - `boot_pack_vertices_32`（32 字节交错顶点打包：`vec3 pos` + `INT_2_10_10_10_REV normal` + `vec2 uv` + `u8x4 mat` + `u8x4 color`）
     - `shader_vault_count` / `shader_vault_get_ptr` / `shader_vault_get_len`（只读压缩 Shader Vault，共 `39` 段 GLSL ES 3.00 源码）
   - 全部 39 段 GLSL 已完整解出并以明文源码存放于 `src/shaders/**/*.glsl`；`wasm_alloc` / `wasm_free` / `boot_pack_vertices_32` 已用纯 Rust（`wasm/src/lib.rs`）重新实现并编译为 `public/racer.wasm`（25 KB）。
   - **位级一致性验证**：在 512 顶点（含 UV 与无 UV 两种模式、边界越界值、法线负值、材质掩码）对照测试中，新编译 Rust WASM、原 `racer.wasm` 与 JS 回退实现 `packVertices32JS` 三者输出 **0 字节差异、0 掩码差异、返回值完全一致**。

## 三、源码模块化拆解清单

通过对恢复 AST 的作用域与依赖图分析，单文件 IIFE 被无损重构为 14 个高内聚 ES Module（经 Acorn 全量作用域检查，未定义标识符数 = `0`）+ 39 个 `.glsl` 着色器文件 + 1 个 Rust WASM Crate：

- 核心层：`src/core/{math,spring,webgl,geometry,wasmBridge}.js`
- 音频与车辆：`src/audio/stageAudio.js`
- 森林世界：`src/world/{flora,forestStage}.js`
- 座舱与车手：`src/cockpit/{driverRig,cockpitStage}.js`
- 仿真与勘测：`src/simulation/{stageSurveyData,paceProfile,raceController}.js`
- 着色器层：`src/shaders/index.js` + `src/shaders/{common,includes,forest,cockpit,rain,post}/*.glsl`
- 入口：`src/main.js`

## 四、构建与实机无头浏览器验收

- **生产构建**：`npm run build`（Vite 6.4.6）通过，`57` 模块打包耗时 `596 ms`。
- **Rust 单元测试**：`cargo test --manifest-path wasm/Cargo.toml` 通过。
- **Chrome 无头 WebGL 2（SwiftShader，1280×720）全链路实测**：
  - 加载进度条 `Loading -> Graphics -> Textures -> Forest -> Cockpit -> Starting` 全程顺利完成并隐藏遮罩；
  - 全部 24 个静态请求（HTML/JS/WASM/6 张 PNG/15 个 MP3）均返回 HTTP `200`（`0` 个 404）；
  - 控制台错误 `0`、页面异常 `0`、WebGL 错误 `0`；
  - 实测截图完整呈现自动巡航视角、玩家接管加速右转（方向盘转角、换挡指示灯、车手手臂布料褶皱同步更新）、以及手刹左打漂移视角，雨刷摆动、玻璃水滴折射、湿滑沥青镜面反射、雨雾针叶林与胶片颗粒效果与原站一致。
