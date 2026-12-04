const app = document.querySelector("#app");
const mediaFormats = window.AudioMediaFormats;
const MAX_FILES = 20;
const ACCEPTED_EXTENSIONS = new Set(["mp3", "wav", "ogg", "oga", "m4a", "aac", "flac", "webm"]);
const AVAILABLE_OUTPUT_FORMATS = [{ id: "wav", label: "WAV（PCM）", extension: ".wav" }];
const UNAVAILABLE_OUTPUT_FORMATS = [
  { id: "mp3", label: "MP3（当前无编码器）" },
  { id: "flac", label: "FLAC（当前无编码器）" },
];
const renameModes = ["artist-title", "title", "title-artist", "original"];
const renameLabels = {
  "artist-title": "歌手 - 歌曲名",
  title: "歌曲名",
  "title-artist": "歌曲名 - 歌手",
  original: "同源文件名",
};

const state = {
  files: [],
  renameMode: "artist-title",
  outputFormat: "auto",
  menuOpen: false,
};

let activePreview = null;

const routes = {
  home: "/",
  vip: "/vip",
  login: "/user/login",
  register: "/user/reg",
  about: "/about",
};

function routeFromHash() {
  const route = decodeURIComponent(location.hash.slice(1) || "/");
  if (route === "/faq") return { page: "home", scrollToFaq: true };
  if (route.startsWith("/convert/")) {
    const format = route.split("/").pop().replace(/ToMp3\.html$/i, "").toUpperCase();
    return { page: "home", converterFormat: format };
  }
  if (route === "/vip") return { page: "vip" };
  if (route === "/user/login") return { page: "login" };
  if (route === "/user/reg") return { page: "register" };
  if (route === "/about") return { page: "about" };
  return { page: "home" };
}

function header() {
  const signedIn = localStorage.getItem("audio-demo-user");
  return `
    <header class="site-header">
      <div class="header-inner">
        <a class="brand" href="#/" aria-label="声屿首页">
          <span class="brand-mark" aria-hidden="true">♫</span>
          <span>声屿<small>AUDIO STUDIO</small></span>
        </a>
        <button class="menu-toggle" type="button" aria-label="打开导航" aria-expanded="${state.menuOpen}">☰</button>
        <nav class="nav-links ${state.menuOpen ? "open" : ""}" aria-label="主导航">
          <a href="#/">首页</a>
          <a href="#/faq">使用帮助</a>
          <a href="#/vip">会员方案</a>
          <a href="#/about">关于</a>
          <div class="nav-actions">
            ${signedIn ? `<span class="text-link">${escapeHtml(signedIn)}</span><button class="button button-small button-outline" type="button" data-logout>退出</button>` : `<a class="text-link" href="#/user/login">登录</a><a class="button button-small" href="#/user/reg">免费注册</a>`}
          </div>
        </nav>
      </div>
    </header>`;
}

