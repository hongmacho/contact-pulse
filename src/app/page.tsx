'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { SuggestedContact } from '@/components/SuggestedContact'

interface DashboardData {
  suggestedContacts: Array<{
    id: number
    name: string
    relationshipType: string
    daysSinceLastContact: number
    contactGoalDays: number
    avatarColor: string
  }>
  overdueContacts: Array<{
    id: number
    name: string
    relationshipType: string
    daysSinceLastContact: number
    contactGoalDays: number
  }>
  totalContacts: number
  contactsThisMonth: number
}

export default function Home() {
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        setIsLoading(true)
        const response = await fetch('/api/dashboard')
        const result = await response.json()
        if (result.success) {
          setDashboardData(result.data)
        }
      } catch (error) {
        console.error('대시보드 데이터를 가져올 수 없습니다:', error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchDashboard()
  }, [])

  return (
    <main className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">대시보드</h1>

        {isLoading ? (
          <div className="text-center py-12">
            <p className="text-gray-500">로드 중...</p>
          </div>
        ) : dashboardData ? (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <Card className="p-8">
                <p className="text-gray-500 text-sm mb-2">전체 지인</p>
                <p className="text-5xl font-bold">{dashboardData.totalContacts}</p>
                <p className="text-gray-400 text-sm mt-4">명이 등록되어 있습니다</p>
              </Card>

              <Card className="p-8">
                <p className="text-gray-500 text-sm mb-2">이번 달 연락</p>
                <p className="text-5xl font-bold text-blue-600">{dashboardData.contactsThisMonth}</p>
                <p className="text-gray-400 text-sm mt-4">건의 연락을 기록했습니다</p>
              </Card>
            </div>

            {dashboardData.overdueContacts.length > 0 && (
              <Card className="p-8 mb-8 border-red-200 bg-red-50">
                <h2 className="text-xl font-bold mb-4 text-red-900">침묵 경고</h2>
                <p className="text-red-700 mb-4">
                  {dashboardData.overdueContacts.length}명과의 연락이 목표 주기를 초과했습니다.
                </p>
                <div className="space-y-2">
                  {dashboardData.overdueContacts.map((contact) => (
                    <div
                      key={contact.id}
                      className="flex items-center justify-between bg-white p-3 rounded border border-red-100"
                    >
                      <div>
                        <p className="font-medium">{contact.name}</p>
                        <p className="text-sm text-gray-500">
                          {contact.daysSinceLastContact}일 경과 (목표: {contact.contactGoalDays}일)
                        </p>
                      </div>
                      <Link href={`/contacts/${contact.id}`}>
                        <Button variant="outline" size="sm">
                          연락하기
                        </Button>
                      </Link>
                    </div>
                  ))}
                </div>
              </Card>
            )}

            <Card className="p-8">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold">오늘 연락할 사람</h2>
                <Link href="/contacts">
                  <Button variant="outline">전체 보기</Button>
                </Link>
              </div>

              {dashboardData.suggestedContacts.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {dashboardData.suggestedContacts.map((contact) => (
                    <SuggestedContact
                      key={contact.id}
                      id={contact.id}
                      name={contact.name}
                      relationshipType={contact.relationshipType}
                      daysSince={contact.daysSinceLastContact}
                      goalDays={contact.contactGoalDays}
                      percentage={(contact.daysSinceLastContact / contact.contactGoalDays) * 100}
                      avatarColor={contact.avatarColor}
                    />
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 py-8 text-center">
                  오늘 연락할 사람이 없습니다. 지인을 추가하거나 연락을 기록해보세요.
                </p>
              )}
            </Card>
          </>
        ) : (
          <Card className="p-8 text-center">
            <p className="text-gray-500 mb-4">데이터를 불러올 수 없습니다.</p>
            <Link href="/contacts">
              <Button>지인 추가하기</Button>
            </Link>
          </Card>
        )}
      </div>
    </main>
  )
}
