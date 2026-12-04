<script setup lang="ts">
import { ElMessage } from "element-plus";
import { useRouter } from "vue-router";

const router = useRouter();
const plans = [
  { name: "体验版", price: "免费", unit: "基础工具", items: ["浏览器本地音频转换", "每次最多 20 个文件", "隐私本地处理"], button: "开始体验" },
  { name: "进阶版", price: "即将推出", unit: "更多效率功能", items: ["包含体验版全部功能", "更多批量管理工具", "优先获取新功能"], button: "了解方案", featured: true },
  { name: "支持项目", price: "即将推出", unit: "一次性支持", items: ["支持持续维护", "参与功能建议", "无需上传音频"], button: "查看详情" },
];

function choosePlan() {
  void router.push("/");
  window.setTimeout(() => {
    document.querySelector("#converter")?.scrollIntoView({ behavior: "smooth" });
    ElMessage.info("当前为演示版本，会员购买暂未开放。");
  }, 40);
}
</script>

<template>
  <main v-scroll-reveal class="page-main">
    <div class="page-container">
      <span class="eyebrow"><i class="eyebrow-dot"></i>简单透明</span>
      <h1 class="page-title" style="margin-top: 17px">选择适合你的方案</h1>
      <p class="page-lead">核心转换功能免费使用。当前版本不会收集付款信息，也不会在此页面进行真实扣款。</p>
      <div class="pricing-grid">
        <article v-for="plan in plans" :key="plan.name" class="plan-card" :class="{ featured: plan.featured }">
          <span v-if="plan.featured" class="plan-tag">人气方案</span>
          <h3>{{ plan.name }}</h3>
          <div class="plan-price">{{ plan.price }}<small> / {{ plan.unit }}</small></div>
          <ul><li v-for="item in plan.items" :key="item">{{ item }}</li></ul>
          <el-button class="button" :class="{ 'button-outline': !plan.featured }" @click="choosePlan">{{ plan.button }}</el-button>
        </article>
      </div>
      <div class="demo-banner">演示说明：会员和支付页面目前为前端展示，不包含真实账户服务、云端转码或支付处理。</div>
    </div>
  </main>
</template>
