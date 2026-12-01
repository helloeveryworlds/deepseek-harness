# Agent Note: The axonhub gateway bundle supplies the shipped default model route

Status: implemented

[English](2026-09-02-axonhub-gateway-bundle.md) | 中文

## Problem

本 fork 交付到这样一种公司环境：模型流量走 axonhub OpenAI 兼容网关，而不是上游 DeepSeek 路由。默认路由由两个 base 行决定——休眠的 `llm-pi-ai` 适配器的 provider 字典与 `agent-default-model` 选择——而直接修改 `dsh-base` 会把某个部署的端点焊进共享核心，并改变每个基于 base 的 profile，包括保留上游路由的 `sdk` 与 `acp`。

## Decision

新的组合包包 `packages/bundle/axonhub`（`@deepseek-ai/dsh-axonhub`）把该部署作为组合来承载。它的 `cordis.patch.yml` 恰好包含两个按 id 定向的 patch：一个在 `llm-pi-ai` 上声明 `axonhub` provider 路由（对 `AXONHUB_BASE_URL` 讲 `openai-completions`，模型列表 `claude-opus-4-8`，凭据引用 `AXONHUB_API_KEY`），另一个把 `agent-default-model` 指向 `axonhub`/`claude-opus-4-8`。按照 [profile 组合包组合](2026-08-05-profile-plugin-bundles.zh.md)，随发行版交付的 `web` 与 `headless` 模板把该组合包叠在 `@deepseek-ai/dsh-base` 与模式组合包之间，因此它的写入替换 base 行、仅让位于用户自己的 profile patch；`acp`、`sdk` 与 `sdk-minimal` 保持上游组合。

密钥从不落地：patch 只给出 `AXONHUB_API_KEY` 环境变量名，由凭据 seam 按请求解析，因此仓库、profile 目录与会话日志都不含密钥。该组合包不挂载任何自己的插件——它与其他组合包一样只是 patch 列表载体——`packages/bundle/axonhub/tests/axonhub.spec.ts` 固定了 manifest 声明、被改写配置的确切内容，以及不存在内联密钥材料。

## Alternatives considered

- **直接修改 `dsh-base`**：少一个文件，但共享核心会带上某个部署的端点，每个基于 base 的 profile（包括 `sdk` 与 `acp`）都会随之改变，而且 fork 的差异会落在上游拥有的层里，而不是本 fork 拥有的层里。
- **写进每个 profile 目录的用户层 `cordis.patch.yml`**：profile 目录是启动器永不覆盖的用户私有状态，路由会随机器漂移，也无法随发行版版本化；组合包由安装持有，随 `dsh` 一起升级。
- **用设置文档（`llm-pi-ai:` 小节）承载**：设置是可热重载的用户状态，叠加在组合之上，默认路由将依赖于一个 Models 页面会改写的文档。组合配置始终作为设置层合并其上的基底。

## Consequences

- 新建的 `web` 与 `headless` profile 除了导出 `AXONHUB_BASE_URL` 和 `AXONHUB_API_KEY` 外无需任何设置即可对着 axonhub 启动；没有密钥时启动照常成功，第一个模型请求以 `MISSING_CREDENTIAL` 失败。
- 在此变更之前创建的 profile 保留各自记录的 bundle 列表：只有退役的、由安装持有的 headless 元组会归一化到新模板上，其他任何现存列表都属用户所有、不被触碰。
- 上游 `deepseek-official` 路由仍通过 `dsh-base` 挂载；网关层只改变哪条路由是默认，设置中已保存的模型选择仍优先于它。
- 新增网关模型或第二个网关只会落在对这个 patch 文件（或某个兄弟组合包）的编辑上，而不是改动 `dsh-base` 或加载器。
