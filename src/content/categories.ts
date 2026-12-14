import type { Category, Purpose } from './types'

/**
 * The top level of the catalog: what a reader uses the material for.
 * To place new material, ask what the reader is trying to do with it, not which
 * technology it covers.
 */
export const purposes: Purpose[] = [
  {
    id: 'setup-tools',
    title: { en: 'Setup & Tools', km: 'ការដំឡើង និងឧបករណ៍' },
    description: {
      en: 'Install, configure and look things up while you work.',
      km: 'ដំឡើង កំណត់ និងរកមើលព័ត៌មានពេលអ្នកកំពុងធ្វើការ។',
    },
    order: 0,
  },
  {
    id: 'design-assets',
    title: { en: 'Design Assets', km: 'ធនធានរចនា' },
    description: {
      en: 'Icons, animation, UI kits and design guidance to use in an interface.',
      km: 'Icons, animation, UI kits និងការណែនាំផ្នែករចនា សម្រាប់ប្រើក្នុង interface។',
    },
    order: 1,
  },
  {
    id: 'app-development',
    title: { en: 'App Development', km: 'ការអភិវឌ្ឍកម្មវិធី' },
    description: {
      en: 'Task guides for building a feature into an app.',
      km: 'មគ្គុទ្ទេសក៍តាមកិច្ចការ សម្រាប់បង្កើតមុខងារក្នុងកម្មវិធី។',
    },
    order: 2,
  },
  {
    id: 'lessons',
    title: { en: 'Lessons', km: 'មេរៀន' },
    description: {
      en: 'Courses to read in order, from the first step to advanced topics.',
      km: 'វគ្គសិក្សាដែលអានតាមលំដាប់ ពីជំហានដំបូងរហូតដល់ប្រធានបទកម្រិតខ្ពស់។',
    },
    order: 3,
  },
]

/** Document categories, each belonging to one purpose. */
export const categories: Category[] = [
  {
    id: 'gennal',
    purposeId: 'setup-tools',
    title: { en: 'GenNal', km: 'GenNal' },
    order: 0,
  },
  {
    id: 'system-utilities',
    purposeId: 'setup-tools',
    title: { en: 'System Utilities', km: 'ឧបករណ៍ប្រព័ន្ធ' },
    order: 1,
  },
  {
    id: 'development-tools',
    purposeId: 'setup-tools',
    title: { en: 'Development Tools', km: 'ឧបករណ៍អភិវឌ្ឍន៍' },
    order: 2,
  },
  {
    id: 'icons',
    purposeId: 'design-assets',
    title: { en: 'Icons', km: 'រូបតំណាង' },
    order: 3,
  },
  {
    id: 'animation',
    purposeId: 'design-assets',
    title: { en: 'Animation & Motion', km: 'Animation និងចលនា' },
    order: 4,
  },
  {
    id: 'ui-components',
    purposeId: 'design-assets',
    title: { en: 'UI Components & Effects', km: 'UI Components និង Effects' },
    order: 5,
  },
  {
    id: 'design-guidance',
    purposeId: 'design-assets',
    title: { en: 'Design Tools & Guidance', km: 'ឧបករណ៍រចនា និងការណែនាំ' },
    order: 6,
  },
  {
    id: 'flutter-development',
    purposeId: 'app-development',
    title: { en: 'Flutter Development', km: 'ការអភិវឌ្ឍ Flutter' },
    order: 7,
  },
  {
    id: 'foundations',
    purposeId: 'lessons',
    title: { en: 'Foundations', km: 'មូលដ្ឋានគ្រឹះ' },
    order: 8,
  },
  {
    id: 'git-tutorial',
    purposeId: 'lessons',
    title: { en: 'Git Tutorial', km: 'មេរៀន Git' },
    order: 9,
  },
  {
    id: 'git-github',
    purposeId: 'lessons',
    title: { en: 'Git and GitHub', km: 'Git និង GitHub' },
    order: 10,
  },
  {
    id: 'git-contribute',
    purposeId: 'lessons',
    title: { en: 'Git Contribute', km: 'ចូលរួមចំណែកជាមួយ Git' },
    order: 11,
  },
  {
    id: 'git-undo',
    purposeId: 'lessons',
    title: { en: 'Git Undo', km: 'ការត្រឡប់វិញក្នុង Git' },
    order: 12,
  },
  {
    id: 'git-advanced',
    purposeId: 'lessons',
    title: { en: 'Git Advanced', km: 'Git កម្រិតខ្ពស់' },
    order: 13,
  },
  {
    id: 'spring-boot',
    purposeId: 'lessons',
    title: { en: 'Spring Boot', km: 'Spring Boot' },
    order: 14,
  },
  {
    id: 'ddos-defense',
    purposeId: 'lessons',
    title: { en: 'Cybersecurity: DDoS', km: 'សន្តិសុខអ៊ីនធឺណិត៖ DDoS' },
    order: 17,
  },
  {
    id: 'security-essentials',
    purposeId: 'lessons',
    title: { en: 'Cybersecurity: Essentials', km: 'សន្តិសុខអ៊ីនធឺណិត៖ មូលដ្ឋាន' },
    order: 18,
  },
  {
    id: 'security-advanced',
    purposeId: 'lessons',
    title: {
      en: 'Cybersecurity: Beyond the Basics',
      km: 'សន្តិសុខអ៊ីនធឺណិត៖ លើសពីមូលដ្ឋាន',
    },
    order: 19,
  },
  {
    id: 'security-foundations',
    purposeId: 'lessons',
    title: { en: 'Cybersecurity: Foundations', km: 'សន្តិសុខអ៊ីនធឺណិត៖ គោលគំនិតគ្រឹះ' },
    order: 15,
  },
  {
    id: 'network-security',
    purposeId: 'lessons',
    title: { en: 'Network Security', km: 'សុវត្ថិភាពបណ្តាញ' },
    order: 16,
  },
  {
    id: 'security-operations',
    purposeId: 'lessons',
    title: { en: 'Security Operations', km: 'ប្រតិបត្តិការសុវត្ថិភាព' },
    order: 20,
  },
  {
    id: 'security-everyone',
    purposeId: 'lessons',
    title: { en: 'Security for Everyone', km: 'សុវត្ថិភាពសម្រាប់គ្រប់គ្នា' },
    order: 21,
  },
  {
    id: 'nodejs',
    purposeId: 'lessons',
    title: { en: 'Node.js', km: 'Node.js' },
    order: 14.5,
  },
]