function hero(converterFormat) {
  const protectedFormat = converterFormat && ["NCM", "KGM", "KGMA", "MGG", "MFLAC", "KWM", "KGG"].includes(converterFormat.toUpperCase());
  const displayFormat = escapeHtml(converterFormat || "");
  const heading = protectedFormat
    ? `受保护的 ${displayFormat} 音频，`
    : "让每一段声音，";
  const subheading = protectedFormat ? "请使用平台官方导出。" : "都能自在播放。";
  const description = protectedFormat
    ? "NCM、KGM、MGG 等格式可能包含平台加密或访问保护。本工具不解密或绕过保护；可在下方转换未加密的常见音频文件。"
    : "整理你的音乐文件，轻松转换常见音频格式。文件只在本机处理，不会上传到服务器。";
  return `
    <section class="hero">
      <div class="hero-inner">
        <div class="hero-copy">
          <span class="eyebrow"><i class="eyebrow-dot"></i> ${protectedFormat ? "格式说明 · 尊重媒体访问保护" : "安全 · 快速 · 浏览器本地处理"}</span>
          <h1>${heading}<strong>${subheading}</strong></h1>
          <p>${description}</p>
          <div class="hero-buttons">
            <a class="button button-blue" href="${protectedFormat ? "#/faq" : "#converter"}">${protectedFormat ? "查看格式说明" : "开始转换"} <span aria-hidden="true">→</span></a>
            <a class="button button-outline" href="${protectedFormat ? "#converter" : "#/faq"}">${protectedFormat ? "转换普通音频" : "了解支持格式"}</a>
          </div>
          <div class="hero-note"><span>无需安装</span><span>批量处理</span><span>本地隐私保护</span></div>
        </div>
        <div class="hero-art" aria-label="音频播放器插画">
          <div class="art-orbit"></div>
          <div class="player-card">
            <div class="player-top"><span>9:41</span><span>● ● ●</span></div>
            <div class="player-title">A little daydream</div>
            <div class="player-subtitle">AUDIO STUDIO · LOCAL PLAYER</div>
            <div class="album-art" aria-hidden="true">♫</div>
            <div class="waveform" aria-hidden="true">${Array.from({ length: 28 }, () => "<i></i>").join("")}</div>
            <div class="player-controls"><span>◀</span><b>▶</b><span>▶|</span></div>
          </div>
        </div>
      </div>
    </section>`;
}

function converter() {
  return `
    <section class="section" id="converter">
      <div class="section-heading">
        <h2>把音频整理得更简单</h2>
        <p>选择音频文件，确认文件名后开始转换。所有处理都在当前浏览器中完成。</p>
      </div>
      <div class="converter-wrap">
        <div class="converter-card">
          <input class="hidden-input" id="file-input" type="file" accept="audio/*,.mp3,.wav,.ogg,.oga,.m4a,.aac,.flac,.webm,.ncm,.kgm,.kgma,.mgg,.mflac,.kwm,.kgg" multiple>
          <div class="drop-zone" id="drop-zone" role="button" tabindex="0" aria-label="选择音频文件或拖放文件">
            <div class="upload-icon" aria-hidden="true">↑</div>
            <h3>将音频拖放到这里</h3>
            <p>或从设备中选择文件开始</p>
            <button type="button" class="button button-blue button-small" id="choose-files">选择音频文件</button>
            <span class="drop-hint">最多同时添加 ${MAX_FILES} 个文件 · 兼容 MP3、WAV、OGG、M4A 等常见格式</span>
          </div>
          <div class="converter-toolbar">
            <div class="rename-options" role="radiogroup" aria-label="输出文件命名方式">
              ${renameModes.map((mode) => `
                <label><input type="radio" name="rename-mode" value="${mode}" ${mode === state.renameMode ? "checked" : ""}>${renameLabels[mode]}</label>
              `).join("")}
            </div>
            <label class="format-select" for="output-format">
              <span>输出格式</span>
              <select id="output-format">
                <option value="auto" ${state.outputFormat === "auto" ? "selected" : ""}>自动选择（当前可用：${AVAILABLE_OUTPUT_FORMATS.map((format) => format.label).join("、")}）</option>
                ${AVAILABLE_OUTPUT_FORMATS.map((format) => `<option value="${format.id}" ${state.outputFormat === format.id ? "selected" : ""}>${format.label}</option>`).join("")}
                ${UNAVAILABLE_OUTPUT_FORMATS.map((format) => `<option value="${format.id}" disabled>${format.label}</option>`).join("")}
              </select>
            </label>
            <div class="toolbar-actions">
              <button type="button" class="button button-outline button-small" id="download-all">下载已完成</button>
              <button type="button" class="button button-quiet button-small" id="clear-files">清空列表</button>
            </div>
          </div>
          <div class="format-note"><span aria-hidden="true">ⓘ</span><span><strong>输出格式：WAV（PCM）</strong>　支持可由当前浏览器解码的普通音频文件。带 DRM / 加密保护的文件（例如 NCM、KGM、MGG）无法在此工具中解密。</span></div>
          <div class="queue-head"><h3>转换列表</h3><span class="queue-count">${state.files.length} / ${MAX_FILES} 个文件</span></div>
          <div class="table-shell">
            <table class="file-table">
              <thead><tr><th>音频文件</th><th>大小</th><th>状态</th><th>操作</th></tr></thead>
              <tbody>
                ${state.files.length ? state.files.map(fileRow).join("") : `<tr><td class="empty-row" colspan="4">还没有文件，添加音频后即可开始</td></tr>`}
              </tbody>
            </table>
          </div>
          <div class="converter-bottom">
            <span class="privacy-note">🔒 文件不会离开你的设备。关闭或刷新页面后，转换队列会被清除。</span>
            <button type="button" class="button button-blue" id="convert-all" ${state.files.some((file) => file.status === "working") ? "disabled" : ""}>转换所有待处理文件</button>
          </div>
        </div>
      </div>
    </section>`;
}

