# 声屿 · 在线音频工具

基于 Vue 3、TypeScript、Element Plus、Vite 和 Koa 2 的音频整理工具。前端保留浏览器本地处理模式：音频解码及 WAV 导出不会上传到 Koa 服务端。

## 功能

- 支持拖放和批量添加常见音频文件，每批最多 20 个。
- 通过浏览器 Web Audio API 解码可播放的音频，并导出 16-bit PCM WAV、MP3 或无损 FLAC。
- 提供文件命名、逐个转换、试听、下载和清空列表。
- 使用 GSAP ScrollTrigger 为标题逐字揭示、段落错位渐显、眉题展开等文字添加多样滚动动画，并尊重系统的减少动态效果设置。
- 包含帮助、会员方案、登录/注册和关于页面；账户仅保存在本机浏览器，不存储密码。
- 可识别 NCM、KGM/KGMA/KWM/KGG、MGG/MFLAC 等受保护格式，不提供解密或绕过功能。

MP3、FLAC 等输入是否可解码取决于浏览器支持。MP3 和 FLAC 编码在浏览器本地使用 WebAssembly 完成，不会上传音频。刷新或关闭页面会清除转换队列与临时文件。

## 本地开发

```sh
npm install
npm run dev
```

## 构建和运行 Koa 服务

```sh
npm run build
npm start
```

Koa 默认在 `http://localhost:3000` 提供构建后的静态页面和 `GET /api/health` 健康检查接口。设置 `PORT` 环境变量可更改服务端口。开发期间使用 Vite 开发服务器。

## 测试

```sh
npm test
```
