---
description: "为 Web 和 headless profile 提供经由 OpenAI 兼容网关的 AxonHub 模型路由。"
kind: "package-bundle"
---

# @deepseek-ai/dsh-axonhub

[English](README.md) | 中文

## 概述

`dsh-axonhub` 为 fork 的 `web` 和 `headless` profile 添加 AxonHub 路由。组合包位于 [`dsh-base`](../base/README.zh.md) 和各模式组合包之间，并将 AxonHub 设为默认 provider。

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

在环境中或 `$DSH_HOME/.env` 中设置 `AXONHUB_API_KEY`。将下方示例的 `baseURL` 替换为网关的 OpenAI 兼容 API 根地址，并保存到 `$DSH_HOME/cordis.patch.yml`。默认模型为 `claude-opus-5`。设置 `AXONHUB_MODEL` 并重启即可切换到网关的其他模型 ID。设置中保存的模型选择优先。

```yaml
- id: llm-pi-ai-axonhub
  config:
    provider: axonhub
    displayName: AxonHub
    apiKeyEnv: AXONHUB_API_KEY
    api: openai-completions
    baseURL: https://axonhub.example.invalid/v1
    models:
      - id: !!js process.env.AXONHUB_MODEL || "claude-opus-5"
```

### 最小自定义 profile

要给自定义 profile 添加路由，把 `@deepseek-ai/dsh-axonhub` 列在 `@deepseek-ai/dsh-base` 之后，以使用共享适配器和默认模型行：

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

启动器从 fork 的安装目录解析本组合包。profile 组合方式见 [app-boot 的 profile 章节](../../boot/app-boot/README.zh.md)。

### 你得到什么

组合包添加采用 `openai-completions` 协议的 `axonhub` provider 行，并在 `agent-default-model` 中选用它。[dsh-llm-pi-ai](../../llm/llm-pi-ai/README.zh.md) 负责发送请求并解析 `AXONHUB_API_KEY` 凭据引用。

-----

<a id="understand-the-implementation"></a>
## 理解实现

<details>
<summary>实现细节——点击展开</summary>

本组合包提供一份 YAML patch，用于插入 provider 行并调整 base 的默认模型选择。

### 组合机制

独立的 provider 行保留适配器中已有的其他 provider。后续的 profile patch 可以替换任一行的完整配置。

### 源码地图

| 文件 | 职责 |
|---|---|
| [`cordis.patch.yml`](cordis.patch.yml) | Provider 行和默认模型 patch |
| [`src/index.ts`](src/index.ts) | 包入口；不携带任何运行时 API |
| — | 已挂载的插件各自负责运行时不变式。 |
| [`tests/axonhub.spec.ts`](tests/axonhub.spec.ts) | 组合包 manifest、provider 行及默认模型的一致性 |

### 不变式归属

组合包负责组合。适配器和默认模型插件各自负责运行时不变式。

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

模型体验由组合选定的 provider 和模型间接决定。

#### KV Cache 影响

Provider 和选定模型决定请求缓存行为。

## 已知限制与延期工作

<a id="known-limitations-and-deferred-work"></a>


网关须提供配置所指定的模型 ID。

- Profile 覆盖任一行时须提供该行的完整配置。
- 在发送模型请求前设置凭据。缺少凭据会导致请求失败。
- 网关使用其他模型 ID 时，可通过 `AXONHUB_MODEL` 指定。

<a id="dev-note"></a>
### 开发备注

<details>
<summary>维护者的工作上下文——点击展开</summary>

无。

</details>