function fileRow(file) {
  const canDownload = file.status === "ready" && file.blob;
  const statusClass = file.status === "ready" ? "status-ready" : file.status === "error" ? "status-error" : file.status === "working" ? "status-working" : "";
  const statusLabel = file.status === "ready" ? "已完成" : file.status === "error" ? "无法处理" : file.status === "working" ? "正在转换" : "待转换";
  const errorTitle = file.error ? ` title="${escapeHtml(file.error)}"` : "";
  return `<tr>
    <td><div class="file-title"><span class="file-disc" aria-hidden="true">♫</span><span class="file-title-name" title="${escapeHtml(file.name)}">${escapeHtml(file.name)}<span class="file-sub">${escapeHtml(file.error ? "无输出文件" : file.outputName || "输出为 WAV")}</span></span></div></td>
    <td>${formatBytes(file.size)}</td>
    <td><span class="status ${statusClass}"${errorTitle}>${statusLabel}</span></td>
    <td><div class="row-actions">
      ${canDownload ? `<button class="icon-button" data-action="download" data-id="${file.id}" type="button">下载</button>` : ""}
      ${file.status === "pending" ? `<button class="icon-button" data-action="convert" data-id="${file.id}" type="button">转换</button>` : ""}
      ${file.status === "ready" ? `<button class="icon-button" data-action="preview" data-id="${file.id}" type="button">试听</button>` : ""}
      <button class="icon-button danger" data-action="remove" data-id="${file.id}" type="button" aria-label="移除 ${escapeHtml(file.name)}">移除</button>
    </div></td>
  </tr>`;
}

function homePage(converterFormat) {
  return `${hero(converterFormat)}${converter()}
    <section class="section section-soft">
      <div class="section-heading"><h2>三步完成音频转换</h2><p>简单直观的工作流程，不需要安装额外软件。</p></div>
      <div class="steps-grid">
        <article class="step-card"><span class="step-number">01</span><h3>添加文件</h3><p>从设备选择音频，或直接拖放到上传区域。支持一次添加多个文件。</p></article>
        <article class="step-card"><span class="step-number">02</span><h3>选择命名</h3><p>选择你习惯的输出文件名排列方式，转换列表会即时显示处理状态。</p></article>
        <article class="step-card"><span class="step-number">03</span><h3>转换并保存</h3><p>在本地浏览器完成解码并导出 WAV，可逐个下载已完成的文件。</p></article>
      </div>
    </section>
    <section class="section">
      <div class="section-heading"><h2>为你的音乐文件而设计</h2><p>将常用工具放在一起，让日常整理更轻松。</p></div>
      <div class="feature-grid">
        <article class="feature-card"><span class="feature-icon">◈</span><h3>隐私优先</h3><p>音频在你的设备上处理，不会上传或保存在云端。</p></article>
        <article class="feature-card"><span class="feature-icon">↗</span><h3>批量队列</h3><p>最多同时管理 ${MAX_FILES} 个文件，逐个查看状态并下载结果。</p></article>
        <article class="feature-card"><span class="feature-icon">◎</span><h3>无需安装</h3><p>使用现代桌面或移动浏览器即可开始，不需要安装桌面程序。</p></article>
      </div>
    </section>
    ${faqSection()}`;
}

