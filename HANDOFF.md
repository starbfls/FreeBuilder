# FreeBuilder

创建页和大世界已更名为 FreeBuilder，保留原存档库名。editor/freebuilder.js 放置 SVG 图标，editor/sky.css 控制布局，editor/atlas-tools.js 配置文化包主题色。大世界缩略图使用 editor/icons/world.js 和 world.webp。模型修改后运行 node tests/world-browser.cjs --atlas --icons，通过 tools/atlas-icons.js 调用大世界实际渲染器生成预览；随机模型取代表变体。运行 node tests/world-browser.cjs --atlas --build --preview --cover 更新创建页街景，再用 --atlas --journey 验证创建与返回。

## 晴空箱庭界面与本机存档

- editor/atlas.html 是创建页，editor/atlas-world.html 是建设页。sky.css 覆盖原样式。素材库收起后底部工具仍可用。点击世界名称改名，左上角标题返回。
- atlas-shelf.js 通过 IndexedDB 保存各世界的完整 .atlas 快照和独立目录。新建或导入后可手动保存，建设、改名、撤销和重做后 850 ms 自动保存，Ctrl+S 手动保存，导出供跨浏览器备份。仅本浏览器有效，不跨设备同步。旧箱庭仍然走原存档。存档配额不足时请先导出。
- 回归用 node tests/world-browser.cjs --atlas --slots 检查最大图自动保存、副本隔离、恢复和删除；--atlas --journey 检查创建及进出；--atlas --build --preview 检查建设面板。

## 晴空箱庭 03 / 04

- atlas-forest.js 近景松枝、阔叶叶簇、草叶花瓣与岸石，atlas-verge.js 控制花带、岸边和草地石组。保留实例化、种子以及原水域交互。atlas-surface.js 负责草地和湖海动态，atlas-rivers.js 负责沿河流向的水纹和岸线。水面为着色器动画，海面也参与可见区域动画调度。
- 最大图 node tests/world-browser.cjs --atlas --preview 检查森林，--atlas --river --preview 检查七种近景。自然区平移 60 FPS，另测 --atlas --transport 密集建设 57 FPS。截图在 .local/atlas-spruce.png 和 .local/atlas-river-*.png。下一步为 05 街区建筑示范重制。

## 晴空箱庭 01 / 02

- 大世界 WebGL 的阳光、冷色阴影、近景五点 PCF、建筑局部 AO 和材质已经接入。阴影投射方向和着色法线要一起改，见 atlas-light.js、atlas-forest.js、atlas-relief.js、atlas-sculpt.js。没有修改 UI 和存档格式。
- atlas-finishes.js 在 atlas-architecture.js 之前加载。skyParts 提供带倒角的块体、窗、门、花箱、雨棚、烟囱。新模型显式指定 skyMaterial。旧打包网格没有完整材质标签，skyFinish 用色值与法线推断；雾都联排另有色板。首次构建变体时以 48³ 局部占用网格估算顶点遮蔽，上传到属性 8，每顶点 2 字节，所有实例共享。不是全场景实时 AO。已在猎人小屋、长椅、路灯和联排窗沿使用新构件，尚未逐栋重建文化包。
- 运行 node tests/world-browser.cjs --atlas --build --preview 生成 .local/atlas-sky.png 草地样片和 .local/atlas-build-160.png 雪地样片。--migration 检查导入模型，--transport 检查密集城镇与预览。最大图自然区平移 60 FPS，2029 项建设平移 58 FPS、P95 23.6 ms，预览 60 FPS。

## 大世界美术 F

- 大世界营造面板提供选择、选路、多选。再次点击取消，选中建筑后点空地移动，R 旋转，Esc 退出。选路可点所在格，道口用“切换线路”。多选按六边形拖动增选，从已选格开始减选，Shift 拖动平移。范围可选全部、仅道路、建筑与物件。Delete 批量移除，仅影响建设对象。批量移动以首选对象的首格为锚点，保留编号和朝向。车站、地标桥、路段与交通工具需单独移动。整批撤销和重做，不改存档格式。
- `editor/atlas-tools.js` 负责交互和占地轮廓，`atlas-forest.js` 的 emit 统一正式模型和半透明预览，移除了按鼠标位置手绘道路的重复逻辑。按需渲染 1 像素的建设对象编号，按地形深度裁剪，不把植被当成可选对象。`atlas-lots.js` 按本地索引查格并验证，`atlas-build.js` 整批记一次历史。移除有车线路时必须同时选中车辆。
- 最大图 1024 × 640，种子 486173，湿润。Chrome 无头复测 `node tests/world-browser.cjs --atlas` 生成 1591 ms、3D 419 ms、重载 962 ms、平移 60 FPS。加 `--transport` 验证 2029 项建设，重载 1009 ms，平移 59 FPS，近景连续预览 60 FPS。加载耗时有波动，另一次同规模建设重载 1400 ms。加 `--build --preview` 检查道口切换、格心吸附、增减选、移动碰撞和撤销，截图在 `.local/atlas-ghost.png`。单测用 `node tests/atlas-roads.cjs`、`node tests/atlas-build.cjs`、`node tests/atlas-hex.cjs`。

## 大世界美术 E

- 旧版和大世界共用 `editor/route-curve.js` 的轨距、曲线、轨面、枕木、铺装色板和道口部件。旧版仍使用 Three.js，大世界用 `atlas-roads.js` 与 `atlas-forest.js` 的实例网格。铁轨高度与车站衔接，平交道口跟随公路两端，桥梁和铁路道口参与投影。跨格河段共享抬高的接点，高架桥按谷底延长桥墩。
- `editor/atlas-lots.js` 按占地生成城镇石板和乡间碎石遮罩，`atlas-relief.js` 局部更新纹理，`atlas-surface.js` 直接在地形着色，避免方形地基。铺装由占地推导，无新增存档字段。普通房屋仍不生成道路出口。
- 最大图本机测试 `node tests/world-browser.cjs --atlas` 生成 759 ms、3D 198 ms、重载 517 ms、平移 60 FPS。另加 `--transport` 测试 2029 个建设对象，重载 637 ms，平移 60 FPS，P95 17.5 ms。分次测试数据仅供参考。加 `--streets` 检查道口与三类桥梁并输出 `.local/atlas-street-*.png`。单元测试 `node tests/atlas-roads.cjs`。

## 大世界美术 C / D

- 3D 自然地貌放大后，左键横拖转向、纵拖调俯角，右键、中键或 Shift 拖动平移。铺路时左键仍连铺。Q / E 和三档俯角保留。近景勾选网格显示地块，远景显示分区。
- `editor/atlas-relief.js` 在 6–8 像素/格过渡到六边形，每块以中心与六个共边顶点组成 6 个三角面，复用 32 × 32 分区的索引。全图继续使用简化网格。奇数行右移半格，`atlas-grid.js` 负责吸附，`atlasGround` 在 `atlas-forest.js`，与 `atlas-hydro.js` 的射线拾取以及 `atlas-tools.js` 坡面预览对应。旧档坐标格式不变，坡地高度和河源宽度可能有变化。
- 草色与湖水在 `atlas-surface.js`，河岸、流水和汇流在 `atlas-rivers.js`。新文件 `atlas-verge.js` 对可见区域按种子补野花、岸石和芦苇，复用植被缓存、建设遮挡和 LOD。无独立保存数据。
- `node tests/atlas-hex.cjs` 校验 294 个扇区与拾取。浏览器测试用 `node tests/world-browser.cjs --atlas`，可分别追加 `--river --preview`、`--build --preview`、`--transport`。实景在 `.local/atlas-river-meadow.png`、`.local/atlas-river-lake.png`、`.local/atlas-hex.png`。
- 最大图 1024 × 640 本机抽测，生成 1983 ms，切入 3D 411 ms，重载 1631 ms，连续平移 60 FPS，P95 17.5 ms。另测 2029 个建设对象重载 1754 ms，平移 60 FPS，P95 17.2 ms。

