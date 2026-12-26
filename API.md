# 同源 API
GET api/{kind}?q=URL编码后的公开值。前三项接受 1 至 3 个用 × 分隔的符号，每个最多 20 位。fda 接受药物名。拒绝非 GET 与浏览器跨站请求，不开放跨域响应头。400 参数异常，403 来源或方法拒绝，404 路由不匹配，429 并发已满，502 上游错误或无法消歧。上游未找到也可能返回 502，不能解读为无药物。

|kind|HTTPS 出口|返回和限制|
|---|---|---|
|drugs|api.platform.opentargets.org POST GraphQL|drugs、sources、status。合并内置目录，阶段按药物最高阶段。非全量。|
|bio|rest.uniprot.org GET|人源 reviewed 基因主名唯一匹配，功能、定位和组织注释按可用性展示。|
|papers|www.ebi.ac.uk GET Europe PMC|题名摘要交集，最多 15 条。|
|fda|api.fda.gov GET drugsfda|活性成分查询，最多 8 申请，每项前 12 文件，优先 Review/Approval Package，非全文 CMC 识别。|

药物总超时 25 秒，其他单请求 16 秒。浏览器外链另需允许 www.accessdata.fda.gov、www.ema.europa.eu、platform.opentargets.org、www.uniprot.org、europepmc.org、clinicaltrials.gov。EMA 为部分已知 EPAR 和官方搜索链接，无自动全文采集。
