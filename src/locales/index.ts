import { createI18n, type LocaleMessageValue } from 'vue-i18n'
import { getBrowserLang } from '@/utils'

import id from './id.json'
import en from './en.json'

type NexProMessageDictionary = Record<string, LocaleMessageValue>
type NexProSchema = {
  message: NexProMessageDictionary
}

const i18n = createI18n<NexProSchema, 'id' | 'en', false>({
  legacy: false,
  locale: getBrowserLang() as 'id' | 'en',
  messages: {
    id: id as NexProMessageDictionary,
    en: en as NexProMessageDictionary,
  },
})

const { availableLocales, t } = i18n.global

export const localeMapping = {
  id: 'Bahasa Indonesia',
  en: 'English',
} as const

for (const locale of availableLocales) {
  if (!localeMapping[locale as keyof typeof localeMapping]) {
    // oxlint-disable-next-line no-console
    console.warn(t(`error.localeNotSupported`, { locale }))
  }
}

export default i18n
