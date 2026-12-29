---
description: Snail.js 发布脚本安全红线、比较发布产物必须使用 --prepublish 预发布参数与 release 目录同步约定
alwaysApply: true
enabled: true
---

# 发布安全红线

## 1. 绝对禁止

- **未经用户明确授权，不得执行任何会触发 `npm publish` 的正式发布**：即不带 `--prepublish` 的 `release core` / `release vue` / `release view`（包括 `pnpm run "release vue"` 等无参形式）。
- **需要生成或比较 release 后的产物时，必须使用预发布参数 `--prepublish`**，不得直接执行 `release core` 等无参命令；仅做文档核对、差异分析时可只读源码目录 `packages/`，不跑任何脚本。
- 不得未经授权对发布目录 `release/` 做整体重建；本次会话期间 `release/snail.core/docs`、`release/snail.vue/docs`、`release/snail.view` 均停留在旧版，属用户知情状态，何时同步由用户决定。
- 不得绕过钩子（如 `--no-verify`）或擅自签署发布。

## 2. 预发布参数（比较发布产物必须使用）

- `scripts/release.js` 支持命令行参数 `--prepublish`（只生成发布包，**不执行 `npm publish`**），判定写法使用 `==`：`const isPreRelease = argMap.prepublish == true;`；最终发布条件为 `const shouldPublish = needPublish && !isPreRelease;`，预发布模式始终优先于 `needPublish`。
- 验证、比较发布产物时统一执行 `pnpm run "release <包名>" --prepublish`（如 `pnpm run "release vue" --prepublish`），**必须带 `--prepublish`**；不带该参数即视为正式发布，不得执行。注意不要写成 `-- --prepublish`，`--` 会让 `minimist` 把 `--prepublish` 当作位置参数，导致预发布失效并触发 `npm publish`。
- 不需要中文参数（如「预发布」），也不要把 `==` 改成 `===`。
- 脚本结尾提示须区分「预发布完成（未执行 npm publish）」与「发布成功」。

## 3. 发布链路实现

- pnpm 10 下带空格的脚本名必须写成 `pnpm run "release vue"`；直接 `pnpm release vue` 会被解析为递归 exec 报错。
- `scripts/release.js` 的 `DEFAULT_FILES` 负责复制根级文件（`index.js`、`package.json`、`LICENSE`、`README.md`、`.code-snippets`、`AGENTS.md`、`llms.txt`），新增根级随包文件须同步登记。
- `docs/` 目录由 `copyDirRecursive()` 用 Node 原生 `readdirSync` + `copyFileSync` 递归全量复制（不使用 `fs.cpSync`，Windows 下有原生崩溃问题；不调用 `xcopy` / `cp` 等系统命令），新增文档无需额外配置。
