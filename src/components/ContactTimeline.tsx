'use client'

import { getMethodLabel, formatDate } from '@/lib/utils'

interface ContactLog {
  id: number
  contactedAt: Date | string
  method: string
  note: string
}

interface ContactTimelineProps {
  logs: ContactLog[]
}

export function ContactTimeline({ logs }: ContactTimelineProps) {
  if (logs.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        연락 기록이 없습니다.
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {logs.map((log, index) => (
        <div key={log.id} className="flex gap-4">
          <div className="flex flex-col items-center">
            <div className="w-3 h-3 rounded-full bg-blue-500" />
            {index < logs.length - 1 && <div className="w-0.5 h-12 bg-gray-300 mt-2" />}
          </div>
          <div className="pb-8 flex-1">
            <div className="flex items-baseline gap-2">
              <span className="font-semibold">{getMethodLabel(log.method)}</span>
              <span className="text-sm text-gray-500">{formatDate(log.contactedAt)}</span>
            </div>
            {log.note && <p className="text-sm text-gray-600 mt-1">{log.note}</p>}
          </div>
        </div>
      ))}
    </div>
  )
}
