import Image from 'next/image'
import { cn } from '@/lib/utils'

export function BrandMark({
  size = 'sm',
  className,
}: {
  size?: 'sm' | 'md'
  className?: string
}) {
  const px = size === 'md' ? 40 : 32
  return (
    <Image
      src="/favicon.svg"
      alt=""
      width={px}
      height={px}
      priority
      className={cn('shrink-0 rounded-lg', className)}
    />
  )
}

export const BRAND_NAME = 'Prati Plati'
