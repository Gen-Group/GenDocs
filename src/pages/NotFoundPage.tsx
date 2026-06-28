import { Link } from 'react-router-dom'
import { ArrowLeft } from '@phosphor-icons/react'

export default function NotFoundPage() {
  return (
    <div className="page-center">
      <h1>Page not found</h1>
      <p>The document you are looking for does not exist or has moved.</p>
      <Link to="/" className="btn">
        <ArrowLeft size={16} weight="bold" aria-hidden="true" />
        Back to home
      </Link>
    </div>
  )
}
