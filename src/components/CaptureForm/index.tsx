'use client'

import React, { useCallback, useState } from 'react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { cn } from '@/utilities/ui'
import { getClientSideURL } from '@/utilities/getURL'

/**
 * Mailing-list signup form. Intentionally self-contained: it POSTs straight to the existing
 * /mailing-list/subscribe route (which forwards to the Google Sheet) and does not
 * depend on a Payload form being fetched, so it stays fast and droppable anywhere.
 *
 * City and phone are optional (show routing and show-day texts). On success it fires the `mailing_list_signup` GTM event tagged with
 * `placement` so we can track conversions per location (hero, footer, /mailing-list…).
 */

declare global {
  interface Window {
    dataLayer?: Record<string, unknown>[]
  }
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export type CaptureFormProps = {
  /** Where this instance lives. Sent with the GTM conversion event. */
  placement?: string
  className?: string
  /** Optional heading + intro rendered above the fields. */
  heading?: string
  intro?: string
}

export const CaptureForm: React.FC<CaptureFormProps> = ({
  placement = 'unknown',
  className,
  heading,
  intro,
}) => {
  const [email, setEmail] = useState('')
  const [location, setLocation] = useState('')
  const [phone, setPhone] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [hasSubmitted, setHasSubmitted] = useState(false)
  const [error, setError] = useState<string | undefined>()

  const fieldId = (name: string) => `capture-${placement}-${name}`

  const onSubmit = useCallback(
    async (event: React.FormEvent) => {
      event.preventDefault()
      setError(undefined)

      if (!EMAIL_RE.test(email.trim())) {
        setError('Please enter a valid email address.')
        return
      }

      setIsLoading(true)
      try {
        const res = await fetch(`${getClientSideURL()}/mailing-list/subscribe`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: email.trim(),
            location: location.trim(),
            phone: phone.trim(),
            // Campaign tag from the address (e.g. /mailing-list?src=pdx-apr), for the
            // sheet's Source column. The route validates it.
            src: new URLSearchParams(window.location.search).get('src') ?? undefined,
          }),
        })

        const data = (await res.json().catch(() => null)) as {
          errors?: { message: string }[]
        } | null

        if (!res.ok) {
          setError(
            data?.errors?.[0]?.message ??
              "Sorry, that didn't go through. Please try again in a moment.",
          )
          return
        }

        // Primary conversion KPI — one event per placement.
        if (typeof window !== 'undefined') {
          window.dataLayer = window.dataLayer || []
          window.dataLayer.push({ event: 'mailing_list_signup', placement })
        }

        setHasSubmitted(true)
      } catch {
        setError(
          "Sorry, that didn't go through. Please check your connection and try again.",
        )
      } finally {
        setIsLoading(false)
      }
    },
    [email, location, phone, placement],
  )

  const label = 'mb-1 block text-sm text-muted-foreground'

  return (
    <div className={cn('w-full', className)}>
      {heading && <h2 className="mb-2 text-xl">{heading}</h2>}

      {hasSubmitted ? (
        <p role="status">Thanks, you&rsquo;re on the list.</p>
      ) : (
        <>
          {intro && <p className="mb-6 text-muted-foreground">{intro}</p>}
          <form className="max-w-md space-y-4" noValidate onSubmit={onSubmit}>
            {error && (
              <p className="text-sm text-destructive" role="alert">
                {error}
              </p>
            )}

            <div>
              <label className={label} htmlFor={fieldId('email')}>
                Email
              </label>
              <Input
                autoComplete="email"
                id={fieldId('email')}
                inputMode="email"
                onChange={(e) => setEmail(e.target.value)}
                required
                type="email"
                value={email}
              />
            </div>

            <div>
              <label className={label} htmlFor={fieldId('location')}>
                City (optional)
              </label>
              <Input
                autoComplete="address-level2"
                id={fieldId('location')}
                onChange={(e) => setLocation(e.target.value)}
                type="text"
                value={location}
              />
            </div>

            <div>
              <label className={label} htmlFor={fieldId('phone')}>
                Phone, for a text on show days (optional)
              </label>
              <Input
                autoComplete="tel"
                id={fieldId('phone')}
                inputMode="tel"
                onChange={(e) => setPhone(e.target.value)}
                type="tel"
                value={phone}
              />
            </div>

            <Button disabled={isLoading} type="submit" variant="default">
              {isLoading ? 'Joining…' : 'Join'}
            </Button>
          </form>
        </>
      )}
    </div>
  )
}

export default CaptureForm
