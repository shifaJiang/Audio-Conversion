import { createApp } from "vue";
import { createRouter, createWebHashHistory } from "vue-router";
import ElementPlus from "element-plus";
import "element-plus/dist/index.css";
import "./styles.css";
import App from "./App.vue";
import AboutPage from "./pages/AboutPage.vue";
import AuthPage from "./pages/AuthPage.vue";
import HomePage from "./pages/HomePage.vue";
import PricingPage from "./pages/PricingPage.vue";
import { scrollReveal } from "./directives/scrollReveal";

const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: "/", component: HomePage },
    { path: "/vip", component: PricingPage },
    { path: "/user/login", component: AuthPage, props: { isRegister: false } },
    { path: "/user/reg", component: AuthPage, props: { isRegister: true } },
    { path: "/about", component: AboutPage },
    { path: "/faq", redirect: { path: "/", query: { faq: "true" } } },
    {
      path: "/convert/:format",
      component: HomePage,
      props: (route) => ({ converterFormat: String(route.params.format) }),
    },
    { path: "/:pathMatch(.*)*", redirect: "/" },
  ],
  scrollBehavior(to, _from, savedPosition) {
    if (savedPosition) return savedPosition;
    if (to.query.faq) return { el: "#faq", behavior: "smooth" };
    if (to.hash) return { el: to.hash, behavior: "smooth" };
    return { top: 0 };
  },
});

createApp(App).directive("scroll-reveal", scrollReveal).use(router).use(ElementPlus).mount("#app");
