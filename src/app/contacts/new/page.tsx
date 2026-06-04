'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

export default function NewContactPage() {
  const router = useRouter()
  const [formData, setFormData] = useState({
    name: '',
    relationshipType: 'friend' as 'family' | 'friend' | 'colleague' | 'mentor',
    contactGoalDays: 30,
    notes: '',
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setIsSubmitting(true)

    try {
      const response = await fetch('/api/contacts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })

      const result = await response.json()

      if (!result.success) {
        setError(result.error || '지인을 생성할 수 없습니다.')
        return
      }

      router.push('/contacts')
    } catch (err) {
      console.error('Error creating contact:', err)
      setError('지인을 생성할 수 없습니다.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">지인 추가</h1>

        <Card className="p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
                {error}
              </div>
            )}

            <div>
              <Label htmlFor="name">이름 *</Label>
              <Input
                id="name"
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="지인의 이름을 입력하세요"
                required
                className="mt-2"
              />
            </div>

            <div>
              <Label htmlFor="relationshipType">관계 유형 *</Label>
              <Select
                value={formData.relationshipType}
                onValueChange={(val) =>
                  setFormData({
                    ...formData,
                    relationshipType: val as 'family' | 'friend' | 'colleague' | 'mentor',
                  })
                }
              >
                <SelectTrigger className="mt-2">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="family">가족</SelectItem>
                  <SelectItem value="friend">친구</SelectItem>
                  <SelectItem value="colleague">동료</SelectItem>
                  <SelectItem value="mentor">멘토</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="contactGoalDays">연락 목표 주기 (일) *</Label>
              <Select
                value={String(formData.contactGoalDays)}
                onValueChange={(val) =>
                  setFormData({ ...formData, contactGoalDays: parseInt(val || '30', 10) })
                }
              >
                <SelectTrigger className="mt-2">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="7">1주 (7일)</SelectItem>
                  <SelectItem value="14">2주 (14일)</SelectItem>
                  <SelectItem value="30">1개월 (30일)</SelectItem>
                  <SelectItem value="60">2개월 (60일)</SelectItem>
                  <SelectItem value="90">3개월 (90일)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="notes">메모</Label>
              <Textarea
                id="notes"
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder="이 사람에 대한 메모를 입력하세요"
                className="mt-2"
                rows={4}
              />
            </div>

            <div className="flex gap-3 pt-4">
              <Button
                type="submit"
                disabled={isSubmitting || !formData.name}
                className="flex-1"
              >
                {isSubmitting ? '저장 중...' : '저장'}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => router.back()}
                className="flex-1"
              >
                취소
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </main>
  )
}
