---
description: "The axonhub company-gateway layer for the shipped web and headless dsh profiles: default model access through the axonhub OpenAI-compatible gateway, for users composing or customizing a profile."
kind: "package-bundle"
---

# @deepseek-ai/dsh-axonhub

English | [中文](README.zh.md)

## Summary

`dsh-axonhub` points a profile's model route at the company axonhub gateway: an OpenAI-compatible endpoint reached through the pi-ai multi-provider adapter, with `claude-opus-4-8` as the default model. The shipped `web` and `headless` profiles already include this layer between [`dsh-base`](../base/README.md) and their mode bundle, so a fresh profile talks to axonhub out of the box. The gateway key never enters the repository or the profile: every request resolves the `AXONHUB_API_KEY` environment variable through the credential seam. To route a profile differently, edit its `dsh.profile.bundles` list or override the same two rows in the profile's own patch.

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

You get the gateway route automatically: the shipped `web` and `headless` profiles compose `dsh-base`, then this bundle, then the mode bundle, and first use creates those profiles for you. Export `AXONHUB_BASE_URL` and `AXONHUB_API_KEY` before launching and the default model works; a saved model selection in your settings still wins over this default.

### A minimal custom profile

To add the gateway route to a custom profile, name the bundle after `@deepseek-ai/dsh-base` — its patches repoint base rows, so those rows must exist first:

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

In-box bundles resolve from the dsh installation; `dsh plugin --profile <name> add @deepseek-ai/dsh-axonhub` records the layer in an existing profile. The profile contract is documented in the [app-boot profile section](../../boot/app-boot/README.md).

### What you get

The layer changes exactly two base rows. The `llm-pi-ai` row gains an `axonhub` provider route — protocol `openai-completions`, endpoint from `AXONHUB_BASE_URL`, model list `claude-opus-4-8`, credential reference `AXONHUB_API_KEY` — and the `agent-default-model` row selects `axonhub`/`claude-opus-4-8` as the transport-independent default. Everything else — tools, sessions, permissions — stays with [dsh-base](../base/README.md); the route's request behavior belongs to [dsh-llm-pi-ai](../../llm/llm-pi-ai/README.md).

-----

<a id="understand-the-implementation"></a>
## Understand the implementation

<details>
<summary>Implementation internals — click to expand</summary>

The bundle is a static patch document: two id-targeted patches applied over rows that [`dsh-base`](../base/README.md) inserted. It mounts no service, emits no events, and holds no mutable state; each patched row's package owns that row's behavior and invariants.

### Composition mechanics

A patch replaces the targeted row's whole `config` rather than merging into it, and the layer must come after `dsh-base` so its writes win over the base rows and lose to the user's profile `cordis.patch.yml`. A `llm-pi-ai:` settings section merges per provider over this composition base, and a saved default-model selection outranks the patched default. The patch and its rationale are documented inline in [`cordis.patch.yml`](cordis.patch.yml).

### Source map

| File | Role |
|---|---|
| [`cordis.patch.yml`](cordis.patch.yml) | The bundle substance: the two gateway patch entries, with rationale as inline comments |
| [`src/index.ts`](src/index.ts) | Package entry; carries no runtime API |
| — | No runtime invariant companion is published; the package is a static patch-list carrier (a YAML document of patches against rows owned by other packages), so it mounts no service, emits no events, and owns no mutable relation to check. Each patched row's own package carries that row's invariants. |
| [`tests/axonhub.spec.ts`](tests/axonhub.spec.ts) | Manifest declaration and key-free patch checks |

### Invariant ownership

No invariant companion is published because the package is a static patch-list carrier: each patched row's package owns that row's invariants, and the bundle owns no mutable relation to check.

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

Indirectly, through each patched row's package, which owns that row's model-facing behavior.

#### KV Cache effect

The bundle itself adds no request prefix; each patched row's package owns any cache effect.

## Known Limitations and Deferred Work

<a id="known-limitations-and-deferred-work"></a>


These limits tell you when the gateway layer needs extra care. They are current package constraints, not a general comparison or a task backlog.

- **Overrides replace whole settings blocks** — a later patch entry replaces the target's entire configuration, so your override must restate every setting you want to keep; nothing merges automatically.
- **A missing key fails the request, not the boot** — the route mounts without `AXONHUB_API_KEY` set, and each model request then fails with `MISSING_CREDENTIAL`; export the variable before launching.
- **The gateway must serve the declared model** — the patch asserts that the endpoint speaks `openai-completions` and offers `claude-opus-4-8`; a gateway that diverges fails requests at the provider, and the correction belongs in your profile patch, not here.

<a id="dev-note"></a>
### Dev Note

<details>
<summary>Working context for maintainers — click to expand</summary>

None.

</details>
