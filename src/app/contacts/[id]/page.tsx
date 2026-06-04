'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter, useParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { HealthScore } from '@/components/HealthScore'
import { ContactTimeline } from '@/components/ContactTimeline'
import { LogForm } from '@/components/LogForm'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'

interface Contact {
  id: number
  name: string
  relationshipType: string
  contactGoalDays: number
  notes: string
  avatarColor: string
  createdAt: Date
  updatedAt: Date
}

interface ContactLog {
  id: number
  contactId: number
  contactedAt: Date
  method: string
  note: string
  createdAt: Date
}

export default function ContactDetailPage() {
  const params = useParams()
  const router = useRouter()
  const id = params.id as string

  const [contact, setContact] = useState<Contact | null>(null)
  const [logs, setLogs] = useState<ContactLog[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isDialogOpen, setIsDialogOpen] = useState(false)

  useEffect(() => {
    const fetchContact = async () => {
      try {
        setIsLoading(true)
        const response = await fetch(`/api/contacts/${id}`)
        const result = await response.json()
        if (result.success) {
          setContact(result.data)
        }
      } catch (error) {
        console.error('Error fetching contact:', error)
      } finally {
        setIsLoading(false)
      }
    }

    const fetchLogs = async () => {
      try {
        const response = await fetch(`/api/contacts/${id}/logs`)
        const result = await response.json()
        if (result.success) {
          setLogs(result.data || [])
        }
      } catch (error) {
        console.error('Error fetching logs:', error)
      }
    }

    if (id) {
      fetchContact()
      fetchLogs()
    }
  }, [id])

  const handleLogSubmit = async (data: { contactedAt: string; method: string; note: string }) => {
    try {
      const response = await fetch(`/api/contacts/${id}/logs`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })

      const result = await response.json()
      if (result.success) {
        setIsDialogOpen(false)
        // Refresh logs
        const logsResponse = await fetch(`/api/contacts/${id}/logs`)
        const logsResult = await logsResponse.json()
        if (logsResult.success) {
          setLogs(logsResult.data || [])
        }
      }
    } catch (error) {
      console.error('Error logging contact:', error)
    }
  }

  const handleDelete = async () => {
    if (!confirm('정말 이 지인을 삭제하시겠습니까?')) return

    try {
      const response = await fetch(`/api/contacts/${id}`, {
        method: 'DELETE',
      })

      const result = await response.json()
      if (result.success) {
        router.push('/contacts')
      }
    } catch (error) {
      console.error('Error deleting contact:', error)
    }
  }

  if (isLoading) {
    return (
      <main className="min-h-screen bg-gray-50 py-8 px-4">
        <div className="text-center">
          <p className="text-gray-500">로드 중...</p>
        </div>
      </main>
    )
  }

  if (!contact) {
    return (
      <main className="min-h-screen bg-gray-50 py-8 px-4">
        <div className="text-center">
          <p className="text-gray-500">지인을 찾을 수 없습니다.</p>
        </div>
      </main>
    )
  }

  const typeLabels: Record<string, string> = {
    family: '가족',
    friend: '친구',
    colleague: '동료',
    mentor: '멘토',
  }

  const typeColors: Record<string, string> = {
    family: 'bg-red-100 text-red-800',
    friend: 'bg-blue-100 text-blue-800',
    colleague: 'bg-green-100 text-green-800',
    mentor: 'bg-purple-100 text-purple-800',
  }

  const initials = contact.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()

  return (
    <main className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <Link href="/contacts">
          <Button variant="outline" className="mb-6">
            돌아가기
          </Button>
        </Link>

        <Card className="p-8 mb-8">
          <div className="flex items-start justify-between mb-6">
            <div className="flex items-start gap-6">
              <Avatar className="w-20 h-20">
                <AvatarFallback style={{ backgroundColor: contact.avatarColor }}>
                  {initials}
                </AvatarFallback>
              </Avatar>
              <div>
                <h1 className="text-3xl font-bold">{contact.name}</h1>
                <div className="mt-2 flex items-center gap-2">
                  <Badge className={typeColors[contact.relationshipType] || ''}>
                    {typeLabels[contact.relationshipType] || contact.relationshipType}
                  </Badge>
                </div>
              </div>
            </div>
            <div className="ml-auto">
              <HealthScore percentage={50} size="sm" />
            </div>
          </div>

          {contact.notes && (
            <div className="mb-6 pb-6 border-b">
              <p className="text-gray-700">{contact.notes}</p>
            </div>
          )}

          <div className="flex gap-2 mb-6">
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <Button onClick={() => setIsDialogOpen(true)}>오늘 연락했어요</Button>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>연락 기록하기</DialogTitle>
                </DialogHeader>
                <LogForm
                  contactId={contact.id}
                  onSubmit={handleLogSubmit}
                  isLoading={false}
                />
              </DialogContent>
            </Dialog>

            <Link href={`/contacts/${id}/edit`}>
              <Button variant="outline">수정</Button>
            </Link>
            <Button variant="destructive" onClick={handleDelete}>
              삭제
            </Button>
          </div>

          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <p className="text-gray-500 text-sm">연락 목표 주기</p>
              <p className="text-2xl font-bold">{contact.contactGoalDays}일</p>
            </div>
            <div>
              <p className="text-gray-500 text-sm">생성일</p>
              <p className="text-sm font-semibold">
                {new Date(contact.createdAt).toLocaleDateString('ko-KR')}
              </p>
            </div>
            <div>
              <p className="text-gray-500 text-sm">수정일</p>
              <p className="text-sm font-semibold">
                {new Date(contact.updatedAt).toLocaleDateString('ko-KR')}
              </p>
            </div>
          </div>
        </Card>

        <Card className="p-8">
          <h2 className="text-2xl font-bold mb-6">연락 히스토리</h2>
          <ContactTimeline logs={logs} />
        </Card>
      </div>
    </main>
  )
}
