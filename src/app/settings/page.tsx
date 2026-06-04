'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'

export default function SettingsPage() {
  const [isResetting, setIsResetting] = useState(false)
  const [resetSuccess, setResetSuccess] = useState(false)

  const handleResetData = async () => {
    setIsResetting(true)
    try {
      // This would typically call an API endpoint to reset data
      // For now, we'll just show the UI
      localStorage.clear()
      setResetSuccess(true)
      setTimeout(() => {
        window.location.reload()
      }, 2000)
    } finally {
      setIsResetting(false)
    }
  }

  return (
    <main className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">설정</h1>

        <Card className="p-8 mb-6">
          <h2 className="text-xl font-bold mb-4">앱 소개</h2>
          <p className="text-gray-700 mb-4">
            관계 맥박은 소중한 사람과의 연락 빈도를 추적하고 관리하는 앱입니다.
          </p>
          <p className="text-gray-700">
            목표한 주기마다 지인들과 연락을 유지하여 건강한 관계를 만들어보세요.
          </p>
        </Card>

        <Card className="p-8 mb-6">
          <h2 className="text-xl font-bold mb-4">데이터 정보</h2>
          <div className="space-y-3 text-gray-700">
            <p className="flex items-center gap-2">
              <span className="text-blue-600 font-bold">✓</span>
              모든 데이터는 로컬에서만 저장됩니다
            </p>
            <p className="flex items-center gap-2">
              <span className="text-blue-600 font-bold">✓</span>
              인터넷 연결 없이도 앱을 사용할 수 있습니다
            </p>
            <p className="flex items-center gap-2">
              <span className="text-blue-600 font-bold">✓</span>
              다른 서버로 데이터가 전송되지 않습니다
            </p>
          </div>
        </Card>

        <Card className="p-8">
          <h2 className="text-xl font-bold mb-4">데이터 관리</h2>
          <p className="text-gray-600 mb-6">
            주의: 이 작업은 되돌릴 수 없습니다. 모든 지인 정보와 연락 기록이 삭제됩니다.
          </p>

          <Dialog>
            <Button variant="destructive">모든 데이터 초기화</Button>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>정말로 모든 데이터를 삭제하시겠습니까?</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <p className="text-gray-700">
                  이 작업은 되돌릴 수 없습니다. 모든 지인 정보와 연락 기록이 영구적으로 삭제됩니다.
                </p>
                <div className="flex gap-3">
                  <Button variant="outline" className="flex-1" onClick={() => {}}>
                    취소
                  </Button>
                  <Button
                    variant="destructive"
                    onClick={handleResetData}
                    disabled={isResetting}
                    className="flex-1"
                  >
                    {isResetting ? '초기화 중...' : '삭제'}
                  </Button>
                </div>
              </div>
              {resetSuccess && (
                <div className="text-green-600 font-semibold">
                  데이터가 초기화되었습니다.
                </div>
              )}
            </DialogContent>
          </Dialog>
        </Card>
      </div>
    </main>
  )
}
