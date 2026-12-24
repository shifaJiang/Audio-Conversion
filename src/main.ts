import { createApp } from "vue";
import { createRouter, createWebHashHistory } from "vue-router";
import ElementPlus from "element-plus";
import "element-plus/dist/index.css";
import "./styles.css";
import App from "./App.vue";
import AboutPage from "./pages/AboutPage.vue";
import HomePage from "./pages/HomePage.vue";
import { scrollReveal } from "./directives/scrollReveal";
import Waveform from "./components/Waveform.vue";

const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: "/", component: HomePage },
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

createApp(App).component("Waveform", Waveform).directive("scroll-reveal", scrollReveal).use(router).use(ElementPlus).mount("#app");