## 大世界美术 A / B

- 在 `editor/atlas-world.html` 的 3D 自然地貌中放大，Q / E 或箭头每次旋转 60°，角度按钮轮换 47°、36°、60°。全图和二维保持北向。镜头不写入存档。投影和逆变换共用 `editor/atlas-camera.js`，拾取用 `waterways.hydro.pick`，覆盖层用 `frame.project`。
- `editor/atlas-light.js` 管理近景深度阴影图，静止镜头复用，远景淡出。建筑和树木等实例投影，山地未参与山体间投影。玻璃按源材质透明度单独绘制，北岸站重烘焙用 `node tools/bake-rows.cjs --transit`。草地和河岸进度见上文。
- 最大图 1024 × 640 本机浏览器抽测，`node tests/world-browser.cjs --atlas` 生成 1955 ms，切入 3D 498 ms，平移 60 FPS。另跑 `node tests/world-browser.cjs --atlas --transport`，种子 486173，湿润，2029 个建设对象，平移 60 FPS，P95 17 ms。测试检查六个朝向、三档俯角、落点、透明面、阴影缓存及存档，结束后生成 `.local/atlas-transport.png`。平移帧率不代表静置动画刷新率。

新版主线已到第八阶段 C，已拆分生成页和建设页，接入文化建筑、交通工具、聚落命名与小型文化组合。先读本页开头和水域接口，再按需查后面的旧版资料。项目根目录为 `D:\web\landscape`。单人、纯前端，目标是在可自定义的随机自然世界里自由建设文化聚落和交通网络。

## 新版进度与入口

- 直接打开 `editor/atlas.html`。下列 atlas 文件均在 `editor/`。旧入口 `editor.html` 仍保留十二套文化包与旧存档。旧版 15000 项限制不适用于新版自然格数。
- 第一至四阶段。 `atlas.js` 管界面和 Worker，点击生成才统一计算。`atlas-core.js` 管种子、大陆海洋、纬度气候、降水与海拔。分区 32×32，最大 1024×640 共 655360 格。保留连续海拔，建设按平原、丘陵、山地判断。`atlas-water.js` 生成河网与流域，`atlas-features.js` 生成稀有地貌。已取消岩性数据和山地侵蚀选项。
- 第五至六阶段。 `atlas-ecology.js` 结合气候、降水、大陆偏好分配群落。干旱仍有绿色草地。植被覆盖、动物和火山均自动生成。`atlas-relief.js` 为自定义 WebGL2 渲染器，`atlas-surface.js` 与 `atlas-sculpt.js` 处理过渡、地表与特殊地貌。`atlas-forest.js`、`atlas-flora.js`、`atlas-botany.js` 负责分区实例化、植被变体和细节层级。
- 第七阶段 A–F。 `atlas-wildlife.js`、`atlas-fauna.js`、`atlas-life.js`、`atlas-sites.js` 涵盖野生动物区系、群体、海洋生态、独立自然地标和近景生态动画。自然生成只用野生动物，飞行、觅食、游动均限所属格。`atlas-rivers.js` 负责河流近景，`atlas-hydro.js` 提供水域查询与候选落点。桥梁和船只已接入建设。
- `atlas-store.js` 当前写 v4 .atlas，兼容 v1/v2/v3，保存地理快照并重建派生数据。建设记录按需追加，文件上限 32 MiB。旧版 Three.js 模型按需离线转换，首批已接入三款雾都建筑。

## 第八阶段自由建设

1. 已实现 `editor/atlas-build.js`。construction 提供 add、get、move、rotate、remove、undo、redo、inChunk 和 snapshot。坐标同水域查询，turn 为 0–5。dirty 仅含新旧锚点分区，atlas-lots.js 另按轮廓半径扩展跨区索引。重载后保留 ID 和下一个编号，清空历史。界面见下。保留种子和自然底图。文化包只提供人文素材，尤其水乡、港口不能覆盖原有地形、河网或植被。
2. 已接入拾取、占地与冲突检测、轮廓预览、60° 旋转、移动、移除。平原和丘陵都能建设。允许直接在森林放建筑，按实际占用格隐藏冲突植被，小物件沿用旋转轮廓，保留周边树木。移走、删除或撤销后自动恢复。后续手动清除、人工种植需独立记录。
3. 生成或打开世界后进入 3D 自然地貌，放大到每格超过 9 像素。在「自由建设」中选素材图标，或在下拉菜单选择建筑、移动或移除。R 旋转，Esc 取消，Ctrl+Z/Y 撤销重做。移动时原位保留到新位置确认。仅在 3D 自然地貌显示，平面导出不含模型。
   - atlas-tools.js 管交互，atlas-lots.js 对建筑按共享格判重，对独立小物件按旋转矩形与六边形分离轴检测占地，按 8×8 格缓存遮挡，包含奇数行偏移和循环边界。atlas-forest.js 复用原始植被分区，只对受影响分区重算过滤，编辑后重新收集可见实例。atlas-architecture.js 提供三档模型。植被按根部位置判断，保留独立自然地标。动物在占用区暂停显示，拆除后恢复，不修改种子生态数据。
   - 第八阶段 C。atlasCatalogue 统一建筑名称、图标、占地与允许高差。按旋转轮廓与地表三角网的交点计算高低点，普通导入建筑不再附加整块矩形底座，按局部坡面下延模型底部。保留自带台阶、连排住宅结构和独立桥站标高。独立自然地标按中心和尺寸近似避让。水面碰撞仍使用采样。
   - 维多利亚住宅、爱德华式公寓和两格伦敦商业街各有两个稳定变体。同款同向按相邻格连排，地基顶面高差不超过 0.004 时隐藏相邻端墙。拆除、移动、撤销、读档均重算。未改 v4 格式。其他建筑也吸附格心，仅指定类型连排。
   - 旧版建筑源变动后才运行 node tools/bake-rows.cjs，配合 tools/bake-rows.js 生成 editor/atlas-rows.js，运行时不依赖 Three.js。图标来自 editor/icons/。浏览器 --build --preview 同时检查街屋与丘陵，截图 .local/atlas-build-{160,78,28,slope}.png。
   - editor/atlas-grid.js 统一旧文化包的轴向占地、六方向旋转和奇数行偏移。atlasCell 按六边形斜边拾取。lots.propose 接收鼠标锚点，lots.shape 接收模型中心，建设记录保存中心。两种坐标不能混用。p.cells 同时供预览、占地、碰撞和植被过滤使用。新增多格建筑登记 atlasFootprints，自由装饰物登记 atlasProps，默认一格。
   - 新旧入口共用 editor/route-curve.js 的弯道控制参数。新版 atlas-roads.js 生成两端曲线数据，atlas-forest.js 在顶点着色器中弯曲路面、轨枕和钢轨，atlas-lots.js 沿曲线过滤植物。改动后跑 node tests/atlas-roads.cjs、node tests/atlas-build.cjs 和浏览器建设、山地测试。
