const TIME_ZONE = 'Asia/Jakarta'

const parseDate = (value?: string | Date | null): Date | null => {
  if (!value) {
    return null
  }

  const date = value instanceof Date ? value : new Date(value)

  return Number.isNaN(date.getTime()) ? null : date
}

export const getDateWIB = (value?: string | Date | null): string => {
  const date = parseDate(value)
  if (!date) {
    return ''
  }

  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date)

  const getPart = (type: string) => parts.find(part => part.type === type)?.value ?? ''

  return `${getPart('year')}-${getPart('month')}-${getPart('day')}`
}

export const formatDateWIB = (value?: string | Date | null): string => {
  const date = parseDate(value)
  if (!date) {
    return '-'
  }

  return new Intl.DateTimeFormat('id-ID', {
    timeZone: TIME_ZONE,
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  }).format(date)
}

export const isDateInRangeWIB = (
  value: string | Date | null | undefined,
  startDate: string,
  endDate: string
): boolean => {
  if (!startDate || !endDate) {
    return true
  }

  const transactionDate = getDateWIB(value)
  if (!transactionDate) {
    return false
  }

  return transactionDate >= startDate && transactionDate <= endDate
}