function faqSection() {
  const questions = [
    ["支持哪些格式？", "输入支持常见的 MP3、WAV、OGG、M4A、AAC、FLAC 和 WebM 音频，实际能否解码取决于浏览器。输出为标准 PCM WAV。"],
    ["为什么不能转换 NCM、KGM 或 MGG？", "这些文件通常带有平台专有的加密或访问保护。本工具不提供解密或绕过保护功能，请使用对应平台提供的标准音频导出方式。"],
    ["文件会上传到服务器吗？", "不会。文件仅在当前浏览器内存中读取和转换；刷新或关闭页面后，队列和临时结果都会消失。"],
    ["转换后无法播放怎么办？", "请确认源文件本身可播放，尝试更新浏览器或换用 Chrome / Edge。某些编码格式或损坏文件可能无法由浏览器解码。"],
    ["可以一次处理多少个文件？", `一次最多添加 ${MAX_FILES} 个文件。转换耗时取决于文件大小和设备性能。`],
  ];
  return `<section class="section section-soft" id="faq">
    <div class="faq-layout">
      <div class="faq-intro"><span class="eyebrow"><i class="eyebrow-dot"></i> 帮助中心</span><h2>常见问题</h2><p>关于音频格式、隐私和转换过程的常见解答。</p><a class="text-link" href="#/about">还有疑问？了解更多 →</a></div>
      <div class="faq-list">${questions.map(([question, answer]) => `<article class="faq-item"><button class="faq-question" type="button" aria-expanded="false"><span>${question}</span><span>＋</span></button><div class="faq-answer">${answer}</div></article>`).join("")}</div>
    </div>
  </section>`;
}

function vipPage() {
  const plans = [
    { name: "体验版", price: "免费", unit: "基础工具", items: ["浏览器本地音频转换", "每次最多 20 个文件", "隐私本地处理"], button: "开始体验" },
    { name: "进阶版", price: "即将推出", unit: "更多效率功能", items: ["包含体验版全部功能", "更多批量管理工具", "优先获取新功能"], button: "了解方案", featured: true },
    { name: "支持项目", price: "即将推出", unit: "一次性支持", items: ["支持持续维护", "参与功能建议", "无需上传音频"], button: "查看详情" },
  ];
  return `<main class="page-main"><div class="page-container">
    <span class="eyebrow"><i class="eyebrow-dot"></i> 简单透明</span>
    <h1 class="page-title" style="margin-top:17px">选择适合你的方案</h1>
    <p class="page-lead">核心转换功能免费使用。当前版本不会收集付款信息，也不会在此页面进行真实扣款。</p>
    <div class="pricing-grid">${plans.map((plan) => `<article class="plan-card ${plan.featured ? "featured" : ""}">${plan.featured ? `<span class="plan-tag">人气方案</span>` : ""}<h3>${plan.name}</h3><div class="plan-price">${plan.price}<small> / ${plan.unit}</small></div><ul>${plan.items.map((item) => `<li>${item}</li>`).join("")}</ul><a href="#converter" class="button ${plan.featured ? "" : "button-outline"}" data-demo-plan>${plan.button}</a></article>`).join("")}</div>
    <div class="demo-banner">演示说明：会员和支付页面目前为前端展示，不包含真实账户服务、云端转码或支付处理。</div>
  </div></main>`;
}

function authPage(isRegister) {
  const title = isRegister ? "创建你的账号" : "欢迎回来";
  return `<main class="page-main"><div class="page-container">
    <div class="auth-card">
      <span class="eyebrow"><i class="eyebrow-dot"></i> 声屿账号</span>
      <h2 style="margin-top:18px">${title}</h2>
      <p>此演示站点仅在本机记住账号状态，不会连接真实账号或云服务；密码不会被保存。</p>
      <form id="auth-form">
        <label class="form-field">邮箱地址<input name="email" type="email" autocomplete="email" placeholder="name@example.com" required></label>
        <label class="form-field">密码<input name="password" type="password" autocomplete="${isRegister ? "new-password" : "current-password"}" minlength="6" placeholder="至少 6 位" required></label>
        ${isRegister ? `<label class="form-field">确认密码<input name="confirmPassword" type="password" autocomplete="new-password" minlength="6" placeholder="再次输入密码" required></label>` : ""}
        <button class="button auth-submit" type="submit">${isRegister ? "创建本地演示账号" : "登录演示账号"}</button>
      </form>
      <div class="auth-foot">${isRegister ? `已有账号？ <a href="#/user/login">登录</a>` : `还没有账号？ <a href="#/user/reg">免费注册</a>`}</div>
    </div>
  </div></main>`;
}