4. 无工具时点击地图建筑、车辆或船只选中，再点取消。选中后可移动、R 旋转、Delete 删除，Esc 取消。选中相邻建筑可给聚落命名，名称存在锚点建筑的可选 name 字段。点击时沿相邻六边形查询聚落，保留多个已命名中心，删除名称所在的建筑也会移除其标签。editor/atlas-groups.js 有十二组各三栋建筑的小组合，随 R 旋转，组内不含地形，放置和撤销均为整组。
5. 交通模型由 node tools/bake-rows.cjs --vehicles 从旧版离线转换，原模型不变时不用重新生成。editor/cultures/vehicle-index.js 只提供索引。vehicles.js 和 vessels.js 按需加载，共 15 种陆路交通、23 种船只。
   - editor/transport-rules.js 共用车辆分类、道路条件、朝向和转弯比例。editor/route-curve.js 共用路形端口、轨距和弯道参数。editor/atlas-transport.js 直接从 atlas-roads.js 已渲染的弯道采样定位车身和车钩，路网编辑后重算。新版 WebGL2 渲染器和旧版 Three.js 保留各自的几何实现。车站允许覆盖同格铁路，站房与被替换的轨道一起撤销。占用中的轨道先移走车辆。
   - 船只使用 atlas-hydro.js 的 boat 查询，按水域和船身尺寸校验，在河流上沿河道切线对齐。车辆和船只均为静态场景素材，尚无自动行驶。
   - 回归命令为 node tests/atlas-roads.cjs、node tests/atlas-build.cjs、node tests/world-browser.cjs --atlas --transport、--atlas --migration、--atlas --build、--atlas --alpine 和不加参数的旧版浏览器测试。交通测试截图输出到 .local/atlas-transport.png。

### 文化与道路迁移

- 从 editor/atlas.html 生成或打开世界，进入后由 atlas-world.html 承载 3D 建设。atlas-create.js 通过消息移交数据，返回舆图可继续建设。服务根路径默认进入新版。旧 editor.html 仍供旧存档及烘焙使用。
- editor/cultures/ 存放十二组文化模型和交通模型，索引先载入，几何按组加载。旧素材变化才运行 node tools/bake-rows.cjs --cultures 和 node tools/bake-rows.cjs --transit。新增 95 + 9 件。
- atlas-roads.js 负责奇数行偏移路网、邻接、站口、平交和桥面。界面仅显示 13 种路面，自动连接并随路面配桥。内部仍能读取 9 种形态与 4 种桥型，按 path-路面-形态-桥型 写入 v4。桥头检查依赖 atlas-hydro.js。渲染按可见半段实例化。
- 山体铁路按直线穿山。atlas-roads.js 沿两端各取最多 24 格地形，按覆土与地形强度区分路堑和隧道，积雪影响洞门。洞口随邻接派生，隐藏内部轨道，洞门间按坐标实例化岩峰和碎石，积雪区改用雪峰，保留地表拾取，不修改高程。悬崖栈道按横坡偏移，端点共享，禁止分岔和平交。跨谷高架按路面选木、石或钢结构。工程状态不写入存档。运行 node tests/world-browser.cjs --atlas --alpine 检查最大地图读档和实景，截图 .local/atlas-alpine.png。
- 河道汇流按曲线混合切线和宽度，水深用合并岸线的统一距离。仅影响着色，不改存档和水系生成。
- 回归用 node tests/atlas-roads.cjs 和 node tests/world-browser.cjs --atlas，后者分别追加 --journey、--journey --http、--migration、--river --preview 检查入口、素材接桥和河流。截图在 .local/。

## 用户要求与验收

**建模尽量精细，近景精度优先保留。** 建筑先看年代地域、轮廓比例，再做屋脊、檐口、门窗进深、梁架、材质和地基接地。独立小物同样重视结构。树木要有分枝、树冠层次和物种差异，动物要有可辨识轮廓、花纹和轻微动作。用稳定种子变化大小、姿态、位置和配色，避免重复排列。随机化自动完成，不额外增加选项。

- 用真实运行截图对照参考图检查近、中、远景。避免山体远景发白、切换突跳、草水硬边、岩壁马赛克和六边形接缝。干支流、湖海交接自然，水色协调。
- 性能优先用分区、缓存、实例化、视距裁剪和渐进细节，保持近景质量。动画简单、离屏停更。界面简洁中文，保持现有交互，避免多余说明和开关。
- 仅在 D 盘项目内开发。临时目录、浏览器测试配置和截图放在项目 `.local`，不要写 C 盘临时文件。保护 `saves/`、浏览器存储、未提交修改，不记录凭据。

### 建模正反例（用户指定，做新素材前先看）

更精细的建模参考《文明 VI》。俯视时让屋顶、主立面和附属结构形成清晰的轮廓与色块，拉近后能看清构件如何连接。首批猎人小屋用屋顶、门廊和附屋组合拉开体量差异。

**正例 · 墨染姑苏的月桥**。在旧版 `editor.html` 放置「月桥 · 3格」，模型见 `packs/gusu/landmarks.js` 的 `bridge()`，桥头道路接口见 `editor/network.js` 的 `moonBridge`。

- 侧面看，桥面从两岸陡升，桥顶有短平台，桥下留出高而完整的圆拱。缩小到街区尺度，仍能认出江南石拱桥。
- 斜上方拉近看，踏步逐级升高，栏板和扶手顺坡延伸，望柱有柱帽。拱圈的石块沿弧线分段，拱腹有厚度和背光面，桥脚有石座。细节都能解释桥是怎么砌起来的。
- 放回场景看，两端道路要沿桥轴接入，桥脚落在岸上，拱下水路贯通。其他桥型沿用这套检查方法，坡度和结构按当地桥型设计。

**反例 · 早期威尼斯临水住宅**。用户反馈是单栋粗糙、整排过于相似，密集铺开后尤其明显。这里指早期观感。当前 `packs/venice/craft.js` 的 `row()` 已有面宽、层数、颜色等变化，`packs/venice/pack.js` 的 `houses()` 会在窄水巷复用住宅。继续修改时要检查实际成街效果。

- 如果遮住墙色后，相邻几栋的屋顶轮廓、窗列、阳台和底层入口仍像同一个模板，换色再多也不合格。先拉开面宽、檐高、屋顶和开间节奏，再区分民居水门、商铺拱廊和宅邸主立面。
- 近看要能读出窗洞深度、窗台挑出、百叶窗开合、阳台支撑和临水石基。远看保留连续街墙与共同的材料风格，避免每栋都堆满相同装饰。

**交付前自检**。用编辑器实景看三组画面。近景从斜侧面查构件厚度、穿插和接地。中景把同类素材连续摆放几次，检查重复和连接。远景连续缩放，确认主要轮廓与色块稳定。若近景精细但整街仍像复制粘贴，优先调整体量与组合规则。

## 新版验证与工作区

从项目根目录运行，按改动选测。浏览器测试需要本机 Chrome。测试配置目录由脚本创建，Chrome 退出后清理本次 world-test 目录，截图另存。强制中止时可能遗留目录，不要整删 .local。

```powershell
$env:TEMP = $env:TMP = (Resolve-Path .local).Path
node tests/atlas.cjs
node tests/atlas-build.cjs
node tests/world-browser.cjs --atlas --build --preview
node tests/atlas-forest.cjs --large
node tests/atlas-sculpt.cjs
node tests/atlas-life.cjs
node tests/atlas-hydro.cjs
node tests/world-browser.cjs --atlas
node tests/world-browser.cjs --atlas --river --preview
```

最大图回归分别记录生成、读档、切换三维、移动帧率和最慢帧。此前湿润、多山、全球气候、大陆、海洋 60%、种子 486173 的本机记录为生成 1394 ms、读档 738 ms、切换 51 ms、移动约 60 FPS、最慢帧 22.4 ms。仅作同环境对照。

