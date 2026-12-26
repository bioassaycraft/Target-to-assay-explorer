# 浏览器直连
- api.platform.opentargets.org · GraphQL POST，按输入实体解析并匹配药物，结果可能受来源数量限制。CD3 只按复合物处理，CLDN18.2 不映射整个 CLDN18。
- rest.uniprot.org · reviewed 人源主基因匹配，明确唯一性再展示注释。
- www.ebi.ac.uk · Europe PMC 标题与摘要，最多 15 条。
- api.fda.gov · Drugs@FDA 请求成分及可选 BLA，每页 20 条，保留返回的申请、提交和文件链接。404 视为未匹配。
- 其他站点为外部链接，包括 EMA、HGNC、ChEMBL、ClinicalTrials.gov。已知 EPAR 路径根据商品名映射，需核实。
请求超时 30 秒，重新检索取消旧请求并清空页面内存缓存。无持久化记录。接口限流、网络和 CORS 可导致局部失败。