function aboutPage() {
  return `<main class="page-main"><div class="page-container">
    <span class="eyebrow"><i class="eyebrow-dot"></i> 关于声屿</span>
    <h1 class="page-title" style="margin-top:17px">让音频整理更安心</h1>
    <div class="about-grid">
      <article class="about-card"><h3>一个轻量的浏览器音频工具</h3><p>声屿帮助你在本机整理常见音频文件。我们关注简单、透明和隐私保护：选取文件后，解码和 WAV 导出都在你的浏览器中进行。</p><p>本演示项目不提供云端存储、平台账号接入、付款功能，也不绕过媒体文件的加密或访问保护。</p><a class="button button-blue button-small" href="#/">返回音频工具</a></article>
      <aside class="about-card"><h3>联系与反馈</h3>
        <div class="contact-item"><span class="contact-icon">✉</span><span><strong>产品反馈</strong>请通过项目维护者提供的渠道反馈问题。</span></div>
        <div class="contact-item"><span class="contact-icon">⌘</span><span><strong>隐私说明</strong>文件在浏览器本地处理，不会上传。</span></div>
        <div class="contact-item"><span class="contact-icon">?</span><span><strong>使用帮助</strong>查看首页常见问题与支持格式说明。</span></div>
      </aside>
    </div>
  </div></main>`;
}

function footer() {
  return `<footer class="site-footer"><div class="footer-inner">
    <div class="footer-copy"><a class="brand" href="#/" style="font-size:16px;letter-spacing:1px"><span class="brand-mark" style="width:31px;height:31px;border-radius:10px;font-size:16px">♫</span><span>声屿<small>AUDIO STUDIO</small></span></a><br>© 2026 声屿 · 在浏览器中安心整理音频</div>
    <nav class="footer-links" aria-label="页脚导航"><a href="#/faq">常见问题</a><a href="#/vip">会员方案</a><a href="#/about">关于我们</a><a href="#/convert/NcmToMp3.html">受保护格式说明</a></nav>
  </div></footer>`;
}

function render() {
  const route = routeFromHash();
  let content = "";
  if (route.page === "home") content = homePage(route.converterFormat);
  if (route.page === "vip") content = vipPage();
  if (route.page === "login") content = authPage(false);
  if (route.page === "register") content = authPage(true);
  if (route.page === "about") content = aboutPage();
  app.innerHTML = `${header()}${content}${footer()}<div class="toast-region" aria-live="polite"></div>`;
  bindCommonEvents();
  if (route.page === "home") bindConverterEvents();
  if (route.page === "login" || route.page === "register") bindAuthEvents(route.page === "register");
  if (route.scrollToFaq) requestAnimationFrame(() => document.querySelector("#faq")?.scrollIntoView());
}

function bindCommonEvents() {
  document.querySelector(".menu-toggle")?.addEventListener("click", () => {
    state.menuOpen = !state.menuOpen;
    document.querySelector(".nav-links")?.classList.toggle("open", state.menuOpen);
    document.querySelector(".menu-toggle")?.setAttribute("aria-expanded", String(state.menuOpen));
  });
  document.querySelectorAll(".faq-question").forEach((button) => {
    button.addEventListener("click", () => {
      const item = button.closest(".faq-item");
      item.classList.toggle("open");
      button.setAttribute("aria-expanded", String(item.classList.contains("open")));
    });
  });
  document.querySelectorAll("[data-demo-plan]").forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      location.hash = "#/";
      setTimeout(() => {
        document.querySelector("#converter")?.scrollIntoView({ behavior: "smooth" });
        showToast("当前为演示版本，会员购买暂未开放。");
      }, 40);
    });
  });
  document.querySelector("[data-logout]")?.addEventListener("click", () => {
    localStorage.removeItem("audio-demo-user");
    render();
    showToast("已退出本地演示账号。");
  });
}

