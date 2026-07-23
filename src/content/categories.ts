import type { Category } from './types'

/** Document categories. Add more categories here as the catalog grows. */
export const categories: Category[] = [
  {
    id: 'gennal',
    title: { en: 'GenNal', km: 'GenNal' },
    order: 0,
  },
  {
    id: 'flutter-icons',
    title: { en: 'Flutter Animated Icons', km: 'រូបតំណាងចលនា Flutter' },
    order: 1,
  },
  {
    id: 'flutter-development',
    title: { en: 'Flutter Development', km: 'ការអភិវឌ្ឍ Flutter' },
    order: 2,
  },
  {
    id: 'react-design',
    title: { en: 'React & Design Tools', km: 'ឧបករណ៍ React និងរចនា' },
    order: 3,
  },
  {
    id: 'development-tools',
    title: { en: 'Development Tools', km: 'ឧបករណ៍អភិវឌ្ឍន៍' },
    order: 4,
  },
  {
    id: 'system-utilities',
    title: { en: 'System Utilities', km: 'ឧបករណ៍ប្រព័ន្ធ' },
    order: 5,
  },
]
