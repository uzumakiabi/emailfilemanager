import { FolderSync } from 'lucide-react'
import { cn } from '@/lib/utils'

export function BrandMark({
  size = 'sm',
  className,
}: {
  size?: 'sm' | 'md'
  className?: string
}) {
  const box = size === 'md' ? 'w-10 h-10 rounded-lg' : 'w-8 h-8 rounded-lg'
  const icon = size === 'md' ? 'w-5 h-5' : 'w-4 h-4'
  return (
    <div className={cn(box, 'bg-primary/10 flex items-center justify-center', className)}>
      <FolderSync className={cn(icon, 'text-primary')} />
    </div>
  )
}

export const BRAND_NAME = 'Prati Plati'