function bindConverterEvents() {
  const input = document.querySelector("#file-input");
  const dropZone = document.querySelector("#drop-zone");
  document.querySelector("#choose-files").addEventListener("click", () => input.click());
  dropZone.addEventListener("click", (event) => {
    if (event.target.closest("button")) return;
    input.click();
  });
  dropZone.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      input.click();
    }
  });
  input.addEventListener("change", () => {
    addFiles(Array.from(input.files || []));
    input.value = "";
  });
  ["dragenter", "dragover"].forEach((eventName) => dropZone.addEventListener(eventName, (event) => {
    event.preventDefault();
    dropZone.classList.add("is-over");
  }));
  ["dragleave", "drop"].forEach((eventName) => dropZone.addEventListener(eventName, (event) => {
    event.preventDefault();
    dropZone.classList.remove("is-over");
  }));
  dropZone.addEventListener("drop", (event) => addFiles(Array.from(event.dataTransfer?.files || [])));
  document.querySelectorAll('input[name="rename-mode"]').forEach((radio) => {
    radio.addEventListener("change", () => {
      state.renameMode = radio.value;
      updateOutputNames();
    });
  });
  document.querySelector("#output-format").addEventListener("change", (event) => {
    state.outputFormat = event.target.value;
    updateOutputNames();
  });
  document.querySelector("#clear-files").addEventListener("click", clearFiles);
  document.querySelector("#convert-all").addEventListener("click", () => convertPending());
  document.querySelector("#download-all").addEventListener("click", downloadReady);
  document.querySelector(".file-table tbody").addEventListener("click", (event) => {
    const button = event.target.closest("[data-action]");
    if (!button) return;
    const file = state.files.find((entry) => entry.id === button.dataset.id);
    if (!file) return;
    if (button.dataset.action === "remove") removeFile(file.id);
    if (button.dataset.action === "convert") convertFile(file.id);
    if (button.dataset.action === "download") downloadFile(file);
    if (button.dataset.action === "preview") previewFile(file);
  });
}

function addFiles(incoming) {
  if (!incoming.length) return;
  const available = MAX_FILES - state.files.length;
  if (available <= 0) {
    showToast(`列表最多添加 ${MAX_FILES} 个文件。`);
    return;
  }
  const selected = incoming.slice(0, available);
  if (incoming.length > available) showToast(`已添加前 ${available} 个文件，列表上限为 ${MAX_FILES} 个。`);
  stopPreview();
  const additions = selected.map((file) => {
    const extension = file.name.split(".").pop().toLowerCase();
    const id = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
    const protectedFormat = mediaFormats.identifyProtectedFormat(file.name);
    const supported = ACCEPTED_EXTENSIONS.has(extension) || file.type.startsWith("audio/");
    return {
      id,
      file,
      name: file.name,
      size: file.size,
      extension,
      originalBaseName: file.name.replace(/\.[^.]+$/, ""),
      ...parseTrackName(file.name.replace(/\.[^.]+$/, "")),
      status: protectedFormat || !supported ? "error" : "pending",
      blob: null,
      error: protectedFormat
        ? mediaFormats.protectedFormatError(protectedFormat)
        : !supported ? "不支持此文件格式，请选择常见音频文件。" : "",
      outputName: "",
    };
  });
  state.files.push(...additions);
  updateOutputNames();
  render();
  const unsupportedCount = additions.filter((item) => item.status === "error").length;
  if (unsupportedCount) showToast(`${unsupportedCount} 个文件无法处理，查看列表中的错误提示。`);
}

