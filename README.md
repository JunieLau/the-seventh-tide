# 第七潮汐 · The Seventh Tide

**新人類伊甸園　/　第一季度 MR 叙事企划**

2044 年，六名选手，三段旧关系。林汐把旧水表里母亲唱的歌抵押给了光脑。就在她抽中门票那一刻，想帮她赎回这支歌的弟弟收到了一封退不掉的征召信。

[打开交互网站](http://junielau.com/the-seventh-tide/)　·　[阅读 16 页项目报告](output/pdf/the-seventh-tide.pdf)　·　[剧本、人物及参考文献](data.js)

| 林汐 | 陆衡 | 闻夏 | 阿岚 | 朴恩彩 | 乔越 |
|:---:|:---:|:---:|:---:|:---:|:---:|
| ![林汐](assets/p1.svg) | ![陆衡](assets/p2.svg) | ![闻夏](assets/p3.svg) | ![阿岚](assets/p4.svg) | ![朴恩彩](assets/p5.svg) | ![乔越](assets/p6.svg) |
| 液体回收师 | 微气候承保人 | 人格代声师 | 机甲触觉修复师 | 生物种源猎人 | 污染区清理人 |

## 阅读体验

打开 `index.html` 即可离线阅读。也可以在项目根目录运行 `python3 -m http.server 3000`，访问 [本地网站](http://localhost:3000/)。

- 序章有三幅可切换的声光场景，默认静音。系统设置为减少动态时关闭粒子运动。
- 选手档案支持任意两人并排阅读。人物页底部可以跳到有共同往事的另一位选手。
- 世界观章节并排比较第二人生、末日方舟和数字永生三个版本。
- 游戏机制章节收录九十秒开场剧本和可重玩的林汐视角片段。
- 创作研究包括三部影视参考、teamLab 互动作品、三篇论文和十二周前期计划。原始资料可从标题跳转。

## 内容边界

本轮依据需求简报和 Miro 共创板已读的「职业备选」「游戏设定」「未来五种人类形态」制作。保留资源积分与人生点、购票和征召、情感抵押与第二人生等方向。2044 年、六位选手、关系、七潮赛制和计分是本轮创作假设。Boardmix 与 FigJam 正文未纳入本版。此仓库未收录私人画板链接、截图或访问凭据。

网页用交互读剧验证叙事节奏，尚未接入头显、空间追踪或生物信号。近未来以授权、回放和模拟表现记忆，完整意识转移仍属科幻假说。

## 开发与复现

无运行时依赖。源码保存在 `main`。GitHub Pages 从 `gh-pages` 分支根目录发布，所有资源均使用相对路径。更新网站时，先在 `main` 上验证改动，再将通过测试的版本同步到 `gh-pages`。

| 文件 | 用途 |
|---|---|
| `art.js` | 用 Canvas 2D 计算光带、粒子、倒影、人物与水面，支持不提供 WebGL 的设备 |
| `audio.js` | 用 Web Audio 合成海浪、和声和切换音 |
| `tools/portraits.mjs` | 手绘贝塞尔路径与固定种子排线，输出六幅 SVG |
| `tools/plates.js` | 八幅可缩放的章节图版 |
| `data.js` | 网站与 PDF 共用的角色和研究文本 |
| `tools/print.cjs` | 使用相同的图形代码和数据打印 16 页横版 PDF |
| `tools/check.cjs` | 自动化检查场景、音频、对照、分支选择、下载和响应式布局 |

用 Node.js 22 或更高版本运行构建工具。检查与打印需要 Playwright、Chromium 和中文字体（建议 Noto Serif CJK SC 与 Noto Sans CJK SC）。支持用 `CHROMIUM_PATH` 指定浏览器程序。

```sh
npm install --no-save playwright
npx playwright install chromium
node tools/portraits.mjs
node tools/print.cjs
# 保持上文的本地服务运行，也可用 BASE_URL 指定已部署的地址
node tools/check.cjs
```

图形和音频均由代码实现。无图像模型素材，无远程字体、访问统计或麦克风采集。
