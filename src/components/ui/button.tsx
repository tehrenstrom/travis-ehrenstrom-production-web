import { cn } from '@/utilities/ui'
import { Slot } from '@radix-ui/react-slot'
import { type VariantProps, cva } from 'class-variance-authority'
import * as React from 'react'

/* Plain buttons: ink fill or a hairline outline. Hover just dims. */
const buttonVariants = cva(
  [
    'inline-flex items-center justify-center whitespace-nowrap',
    'text-base font-normal',
    'rounded-sm',
    'transition-opacity duration-fast',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
    'disabled:pointer-events-none disabled:opacity-50',
  ].join(' '),
  {
    defaultVariants: {
      size: 'default',
      variant: 'default',
    },
    variants: {
      size: {
        clear: '',
        default: 'h-10 px-5',
        icon: 'h-10 w-10',
        lg: 'h-11 px-6',
        sm: 'h-9 px-4 text-sm',
      },
      variant: {
        default: 'bg-primary text-primary-foreground hover:opacity-80',
        destructive: 'bg-destructive text-destructive-foreground hover:opacity-80',
        ghost: 'text-foreground hover:text-muted-foreground',
        link: 'text-foreground underline hover:text-muted-foreground',
        outline: 'border border-foreground/30 text-foreground hover:border-foreground',
        secondary: 'border border-foreground/30 text-foreground hover:border-foreground',
        accent: 'bg-primary text-primary-foreground hover:opacity-80',
      },
    },
  },
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
  ref?: React.Ref<HTMLButtonElement>
}

const Button: React.FC<ButtonProps> = ({
  asChild = false,
  className,
  size,
  variant,
  ref,
  ...props
}) => {
  const Comp = asChild ? Slot : 'button'
  return <Comp className={cn(buttonVariants({ className, size, variant }))} ref={ref} {...props} />
}

export { Button, buttonVariants }
