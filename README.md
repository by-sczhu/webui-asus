# TX-AX6000 管理界面双主题

为华硕 TX-AX6000 提供 GT-BE98 红黑版和 ROG 魔盒透视版 GS7。想切换路由器后台的整体外观，请安装浏览器扩展。两个安装包可以独立使用。

| 下载 | 适用环境 | 生效范围 |
| --- | --- | --- |
| [浏览器扩展 v2.3.1](https://github.com/by-sczhu/webui-asus/raw/refs/heads/main/dist/tx-rog-theme-extension.zip) | Chrome、Edge | 当前浏览器内指定管理站点的页面及同源子页面 |
| [软件中心插件 v1.0.1](https://github.com/by-sczhu/webui-asus/raw/refs/heads/main/dist/txtheme-mtk.tar.gz) | MTK 平台，带 Koolshare 兼容软件中心的固件 | 仅插件自己的设置页 |

[安装包 SHA-256 校验值](dist/SHA256SUMS) · [双主题逐页离线检查报告](dist/theme-audit.md) · [构建与测试](#构建与测试)

## 本次更新

- 扩展 v2.3.1 会等主页面和已打开的同源子页面完成样式切换。若提示设置已保存但页面刷新失败，可再次点击同一主题重试。
- 插件 v1.0.1 修复了禁用状态显示和请求参数，只有软件中心返回匹配的请求编号才显示保存成功。安装脚本遇到文件复制失败会停止，构建时统一使用 LF 换行。

[安装包离线验收日志](dist/acceptance.log)记录了模拟安装、卸载、接口响应及 Chromium 页面切换结果。尚未在路由器上验证。

## 外观预览

点击图片查看大图。预览采用模拟网络地图，设备数据与实际页面会有差异。

| GT-BE98 红黑版 | ROG 魔盒透视版 GS7 |
| --- | --- |
| [![深黑底色与暗红面板](dist/GT-BE98-small.png)](dist/GT-BE98-preview.png) | [![蓝紫背景与半透明面板](dist/box-small.png)](dist/ROG-Box-preview.png) |

## 安装浏览器扩展

**当前版本固定匹配 `https://10.0.0.252:8443`。** 若浏览器地址栏中的协议、主机或端口不同，主题不会生效。无需为此更改路由器配置。

1. 解压扩展 ZIP，保留解压目录。也可以直接使用仓库中的 [extension](extension/) 目录。
2. 进入 `chrome://extensions/` 或 `edge://extensions/`，打开开发者模式，点击「加载已解压的扩展程序」，选择包含 `manifest.json` 的目录。
3. 点击扩展图标，打开设置，选择主题，首次启用时允许访问目标站点。
4. 刷新管理页。更新时覆盖原扩展目录，在扩展管理页点击「重新加载」，再按 Ctrl + F5 刷新管理页。

选择「恢复原厂主题」可关闭样式并保留授权。「撤销授权」会关闭主题并移除授权。也可从浏览器移除扩展。切换后仍有旧样式时，刷新已打开的管理页。

扩展使用 Manifest V3，主题资源随包提供。浏览器站点授权覆盖指定 HTTPS 主机，扩展代码再限制管理端口。主题选择保存在本地，不读取密码或表单值，不写入路由器固件。若需自行适配其他地址，请同步核对 [manifest.json](extension/manifest.json)、[router.js](extension/router.js)、[frame.js](extension/frame.js) 和地址匹配测试。

## 安装软件中心插件

确认设备具有兼容的 Koolshare 软件中心和 dbus/httpdb 环境后，在「离线安装」中直接上传 `txtheme-mtk.tar.gz`。进入插件页，选择原厂样式或 ROG 风格。配置项为 `txtheme_theme`。

插件将自己的页面、样式和脚本装入 `/koolshare/` 下的 webs、res 和 scripts 目录。可在软件中心卸载并清理插件文件与配置。升级固件后需检查插件是否保留。固件页面分别引用样式表，未发现可供软件中心统一加载全站 CSS 的公共入口，因此插件仅调整自身页面。

## 适配与验证范围

v2.3.0 补充了网络地图、AiMesh、游戏加速、Open NAT、VPN、AiProtection、测速、表格、弹窗、移动设置向导和软件中心等组件的配色。保留告警、端口状态、二维码和图表数据系列的功能色。

离线参考固件为 `TX-AX6000_388_34157_koolcenter-20261204-52287f3.trx`。检查清点了 267 个 ASP/HTML 文件，其中 202 个含静态页面标记，65 个无可直接渲染的页面标记。两个主题各有 23 个文件、38 项样式线索待核实。详见[报告末尾](dist/theme-audit.md#需在实机核对的样式)。

离线检查未运行固件脚本或连接真实设备。灯效页引用的 `light_effect_sysdep.css` 未匹配。动态交互、后装插件和其他机型或固件版本仍需实机验证。反馈外观问题时，请附上页面文件名、主题、固件版本和已遮挡网络信息的截图。

## 构建与测试

在仓库根目录运行。基础构建使用 Node.js 和 npm，插件构建还需要 PowerShell 和 tar。仓库内已提供构建产物。

```powershell
npm run build
npm test
.\build.ps1
.\tests\package_check.ps1
```

可选的离线渲染测试需要 Playwright 和 Chromium。也可通过 `PW_CORE` 指定已有的 playwright-core 模块目录。

```powershell
npm install --no-save --package-lock=false playwright
npx playwright install chromium
node tests/theme-render.mjs
```

核对两个安装包与源码时，先更新下方的校验值，再运行 `./tests/run-acceptance.ps1`。需在 PATH 中提供 Bash（例如 Git Bash）。脚本在临时目录模拟软件中心，并在隔离的 Chromium 环境中测试扩展。主题切换测试使用预授权副本，默认状态和拒绝授权测试使用原包。

如需重新生成检查报告，将 `TX_WWW` 指向本地解出的固件 www 目录。脚本从它的父目录递归收集模板和样式，请使用专用目录，并保留同级的 `rom/etc/koolshare/`。仓库未附带固件镜像。

```powershell
$env:TX_WWW = 'D:\firmware-ui\www'
node tests/firmware-audit.mjs
```

[扩展源码](extension/) · [插件源码](txtheme/) · [测试与模拟页面](tests/) · [构建产物](dist/)

校验值对应仓库内的安装包。重新打包会改变归档时间戳，发布新包时应同步更新校验值。

```powershell
Get-FileHash dist/*.zip, dist/*.gz -Algorithm SHA256
```
