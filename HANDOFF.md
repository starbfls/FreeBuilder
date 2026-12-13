# Landscape · 微缩箱庭开发交接

更新于 2026-12-13，代码基线为 main 上的 1bebe80。本文供下一个开发会话直接使用。先读第 4、6、8、10 节，再按任务定位代码。若工作区已有新变化，以当前代码及用户最新指示为准。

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

另有共用「山地高原」分类及 `editor/relief.js` 中的 `plateauDistrict()`。「双瀑湖谷」已合并进「青岚高原」，只保留后者的组合名。约 180 格，含连续石拱铁路高架桥、穿山铁路、终点站、湖泊瀑布、栈道、峡谷与梯田。它不占第八套编号。大部分包的组合函数在各自 pack.js。

- 默认地图 initialWorld() 使用 sample() 和 starterLondon()。新版大组合通过「组合」放置，不覆盖用户已保存的世界。
- 素材和地图建筑可再点取消，R 每次旋转 60°，Esc 退出，右键拖动平移、滚轮缩放。支持撤销、重做、JSON 迁移。多选可点击或拖动增减选区，统一升降或删除。连带删除建筑、摆件或路段时会确认。
- 水域可连铺，河流、宽河、运河、湖泊、海水、纯水面共用网络。单独移除水层恢复底层地形，多选移除会删整格。
- 道路按路面图标选择，默认自动连接、随路面配桥。支持公铁平交、跨河桥、铁路弯道及车辆拟合。普通建筑不主动吸附道路，仅特殊桥头、车站提供接口。
- 海拔 0 至 6 级，每级 1.5 场景单位。建筑、植被随地形抬升，多格建筑通常要求同高。山坡小物件按落点贴面。岩壁采用连续网格和世界坐标程序材质。峡谷、梯田、山地支持连续绘制。
- 水流、风、麦田、蝙蝠、蜜蜂、部分动物及机械等有轻量动画。移动动物限制在所属格内。交通工具以静态摆放、局部动画为主。

## 4. 当前工作与进度

截至交接，上一轮用户要求的第八套及栈道、道路高差调整已进入代码基线。没有正在执行的开发任务。此次只新增交接文件。下一轮先确认用户最新目标，不自行开始第九套。

- 林间牧歌为 143 格组合，42 项素材，包括 8 种地块、10 座建筑、5 个自然地标、3 种独立树、6 种动物、10 种物件。目录 packs/pastoral 下的 forest.js 管林木与牧场，houses.js 管建筑，life.js 管动物与物件，water.js 管锯木厂及瀑布，pack.js 管注册与布局。
- pfSawmill 占 4 格。水轮锚点放在两端口河道，另三格为同高岸地。editor.js 的 alignVehicle() 尝试有效朝向，R 切换岸边。pastoralWater.fit() 依据 hydro.surface() 的中心线、方向调整水轮和传动轴。动画标记 pfWheel、pfFlow。
- pfFalls 占 4 格，自带水潭、落水和雾。pfRainbow 依据浏览器本地时间在 06:00 至 18:00 前显示。不依赖全局昼夜系统。
- pfFarm、crofter、park 已随机化。林下小物合并为分区网格以减少绘制调用。较大组合仍需关注渲染性能。
- 最新道路规则按有效路面高度计算。一级高差可生成坡道，达到两级时普通道路不再自动跨接。悬崖栈道 ledge 去掉填土三角块，使用斜撑与倾斜铺板。水流跌落与合规高架桥为独立逻辑。

## 5. 技术决策与开发约定

1. 地图为 JSON 数组。单项核心字段为 type、q、r、rot、x、z，可含 altitude、variant、ground。q/r 是轴向六边形坐标，x/z 是格内偏移，rot 为 0–5。用 centre、cell、hexKey、neighbour、occupied、districtAt 处理位置和旋转，避免手算方向。每个占用坐标必须恰有一个底层地块。当前上限为 3000 条记录，包含路段和摆设。
2. 地形、水体底层、基础设施、建筑物件分开管理。水格用 ground 保存底层信息。路径 type 为 path，surface 指定路面。平交道口同格有两条独立记录，查询优先走 routeFor。planRoads 派生拓扑、坡度、桥隧，不把派生模型写入存档。修改前用 upgradeMap、valid、placementError 查兼容性。编辑应通过 commit 或 commitPlacement 走撤销和保存。
3. 同一世界按素材来源筛选。新素材需检查 catalog、library、terrain 或 footprints、包 ids/labels、可放置规则和缩略图。新包还需接入 editor.html、editor.js 分类与组合按钮。组合先预览和校验，落地后仍可逐项编辑。
4. modelFor / variantFor 和 randomSource 生成稳定变体。移动时保留 variant。不要直接改缓存中的原型，先 clone 再调整。routeModels 缓存键需覆盖所有影响几何的条件，尤其 tunnel、mouths、ice、lift、ledge 和 crossing。以前漏掉 tunnel 导致延长铁轨后洞门消失，已修复。
5. 优先批处理静态部件。batchScenery 使用世界矩阵，注意避免对子节点重复应用父变换。通过 userData.motion 标注动态节点，在 editor/motion.js 统一调度。动态生成的临时几何按既有 bakedSurface 约定清理，避免释放共享缓存。保留减少动态效果偏好。
6. 同款同朝向的指定雾都街屋才连排，乡村农舍不自动联排。山地终点站 summitTerminus 占一格，局部负 X 为进站端，背面不能贯通。

