import {
  type HTMLAttributes,
  type PointerEvent as ReactPointerEvent,
} from 'react'

type LiquidGlassProps = HTMLAttributes<HTMLElement> & {
  as?: 'aside' | 'div'
}

export default function LiquidGlass({
  as: Element = 'div',
  className = '',
  onPointerLeave,
  onPointerMove,
  ...props
}: LiquidGlassProps) {
  const updateLight = (event: ReactPointerEvent<HTMLElement>) => {
    const bounds = event.currentTarget.getBoundingClientRect()
    event.currentTarget.style.setProperty(
      '--glass-pointer-x',
      `${event.clientX - bounds.left}px`,
    )
    event.currentTarget.style.setProperty(
      '--glass-pointer-y',
      `${event.clientY - bounds.top}px`,
    )
    onPointerMove?.(event)
  }

  const resetLight = (event: ReactPointerEvent<HTMLElement>) => {
    event.currentTarget.style.removeProperty('--glass-pointer-x')
    event.currentTarget.style.removeProperty('--glass-pointer-y')
    onPointerLeave?.(event)
  }

  return (
    <Element
      {...props}
      className={`liquid-glass ${className}`.trim()}
      onPointerLeave={resetLight}
      onPointerMove={updateLight}
    />
  )
}
