import type { ReactNode } from 'react'

/** A link to an external site, opened in a new tab. */
export function Ext({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  )
}

/** The Node.js release line every example in this series targets. */
export const NODE_VERSION = '26 LTS'