本次对照 main 的 895baa6 和 9e37fe6 检查第八阶段。9e37fe6 将生成和建设拆页，新增 v4 建设记录、文化素材烘焙、旧版模型加载和独立道路渲染。当前修复尚未提交，记得纳入 editor/atlas-grid.js 与 editor/route-curve.js。

### 第八阶段核查与待办

- 已修正预览和实际落点脱节、格缝朝向线、连排小数坐标吸附、道路和桥型冗余下拉框。建筑、道路、桥站使用同一格心规则。
- 旧 v4 自由坐标建筑加载时会显示在最近的对应格。旧记录保留原值，移位后写入吸附中心。原本密集的建筑可能落在相同格或不合适的岸边。尚无旧档冲突迁移工具，不要自动删除或覆盖旧档。
- 最大地图 Chrome 隔离测试，1024×640，种子 486173，湿润。交通脚本生成 1747 ms，首次切换三维 703 ms，加入 2000 项建设内容耗时 169 ms，共 2029 项，重新读档 1608 ms。近景平移测试时建筑与载具计数 661，均值 60 FPS，帧耗时 P95 为 17.1 ms。数据为本机短测，不能作为其他设备或持续运行的保证。
- 后续可做临水建筑的正式放置、手动清除与种植、老存档冲突提示。动物避让采用局部隐藏与恢复，不做跨格寻路。文化组合目前为小型预设，未迁移旧版带有地形的整套街区。

## 新版随机世界 · 水域接入（第七阶段 F）

新版入口为 `editor/atlas.html`。下文旧版编辑器与文化包的地形配置仍供旧版使用。接入新版时，自然地形、河网、植被与人文素材分离。只导入建筑、路桥、装饰等人文内容，在现有水域上寻找落点。不要从旧组合复制河道、海岸和地形来覆盖自然世界。

- `editor/atlas-hydro.js` 的 `atlasWaters(world)` 每个世界共用一个只读查询服务。平面坐标按格计，y 向南，角度用弧度。z 为三维地表渲染高度，水面沿用地形曲面。
- `query(x,y)` 返回 land、river、falls、lake 或 sea。河道提供名义宽度、等级与切线。精确像素边缘的噪声不参与碰撞。用 `pick(frame,px,py)` 反投影基础地形，独立模型遮挡需由建设工具另行判断。
- `boat(x,y,{length,width,angle,reverse,blocked})`、`bridge(x,y,{angle,width,maxSpan,blocked})`、`waterfront(x,y,{angle,depth,reach,width,blocked})` 返回候选位姿或 null。blocked 接收采样点，未来接入已占用空间索引。建设工具负责最终占地、模型适配、保存、撤销。船与桥已接入，waterfront 仍为候选接口。
- `node tests/atlas-hydro.cjs`、`node tests/atlas-life.cjs`、`node tests/world-browser.cjs --atlas --river --preview`。截图位于项目 .local 目录。

---

# 旧版编辑器与文化包历史资料

以下章节记录旧版架构、旧计划与当时的 Git 状态。新版任务以本文开头为准。

## 大世界性能与容量（第十一套之后）

- editor/world-command.js 的 WORLD_LIMIT 统一为 15000，地块、路段、建筑和摆设分别计数。编辑、组合、旧档读取与导入、IndexedDB、本机 HTTP 写入共用此值。server.cjs 的请求体限制为 12 MiB，已运行的旧服务须重启。地图数组、世界 ID、revision、自动和手动快照、旧版迁移格式保持原样。未直接读写用户存档。
- 第一阶段。editor/storage.js 校验时复用布局规划，进入世界按视角优先分批加载，切换前等待写入。HTTP 保存达到 2000 项时通过 editor/save-worker.js 编码，Worker 不可用时同步回退。原有 2 秒防抖、15 秒最迟触发及写入期间的新修改队列保留。IndexedDB 继续使用结构化克隆。撤销和重做只保存变化范围，共享未修改记录。普通连排预览使用 network.owners 索引，非结构编辑复用规划。道路、水系、山地和建筑等涉及跨区依赖的编辑仍做全图规划与最终校验。
- 第二阶段。editor/runtime.js 超过 2200 项启用 5×5 分区；连续删除到 1800 项以下才退出，避免反复跨阈值。普通地图保留 8×8 分区。streamMap 持有原始记录和稀疏模型数组，读取未挂载的选中物件用 runtime.ensure(index)，全景取景用 runtime.expand。初次打开按约 9 ms 时间片处理可见区和必要的投影区，拖动后以约 8 ms 时间片补齐模型，单件构建、布局校验和 GPU 上传仍可能超时。离屏分区按最近访问顺序释放，512 是闲置模型回收参考值，可见模型不受此数限制。
- 大世界全景保留静态合批网格，关闭全景阴影与动画，简化普通平地，低海拔普通水面沿用原水深和岸线采样函数，网格分辨率从 26 降到 6。远景仅用于显示。拉近恢复原始 buildItem、对齐水面、阴影与动态。精确拾取按需挂载模型。超大地图的相机前后裁剪范围随 span 调整。
- 第三阶段。素材栏提供自动、高画质、均衡和流畅。大世界切换静态全景的 span 分别为 150、125、105，自动依据持续渲染耗时调档。近景维持原网格。画质偏好保存在浏览器，不进入存档。世界管理和编辑器显示容量，补齐时右上角显示剩余分区。landscapePerformance() 新增 streaming、resident、pending、quality、frameMs，frameMs 仅记录渲染调用耗时，不能直接换算硬件帧率。
- 在 D:/web/landscape 运行 node tests/performance.cjs、node tests/worlds.cjs、node tests/world-browser.cjs、node tests/world-browser.cjs --large 和 node tests/world-browser.cjs --http。均在 .local 隔离。--http 使用临时端口、独立数据目录，覆盖后台编码、写入中继续编辑、切换时补齐最后一版，验证 15000 项逐条一致。服务端拒绝 15001 项后仍保留原档。--large 对比普通威尼斯和混合世界相同中心区域的网格数与三角面数，覆盖跨区回收、撤销重做、切换及重开。30000 项只测试拒绝超限，不作为可编辑容量。
- 本轮 Chrome 无头隔离测试，混合地图分别使用 1、2、4、6 套完整威尼斯，其余由草地和花甸补齐。3000、6000、10000、15000 项创建并打开全景分别为 1208、2169、4233、5965 ms（含创建写入和 40 ms 观察窗口）。15000 项全景约 168 万三角面、640 次绘制，加载心跳最大间隔 153 ms。span=30 对准同一片城区，常驻 679 个精细对象，补齐用时 1203 ms，12 次小幅平移缩放至下一帧的耗时中位数 27 ms，远距离平移并返回 1705 ms，删末尾地块并撤销共 189 ms。这是单次测试，启动缓存、地图密度和设备均会影响结果。不要据此承诺固定帧率。

## 多世界存档更新

当前使用 editor/storage.js、editor/world-command.js 和 server.cjs。普通页面使用 IndexedDB，湖畔演示仍用旧键。本机共享接口改为 /api/worlds，旧接口停用。首次启动将已有世界复制为「世界1」。原文件保留，新的世界和快照在 saves/worlds/。测试使用 node tests/worlds.cjs 和 node tests/world-browser.cjs，均使用项目 .local 隔离数据。保存和恢复规则详见 README.md。

## 1. 项目背景及开发目标

实际项目根目录为 `D:\web\landscape`。这是从个人网站构想中独立出来的单人、可自由拼装的 Three.js 微缩世界编辑器。以前的个人网站和 C 盘原型均不在本任务范围内。

