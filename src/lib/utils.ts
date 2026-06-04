import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function getRelationshipTypeLabel(type: string): string {
  const labels: Record<string, string> = {
    family: '가족',
    friend: '친구',
    colleague: '동료',
    mentor: '멘토',
  }
  return labels[type] || type
}

export function getMethodLabel(method: string): string {
  const labels: Record<string, string> = {
    text: '문자',
    call: '전화',
    visit: '직접 만남',
    other: '기타',
  }
  return labels[method] || method
}

export function getHealthStatus(percentage: number): {
  status: 'healthy' | 'warning' | 'critical'
  label: string
  color: string
} {
  if (percentage > 100) {
    return {
      status: 'critical',
      label: '침묵 경고',
      color: 'bg-red-100 text-red-800',
    }
  } else if (percentage > 70) {
    return {
      status: 'warning',
      label: '주의',
      color: 'bg-yellow-100 text-yellow-800',
    }
  } else {
    return {
      status: 'healthy',
      label: '건강',
      color: 'bg-green-100 text-green-800',
    }
  }
}

export function formatDate(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date
  return d.toLocaleDateString('ko-KR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

export function formatDateShort(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date
  const today = new Date()
  const yesterday = new Date(today)
  yesterday.setDate(yesterday.getDate() - 1)

  if (d.toDateString() === today.toDateString()) {
    return '오늘'
  } else if (d.toDateString() === yesterday.toDateString()) {
    return '어제'
  }

  return d.toLocaleDateString('ko-KR', {
    month: 'short',
    day: 'numeric',
  })
}

export function getDaysSince(date: Date | string): number {
  const d = typeof date === 'string' ? new Date(date) : date
  const today = new Date()
  const diffTime = Math.abs(today.getTime() - d.getTime())
  return Math.floor(diffTime / (1000 * 60 * 60 * 24))
}
