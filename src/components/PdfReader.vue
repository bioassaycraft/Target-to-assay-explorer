<script setup>
import { ref } from "vue";
const query = ref(""),
  hits = ref([]),
  status = ref(""),
  busy = ref(false);
async function search(e) {
  const file = e.target.elements.pdf.files[0],
    term = query.value.trim().toLowerCase();
  hits.value = [];
  if (!file || !term) return;
  busy.value = true;
  let doc;
  try {
    if (file.size > 100 * 1024 ** 2) throw Error();
    const pdf = await import(new URL("./pdf.js",document.baseURI).href);
    pdf.GlobalWorkerOptions.workerSrc=new URL("./pdf.worker.js",document.baseURI).href;
    doc = await pdf.getDocument({
      data: await file.arrayBuffer(),
      isEvalSupported: false,
      disableFontFace: true,
    }).promise;
    for (let i = 1; i <= doc.numPages; i++) {
      status.value = i + " / " + doc.numPages;
      const page = await doc.getPage(i),
        text = (await page.getTextContent()).items
          .map((s) => s.str)
          .join(" ")
          .replace(/\s+/g, " ");
      const pos = text.toLowerCase().indexOf(term);
      if (pos >= 0)
        hits.value.push({
          i,
          text: text.slice(Math.max(0, pos - 90), pos + term.length + 160),
        });
      page.cleanup();
    }
    status.value =
      "命中 " +
      hits.value.length +
      " 页 · 每页显示首处。扫描件或文字编码异常可能漏检。";
  } catch {
    status.value = "读取失败，请检查 PDF、密码或文件大小（≤100 MB）。";
  } finally {
    busy.value = false;
    doc?.destroy();
  }
}
</script>
<template>
  <details class="ta-panel">
    <summary>审评 PDF 页内检索 · 本地处理</summary>
    <form @submit.prevent="search">
      <input
        required
        type="file"
        name="pdf"
        accept=".pdf"
        aria-label="PDF"
      /><input
        required
        v-model="query"
        placeholder="关键词，例如 potency"
        aria-label="关键词"
      /><button :disabled="busy">检索</button>
    </form>
    <p role="status">{{ status }}</p>
    <p v-for="h in hits" :key="h.i">PDF 第 {{ h.i }} 页 · {{ h.text }}</p>
  </details>
</template>
<style scoped>
form {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 12px;
}
input {
  min-width: 0;
  max-width: 100%;
}
p {
  overflow-wrap: anywhere;
}
</style>
