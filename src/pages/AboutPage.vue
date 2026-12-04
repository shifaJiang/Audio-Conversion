<template>
  <main v-scroll-reveal class="page-main">
    <div class="page-container">
      <span class="eyebrow"><i class="eyebrow-dot"></i>关于声屿</span>
      <h1 class="page-title" style="margin-top: 17px">让音频整理更安心</h1>
      <div class="about-grid">
        <article class="about-card">
          <h3>一个轻量的浏览器音频工具</h3>
          <p>声屿帮助你在本机整理常见音频文件。我们关注简单、透明和隐私保护：选取文件后，解码和 WAV、MP3、FLAC 导出都在你的浏览器中进行。</p>
          <p>本演示项目不提供云端存储、平台账号接入、付款功能，也不绕过媒体文件的加密或访问保护。</p>
          <RouterLink class="button button-blue button-small" to="/">返回音频工具</RouterLink>
        </article>
        <aside class="about-card">
          <h3>联系与反馈</h3>
          <a class="contact-item" href="https://github.com/shifaJiang/Audio-Conversion" target="_blank" rel="noopener noreferrer">
            <span class="contact-icon">✉</span><span><strong>产品反馈</strong>前往 GitHub 项目页提交反馈或问题。</span>
          </a>
          <RouterLink class="contact-item" to="/#privacy">
            <span class="contact-icon">⌘</span><span><strong>隐私说明</strong>查看文件如何在本地处理。</span>
          </RouterLink>
          <RouterLink class="contact-item" to="/faq">
            <span class="contact-icon">?</span><span><strong>使用帮助</strong>查看常见问题与支持格式说明。</span>
          </RouterLink>
        </aside>
      </div>
    </div>
  </main>
</template>
