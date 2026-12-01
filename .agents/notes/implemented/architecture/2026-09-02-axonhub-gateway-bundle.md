# Agent Note: The axonhub gateway bundle supplies the shipped default model route

Status: implemented

English | [中文](2026-09-02-axonhub-gateway-bundle.zh.md)

## Problem

This fork ships to a company environment whose model traffic goes through the axonhub OpenAI-compatible gateway, not the upstream DeepSeek route. The default route is decided by two base rows — the dormant `llm-pi-ai` adapter's provider dict and the `agent-default-model` selection — and editing `dsh-base` in place would weld one deployment's endpoint into the shared core and change every base-backed profile, including `sdk` and `acp`, which keep the upstream route.

## Decision

A new bundle package `packages/bundle/axonhub` (`@deepseek-ai/dsh-axonhub`) carries the deployment as composition. Its `cordis.patch.yml` holds exactly two id-targeted patches: one declares the `axonhub` provider route on `llm-pi-ai` (`openai-completions` against `AXONHUB_BASE_URL`, model list `claude-opus-4-8`, credential reference `AXONHUB_API_KEY`), and one points `agent-default-model` at `axonhub`/`claude-opus-4-8`. Under the [profile bundle composition](2026-08-05-profile-plugin-bundles.md), the shipped `web` and `headless` templates stack the bundle between `@deepseek-ai/dsh-base` and the mode bundle, so its writes replace the base rows and lose only to the user's own profile patch; `acp`, `sdk`, and `sdk-minimal` keep the upstream composition.

The key is never stored: the patch names the `AXONHUB_API_KEY` environment variable and the credential seam resolves it per request, so the repository, the profile directory, and the session log stay key-free. The bundle mounts no plugin of its own — it is a patch-list carrier like the other bundles — and `packages/bundle/axonhub/tests/axonhub.spec.ts` pins the manifest declaration, the exact patched configs, and the absence of inline key material.

## Alternatives considered

- **Edit `dsh-base` in place**: one file less, but the shared core would carry one deployment's endpoint, every base-backed profile (including `sdk` and `acp`) would change with it, and the fork's divergence would sit inside the layer upstream owns rather than in a layer this fork owns.
- **A user-layer `cordis.patch.yml` written into each profile directory**: the profile directory is user-owned state the launcher never overwrites, so the route would drift per machine and could not be versioned with the release; a bundle is installation-owned and upgrades with `dsh`.
- **The settings document (`llm-pi-ai:` section) as the carrier**: settings are hot-reloaded user state layered above composition, so the default route would depend on a document the Models page rewrites. Composition config stays the base that the settings layer merges over.

## Consequences

- Fresh `web` and `headless` profiles boot against axonhub with no setup beyond exporting `AXONHUB_BASE_URL` and `AXONHUB_API_KEY`; without the key, boot succeeds and the first model request fails with `MISSING_CREDENTIAL`.
- Profiles created before this change keep their recorded bundle lists: only the retired installation-owned headless tuple normalizes onto the new template, and any other existing list is user-owned and untouched.
- The upstream `deepseek-official` route remains mounted through `dsh-base`; the gateway layer changes only which route is the default, and a saved model selection in settings still outranks it.
- New gateway models or a second gateway land as edits to this one patch file (or a sibling bundle), not as changes to `dsh-base` or the loader.
