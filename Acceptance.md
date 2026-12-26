# RC4 第一阶段

node tests/science.js 增加同 ID 分散记录、逆序与证据保留检查。CHROME 指向浏览器后运行 python tests/prototypes.py。两个版本在 1366、1440、1920、390 宽离线测试无页面溢出，桌面 B 默认联读，窄屏点击展开。CD20 × CD3 断网三源均显示未取得数据。以下为历史联网结果，本轮未重测外网。

# RC3 浏览器验收
Chromium 以 file:// 加载，无本地服务。使用测试环境出站代理。由于容器浏览器未信任环境代理证书，仅对隔离 Playwright 测试上下文设置 TLS 例外，CORS 保持开启。交付文件无代理、证书例外或浏览器配置要求。普通终端的网络与 TLS 仍待本地确认。

- 直连 CD20 取得 1 个蛋白、15 篇文献与 18 条合并药物记录。独立测试 EGFR 无内置药物。FDA 读取 BLA761263。
- 浏览器拒绝读取 Lunsumio FDA 目录及 EMA 产品页，保留官方外链。ChEMBL 仅探测状态接口，不作为检索来源。
- tests/result.txt 依次记录离线、单独拦截 Europe PMC、恢复全部网络后的检查。tests/browser.py 需 Python Playwright，CHROME 可指定浏览器。默认开启证书校验。
- 固定集合测试不代表独立盲测或全库查全率。未核验公司网络、移动端文件查看器或全部外链。
