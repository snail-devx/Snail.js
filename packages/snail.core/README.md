# 1、基础简介

1. 作为 `snail` 系列的核心包，提供最基础的功能组件，和框架无关，跨web、node等js运行时使用
2. 提供数据类型扩展、数据类型校验、事件管理、网络请求、资源版本等等

安装与导入（全部为具名导出，无默认导出、无全局安装 API；本包无运行时依赖，项目初始化步骤见 [依赖安装与环境初始化](docs/README.md#依赖安装与环境初始化)）：

```ts
import { useScope, useEvent, useHttp, isNullish, correctDate } from "snail.core";
```

- [AGENTS.md](AGENTS.md)：AI 协作规则与使用边界
- [llms.txt](llms.txt)：机器可读模块索引
- [文档总索引](docs/README.md)：依赖安装与环境初始化权威步骤 + 24 份模块文档与全部公开导出入口
- [AI 使用指南](docs/ai-usage.md)：按任务选择入口与常见错误排查

# 2、功能目录

| 目录名称 | 用途说明   | 备注说明                                                                                                 |
| -------- | ---------- | -------------------------------------------------------------------------------------------------------- |
| base     | 基础核心   | -  对js自身数据类型等的扩展（array、error、number、、、）<br />-  提供格式化、校正、校验、类型判断等功能；不依赖 DOM |
| common   | 基础通用   | 作用域、事件、钩子、定时器、唯一键等通用功能组件；不依赖 DOM                                                  |
| thread   | 多线程相关 | 如并发锁、线程相关操作组件；**当前未从 `src/index.ts` 对外导出，不纳入文档**                                  |
| web      | 网络编程   | 网络请求，网络服务器管理、url格式化、资源版本、脚本动态加载等；部分能力依赖浏览器或现代 Web API                   |

`src/index.ts` 是唯一对外出口，仅导出 `base`、`common`、`web` 三个模块；`common/queue`、`common/storage`、`web/utils` 等同为内部实现，不对外提供，禁止 deep import。

# 3、开源协议

MIT License，Copyright (c) 2025-present, Snai <snail_dev@163.com>；完整条款见仓库根目录 `LICENSE`（随 npm 包发布时位于包根目录）。
