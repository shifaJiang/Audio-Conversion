import Koa from "koa";
import Router from "@koa/router";
import serve from "koa-static";
import { createReadStream } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const app = new Koa();
const router = new Router();
const currentDirectory = path.dirname(fileURLToPath(import.meta.url));
const staticDirectory = path.resolve(currentDirectory, "../dist");
const port = Number(process.env.PORT) || 3000;

router.get("/api/health", (ctx) => {
  ctx.body = { status: "ok" };
});

app.use(router.routes());
app.use(router.allowedMethods());
app.use(serve(staticDirectory));
app.use(async (ctx, next) => {
  if (ctx.method !== "GET" || path.extname(ctx.path)) return next();
  ctx.type = "html";
  ctx.body = createReadStream(path.join(staticDirectory, "index.html"));
});

app.listen(port, () => {
  console.log(`Audio Conversion server listening on http://localhost:${port}`);
});
