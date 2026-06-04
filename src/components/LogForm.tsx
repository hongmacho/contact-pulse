'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

interface LogFormProps {
  contactId?: number
  onSubmit: (data: { contactedAt: string; method: string; note: string }) => Promise<void>
  isLoading?: boolean
}

export function LogForm({ onSubmit, isLoading = false }: LogFormProps) {
  const [contactedAt, setContactedAt] = useState(
    new Date().toISOString().split('T')[0]
  )
  const [method, setMethod] = useState('text')
  const [note, setNote] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    try {
      await onSubmit({
        contactedAt: `${contactedAt}T12:00:00Z`,
        method,
        note,
      })
      setContactedAt(new Date().toISOString().split('T')[0])
      setMethod('text')
      setNote('')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Card className="p-4">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">연락 날짜</label>
          <input
            type="date"
            value={contactedAt}
            onChange={(e) => setContactedAt(e.target.value)}
            className="w-full px-3 py-2 border rounded-md"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">연락 방식</label>
          <Select value={method} onValueChange={(val) => setMethod(val || 'text')}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="text">문자</SelectItem>
              <SelectItem value="call">전화</SelectItem>
              <SelectItem value="visit">직접 만남</SelectItem>
              <SelectItem value="other">기타</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">메모 (선택)</label>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="이번 연락에 대한 메모..."
            className="w-full px-3 py-2 border rounded-md text-sm"
            rows={3}
          />
        </div>

        <Button
          type="submit"
          className="w-full"
          disabled={isSubmitting || isLoading}
        >
          {isSubmitting ? '저장 중...' : '연락 기록하기'}
        </Button>
      </form>
    </Card>
  )
}
