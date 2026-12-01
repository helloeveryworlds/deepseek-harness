import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { parseEntryYaml } from '@deepseek-ai/cordis-plugin-include'

describe('dsh-axonhub bundle', () => {
  it('adds its own provider row and selects the same configured model as the default', () => {
    const manifest = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')) as {
      dsh: { bundle: { patch: string } }
    }
    const { patch } = manifest.dsh.bundle
    expect(patch).toBe('./cordis.patch.yml')
    const source = readFileSync(new URL(`../${patch}`, import.meta.url), 'utf8')
    const model = { __jsExpr: 'process.env.AXONHUB_MODEL || "claude-opus-5"' }
    expect(parseEntryYaml(source)).toEqual([
      {
        insert: [{
          id: 'llm-pi-ai-axonhub',
          name: '@deepseek-ai/dsh-llm-pi-ai/provider',
          config: {
            provider: 'axonhub',
            displayName: 'AxonHub',
            apiKeyEnv: 'AXONHUB_API_KEY',
            api: 'openai-completions',
            baseURL: { __jsExpr: 'process.env.AXONHUB_BASE_URL || "https://axonhub.example.invalid/v1"' },
            models: [{ id: model }],
          },
        }],
      },
      { id: 'agent-default-model', config: { provider: 'axonhub', model } },
    ])
  })
})
