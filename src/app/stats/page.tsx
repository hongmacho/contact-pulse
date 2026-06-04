'use client'

import { useEffect, useState } from 'react'
import { Card } from '@/components/ui/card'

interface StatData {
  totalContactsThisYear: number
  topContacts: Array<{
    id: number
    name: string
    contactCount: number
  }>
  contactByType: Record<string, number>
  silentContacts: number
}

export default function StatsPage() {
  const [stats, setStats] = useState<StatData | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setIsLoading(true)
        const response = await fetch('/api/stats')
        const result = await response.json()
        if (result.success) {
          setStats(result.data)
        }
      } catch (error) {
        console.error('통계를 가져올 수 없습니다:', error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchStats()
  }, [])

  if (isLoading) {
    return (
      <main className="min-h-screen bg-gray-50 py-8 px-4">
        <div className="text-center">
          <p className="text-gray-500">로드 중...</p>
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

  return (
    <main className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">연간 통계</h1>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <Card className="p-8">
            <p className="text-gray-500 text-sm mb-2">올해 총 연락 횟수</p>
            <p className="text-5xl font-bold">{stats?.totalContactsThisYear || 0}</p>
            <p className="text-gray-400 text-sm mt-4">건의 연락을 기록했습니다</p>
          </Card>

          <Card className="p-8">
            <p className="text-gray-500 text-sm mb-2">침묵 중인 지인</p>
            <p className="text-5xl font-bold text-red-600">{stats?.silentContacts || 0}</p>
            <p className="text-gray-400 text-sm mt-4">명이 목표 주기를 초과했습니다</p>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="p-8">
            <h2 className="text-xl font-bold mb-6">가장 많이 연락한 지인 TOP 3</h2>
            {stats?.topContacts && stats.topContacts.length > 0 ? (
              <div className="space-y-4">
                {stats.topContacts.map((contact, index) => (
                  <div key={contact.id} className="flex items-center justify-between pb-4 border-b last:border-b-0">
                    <div className="flex items-center gap-3">
                      <div className="bg-blue-100 text-blue-800 font-bold w-8 h-8 rounded-full flex items-center justify-center">
                        {index + 1}
                      </div>
                      <p className="font-medium">{contact.name}</p>
                    </div>
                    <p className="font-bold text-blue-600">{contact.contactCount}회</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500">아직 연락 기록이 없습니다.</p>
            )}
          </Card>

          <Card className="p-8">
            <h2 className="text-xl font-bold mb-6">관계 유형별 연락 빈도</h2>
            {stats?.contactByType && Object.keys(stats.contactByType).length > 0 ? (
              <div className="space-y-4">
                {Object.entries(stats.contactByType).map(([type, count]) => (
                  <div key={type}>
                    <div className="flex items-center justify-between mb-2">
                      <p className="font-medium">{typeLabels[type] || type}</p>
                      <p className="font-bold text-blue-600">{count}회</p>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-blue-600 h-2 rounded-full"
                        style={{
                          width: `${
                            Object.values(stats.contactByType).length > 0
                              ? (count /
                                  Math.max(...Object.values(stats.contactByType as Record<string, number>))) *
                                100
                              : 0
                          }%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500">아직 연락 기록이 없습니다.</p>
            )}
          </Card>
        </div>
      </div>
    </main>
  )
}
