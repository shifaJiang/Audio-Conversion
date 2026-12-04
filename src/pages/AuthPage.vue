<script setup lang="ts">
import { ElMessage } from "element-plus";
import { useRouter } from "vue-router";

const props = withDefaults(defineProps<{ isRegister?: boolean }>(), { isRegister: false });
const router = useRouter();

function submit(event: Event) {
  event.preventDefault();
  const form = event.target as HTMLFormElement;
  const formData = new FormData(form);
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const password = String(formData.get("password") || "");
  if (props.isRegister && password !== formData.get("confirmPassword")) {
    ElMessage.error("两次输入的密码不一致。");
    return;
  }
  const users = JSON.parse(localStorage.getItem("audio-demo-users") || "{}") as Record<string, boolean>;
  if (props.isRegister) {
    if (users[email]) {
      ElMessage.error("这个邮箱已在本机演示账号中注册。");
      return;
    }
    users[email] = true;
    localStorage.setItem("audio-demo-users", JSON.stringify(users));
  } else if (!users[email]) {
    ElMessage.error("本机没有这个演示账号。请先创建账号。");
    return;
  }
  localStorage.setItem("audio-demo-user", email);
  window.dispatchEvent(new Event("audio-auth-change"));
  void router.push("/");
  window.setTimeout(() => ElMessage.success(props.isRegister ? "演示账号已创建并登录。" : "已登录演示账号。"), 40);
}
</script>

<template>
  <main v-scroll-reveal class="page-main">
    <div class="page-container">
      <div class="auth-card">
        <span class="eyebrow"><i class="eyebrow-dot"></i>声屿账号</span>
        <h2 style="margin-top: 18px">{{ isRegister ? "创建你的账号" : "欢迎回来" }}</h2>
        <p>此演示站点仅在本机记住账号状态，不会连接真实账号或云服务；密码不会被保存。</p>
        <form @submit="submit">
          <label class="form-field">邮箱地址<input name="email" type="email" autocomplete="email" placeholder="name@example.com" required></label>
          <label class="form-field">密码<input name="password" type="password" :autocomplete="isRegister ? 'new-password' : 'current-password'" minlength="6" placeholder="至少 6 位" required></label>
          <label v-if="isRegister" class="form-field">确认密码<input name="confirmPassword" type="password" autocomplete="new-password" minlength="6" placeholder="再次输入密码" required></label>
          <el-button class="button auth-submit" native-type="submit">{{ isRegister ? "创建本地演示账号" : "登录演示账号" }}</el-button>
        </form>
        <div class="auth-foot">
          <template v-if="isRegister">已有账号？ <RouterLink to="/user/login">登录</RouterLink></template>
          <template v-else>还没有账号？ <RouterLink to="/user/reg">免费注册</RouterLink></template>
        </div>
      </div>
    </div>
  </main>
</template>
