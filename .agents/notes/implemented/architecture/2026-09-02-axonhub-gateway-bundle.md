# Agent Note: The axonhub gateway bundle supplies the shipped default model route

Status: implemented

English | [中文](2026-09-02-axonhub-gateway-bundle.zh.md)

## Problem

The fork’s Web and headless profiles need a shared default for installations that use an AxonHub gateway. Adding deployment settings directly to `dsh-base` would also change SDK and ACP profiles.

## Decision

The AxonHub bundle sits between `dsh-base` and the Web or headless mode bundle. It adds a provider row using `dsh-llm-pi-ai/provider` and selects that route in `agent-default-model`. The provider row leaves the shared adapter’s provider dictionary available for other routes.

A local home patch supplies the gateway URL. `AXONHUB_API_KEY` supplies the credential, and `AXONHUB_MODEL` sets the model ID in the provider and default selection. [Bundle documentation](../../../../packages/bundle/axonhub/README.md) owns the configuration details.

## Alternatives considered

Editing `dsh-base` would keep the fork’s deployment defaults in a shared upstream bundle. A separate bundle limits the change to the profiles that select it.

## Consequences

- Existing profiles keep their recorded bundle lists unless the launcher recognizes a retired stock list. New Web and headless profiles select the AxonHub bundle.
- SDK and ACP profiles and the `deepseek-official` provider retain their upstream composition.
- The AxonHub package test pins the provider row and default-model agreement. The official-bundle test covers the supplied profile lists.
