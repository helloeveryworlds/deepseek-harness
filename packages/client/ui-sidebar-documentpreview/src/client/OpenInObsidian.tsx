import { Button } from '@deepseek-ai/dsh-client-ui-primitives/client'
import type { SyncedConfigRef } from '@deepseek-ai/dsh-client-config/types'
import type { InjectFace, PropsLocale, PropsRuntime } from '@deepseek-ai/dsh-client-ui-slots/client'
import { isAbsoluteWorkspacePath } from '@deepseek-ai/dsh-util-workspace-path'
import css from './TextPreview.module.css'

type Props = Pick<PropsRuntime<'sidebar.right.tab.document.actions'>, 'absolutePath'> & PropsLocale<'sidebarDocumentPreview'>
  & InjectFace<{ hooks: { obsidianVault: SyncedConfigRef<string | undefined> } }>

/** Open the previewed Markdown file in the configured local Obsidian vault. */
export function OpenInObsidian({ absolutePath, t, useObsidianVault }: Props) {
  const vault = useObsidianVault(value => value)
  if (!vault || !isAbsoluteWorkspacePath(vault) || !/\.md$/i.test(absolutePath)) return null

  const windowsPath = !vault.startsWith('/')
  const path = windowsPath ? absolutePath.replaceAll('\\', '/') : absolutePath
  const root = (windowsPath ? vault.replaceAll('\\', '/') : vault).replace(/\/+$/, '')
  const prefix = `${root}/`
  if (!root || !path.startsWith(prefix) || path.slice(prefix.length).split('/').includes('..')) return null

  const uri = `obsidian://open?path=${encodeURIComponent(absolutePath)}`
  return (
    <Button size="sm" variant="outline" className={css.obsidianAction} onClick={() => window.location.assign(uri)}>
      {t('openInObsidian')}
    </Button>
  )
}