借鉴《重返未来：1999》不休荒原的地块拼接、主题组合和微缩景观表现，使用原创程序化模型。所有场景包共享同一张六边形地图。用户能混搭自然地块、建筑、动物、基础设施，也能把整套组合移动、旋转后落地继续逐件修改。重视自然过渡、细节、性能和操作简洁。不需要多人联机或操控人物。保留纯静态前端使用能力，跨浏览器存档可选用本机服务。

## 2. 技术栈与目录

原生 HTML、CSS、JavaScript，全局 THREE 来自 `vendor/three.min.js`，WebGL 正交相机。无 npm 构建步骤。可选服务用 Node.js 22 内置模块。脚本是按序加载的传统 script，多个文件共享全局词法绑定。新增脚本时检查加载顺序、命名冲突和初始化时机。

| 路径 | 职责 |
| --- | --- |
| editor.html | 主入口、素材包与组合按钮、工具栏、脚本清单。editor/editor.js 最后加载 |
| index.html、packs/london/index.html | 早期独立图鉴入口。修改共用模型时兼顾图鉴的独立加载顺序 |
| core/geometry.js、core/batch.js | 建模工具、静态几何体合批及保留动画节点 |
| editor/editor.js、editor/editor.css | 素材缩略图、相机、选取、预览、放置、历史、存档、渲染、组合入口 |
| editor/runtime.js | 分区增量更新、静态实例合批、视锥裁剪、动画与拾取 |
| editor/lod.js、core/batch.js | 视距分级、部件边界、远景网格和着色器 |
| editor/assets.js、editor/icons.js、editor/icons/ | 模型工厂、缓存、图标读取、图集清单和 15 张 WebP |
| tools/bake-icons.cjs、tools/bake-icons.js | 用隔离 Chrome 离线生成素材图集 |
| tests/performance.cjs、tests/performance.js | 浏览器回归入口及页面内测试 |
| editor/district.js、multi.js、rows.js | 整组变换、批量选地、联排建筑连接 |
| editor/network.js、roads.js、route-cards.js、crossing.js | 道路拓扑与站点接口、路面与桥面几何、道路图标、平交道口 |
| editor/hydrology.js、water-view.js、cascade.js | 水网、河岸与水面、跨高度跌水 |
| editor/relief.js、landforms.js、engineering.js、terminus.js | 海拔岩壁与高原预设、峡谷梯田、桥隧栈道、山地终点站 |
| editor/motion.js、storage.js | 动画调度、本机共享存档客户端 |
| packs/pines/tiles.js、nature.js、estates.js | 全局素材、种子变体、占地与 placementError 等基础规则，其他包也依赖这些文件 |
| packs/alpine/mount.js | 雪山及绿色山体共用高度场，山体地标融合、隧道开口、拖动连铺 |
| server.cjs、启动共享编辑器.cmd | 仅本机共享编辑服务及启动入口 |
| concepts/、previews/ | 概念资料、素材参考与实际编辑器截图。截图可能早于最新改动 |
| .local/、saves/ | Git 忽略的本机测试缓存和用户地图。不可依赖它们在新克隆中存在 |

## 3. 已完成功能

| 序号 | 显示名 / 目录 | 代表内容与组合入口 |
| --- | --- | --- |
| 1 | 松风原野 / pines | 松林、花甸、邮局、林舍、蜂箱与蜜蜂。sample()、lakeside() |
| 2 | 雾都旧影 / london | 塔桥、车站、大本钟、蒸汽列车、巴士、船、三种联排街屋、随机秋日公园。district.js 的 londonDistrict() |
| 3 | 金银岛 / treasure | 海水、沙岸、热带植被、藏宝洞、礁石、船和水面灯塔。treasureDistrict() |
| 4 | 荆棘誓约 / briar | 用户也称荆棘高地。山城、修道院、连续农田、随机茅草农舍、湖上圣所、动物。briarDistrict() |
| 5 | 墨染姑苏 / gusu | 听雨园、月桥、塔楼、江南车站、戏园、书场、专属青苔石径。gusuDistrict() |
| 6 | 遗忘之地 / forgotten | 雪地旧城、墓园、工厂、柴油机车。forgottenDistrict()，另有 pass.js 的 snowPassDistrict() |
| 7 | 雪境颂歌 / alpine | 连续雪山、冰窟冰瀑、雪地河岸、圣诞村、车站和雪橇。alpineDistrict() |
| 8 | 林间牧歌 / pastoral | 山麓林场、村庄牧场、林间动物、水力锯木厂、虹雾大瀑布。pastoralDistrict() |
| 9 | 潮隐之境 / shio | 山城、寺院、参道、渔港。shioCity()、shioForest()、shioPort() |
| 10 | 尼罗余晖 / nile | 三角洲、神庙、王陵与沙丘。nileCity()、nileRuins()、nileValley() |
| 11 | 水镜之城 / venice | 潟湖铁路、临水街巷、教堂和宫殿。veniceWest()、veniceEast()、veniceAll() |
| 12 | 暹罗花境 / siam | 湄南河、金塔与水上人家。siamWild()、siamCity()、siamAll() |

另有共用「山地高原」分类及 `editor/relief.js` 中的 `plateauDistrict()`。「双瀑湖谷」已合并进「青岚高原」，只保留后者的组合名。当前预设共 351 条记录（含建筑、道路和物件），含连续石拱铁路高架桥、穿山铁路、终点站、湖泊瀑布、栈道、峡谷与梯田。它不占第八套编号。大部分包的组合函数在各自 pack.js。

- 默认地图 initialWorld() 使用 sample() 和 starterLondon()。新版大组合通过「组合」放置，不覆盖用户已保存的世界。
- 素材和地图建筑可再点取消，R 每次旋转 60°，Esc 退出，右键拖动平移、滚轮缩放。支持撤销、重做、JSON 迁移。多选可点击或拖动增减选区，统一升降或删除。连带删除建筑、摆件或路段时会确认。
- 水域可连铺，河流、宽河、运河、湖泊、海水、纯水面共用网络。单独移除水层恢复底层地形，多选移除会删整格。
- 道路按路面图标选择，默认自动连接、随路面配桥。支持公铁平交、跨河桥、铁路弯道及车辆拟合。普通建筑不主动吸附道路，仅特殊桥头、车站提供接口。
- 海拔 0 至 6 级，每级 1.5 场景单位。建筑、植被随地形抬升，多格建筑通常要求同高。山坡小物件按落点贴面。岩壁采用连续网格和世界坐标程序材质。峡谷、梯田、山地支持连续绘制。
- 水流、风、麦田、蝙蝠、蜜蜂、部分动物及机械等有轻量动画。移动动物限制在所属格内。交通工具以静态摆放、局部动画为主。

## 4. 当前工作与进度

本轮加入第十二套暹罗花境。此前完成青岚高原与林间牧歌联动、山地边缘及瀑布优化和六阶段性能优化。以下内容依赖尚未提交的工作区，单独检出 HEAD 会缺少这些改动。

### 第十二套 · 暹罗花境

