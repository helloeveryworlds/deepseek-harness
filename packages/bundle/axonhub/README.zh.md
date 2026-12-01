---
description: "随附 web 与 headless dsh profile 的 axonhub 公司网关层：通过 axonhub OpenAI 兼容网关提供默认模型访问，供用户组合或定制 profile。"
kind: "package-bundle"
---

# @deepseek-ai/dsh-axonhub

[English](README.md) | 中文

## 概述

`dsh-axonhub` 把 profile 的模型路由指向公司 axonhub 网关：一个经 pi-ai 多 provider 适配器接入的 OpenAI 兼容端点，默认模型为 `claude-opus-4-8`。随发行版交付的 `web` 与 `headless` profile 已在 [`dsh-base`](../base/README.zh.md) 与各自的模式组合包之间包含这一层，因此新建的 profile 开箱即走 axonhub。网关在仓库与 profile 中都不留下密钥：每个请求都通过凭据 seam 解析 `AXONHUB_API_KEY` 环境变量。要让某个 profile 走别的路由，编辑它的 `dsh.profile.bundles` 列表，或在 profile 自己的 patch 中覆盖同样的两行。

## 目录

- [使用本包](#use-this-package)
- [理解实现](#understand-the-implementation)
- [进一步探索](#further-exploration)
- [模型体验](#model-experience)
- [已知限制与延期工作](#known-limitations-and-deferred-work)
- [开发备注](#dev-note)

-----

<a id="use-this-package"></a>
## 使用本包

你会自动获得网关路由：随发行版交付的 `web` 与 `headless` profile 依次组合 `dsh-base`、本组合包、模式组合包，首次使用时会为你创建这些 profile。启动前导出 `AXONHUB_BASE_URL` 和 `AXONHUB_API_KEY`，默认模型即可工作；设置中已保存的模型选择仍优先于这里的默认值。

### 最小自定义 profile

要为自定义 profile 添加网关路由，把本组合包列在 `@deepseek-ai/dsh-base` 之后——它的 patch 改写的是 base 的行，因此这些行必须先存在：

```json
{
  "name": "my-profile",
  "private": true,
  "dsh": {
    "profile": {
      "bundles": ["@deepseek-ai/dsh-base", "@deepseek-ai/dsh-axonhub"]
    }
  }
}
```

内置组合包从 dsh 安装目录解析；`dsh plugin --profile <name> add @deepseek-ai/dsh-axonhub` 会把这一层记录进已有 profile。profile 约定见 [app-boot 的 profile 章节](../../boot/app-boot/README.zh.md)。

### 你得到什么

这一层恰好改动两个 base 行。`llm-pi-ai` 行获得一条 `axonhub` provider 路由——协议 `openai-completions`、由 `AXONHUB_BASE_URL` 提供的端点、模型列表 `claude-opus-4-8`、凭据引用 `AXONHUB_API_KEY`——而 `agent-default-model` 行把 `axonhub`/`claude-opus-4-8` 选为与传输无关的默认值。其余一切——工具、会话、权限——仍由 [dsh-base](../base/README.zh.md) 提供；该路由的请求行为属于 [dsh-llm-pi-ai](../../llm/llm-pi-ai/README.zh.md)。

-----

<a id="understand-the-implementation"></a>
## 理解实现

<details>
<summary>实现细节——点击展开</summary>

本组合包是一份静态 patch 文档：两个按 id 定向的 patch，应用在 [`dsh-base`](../base/README.zh.md) 插入的行之上。它不挂载任何服务、不发出任何事件、也不持有任何可变状态；每个被改写行所属的包负责该行的行为与不变式。

### 组合机制

patch 会替换目标行的整个 `config`，而不是合并进它；这一层必须位于 `dsh-base` 之后，使其写入覆盖 base 行、同时让位于用户的 profile `cordis.patch.yml`。设置中的 `llm-pi-ai:` 小节会按 provider 合并到这一组合基底之上，已保存的默认模型选择也优先于被改写的默认值。patch 及其设计依据以行内注释写在 [`cordis.patch.yml`](cordis.patch.yml) 里。

### 源码地图

| 文件 | 职责 |
|---|---|
| [`cordis.patch.yml`](cordis.patch.yml) | 组合包的实体：两条网关 patch 条目，附以行内注释说明依据 |
| [`src/index.ts`](src/index.ts) | 包入口；不携带任何运行时 API |
| — | 不发布运行时不变式伴生入口；本包是静态 patch 列表载体（一份改写其他包所属行的 YAML 文档），不挂载服务、不发出事件，也没有可审计的可变关系。每个被改写行所属的包负责该行的不变式。 |
| [`tests/axonhub.spec.ts`](tests/axonhub.spec.ts) | manifest 声明与无密钥 patch 检查 |

### 不变式归属

不发布不变式伴生入口，因为本包是静态 patch 列表载体：每个被改写行所属的包负责其不变式，组合包自身没有任何可审计的可变关系。

</details>

-----

<a id="further-exploration"></a>
## 进一步探索

当你想深入了解 profile、服务该路由的适配器或确切组合时，阅读以下页面。

- [app-boot 的 profile 章节](../../boot/app-boot/README.zh.md)——profile 如何解析、分层与定制。
- [组合包包映射](../README.zh.md)——profile 可用的各层。
- [dsh-llm-pi-ai](../../llm/llm-pi-ai/README.zh.md)——本组合包为其声明 provider 路由的适配器。
- [生成组合图](../../../apps/cli/composition.md)——每个已发布 profile 在其上打 patch 的基础插件集合。
- [Profile 组合包设计笔记](../../../.agents/notes/implemented/architecture/2026-08-05-profile-plugin-bundles.zh.md)——profile 与组合包的组合设计。

-----

<a id="model-experience"></a>
## 模型体验

通过每个被改写行所属的包间接产生影响，由各包负责其行的模型可见行为。

#### KV Cache 影响

组合包本身不添加任何请求前缀；每个被改写行所属的包负责各自的缓存影响。

## 已知限制与延期工作

<a id="known-limitations-and-deferred-work"></a>


这些限制告诉你网关层何时需要额外注意。它们是当前包约束，不是通用对比或任务积压。

- **覆盖会替换整个设置块**——后续的 patch 条目会替换目标的整个配置，因此你的覆盖必须重述每个想保留的设置；不会自动合并。
- **缺密钥失败的是请求，不是启动**——未设置 `AXONHUB_API_KEY` 时路由仍会挂载，随后每个模型请求以 `MISSING_CREDENTIAL` 失败；请在启动前导出该变量。
- **网关必须提供所声明的模型**——patch 断言端点讲 `openai-completions` 协议并提供 `claude-opus-4-8`；偏离这一点的网关会在 provider 处失败请求，修正应写在你自己的 profile patch 里，而不是这里。

<a id="dev-note"></a>
### 开发备注

<details>
<summary>维护者的工作上下文——点击展开</summary>

无。

</details>
