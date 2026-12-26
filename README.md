# Target-to-Assay Explorer · RC4 界面原型

Explorer.html 默认 A 全宽对照，Explorer-B.html 默认 B 联读。两者均可随时切换。桌面 B 用滑杆调节详情宽度，窄屏点选后展开。Esc 关闭。以下联网说明沿用 RC3。当前阶段等待布局确认，尚未整合本地 PDF 及独立盲测。

在 GitHub 打开 Explorer.html，点击 Download raw file，将文件保存到本地后用新版 Chrome 或 Edge 打开。运行只需要这一份文件和网络，无需安装或配置服务。GitHub 代码预览和聊天附件预览无法代替本地浏览器。

起始页显示内置参考记录。输入公开基因符号如 EGFR 或 CD20 × CD3，点击检索才向 Open Targets、UniProt、Europe PMC 发出请求。查看药物监管资料会以药名及可用申请号查询 openFDA。不要输入内部编号、客户或患者信息。应用不包含密钥、远程脚本、第三方中转或 AI 调用。

查看各来源状态。药物信息按整理记录、待核实和部分匹配分组。数据库关联不等于直接结合。未取得数据并不代表没有记录。FDA 目录与 EMA 内容需打开官网，浏览器不能读取跨域页面时不自动抓取。未集成 PDF 全文解析。若全部来源失败，请在普通浏览器检查是否允许访问目标站点，不要关闭安全设置。

开发者复建使用 Node.js 24，执行 npm install、npm run build、npm test。构建入口 src/view.js。dist 用于常规静态文件查看，和单文件一样直接请求外部数据源。历史服务端代码保留在 1.0-RC2 分支。