- packs/siam/ 注册 44 张素材卡。craft.js 构建金边折面屋顶、山花、翘饰、阶梯、王宫、塔刹与黎明神殿。village.js 构建山寺、古迹、村落、栈桥和船。nature.js 负责植被和地貌，life.js 负责动物。依赖 shioCraft.beam 与 nileCraft.loft。云顶山寺是三格自带崖体的地标，三格需同高。莲花湿地和水稻田为陆地装饰地形，通船使用湄南河、湖泊等水格。
- districts.js 使用奇行偏移坐标，siamWild() 北段「雨林古境」324 格 358 项，siamCity() 南段「金塔水都」334 格 421 项。siamAll() 为两者直接拼接，658 格 779 项。默认同向放置，北段 r=-1 与南段 r=0 在 q=0 处河口贴合。均接入「组合」和「新建世界」。放下后使用普通可编辑记录。
- smRiver 使用 waterGraph，半宽 2.57，河岸沿用地表过渡和高差。smNaga、smBamboo 按直河端口转向及缩放。高脚屋、集市、凉亭、栈桥共享 0.84 平台高度，siamPack.fit 从 plan.owners 查询同高邻居，连接段各延伸到六边形共边。临水接岸生成下行台阶，稻田相邻时消除内部田埂。editor/runtime.js 脏区签名需包含栈桥和多格平台的占地者。木栈桥是景观摆件，不参与车辆路网。
- 静态几何合批，植被复用风动着色器，短叶减少分段，连接件复用模板。editor/motion.js 调度象鼻、耳朵、尾巴、孔雀尾屏、鸟颈、猿臂、船只与瀑布。动物为原地动作，保留减少动态偏好和全景休眠。常规近景和远景共用原有分区与 LOD 系统。
- node tests/performance.cjs 的 siamChecks 覆盖全部卡片的几何有效性、三套布局六向旋转、湄南河连通、桥向、地标唯一性、增删栈桥、风动与动物动作。完整预设在隔离 Chrome 中实拍，全景 span=200 时为 16 次绘制、876410 个三角面，水上集市 span=28 时为 693 次绘制、284438 个三角面。数据只代表指定镜头。图标通过 node tools/bake-icons.cjs 生成。代表性截图位于 previews/12-siam/。

### 第十一套 · 水镜之城

- packs/venice/ 中 craft.js 负责拱券、柱廊、穹顶、宫殿、桥梁和街屋，复用 nileCraft.loft 与 beam。pack.js 注册 52 项，含 3 种水道、5 种地表、8 种连排建筑、6 种桥和 6 种船。入口在「组合」及「新建世界」。城市轮廓、地标位置与比例经过压缩，采用历史化车站和桥梁。
- districts.js 使用奇行偏移坐标，西段「潟湖之门」491 格，东段「圣马可之梦」404 格。「完整威尼斯」直接合并两段，895 格共 1144 项。沿 x=0/1 切分，手动拼接时保持同向，将运河口和南岛贴合。放下后均为可选取的普通地图记录。
- veLane、veRio、veGrand 使用 waterGraph 生成相邻接口与过渡宽度。editor/water-view.js 的 quay 追踪实际水面网格的零深度线。窄巷直段会附带微型住宅，放船、桥或道路时腾出空间。临水连排使用 buildingRows，同向相邻隐藏端墙细节，前方两格为大运河时增加木台与彩桩。桥放在两端贯通的威尼斯直水道上，横向与跨度随水道调整。预设为桥头留空，手动布置时需自行留空。
- 大陆到圣卢西亚站为 19 格直轨。海上直轨由 editor/network.js 设置抬升量和石砌高架，复用 engineering.js 的桥墩、拱孔与 rail 高差过渡。veStation 横占三格，只在长轨端接入。帆船、贡多拉、划桨、鸽子、衣物和钟针接入 editor/motion.js。静态建筑合批，窄巷立面复用模板，全景保留底座与水面外圈顶点。
- node tests/performance.cjs 检查六向落地、合并一致性、核心地标唯一性、大运河连通、桥向、铁路、窄巷和摇船。node tools/bake-icons.cjs 离线生成素材图集。代表性截图位于 previews/11-venice/。

### 第十套 · 尼罗余晖

- 2026-12-15 建筑精修。packs/nile/craft.js 用 loft 分截面生成坐像、冠饰、束茎柱和风化山脊，cornice 生成反曲檐口，浮雕有独立厚度。卡尔纳克内门刻人物，外门刻莲花。方尖碑符号为装饰图案，不对应具体铭文。pack.js 更新民居门窗、屋顶陶器和粮仓轮廓。保留素材 ID 和占地，旧世界重载后直接使用新模型。
- 保持 batchScenery 静态合批。tests/performance.js 对九类尼罗建筑检查合批结果和顶点有效性。若调岩窟的山体剖面，从正面检查左右坐像胸口及手臂，避免岩石穿出。实拍更新在 previews/10-nile/ 原有四张图内。


- 2026-12-15 在 packs/nile/ 注册 39 项。craft.js 生成王陵、立面雕刻、莲花柱及塔门。pack.js 负责地标、聚落、船只、生灵和素材注册。nature.js 提供地表和植被。编辑器「组合」和「新建世界」均有三个入口，其中「完整河谷」直接合并两个独立组合。
- districts.js 使用连续的奇行偏移坐标。上游「流沙王陵」221 格（r=6…18），下游「丰饶之岸」238 格（r=-8…5）。总计 459 格、515 条记录。主河使用连片 lake，三角洲分三汊过渡到 sea。保留水下地表，移除水层可恢复。手动拼接时保持同向，将两端河口贴齐，整图可直接选「完整河谷」。
- egPyramid 与 egKarnak 各占中心及周围六格，egAbu 复用 shioTown.profiles 和地形适配，后格高出前方两格一至三级，前格同高。沙丘通过世界坐标、邻格占用和高度决定起伏。建造、铺路时收平，移除后恢复。shoreSoils 统一岸边配色，shioCoast.field 与 editor/water-view.js 采样相同的海陆与河陆边界。
- editor/motion.js 使用共享点云绘制低空风沙，椰枣和纸莎草随风摆动，提水桔槔、驼首、舟船有轻量动画。沿用可见分区更新和减少动态效果设置。node tools/bake-icons.cjs 生成 428 个图标、13 张图集。node tests/performance.cjs 覆盖组合六向放置、河网连通、岩窟落差和沙丘拼接。

### 第九套 · 潮隐之境

- 2026-12-15 在 packs/shio/nature.js 的 sakura() 中细化山樱、垂枝樱、樱林和神樱（siCherry、siWillow、siGrove、siSacred）。根部、分枝、花冠分层生成，五瓣小花点缀外缘，垂枝樱和神樱带下垂花穗。已运行 node tools/bake-icons.cjs 更新图集。
- editor/motion.js 复用场景时钟驱动植被风动和落花。按局部高度控制摆幅，地块底面不参与风动。每株樱树或每格樱林共用一组花瓣几何，单株 10 片、樱林 18 片、神樱 30 片。锦鲤绕游、萤火虫漂移，packs/shio/life.js 给活体动物加转头和低头动作，石像保持静止。沿用 runtime 的可见区更新和减少动态效果设置。
- node tests/performance.cjs 已通过，新增樱林、垂枝樱与竹林同屏的落花组数、动画帧差和着色器检查。近景实拍见 .local/shio-sakura.png 和 .local/shio-sacred.png。

- packs/shio/ 内 craft.js 提供屋面、城楼、石垣和鸟居，shops.js 分开生成酒藏、土藏、茶铺和旅笼，town.js 管多格建筑与山地适配，nature.js 和 life.js 管地貌植被、动物、船与摆件。pack.js 注册 81 项，districts.js 提供 271、176、127 格的三个独立组合。三种专用道路在 editor/network.js 和 roads.js。
- 只有 shioTown.profiles 内的天守、悬造神社和临崖茶寮允许占地不等高。planRoads 的 pads 存放青翠丘陵和苍绿山脊的局部高度，alpineTerrain.sampler 仅调整格内高度。移除建筑后重建山形。舟屋的第二格需要同高开阔水面。
- coast.js 和 editor/water-view.js 对同高海陆共边使用相同颜色采样。新素材复用 sea。姑苏的 suBamboo 保留原编号与名称「翠竹林」，siBamboo「竹林」跨包共享，竹叶模型位于 packs/gusu/nature.js。
- 第九套完成时的 389 个图标分为 12 张图集。下方上轮测试和 Git 清单仅记录历史。本轮未提交。预览目录按主题归档，需同时保留新子目录与原路径删除记录。

