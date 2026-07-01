import { Link } from 'react-router-dom'
import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowLeft01Icon } from '@hugeicons/core-free-icons'
import { ui, useLang } from '../i18n'

export default function NotFoundPage() {
  const { lang } = useLang()
  const t = ui[lang]

  return (
    <div className="page-center">
      <h1>{t.notFoundTitle}</h1>
      <p>{t.notFoundBody}</p>
      <Link to="/" className="btn">
        <HugeiconsIcon
          icon={ArrowLeft01Icon}
          size={16}
          strokeWidth={2}
          aria-hidden="true"
        />
        {t.backHome}
      </Link>
    </div>
  )
}