function updateOutputNames() {
  const extension = outputFormatExtension();
  state.files.forEach((file) => {
    let baseName = file.title;
    if (state.renameMode === "artist-title" && file.artist) baseName = `${file.artist} - ${file.title}`;
    if (state.renameMode === "title-artist" && file.artist) baseName = `${file.title} - ${file.artist}`;
    if (state.renameMode === "original") baseName = file.originalBaseName;
    file.outputName = safeFilename(`${baseName}${extension}`);
  });
  const tbody = document.querySelector(".file-table tbody");
  if (tbody) tbody.innerHTML = state.files.length ? state.files.map(fileRow).join("") : `<tr><td class="empty-row" colspan="4">还没有文件，添加音频后即可开始</td></tr>`;
  const count = document.querySelector(".queue-count");
  if (count) count.textContent = `${state.files.length} / ${MAX_FILES} 个文件`;
}

function outputFormatExtension() {
  const selectedFormat = state.outputFormat === "auto"
    ? AVAILABLE_OUTPUT_FORMATS[0]
    : AVAILABLE_OUTPUT_FORMATS.find((format) => format.id === state.outputFormat);
  if (!selectedFormat) throw new Error("所选输出格式当前不可用，请选择自动或已启用的格式。");
  return selectedFormat.extension;
}

async function convertPending() {
  const pending = state.files.filter((file) => file.status === "pending");
  if (!pending.length) {
    showToast("没有待转换的文件。");
    return;
  }
  for (const file of pending) await convertFile(file.id);
}

async function convertFile(id) {
  const file = state.files.find((entry) => entry.id === id);
  if (!file || file.status !== "pending") return;
  file.status = "working";
  updateOutputNames();
  try {
    const audioData = await file.file.arrayBuffer();
    const protectedFormat = mediaFormats.identifyProtectedFormat(
      file.name,
      new Uint8Array(audioData, 0, Math.min(audioData.byteLength, 8)),
    );
    if (protectedFormat) throw new Error(mediaFormats.protectedFormatError(protectedFormat));
    if (audioData.byteLength === 0) throw new Error("文件为空，无法解析音频数据。");

    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) throw new Error("此浏览器不支持 Web Audio，请使用较新的 Chrome、Edge 或 Safari。");
    const context = new AudioContextClass();
    try {
      const decoded = await context.decodeAudioData(audioData);
      if (!decoded.length || decoded.numberOfChannels < 1 || !Number.isFinite(decoded.sampleRate)) {
        throw new Error("解码结果无有效音频帧，无法生成 WAV。");
      }
      file.blob = audioBufferToWav(decoded);
      if (file.blob.size <= 44) throw new Error("解码结果为空，未生成有效音频数据。");
      file.outputName = safeFilename(file.outputName);
      file.status = "ready";
      file.error = "";
    } finally {
      await context.close();
    }
  } catch (error) {
    file.status = "error";
    file.blob = null;
    file.error = error instanceof Error ? error.message : "无法解码此音频文件。";
  }
  updateOutputNames();
  if (file.status === "ready") showToast(`已完成：${file.outputName}`);
  else showToast(`${file.name}：${file.error}`);
}

function audioBufferToWav(audioBuffer) {
  const channels = Math.min(audioBuffer.numberOfChannels, 2);
  const frames = audioBuffer.length;
  const bytesPerSample = 2;
  const blockAlign = channels * bytesPerSample;
  const dataLength = frames * blockAlign;
  if (!Number.isSafeInteger(dataLength) || dataLength > 0xFFFFFFFF - 36) {
    throw new Error("音频过长，超出标准 WAV 容器可表示的大小。");
  }
  const buffer = new ArrayBuffer(44 + dataLength);
  const view = new DataView(buffer);
  const writeString = (offset, value) => {
    for (let index = 0; index < value.length; index += 1) view.setUint8(offset + index, value.charCodeAt(index));
  };
  writeString(0, "RIFF");
  view.setUint32(4, 36 + dataLength, true);
  writeString(8, "WAVE");
  writeString(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, channels, true);
  view.setUint32(24, audioBuffer.sampleRate, true);
  view.setUint32(28, audioBuffer.sampleRate * blockAlign, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, 16, true);
  writeString(36, "data");
  view.setUint32(40, dataLength, true);
  const channelData = Array.from({ length: channels }, (_, channel) => audioBuffer.getChannelData(channel));
  let offset = 44;
  for (let frame = 0; frame < frames; frame += 1) {
    for (let channel = 0; channel < channels; channel += 1) {
      const sample = Math.max(-1, Math.min(1, channelData[channel][frame]));
      view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
      offset += bytesPerSample;
    }
  }
  return new Blob([buffer], { type: "audio/wav" });
}

