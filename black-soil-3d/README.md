# 黑土地去哪了 3D叙事原型

这是数据新闻第一至第四板块的静态网页原型，使用 Three.js 和原生 JavaScript，无需构建步骤。

## 本地运行

Windows 下直接双击 `启动预览.cmd`，脚本会启动本地服务器并打开浏览器。

也可以在本目录手动运行：

```powershell
node server.mjs
```

然后访问 `http://localhost:4173`。

## 发布到 GitHub Pages

将本目录内容推送到 GitHub 仓库根目录，在 `Settings > Pages` 中选择从 `main` 分支根目录发布。

Three.js 已随项目存放在 `vendor/` 中，页面运行不依赖外部 CDN。
