import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react'
import { Icon, type IconName } from './icons'

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  kind?: 'primary' | 'secondary' | 'quiet'
  icon?: IconName
  /** Icon after the text (Details ▾, Open Settings ›). */
  iconEnd?: IconName
  children?: ReactNode
}

/** Button: primary (accent), secondary (bordered) or quiet (no border). An icon-only button needs `aria-label`. */
export const Button = forwardRef<HTMLButtonElement, Props>(function Button(
  { kind = 'secondary', icon, iconEnd, children, className = '', type = 'button', ...rest },
  ref,
) {
  const cls = ['btn', kind === 'primary' ? 'primary' : kind === 'quiet' ? 'ghost' : '', !children ? 'icon' : '', className]
    .filter(Boolean)
    .join(' ')
  return (
    <button ref={ref} type={type} className={cls} {...rest}>
      {icon && <Icon name={icon} />}
      {children}
      {iconEnd && <Icon name={iconEnd} />}
    </button>
  )
})
