'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { ContactCard } from '@/components/ContactCard'
import { EmptyState } from '@/components/EmptyState'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'

type RelationshipType = 'family' | 'friend' | 'colleague' | 'mentor' | null;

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

export default function ContactsPage() {
  const [contacts, setContacts] = useState<Contact[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [selectedType, setSelectedType] = useState<RelationshipType>(null)

  useEffect(() => {
    const fetchContacts = async () => {
      try {
        setIsLoading(true)
        const url = new URL('/api/contacts', window.location.origin)
        if (selectedType) {
          url.searchParams.append('relationshipType', selectedType)
        }
        const response = await fetch(url.toString())
        const result = await response.json()
        if (result.success) {
          setContacts(result.data || [])
        }
      } catch (error) {
        console.error('지인 목록을 가져올 수 없습니다:', error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchContacts()
  }, [selectedType])

  return (
    <main className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold">나의 지인들</h1>
          <Link href="/contacts/new">
            <Button>지인 추가</Button>
          </Link>
        </div>

        <Card className="p-6 mb-8">
          <Tabs defaultValue="all" onValueChange={(value) => setSelectedType(value === 'all' ? null : (value as RelationshipType))}>
            <TabsList>
              <TabsTrigger value="all">전체</TabsTrigger>
              <TabsTrigger value="family">가족</TabsTrigger>
              <TabsTrigger value="friend">친구</TabsTrigger>
              <TabsTrigger value="colleague">동료</TabsTrigger>
              <TabsTrigger value="mentor">멘토</TabsTrigger>
            </TabsList>
          </Tabs>
        </Card>

        {isLoading ? (
          <div className="text-center py-12">
            <p className="text-gray-500">로드 중...</p>
          </div>
        ) : contacts.length === 0 ? (
          <EmptyState
            title="아직 등록된 지인이 없어요"
            description="첫 지인을 추가해 보세요!"
            actionLabel="지인 추가"
            actionHref="/contacts/new"
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {contacts.map((contact) => (
              <ContactCard
                key={contact.id}
                id={contact.id}
                name={contact.name}
                relationshipType={contact.relationshipType}
                daysSince={0}
                goalDays={contact.contactGoalDays}
                percentage={0}
                avatarColor={contact.avatarColor}
              />
            ))}
          </div>
        )}
      </div>
    </main>
  )
}
