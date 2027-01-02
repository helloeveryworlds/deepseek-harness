---
description: "AxonHub model routing through an OpenAI-compatible gateway for the Web and headless profiles."
kind: "package-bundle"
---

# @deepseek-ai/dsh-axonhub

English | [中文](README.zh.md)

## Summary

`dsh-axonhub` adds an AxonHub model route to the fork’s `web` and `headless` profiles. The bundle loads between [`dsh-base`](../base/README.md) and each mode bundle and sets AxonHub as the default provider.

## Table of Contents

- [Use this package](#use-this-package)
- [Understand the implementation](#understand-the-implementation)
- [Further Exploration](#further-exploration)
- [Model Experience](#model-experience)
- [Known Limitations and Deferred Work](#known-limitations-and-deferred-work)
- [Dev Note](#dev-note)

-----

<a id="use-this-package"></a>
## Use this package

Set `AXONHUB_API_KEY` in the environment or in `$DSH_HOME/.env`. In `$DSH_HOME/cordis.patch.yml`, replace the example `baseURL` below with your gateway’s OpenAI-compatible API root. The model defaults to `claude-opus-5`. Set `AXONHUB_MODEL` to another gateway model ID and restart to change the default. A model selection saved in settings takes precedence.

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

### A minimal custom profile

To add the route to a custom profile, list `@deepseek-ai/dsh-axonhub` after `@deepseek-ai/dsh-base` so the shared adapter and default-model row are available:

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

The launcher resolves this bundle from the fork’s installation. See the [app-boot profile section](../../boot/app-boot/README.md) for profile composition.

### What you get

The bundle adds an `axonhub` provider row with the `openai-completions` protocol and selects it in `agent-default-model`. [dsh-llm-pi-ai](../../llm/llm-pi-ai/README.md) handles requests and resolves the `AXONHUB_API_KEY` credential reference.

-----

<a id="understand-the-implementation"></a>
## Understand the implementation

<details>
<summary>Implementation internals — click to expand</summary>

The bundle ships a YAML patch. It inserts the provider row and patches the base model selection.

### Composition mechanics

The separate provider row preserves the adapter’s other configured providers. Later profile patches can replace either row’s complete configuration.

### Source map

| File | Role |
|---|---|
| [`cordis.patch.yml`](cordis.patch.yml) | Provider row and default-model patch |
| [`src/index.ts`](src/index.ts) | Package entry; carries no runtime API |
| — | The mounted plugins own their runtime invariants. |
| [`tests/axonhub.spec.ts`](tests/axonhub.spec.ts) | Bundle manifest, provider row, and default-model agreement |

### Invariant ownership

The bundle owns composition. The adapter and default-model plugins own their runtime invariants.

</details>

-----

<a id="further-exploration"></a>
## Further Exploration

Read these pages when you want to go deeper into profiles, the adapter that serves the route, or the exact composition.

- [app-boot profile section](../../boot/app-boot/README.md) — how profiles are resolved, layered, and customized.
- [Bundle package map](../README.md) — the layers available to a profile.
- [dsh-llm-pi-ai](../../llm/llm-pi-ai/README.md) — the adapter whose provider route this bundle declares.
- [Generated composition graph](../../../apps/cli/composition.md) — the base plugin set each shipped profile patches over.
- [Profile plugin bundles note](../../../.agents/notes/implemented/architecture/2026-08-05-profile-plugin-bundles.md) — the profile and bundle composition design.

-----

<a id="model-experience"></a>
## Model Experience

Indirectly, through the provider and model selected by the composition.

#### KV Cache effect

The provider and selected model determine request caching.

## Known Limitations and Deferred Work

<a id="known-limitations-and-deferred-work"></a>


The gateway must expose the model under the configured ID.

- A profile override of either row supplies its complete configuration.
- Set the credential before sending a model request. A missing credential fails the request.
- Use `AXONHUB_MODEL` when the gateway serves the model under a different ID.

<a id="dev-note"></a>
### Dev Note

<details>
<summary>Working context for maintainers — click to expand</summary>

None.

</details>