### 场景与地形

- 青岚高原西侧铁路从 4 级分段降到平原，坡间有缓冲平段。东侧土路连接山地终点站后阶。预设加入牧歌林木、瞭望台、农舍、马、路牌与神龛。查看 editor/relief.js、editor/terminus.js。
- 林间牧歌为 143 个地块、199 条记录。packs/pastoral/pack.js 的 pastoralLevel() 生成 1–5 级地势，衔接高湖、溪流和村庄。新增一格山村小礼拜堂 pfChapel、一格山地牛棚 pfBarn 和山地马 pfHorse。houses.js 管建筑，life.js 管动物与物件，含细化的 pfTrough、pfShrine。forest.js 管林木与牧场，water.js 管锯木厂和大瀑布。预设更新只影响新放置的组合。

- pfSawmill 占 4 格。水轮锚点放在两端口河道，另三格为同高岸地。editor.js 的 alignVehicle() 尝试有效朝向，R 切换岸边。pastoralWater.fit() 依据 hydro.surface() 的中心线、方向调整水轮和传动轴。动画标记 pfWheel、pfFlow。
- pfFalls 占 4 格，已改为山谷式瀑布，动态水幕和水雾由 pastoralWater.fallsTime 驱动。packs/alpine/mount.js 的 connections() 在局部方向 4、5 检测同高水体，pastoralWater.fitBasin() 调整下游水潭。pfRainbow 依据浏览器本地时间在 06:00 至 18:00 前显示。不依赖全局昼夜系统。
- pfFarm、crofter、park 已随机化。林下小物合并为分区网格以减少绘制调用。较大组合仍需关注渲染性能。
- 最新道路规则按有效路面高度计算。一级高差可生成坡道，达到两级时普通道路不再自动跨接。悬崖栈道 ledge 去掉填土三角块，使用斜撑与倾斜铺板。水流跌落与合规高架桥为独立逻辑。

### 性能优化交接

前四阶段的实现按代码职责归纳如下。

1. refresh → runtime.reconcile 比较地块与邻域变化，复用未变对象。地形切口、水体、联排、站点等依赖需随变更更新。复用同一 plan 仅适用于拓扑未变的编辑。
2. 常规地图按轴坐标划分 8×8 分区，大世界采用 5×5 分区。仅更新受影响分区，分别考虑相机视野和离屏投影物，拾取先过滤分区。
3. instancePool 将可复用的不透明静态网格实例化，保留原始对象供选取、边框与撤销。保留 Three r160 阴影与相机两次绘制间的实例缓冲修正。
4. 合并指针移动更新，按需绘制，动画约每 49 毫秒更新一次。不可见分区休眠，页面隐藏时暂停，尊重减少动态效果偏好。

第五阶段由 editor/lod.js 根据正交相机 span 与画布高度计算 0–2 的连续细节等级。缩远时通过 smoothstep 收拢细部，三角形退化后才缩短绘制范围。处理建筑小构件、针叶、花石、山地、水面和梯田内部网格，保留边界。空闲时分片预计算可见分区。renderFrame 的 finally 恢复原网格与材质，近景等级 0 直接绘制原模型。拾取、预览与存档不使用简化数据。

第六阶段保留传统脚本加载顺序，按需构建模型。assets.register / assets.build 先注册编号，读取 library 属性才创建模板。校验旧档时避免遍历所有属性值。assets.Pool 按最近使用淘汰，模型上限 96、变体 224、水面和道路各 192、田地 96。挂载和移除用 retain / release 保护共享几何。素材栏使用预生成图集，缺图时回退到单独绘制。新增或修改模型后按第 9 节更新图集。index.html 图鉴同样依赖 editor/assets.js，server.cjs 需允许 WebP。

## 5. 技术决策与开发约定

1. 地图为 JSON 数组。单项核心字段为 type、q、r、rot、x、z，可含 altitude、variant、ground。q/r 是轴向六边形坐标，x/z 是格内偏移，rot 为 0–5。用 centre、cell、hexKey、neighbour、occupied、districtAt 处理位置和旋转，避免手算方向。每个占用坐标必须恰有一个底层地块。当前上限为 15000 条记录，包含路段和摆设。
2. 地形、水体底层、基础设施、建筑物件分开管理。水格用 ground 保存底层信息。路径 type 为 path，surface 指定路面。平交道口同格有两条独立记录，查询优先走 routeFor。planRoads 派生拓扑、坡度、桥隧，不把派生模型写入存档。修改前用 upgradeMap、valid、placementError 查兼容性。编辑应通过 commit 或 commitPlacement 走撤销和保存。
3. 同一世界按素材来源筛选。新素材需检查 catalog、library、terrain 或 footprints、包 ids/labels、可放置规则和缩略图。新包还需接入 editor.html、editor.js 分类与组合按钮。组合先预览和校验，落地后仍可逐项编辑。
4. modelFor / variantFor 和 randomSource 生成稳定变体。移动时保留 variant。不要直接改缓存中的原型，先 clone 再调整。routeModels 缓存键需覆盖所有影响几何的条件，尤其 tunnel、mouths、ice、lift、ledge 和 crossing。以前漏掉 tunnel 导致延长铁轨后洞门消失，已修复。
5. 优先批处理静态部件。batchScenery 使用世界矩阵，注意避免对子节点重复应用父变换。通过 userData.motion 标注动态节点，在 editor/motion.js 统一调度。动态生成的临时几何按既有 bakedSurface 约定清理，避免释放共享缓存。保留减少动态效果偏好。
6. 同款同朝向的指定雾都街屋才连排，乡村农舍不自动联排。山地终点站 summitTerminus 占一格，局部负 X 为进站端，背面不能贯通。

## 6. 已知问题、限制和待验证项

- 未发现上一轮测试后仍确定可复现的阻塞性 Bug。以下限制和风险要与已修复问题分开看。
- 穿山铁路仅支持直轨，转弯和岔口放山外。高架桥目前主要识别同高桥头间的直线低谷。平交道口需要合适的平地和两条相交线路。
- 道路高差与栈道刚调整。复杂多岔口、斜向并行线路、连续反坡、断头栈道与高架桥邻接时仍值得回归。预判桥面在 network.js，实际生成在 engineering.js，改一处需核对另一处。
- 锯木厂不支持多岔汇流口。紧弯、相邻占地拥挤、放好后重画河道等边界场景仍可完善。虹雾大瀑布只适配指定方向的同高水体，需重点回归旋转、下游改道和双湖口。彩虹白天判断为固定时段。
- 各浏览器直接打开 HTML 的存档彼此独立。共享方式仅特定本机地址生效，出现 409 先导出再刷新，避免覆盖另一窗口。
- 首次使用复杂素材仍有模型构建和着色器编译成本。离线图集不会自动跟随旧编号的外观变化。大地图在真实显卡上的帧时间、长时间操作后的内存占用仍待测。不要把三角形减少比例直接当作帧率提升。
- .local 下旧测试页和脚本可能已过期，优先使用 tests/ 下的脚本，不要盲目复用临时快照。

## 7. 建议下一步与优先级

以下属于建议，尚未获用户指定为下一项开发任务。

