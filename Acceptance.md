# 2026-12-26 · RC2 联调验收

## 结论
可进行受控联调，未达到生产验收。原始日志在 tests/result.txt。RC1 基线为 9bc36f8。先固定 tests/reference.json 再修改匹配路径。基准为选定示例，非全球全集。

|组合|RC1 联网返回|RC2 本地整理完整匹配|
|---|---:|---:|
|CD20 × CD3|2|4|
|CD19 × CD3|1|1|
|BCMA × CD3|0|2|

上述两列取数方式不同。新增命中来自监管记录补充与路径修复，不能证明远程发现率提高。CD20 组合补入 EPkinly、Ordspono。BCMA 组合按 EMA Tecvayli、Elrexfio 产品资料第 5.1 节整理，链接在 evidence.js。其他参考见 catalog.js。三靶点空集仅验证不将已知双抗错误提升为完整匹配。合成的跨行关联不得确认。固定例已参与调整，尚缺独立盲测，不能报告 98% 查准率、95% 查全率或全面的监管文件覆盖率。CD3 亚基不会自动合并，可能漏掉远程候选。远程药物默认待核实，缺少通用直接靶点自动判定、全球产品去重与完整分地区监管核实。HGNC、ChEMBL、临床注册为外链，未完成独立接口交叉验证。分子标签以整理记录为主，ADC 仅有文本规则。

## 原文抽查
FDA BLA 761263 原始目录提取 9 条文件链接，质量审评文件第 32 页命中 Strength/Potency，逐页核查确认原页存在 VEGF 字样，和靶点不一致，不能作为本产品实际方法结论。EMA 产品页取到 14 个英文文件链接，评估报告第 14 页 Quality aspects，已排除第 2 页点线目录。仅抽查两个文件，不代表所有链接、章节均正确。

- https://www.accessdata.fda.gov/drugsatfda_docs/nda/2023/761263Orig1s000TOC.html
- https://www.accessdata.fda.gov/drugsatfda_docs/nda/2023/761263Orig1s000ChemR.pdf#page=32
- https://www.ema.europa.eu/en/documents/assessment-report/lunsumio-epar-public-assessment-report_en.pdf#page=14

## 复测
node build.js 后执行 node tests/science.js。独立运行 bash tests/live.sh（端口 8787 空闲）。部署后另开终端执行 sh tests/check.sh 及 Python Playwright 测试 tests/browser.py 和 tests/perf.py，可设 CHROME 指向 Chromium。浏览器在隔离测试容器中运行。

1366×768，离线 CD20 首屏完整药物条目从 2 到 8。首屏状态与排序有变化。Chromium 158，五次离线启动 LCP 中位数 RC1 56 ms，RC2 52 ms，样本不足以证明提速。筛选同步执行含布局 3–7 ms，非完整交互延迟。三种窗口宽度检查无横向溢出。测试涉及页面、筛选与单一文件路径，未覆盖所有长文本、滚动恢复、列宽调整及跨浏览器。7 项 HTTP 检查通过，未测试企业 SSO、防火墙、负载、生产域或外部延迟 P95。
