import { addDays, dayLabel, type Day } from '@/lib/booking'

/** 오늘, 내일, 12월 28일 (월) */
export const dayWord = (day: Day, today: Day): string => (day === today ? '오늘' : day === addDays(today, 1) ? '내일' : dayLabel(day))