- P0 若收到用户截图或存档反馈，优先在隔离副本复现，检查道路邻接、保存兼容性和模型穿插，修复后同角度截图对照。
- P1 扩充现有回归，覆盖组合六向旋转、隧道与高架桥、锯木厂、瀑布出水口、共享模式图集加载。新建素材时检查缩略图与远近切换。
- P2 针对用户反馈的大地图实测滚轮缩放、拖动、组合预览及缓存淘汰时的帧时间与内存，先定位瓶颈再继续优化。
- 后续主题待用户决定。用户曾提出徽派建筑、大漠边塞、山水桃花源等中国风方向。先讨论差异，再按概念图、素材参考、实际开发顺序推进。

## 8. 用户偏好与注意事项

- 中文沟通，直接在 `D:\web\landscape` 开发。默认 shell 可能在 C 盘其他项目，显式设置工作目录。所有临时文件、浏览器测试配置和缓存放 D 盘项目内 .local。不要把 C 盘当临时目录。不要误删非本次产生的缓存、用户文件或存档。
- 性能优化不改变编辑器交互，不降低近景建模精细度。远近切换应自然，重点观察细节突变、阴影跳动和水岸接缝。
- 保持素材图标和分组统一，减少按钮、下拉框和手动配置。默认自动连接、自动适配、放置自动随机。不要为变体再加设置面板。
- 精细、可辨识的建筑及树种，重视材质、比例、自然边缘、连续水色与无缝衔接。控制建筑密度。大型自然地标可与建筑一样占多格。参考图只是风格依据，区分概念图与编辑器实拍。
- 修改尽量兼容旧地图和静态打开方式。不写入密钥、密码、私有配置或用户存档内容。不要擅自提交、推送、覆盖工作区或调整用户的地图。

## 9. 运行与测试

PowerShell 从项目根目录开始。Node.js 当前核验版本为 v22.20.0。

~~~powershell
Set-Location -LiteralPath 'D:\web\landscape'
New-Item -ItemType Directory -Force -Path .local | Out-Null
$env:TEMP = (Resolve-Path .local).Path
$env:TMP = $env:TEMP
node --check server.cjs
Get-ChildItem core,editor,packs,tests,tools -Recurse -File -Include *.js,*.cjs | ForEach-Object {
  node --check $_.FullName
  if ($LASTEXITCODE -ne 0) { throw $_.FullName }
}
~~~

- 静态使用直接打开 `D:\web\landscape\editor.html`。普通 localStorage 键为 landscape-v1。editor.html#lake 使用独立 landscape-lake-v1，可用作演示。测试优先用隔离浏览器配置，避免动到真实用户地图。
- 本机共享方式在项目目录运行 `node server.cjs`，或双击 `启动共享编辑器.cmd`。访问 `http://127.0.0.1:43127/editor.html`。只有这个 origin 且不带 #lake 才启用共享。不要把 localhost 或其他端口当共享模式。接口 /api/worlds 使用 POST 和每个世界独立的 revision。saves/ 内所有文件都是真实数据，禁止用回归脚本覆写。
- 运行下列命令前沿用上方 D 盘临时目录设置。两个脚本默认查找本机 Chrome，可通过第一个命令行参数指定 chrome.exe，使用项目 .local 下的独立浏览器配置。

~~~powershell
node tests/performance.cjs
# 仅当素材或图标有变动时运行下一行，会重写 editor/icons/ 下的图集与清单
node tools/bake-icons.cjs
~~~

- 回归报告应出现 data-result="passed"。控制台运行 landscapePerformance() 可查看 lod、calls、triangles、rebuilt、dirtyChunks、visibleChunks、instances 和 assets 缓存计数。逐步缩远、拉近并复测选取。图集更新后核对 editor/icons/index.js 与对应 WebP 一起交付。
- 快速只读测试可在编辑器浏览器控制台执行下面的代码。它构造临时数据，不调用 commit，不修改现有地图。

~~~js
for (const make of [initialWorld, londonDistrict, treasureDistrict, briarDistrict,
  gusuDistrict, forgottenDistrict, snowPassDistrict, alpineDistrict, plateauDistrict, pastoralDistrict]) {
  const data = upgradeMap(make());
  for (let n = 0; n < 6; n++) {
    const test = districtAt(data, {q:0, r:0}, n);
    if (!valid(test)) throw Error(make.name + ' ' + n + ' ' + placementError(test));
  }
  console.log(make.name, data.filter(isTile).length);
}
~~~

建议在独立测试世界执行下列人工回归，检查浏览器控制台异常和 WebGL 编译报错。

1. 选择「组合」，预览、R 旋转、放置、重叠拒绝、Esc 取消。多选升降、批量移除与撤销。导出后在另一隔离配置导入，核对变体与海拔。
2. 平行铺两行路，试 0、1、2、3 级高差。一级栈道铺板应连续且无实心三角，二级及以上普通道路不跨接。青岚高原原有五跨石拱桥应保留。延长山口铁路检查洞门，检查终点站六向单端接轨。先公路后铁路和反向各测一次平交及拆除。
3. 林间牧歌测试直河和弯河、水轮位置与旋转、引水流水、瀑布雾和彩虹、牧场围栏、农舍变体。检查秋日公园和茅草农舍重载后稳定。核对昼夜可直接调用 pastoralWater.daylight(11) 和 pastoralWater.daylight(21)。
4. 参考图位于 previews/references/。实拍按主题分在 previews/08-pastoral/、previews/terrain/、previews/09-shio/ 等目录，详见 previews/README.md。部分为阶段截图，最终效果以当前渲染为准。

### 上轮验证记录（2026-12-14）

- 隔离 Chrome、SwiftShader、950×670 测试窗口。初始化计时约 14 秒降至 1.43 秒，默认首屏构建 25 个模板。305 个图标分为 11 张图集，图标非空检查和本机服务 12 个图集相关文件读取检查通过。
- 同一远景 span=115，对比原网格与 LOD 的三角形数，林间牧歌 1,004,584 → 629,244，青岚高原 972,767 → 723,127，雪境颂歌 550,145 → 383,280，金银岛 258,437 → 213,667，雾都旧影 453,976 → 320,200，墨染姑苏 470,556 → 313,676。六组未检测到 WebGL 或着色器错误。
- tests/performance.cjs 通过。混合林地用例从近景拉远再返回，像素一致。测试还覆盖远景选取与取消、撤销重做、连续绘路、高差阻断、分区休眠与唤醒、九组预设序列化重载与对象复用、缓存淘汰、最多 2000 条基础记录的连续编辑。此结果不能替代用户设备实测或所有地图的画面对比。
- 2026-12-15 仅更新交接文档，核对代码与 Git 状态，未重跑浏览器测试。

## 10. Git 状态与尚未提交修改（第九套开发前的历史记录）

- 2026-12-15 分支 main，HEAD 为 1d3ba48（test），本地跟踪引用 origin/main 同为 1d3ba48。未 fetch。暂存区为空。
- 更新本文前有 34 个已跟踪文件修改，含 README.md、core/batch.js、editor.html、index.html、server.cjs、编辑器模块与八套场景包代码。本文是另一个已跟踪文件的修改。本轮没有修改其他文件。
- 另有 20 个未跟踪文件，分别为 editor/assets.js、editor/icons.js、editor/lod.js、editor/runtime.js、editor/icons/ 内的清单与 11 张 WebP、tests/performance.{cjs,js}、tools/bake-icons.{cjs,js}。这些文件不出现在普通 git diff 中，迁移或提交时需一并保留，否则编辑器可能无法启动。

- .gitignore 排除 /.local/ 和 /saves/。previews 中有已跟踪截图，测试输出默认写 .local，避免误改已跟踪文件。

~~~powershell
git status --short --branch
git log -1 --oneline
git diff --stat
git diff --cached --stat
git ls-files --others --exclude-standard
~~~

