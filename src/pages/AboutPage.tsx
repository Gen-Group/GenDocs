import { Link } from 'react-router-dom'
import { docsByPurpose } from '../content'
import { pick, useLang } from '../i18n'

const external = { target: '_blank', rel: 'noopener noreferrer' } as const

export default function AboutPage() {
  const { lang } = useLang()
  const groups = docsByPurpose()
  const categories = groups.flatMap((group) => group.categories)
  const docCount = categories.reduce(
    (total, group) => total + group.docs.length,
    0,
  )

  const purposeList = (
    <ul>
      {groups.map(({ purpose }) => (
        <li key={purpose.id}>
          <strong>{pick(purpose.title, lang)}:</strong>{' '}
          {pick(purpose.description, lang)}
        </li>
      ))}
    </ul>
  )

  return (
    <article className="page-narrow">
      <p className="doc__cat">GenDocs</p>
      {lang === 'km' ? (
        <>
          <h1 className="doc__title">អំពី GenDocs</h1>
          <div className="doc__body">
            <p className="doc__lede">
              GenDocs គឺជាបណ្ណាល័យមគ្គុទេសក៍ជាក់ស្តែងសម្រាប់ GenNal ឧបករណ៍អភិវឌ្ឍន៍
              ការរចនាចំណុចប្រទាក់ និងការដំឡើងប្រព័ន្ធ។
            </p>
            <h2>អ្វីដែលអ្នកនឹងរកឃើញ</h2>
            <p>
              បណ្ណាល័យនេះមានឯកសារ {docCount} ក្នុង {categories.length} ប្រភេទ
              ដែលរៀបចំតាមគោលបំណងនៃការប្រើប្រាស់៖
            </p>
            {purposeList}
            <p>
              <Link to="/docs">មើលឯកសារទាំងអស់</Link>
            </p>
            <h2>ភាសា</h2>
            <p>
              ចំណុចប្រទាក់ និងឯកសារមានជាភាសាអង់គ្លេស និងខ្មែរ។ ប្តូរភាសានៅផ្នែកខាងលើ
              ហើយជម្រើសរបស់អ្នកត្រូវបានចងចាំនៅលើឧបករណ៍នេះ។ កូដ, URLs និងឈ្មោះ libraries
              នៅដដែលក្នុងភាសាទាំងពីរ។
            </p>
            <h2>GenNal</h2>
            <p>
              GenNal គឺជាកម្មវិធី desktop សម្រាប់ដំណើរការ Codex, Claude, Gemini និង
              command-line agents ផ្សេងៗក្នុង local workspace តែមួយ។ មើល{' '}
              <Link to="/docs/install-gennal">ដំឡើង GenNal</Link> ដើម្បីចាប់ផ្តើម ឬចូលទៅ{' '}
              <a href="https://gen-nal.onrender.com/" {...external}>
                គេហទំព័រ GenNal
              </a>
              ។
            </p>
            <h2>អ្នកបង្កើត</h2>
            <p>
              GenDocs អភិវឌ្ឍដោយ{' '}
              <a href="https://github.com/chydevit" {...external}>
                Chy Devit
              </a>{' '}
              ហើយបង្កើតឡើងដោយប្រើ React, Vite និង TypeScript។ កូដប្រភពមាននៅលើ{' '}
              <a href="https://github.com/Gen-Group/GenDocs" {...external}>
                GitHub
              </a>
              ។
            </p>
          </div>
        </>
      ) : (
        <>
          <h1 className="doc__title">About GenDocs</h1>
          <div className="doc__body">
            <p className="doc__lede">
              GenDocs is a library of practical guides for GenNal, development
              tools, interface design and system setup.
            </p>
            <h2>What you will find</h2>
            <p>
              The library has {docCount} documents in {categories.length}{' '}
              categories, organised by what you use them for:
            </p>
            {purposeList}
            <p>
              <Link to="/docs">Browse all documents</Link>
            </p>
            <h2>Languages</h2>
            <p>
              The interface and documents are available in English and Khmer.
              Switch language in the header, and your choice is remembered on
              this device. Code, URLs and library names stay the same in both
              languages.
            </p>
            <h2>GenNal</h2>
            <p>
              GenNal is a desktop cockpit for running Codex, Claude, Gemini and
              custom command-line agents in one local workspace. See{' '}
              <Link to="/docs/install-gennal">Install GenNal</Link> to get
              started, or visit the{' '}
              <a href="https://gen-nal.onrender.com/" {...external}>
                GenNal website
              </a>
              .
            </p>
            <h2>Who makes it</h2>
            <p>
              GenDocs is developed by{' '}
              <a href="https://github.com/chydevit" {...external}>
                Chy Devit
              </a>{' '}
              and built with React, Vite and TypeScript. The source code is on{' '}
              <a href="https://github.com/Gen-Group/GenDocs" {...external}>
                GitHub
              </a>
              .
            </p>
          </div>
        </>
      )}
    </article>
  )
}