## 6. 已知问题、限制和待验证项

- 未发现上一轮测试后仍确定可复现的阻塞性 Bug。以下限制和风险要与已修复问题分开看。
- 穿山铁路仅支持直轨，转弯和岔口放山外。高架桥目前主要识别同高桥头间的直线低谷。平交道口需要合适的平地和两条相交线路。
- 道路高差与栈道刚调整。复杂多岔口、斜向并行线路、连续反坡、断头栈道与高架桥邻接时仍值得回归。预判桥面在 network.js，实际生成在 engineering.js，改一处需核对另一处。
- 锯木厂不支持多岔汇流口。紧弯、相邻占地拥挤、放好后重画河道等边界场景仍可完善。虹雾大瀑布是独立地标，暂未像冰瀑那样接入外部水网。彩虹白天判断为固定时段。
- 各浏览器直接打开 HTML 的存档彼此独立。共享方式仅特定本机地址生效，出现 409 先导出再刷新，避免覆盖另一窗口。
- README.md 仍只列前七套，部分操作提示也落后于功能。项目没有纳入 Git 的完整自动化回归套件。过去的 .local 脚本为临时快照，可能覆写预览图，不要盲目复用。

## 7. 建议下一步与优先级

以下属于建议，尚未获用户指定为下一项开发任务。

- P0 若收到用户截图或存档反馈，优先在隔离副本复现，检查道路邻接、保存兼容性和模型穿插，修复后同角度截图对照。
- P1 固化第 9 节关键回归测试，尤其高差阻断、桥面预判、隧道缓存、锯木厂和组合旋转。补 README 与操作提示。
- P2 大地图性能分析，重点看 refresh 全量重建、复杂森林网格、阴影、动画及多次切换组合后的内存。按实测结果优化。
- 后续主题待用户决定。用户曾提出徽派建筑、大漠边塞、山水桃花源等中国风方向。先讨论差异，再按概念图、素材参考、实际开发顺序推进。

## 8. 用户偏好与注意事项

- 中文沟通，直接在 `D:\web\landscape` 开发。默认 shell 可能在 C 盘其他项目，显式设置工作目录。所有临时文件、浏览器测试配置和缓存放 D 盘项目内 .local。不要把 C 盘当临时目录。不要误删非本次产生的缓存、用户文件或存档。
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
Get-ChildItem core,editor,packs -Recurse -Filter *.js | ForEach-Object {
  node --check $_.FullName
  if ($LASTEXITCODE -ne 0) { throw $_.FullName }
}
~~~

- 静态使用直接打开 `D:\web\landscape\editor.html`。普通 localStorage 键为 landscape-v1。editor.html#lake 使用独立 landscape-lake-v1，可用作演示。测试优先用隔离浏览器配置，避免动到真实用户地图。
- 本机共享方式在项目目录运行 `node server.cjs`，或双击 `启动共享编辑器.cmd`。访问 `http://127.0.0.1:43127/editor.html`。只有这个 origin 且不带 #lake 才启用共享。不要把 localhost 或其他端口当共享模式。接口 /api/world 使用 GET、PUT 和 revision。文件 saves/world.json 和 saves/backup.json 是真实数据，禁止用回归脚本覆写。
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
4. 参考图为 previews/pastoral-buildings.png、pastoral-forests.png。实拍为 previews/pastoral-world.png、pastoral-mill.png、pastoral-falls.png、cliff-walk.png、stone-viaduct.png、summit-terminus.png。部分为阶段截图，最终效果以当前渲染为准。

上一轮用隔离 Chrome 做过林间牧歌渲染、六向放置、JSON 往返校验、直弯河水轮、动画、跨谷桥及多级道路测试。此次交接只核对源码、Git 状态、76 个 editor.html 引用脚本的语法及 server.cjs 语法，没有重新执行整套浏览器测试。

## 10. Git 状态与尚未提交修改

- 交接时分支 main，HEAD 为 `1bebe80 packages 6-7-8`，本地远端跟踪引用 origin/main 也为 1bebe80。未执行 fetch，不能据此推断服务器最新状态。
- 创建本文前 git status --short 为空，暂存和未暂存差异均为空。第八套及近期修复已在 HEAD。此次仅新增根目录 HANDOFF.md，未暂存、未提交。若后续已提交本文，以实际状态为准。
- .gitignore 排除 /.local/ 和 /saves/。previews 中有已跟踪截图，测试输出默认写 .local，避免误改已跟踪文件。

~~~powershell
git status --short --branch
git log -1 --oneline
git diff --stat
git diff --cached --stat
git ls-files --others --exclude-standard
~~~

