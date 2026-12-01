/**
 * The bundle's substance is its patch file: the `dsh.bundle.patch` manifest
 * field must name a real, parseable patch list whose two id-targeted entries
 * repoint the base rows without carrying any credential.
 */

import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import * as yaml from 'js-yaml'
import { entryListSchema } from '@deepseek-ai/cordis-plugin-include'

describe('dsh-axonhub bundle', () => {
  it('declares a parseable patch list through the dsh.bundle.patch manifest field', () => {
    const root = fileURLToPath(new URL('..', import.meta.url))
    const manifest = JSON.parse(
      readFileSync(resolve(root, 'package.json'), 'utf8'),
    ) as {
      dsh?: { bundle?: { patch?: string } }
    }
    expect(manifest.dsh?.bundle?.patch).toBe('./cordis.patch.yml')
    const parsed = yaml.load(
      readFileSync(resolve(root, manifest.dsh!.bundle!.patch!), 'utf8'),
      { schema: entryListSchema },
    )
    expect(Array.isArray(parsed)).toBe(true)
    // The gateway layer is exactly two id-targeted patches over base rows; it
    // inserts no rows of its own.
    const patches = parsed as { id?: string; insert?: unknown; config?: Record<string, unknown> }[]
    expect(patches).toHaveLength(2)
    expect(patches.every(patch => patch.insert === undefined)).toBe(true)
    expect(patches.find(patch => patch.id === 'llm-pi-ai')?.config).toEqual({
      providers: {
        axonhub: {
          apiKeyEnv: 'AXONHUB_API_KEY',
          api: 'openai-completions',
          baseURL: { __jsExpr: 'process.env.AXONHUB_BASE_URL || "https://axonhub.example.invalid/v1"' },
          models: [{ id: 'claude-opus-4-8' }],
        },
      },
    })
    expect(patches.find(patch => patch.id === 'agent-default-model')?.config).toEqual({
      provider: 'axonhub',
      model: 'claude-opus-4-8',
    })
  })

  it('references the credential by environment-variable name only', () => {
    const root = fileURLToPath(new URL('..', import.meta.url))
    const raw = readFileSync(resolve(root, 'cordis.patch.yml'), 'utf8')
    expect(raw).toContain('apiKeyEnv: AXONHUB_API_KEY')
    // The parsed configs above pin every key; an inline secret field must
    // never join them.
    expect(raw).not.toMatch(/\bapiKey:/)
  })
})
