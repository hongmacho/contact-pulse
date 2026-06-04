'use client'

import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { getRelationshipTypeLabel } from '@/lib/utils'
import Link from 'next/link'

interface SuggestedContactProps {
  id: number
  name: string
  relationshipType: string
  daysSince: number
  goalDays: number
  percentage: number
  avatarColor: string
}

export function SuggestedContact({
  id,
  name,
  relationshipType,
  daysSince,
  avatarColor,
}: SuggestedContactProps) {
  const initials = name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .toUpperCase()

  return (
    <Card className="p-4 bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
      <div className="flex items-center gap-3 mb-3">
        <Avatar>
          <AvatarFallback style={{ backgroundColor: avatarColor }}>
            <span className="text-white">{initials}</span>
          </AvatarFallback>
        </Avatar>
        <div className="flex-1">
          <h3 className="font-semibold">{name}</h3>
          <p className="text-sm text-gray-600">
            {getRelationshipTypeLabel(relationshipType)} • {daysSince}일 전
          </p>
        </div>
      </div>
      <p className="text-sm text-gray-700 mb-3">오늘 연락하면 좋을 사람입니다!</p>
      <Link href={`/contacts/${id}`}>
        <Button className="w-full" size="sm">
          연락 기록하기
        </Button>
      </Link>
    </Card>
  )
}