function downloadReady() {
  const ready = state.files.filter((file) => file.status === "ready" && file.blob);
  if (!ready.length) {
    showToast("转换完成后即可下载文件。");
    return;
  }
  stopPreview();
  ready.forEach((file, index) => setTimeout(() => downloadFile(file), index * 350));
}

function downloadFile(file) {
  if (!file.blob) return;
  stopPreview();
  const url = URL.createObjectURL(file.blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = file.outputName || safeFilename(`${file.title}${outputFormatExtension()}`);
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}

function previewFile(file) {
  if (!file.blob) return;
  stopPreview();
  const url = URL.createObjectURL(file.blob);
  const audio = new Audio(url);
  const preview = { audio, url };
  activePreview = preview;
  audio.addEventListener("ended", () => stopPreview(preview), { once: true });
  audio.play().catch(() => {
    if (activePreview !== preview) return;
    stopPreview(preview);
    showToast("无法播放预览，请直接下载后试听。");
  });
}

function stopPreview(preview = activePreview) {
  if (!preview || activePreview !== preview) return;
  activePreview = null;
  preview.audio.pause();
  preview.audio.removeAttribute("src");
  preview.audio.load();
  URL.revokeObjectURL(preview.url);
}

function removeFile(id) {
  const file = state.files.find((entry) => entry.id === id);
  if (!file) return;
  stopPreview();
  if (file.blob) file.blob = null;
  state.files = state.files.filter((entry) => entry.id !== id);
  render();
}

function clearFiles() {
  stopPreview();
  state.files = [];
  render();
  showToast("转换列表已清空。");
}

function bindAuthEvents(isRegister) {
  const form = document.querySelector("#auth-form");
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(form);
    const email = String(formData.get("email") || "").trim().toLowerCase();
    const password = String(formData.get("password") || "");
    if (isRegister && password !== formData.get("confirmPassword")) {
      showToast("两次输入的密码不一致。");
      return;
    }
    const users = JSON.parse(localStorage.getItem("audio-demo-users") || "{}");
    if (isRegister) {
      if (users[email]) {
        showToast("这个邮箱已在本机演示账号中注册。");
        return;
      }
      users[email] = true;
      localStorage.setItem("audio-demo-users", JSON.stringify(users));
    } else if (!users[email]) {
      showToast("本机没有这个演示账号。请先创建账号。");
      return;
    }
    localStorage.setItem("audio-demo-user", email);
    location.hash = "#/";
    setTimeout(() => showToast(isRegister ? "演示账号已创建并登录。" : "已登录演示账号。"), 40);
  });
}

function showToast(message) {
  const region = document.querySelector(".toast-region");
  if (!region) return;
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.textContent = message;
  region.append(toast);
  setTimeout(() => toast.remove(), 3800);
}

function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const unitIndex = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  return `${(bytes / Math.pow(1024, unitIndex)).toFixed(unitIndex ? 1 : 0)} ${units[unitIndex]}`;
}

function safeFilename(filename) {
  return mediaFormats.safeFilename(filename);
}

function parseTrackName(baseName) {
  const parts = baseName.split(/\s+(?:-|–|—)\s+/);
  if (parts.length === 2 && parts.every((part) => part.trim())) {
    return { artist: parts[0].trim(), title: parts[1].trim() };
  }
  return { artist: "", title: baseName };
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[character]);
}

window.addEventListener("hashchange", () => {
  state.menuOpen = false;
  render();
});

render();
