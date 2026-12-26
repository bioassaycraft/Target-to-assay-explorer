# RC2 同源 API
GET api/{kind}?q=经 URL 编码的参数。客户端不提供任意 PDF URL。
- drugs 接受 1–3 个由 × 连接的基因符号。按实体分别请求 Open Targets，CD3 保留复合物，CLDN18.2 不回退到全基因。返回 drugs、sources、checks、status 与 ambiguous。界面合并静态资料。未知组合不能解释为无同类药物。
- bio 查询 reviewed 人源 UniProt 主符号。papers 请求 Europe PMC 前 15 条题名摘要结果。别名规范化后可能漏查仅使用俗名的文献。
- fda 示例 mosunetuzumab~761263~0。成分名称、可空 BLA 数字及从零计页，每页 20 申请。保留返回的 submissions 和全部带 URL 文件。每页自动尝试展开前三个 TOC.html，其他从原目录核对。未覆盖所有历史模板及申请类型。HTTP 404 按未匹配处理。
- ema 示例 lunsumio。按已整理商品名映射 EPAR 路径，提取页面英文 PDF。路径无效时回到官方搜索。非全库索引。
- pdf 接收目录返回的临时 UUID，进程最多缓存 5000 个。PDF 上限 32 MB，下载超时 22 秒，解析超时 18 秒。仅解析文本层，物理页码从 1 开始，带点线目录排除。缺失、扫描件或超限请核读原文。

仅 GET，不开放跨域，跨站请求拒绝。400 参数错误，403 方法或来源拒绝，404 未知路由，429 并发超过 16，502 上游或解析失败。未实现细分全部错误。静态资料源见 src/catalog.js 和 src/evidence.js。
