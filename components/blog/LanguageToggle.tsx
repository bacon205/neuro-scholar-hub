'use client'

import { Button } from '@/components/ui/button'
import { Languages } from 'lucide-react'

interface LanguageToggleProps {
  value: 'EN' | 'FR'
  onChange: (lang: 'EN' | 'FR') => void
  className?: string
}

export default function LanguageToggle({ value, onChange, className = '' }: LanguageToggleProps) {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <Languages className="h-4 w-4 text-gray-600" />
      <div className="flex border rounded-md overflow-hidden">
        <Button
          variant={value === 'EN' ? 'default' : 'outline'}
          size="sm"
          onClick={() => onChange('EN')}
          className="rounded-none border-0"
        >
          EN
        </Button>
        <Button
          variant={value === 'FR' ? 'default' : 'outline'}
          size="sm"
          onClick={() => onChange('FR')}
          className="rounded-none border-0 border-l"
        >
          FR
        </Button>
      </div>
    </div>
  )
}
