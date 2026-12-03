import React from 'react'

import type { CaptureFormBlock as CaptureFormBlockProps } from '@/payload-types'

import { CaptureForm } from '@/components/CaptureForm'

// `background` is ignored: there are no coloured bands in the minimal design.
export const CaptureFormBlockComponent: React.FC<CaptureFormBlockProps> = ({
  heading,
  intro,
  placement,
}) => (
  <section className="container my-16">
    <CaptureForm
      heading={heading || undefined}
      intro={intro || undefined}
      placement={placement || 'page'}
    />
  </section>
)
