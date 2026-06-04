'use client'

import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { getRelationshipTypeLabel, getHealthStatus } from '@/lib/utils'
import Link from 'next/link'

interface ContactCardProps {
  id: number
  name: string
  relationshipType: string
  daysSince: number
  goalDays: number
  percentage: number
  avatarColor: string
}

export function ContactCard({
  id,
  name,
  relationshipType,
  daysSince,
  goalDays,
  percentage,
  avatarColor,
}: ContactCardProps) {
  const health = getHealthStatus(percentage)
  const initials = name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .toUpperCase()

  return (
    <Link href={`/contacts/${id}`}>
      <Card className="p-4 hover:shadow-lg transition-shadow cursor-pointer">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-3 flex-1">
            <Avatar>
              <AvatarFallback style={{ backgroundColor: avatarColor }}>
                <span className="text-white">{initials}</span>
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <h3 className="font-semibold">{name}</h3>
              <p className="text-sm text-gray-600">
                {getRelationshipTypeLabel(relationshipType)}
              </p>
            </div>
          </div>
          <Badge className={health.color}>{health.label}</Badge>
        </div>

        <div className="space-y-2">
          <div className="text-sm text-gray-600">
            {daysSince === 0 ? '오늘 연락함' : `${daysSince}일 전 연락`}
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className={`h-2 rounded-full transition-all ${
                percentage <= 70
                  ? 'bg-green-500'
                  : percentage <= 100
                    ? 'bg-yellow-500'
                    : 'bg-red-500'
              }`}
              style={{
                width: `${Math.min(percentage, 100)}%`,
              }}
            />
          </div>
          <div className="text-xs text-gray-500">
            {percentage.toFixed(0)}% ({daysSince}/{goalDays}일)
          </div>
        </div>
      </Card>
    </Link>
  )
}
