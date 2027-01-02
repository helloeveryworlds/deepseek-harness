// @vitest-environment jsdom
import { cleanup, fireEvent, render } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { makeTranslate } from '@deepseek-ai/dsh-client-test-runtime'
import type { ComponentProps } from 'react'
import { OpenInObsidian } from '../src/client/OpenInObsidian.tsx'
import { zh } from '../src/client/locales.ts'

const vault = '/Documents/Signal Compass Vault'
type OpenProps = ComponentProps<typeof OpenInObsidian>

function preview(absolutePath: string, vaultPath: string | undefined) {
  return render(<OpenInObsidian absolutePath={absolutePath} t={makeTranslate(zh)}
    useObsidianVault={(select => select(vaultPath)) as OpenProps['useObsidianVault']} />)
}

afterEach(() => { vi.unstubAllGlobals(); cleanup() })

it.each([
  [vault, `${vault}/Signal Compass/索引 & #.md`],
  [vault, `${vault}/Signal Compass/Searches/prismax.md`],
  ['C:\\Vault\\', 'C:\\Vault\\Index.md'],
])('opens the exact previewed note under %s', (root, path) => {
  const view = preview(path, root)
  const assign = vi.fn()
  vi.stubGlobal('window', { location: { assign } })
  fireEvent.click(view.getByRole('button', { name: '在 Obsidian 中打开' }))
  expect(assign).toHaveBeenCalledExactlyOnceWith(`obsidian://open?path=${encodeURIComponent(path)}`)
})

it.each([
  [undefined, `${vault}/Index.md`],
  ['Signal Compass Vault', 'Signal Compass Vault/Index.md'],
  [vault, `${vault}/image.png`],
  [vault, `${vault}-other/Index.md`],
  [vault, `${vault}/../Outside.md`],
])('omits the button if %s does not contain the previewed Markdown note', (root, path) => {
  expect(preview(path, root).queryByRole('button')).toBeNull()
})
