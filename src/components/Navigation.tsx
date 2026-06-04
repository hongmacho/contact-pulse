'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'

export function Navigation() {
  const pathname = usePathname()

  const isActive = (href: string) => {
    if (href === '/') {
      return pathname === '/'
    }
    return pathname.startsWith(href)
  }

  return (
    <nav className="border-b bg-white sticky top-0 z-40">
      <div className="max-w-4xl mx-auto px-4 flex items-center justify-between h-16">
        <Link href="/" className="font-bold text-lg text-blue-600">
          관계 맥박
        </Link>

        <div className="flex gap-6">
          <Link
            href="/"
            className={cn(
              'text-sm font-medium transition-colors',
              isActive('/') && pathname === '/'
                ? 'text-blue-600'
                : 'text-gray-600 hover:text-gray-900'
            )}
          >
            대시보드
          </Link>
          <Link
            href="/contacts"
            className={cn(
              'text-sm font-medium transition-colors',
              isActive('/contacts') && pathname !== '/contacts/new'
                ? 'text-blue-600'
                : 'text-gray-600 hover:text-gray-900'
            )}
          >
            지인 목록
          </Link>
          <Link
            href="/stats"
            className={cn(
              'text-sm font-medium transition-colors',
              isActive('/stats')
                ? 'text-blue-600'
                : 'text-gray-600 hover:text-gray-900'
            )}
          >
            통계
          </Link>
          <Link
            href="/settings"
            className={cn(
              'text-sm font-medium transition-colors',
              isActive('/settings')
                ? 'text-blue-600'
                : 'text-gray-600 hover:text-gray-900'
            )}
          >
            설정
          </Link>
        </div>
      </div>
    </nav>
  )
}
