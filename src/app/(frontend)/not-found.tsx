import Link from 'next/link'
import React from 'react'

export default function NotFound() {
  return (
    <div className="container">
      <h1 className="text-3xl">Page not found</h1>
      <p className="mt-4">
        That page doesn&apos;t exist. <Link className="underline" href="/">Go home</Link>.
      </p>
    </div>
  )
}
