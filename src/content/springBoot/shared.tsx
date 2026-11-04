import type { ReactNode } from 'react'

/** The Spring Boot release every example in this series was written against. */
export const SPRING_BOOT_VERSION = '4.1.2'

/** A link to an external site, opened in a new tab. */
export function Ext({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  )
}
