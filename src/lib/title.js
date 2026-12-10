import { useEffect } from 'react'

const SITE = 'Women in Engineering | TU/e'

export function usePageTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} · WiE TU/e` : SITE
  }, [title])
}
