# Agent Note: The axonhub gateway bundle supplies the shipped default model route

Status: implemented

[English](2026-09-02-axonhub-gateway-bundle.md) | 中文

## Problem

在使用 AxonHub 网关的安装中，fork 的 Web 和 headless profile 需要共用一条默认路由。直接修改 `dsh-base` 也会改变 SDK 和 ACP profile。

## Decision

AxonHub 组合包位于 `dsh-base` 和 Web 或 headless 模式组合包之间。它通过 `dsh-llm-pi-ai/provider` 添加一条 provider 行，并在 `agent-default-model` 中选用该路由。独立的 provider 行保留共享适配器中供其他路由使用的 provider 字典。

本机的 Harness home patch 提供网关地址。`AXONHUB_API_KEY` 提供凭据，`AXONHUB_MODEL` 指定 provider 和默认选项的模型 ID。配置细节见 [组合包文档](../../../../packages/bundle/axonhub/README.zh.md)。

## Alternatives considered

修改 `dsh-base` 会让 fork 的部署默认值进入上游共享组合包。独立组合包把改动限定在选用它的 profile。

## Consequences

- 现有 profile 沿用所记录的组合包列表，启动器识别出的退役内置列表除外。新建的 Web 和 headless profile 选用 AxonHub 组合包。
- SDK、ACP profile 和 `deepseek-official` provider 沿用上游组合。
- AxonHub 包测试核对 provider 行与默认模型的一致性。内置组合包测试覆盖随附 profile 的列表。
