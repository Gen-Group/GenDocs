import { Link } from 'react-router-dom'
import type { Doc } from '../types'
import { Ext, SPRING_BOOT_VERSION } from './shared'

const STARTUP_FLOW = `java -jar bookstore.jar
  |
  |- SpringApplication.run(...)
  |- Prepare the Environment: properties, environment variables, arguments, profiles
  |- Create the ApplicationContext
  |- Scan your packages for @Component, @Service, @Repository, @RestController, @Configuration
  |- Evaluate auto-configuration conditions, skipping anything you defined yourself
  |- Create the beans and inject their dependencies
  |- Start the embedded web server (Tomcat, port 8080 by default)
  |- Liveness state becomes CORRECT
  |- Run ApplicationRunner and CommandLineRunner beans
  '- Readiness state becomes ACCEPTING_TRAFFIC`

const REQUEST_FLOW = `HTTP request
  -> Tomcat                the embedded web server
  -> Filters               security, logging, CORS
  -> DispatcherServlet     Spring MVC's front controller; finds the handler
  -> @RestController       arguments are bound from the request and validated
  -> @Service              business rules, @Transactional
  -> Repository            Spring Data JPA -> Hibernate -> HikariCP -> database
<- Jackson turns the return value into the JSON response`

const DOCS = 'https://docs.spring.io/spring-boot'

const references = [
  { href: `${DOCS}/`, en: 'Spring Boot documentation', km: 'ឯកសារ Spring Boot' },
  { href: `${DOCS}/system-requirements.html`, en: 'System requirements', km: 'តម្រូវការប្រព័ន្ធ' },
  { href: `${DOCS}/installing.html`, en: 'Installing Spring Boot', km: 'ការដំឡើង Spring Boot' },
  { href: `${DOCS}/upgrading.html`, en: 'Upgrading Spring Boot', km: 'ការ Upgrade Spring Boot' },
  { href: `${DOCS}/tutorial/first-application/index.html`, en: 'Your first application', km: 'កម្មវិធីដំបូងរបស់អ្នក' },
  { href: `${DOCS}/reference/index.html`, en: 'Reference', km: 'Reference' },
  { href: `${DOCS}/how-to/index.html`, en: 'How-to guides', km: 'មគ្គុទ្ទេសក៍ How-to' },
  { href: `${DOCS}/appendix/application-properties/index.html`, en: 'Common application properties', km: 'Application properties ទូទៅ' },
  { href: `${DOCS}/appendix/dependency-versions/index.html`, en: 'Dependency versions', km: 'Versions របស់ dependencies' },
  { href: 'https://start.spring.io/', en: 'Spring Initializr', km: 'Spring Initializr' },
  { href: 'https://spring.io/guides', en: 'Spring guides', km: 'មគ្គុទ្ទេសក៍ Spring' },
  { href: 'https://spring.io/projects/spring-boot', en: 'Project page and support dates', km: 'ទំព័រ project និងកាលបរិច្ឆេទគាំទ្រ' },
]

export const guideDoc: Doc = {
  id: 'doc-spring-boot-guide',
  slug: 'spring-boot-docs',
  title: {
    en: 'Spring Boot Documentation Guide',
    km: 'មគ្គុទ្ទេសក៍ឯកសារ Spring Boot',
  },
  categoryId: 'spring-boot',
  body: {
    en: (
      <>
        <p className="doc__lede">
          <Ext href={`${DOCS}/`}>docs.spring.io/spring-boot</Ext> is the
          official manual for Spring Boot, the framework that gets a
          production-ready Spring application running with almost no setup. It
          picks library versions that work together, configures them based on
          what it finds on your classpath, and packages everything into one
          executable jar with its own web server. The manual is large and
          assumes you know where to look. This page maps it, explains the ideas
          everything else depends on, and points to the rest of this series,
          which works through every major area using one small application.
        </p>

        <div className="doc__note">
          Spring Boot does not replace the Spring Framework; it sits on top of
          it. The Framework provides dependency injection, Spring MVC and
          transactions. Boot adds defaults, version management, an embedded
          server and production features. That split tells you where to look:
          how <code>@Transactional</code> or <code>@GetMapping</code> behaves is
          documented by the Framework, while starters, properties and
          auto-configuration are documented by Boot.
        </div>

        <p>
          Every page in this series targets Spring Boot{' '}
          <strong>{SPRING_BOOT_VERSION}</strong>, the current stable release in
          November 2026. Spring Boot 4 renamed many starters and packages, so
          older tutorials often fail to compile as written. See{' '}
          <Link to="/docs/spring-boot-upgrading">
            Upgrading and Troubleshooting
          </Link>{' '}
          if you are coming from 3.x.
        </p>

        <h2>1. What Spring Boot adds</h2>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Addition</th>
                <th>What it does</th>
                <th>What you would do without it</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Starters</td>
                <td>
                  One dependency brings in everything a technology needs, at
                  versions tested together.
                </td>
                <td>Choose and align dozens of library versions by hand.</td>
              </tr>
              <tr>
                <td>Auto-configuration</td>
                <td>
                  Creates beans from what is on the classpath and in your
                  properties, and steps aside when you define your own.
                </td>
                <td>
                  Write configuration for the database pool, JSON, the web layer
                  and so on.
                </td>
              </tr>
              <tr>
                <td>Embedded server</td>
                <td>
                  Tomcat or Jetty runs inside your application, so{' '}
                  <code>java -jar</code> is all you need.
                </td>
                <td>Install a server and deploy a WAR file to it.</td>
              </tr>
              <tr>
                <td>Externalized configuration</td>
                <td>
                  The same jar runs everywhere; properties, environment
                  variables and arguments change its behaviour.
                </td>
                <td>Rebuild, or write your own configuration loading.</td>
              </tr>
              <tr>
                <td>Production features</td>
                <td>
                  Actuator provides health checks, metrics and tracing with
                  little or no code.
                </td>
                <td>Build and maintain these endpoints yourself.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          Boot generates no code and needs no XML. Everything it configures is
          ordinary Spring configuration that you can inspect and override.
        </p>

        <h2>2. How the site is organised</h2>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Section</th>
                <th>What is there</th>
                <th>Read it when</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Overview, Documentation, Community</td>
                <td>What Boot is, how the documentation is laid out, where to ask for help</td>
                <td>You are new to the project</td>
              </tr>
              <tr>
                <td>System Requirements</td>
                <td>Supported Java, Maven, Gradle, servlet container and GraalVM versions</td>
                <td>You choose a version or upgrade</td>
              </tr>
              <tr>
                <td>Installing Spring Boot</td>
                <td>Setting up Java and a build tool, and installing the CLI</td>
                <td>You set up a new machine</td>
              </tr>
              <tr>
                <td>Upgrading Spring Boot</td>
                <td>Upgrade steps and links to release notes and migration guides</td>
                <td>You move to a new version</td>
              </tr>
              <tr>
                <td>Tutorials</td>
                <td>Developing your first application from an empty folder</td>
                <td>You want to see how the parts fit together</td>
              </tr>
              <tr>
                <td>Reference</td>
                <td>Ten parts that explain each feature in depth</td>
                <td>You need to understand a feature</td>
              </tr>
              <tr>
                <td>How-to Guides</td>
                <td>Short answers to &ldquo;how do I&rdquo; questions, grouped by topic</td>
                <td>You know the goal and want the steps</td>
              </tr>
              <tr>
                <td>Build Tool Plugins</td>
                <td>Maven and Gradle plugin goals and tasks, and how to configure them</td>
                <td>You change how the project builds or packages</td>
              </tr>
              <tr>
                <td>Spring Boot CLI</td>
                <td>The <code>spring</code> command for creating projects and encoding passwords</td>
                <td>You prefer to generate projects from a terminal</td>
              </tr>
              <tr>
                <td>REST APIs, Java APIs, Kotlin APIs</td>
                <td>The Actuator HTTP API, plus Javadoc and KDoc</td>
                <td>You need an exact response format or method signature</td>
              </tr>
              <tr>
                <td>Specifications</td>
                <td>The configuration metadata format and the executable jar format</td>
                <td>You write a starter or build tooling</td>
              </tr>
              <tr>
                <td>Appendix</td>
                <td>
                  Every common application property, auto-configuration class,
                  test auto-configuration annotation and managed dependency
                  version
                </td>
                <td>You need an exact property name or version</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          The version switcher at the top of each page moves between releases,
          and each release has its own URL, such as{' '}
          <code>docs.spring.io/spring-boot/4.1.2/</code>. A URL with no version
          always shows the latest stable release, so check the switcher when a
          page disagrees with the code in front of you.
        </p>
        <p>
          The <Ext href="https://spring.io/guides">Spring guides</Ext> are
          separate from this manual: short, task-focused walkthroughs that each
          produce one working application. Use them to get a feature running,
          and the Reference to understand it.
        </p>

        <h2>3. Where each topic is covered</h2>
        <p>
          The Reference has ten parts. This series follows the same areas and
          adds the how-to material that goes with each one.
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Official Reference part</th>
                <th>Contents</th>
                <th>Page in this series</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Developing with Spring Boot</td>
                <td>Build systems, code structure, beans, running, DevTools</td>
                <td>
                  <Link to="/docs/spring-boot-getting-started">Getting Started</Link>
                </td>
              </tr>
              <tr>
                <td>Core Features: configuration</td>
                <td>Externalized configuration, profiles</td>
                <td>
                  <Link to="/docs/spring-boot-configuration">Configuration and Profiles</Link>
                </td>
              </tr>
              <tr>
                <td>Core Features: the rest</td>
                <td>SpringApplication, logging, JSON, tasks and scheduling, AOP, i18n, SSL</td>
                <td>
                  <Link to="/docs/spring-boot-core-features">Core Features</Link>
                </td>
              </tr>
              <tr>
                <td>Web</td>
                <td>Spring MVC, WebFlux, embedded servers, graceful shutdown</td>
                <td>
                  <Link to="/docs/spring-boot-web">Web Applications and REST APIs</Link>
                </td>
              </tr>
              <tr>
                <td>Data</td>
                <td>SQL databases, JPA, migrations, NoSQL</td>
                <td>
                  <Link to="/docs/spring-boot-data">Data Access</Link>
                </td>
              </tr>
              <tr>
                <td>IO, Messaging</td>
                <td>REST clients, caching, email, Kafka, RabbitMQ, batch, gRPC</td>
                <td>
                  <Link to="/docs/spring-boot-integration">HTTP Clients, Caching and Messaging</Link>
                </td>
              </tr>
              <tr>
                <td>Web and Security</td>
                <td>Default security, filter chains, OAuth2, SAML</td>
                <td>
                  <Link to="/docs/spring-boot-security">Security</Link>
                </td>
              </tr>
              <tr>
                <td>Testing</td>
                <td>Test slices, MockMvc, Testcontainers, test utilities</td>
                <td>
                  <Link to="/docs/spring-boot-testing">Testing</Link>
                </td>
              </tr>
              <tr>
                <td>Production-ready Features</td>
                <td>Actuator endpoints, health, metrics, tracing, logging levels</td>
                <td>
                  <Link to="/docs/spring-boot-production">Production</Link>
                </td>
              </tr>
              <tr>
                <td>Packaging</td>
                <td>Executable jars, container images, AOT cache, native images</td>
                <td>
                  <Link to="/docs/spring-boot-packaging">Packaging and Deployment</Link>
                </td>
              </tr>
              <tr>
                <td>Upgrading, release notes</td>
                <td>Moving between versions, common errors and their fixes</td>
                <td>
                  <Link to="/docs/spring-boot-upgrading">Upgrading and Troubleshooting</Link>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          New to Spring? Read the series in order. Otherwise, jump to the page
          you need; each one lists its own official references at the end.
        </p>

        <h2>4. Versions and requirements</h2>
        <p>Spring Boot {SPRING_BOOT_VERSION} needs the following:</p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Requirement</th>
                <th>Version</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Java</td>
                <td>17 or later, compatible up to and including 27</td>
              </tr>
              <tr>
                <td>Spring Framework</td>
                <td>7.0.10 or later</td>
              </tr>
              <tr>
                <td>Maven</td>
                <td>3.6.3 or later</td>
              </tr>
              <tr>
                <td>Gradle</td>
                <td>8.14 or later in the 8.x line, or 9.x</td>
              </tr>
              <tr>
                <td>Kotlin, if you use it</td>
                <td>2.2 or later</td>
              </tr>
              <tr>
                <td>Embedded servers</td>
                <td>Tomcat 11.0 or Jetty 12.1, both on Servlet 6.1</td>
              </tr>
              <tr>
                <td>GraalVM, for native images</td>
                <td>25 or later</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          Java 17 is the minimum, but Java 25 is the newest long-term support
          release and is the version this series uses. Undertow is no longer
          supported; it was removed in Spring Boot 4.0.
        </p>
        <h3>Support dates</h3>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Release line</th>
                <th>First released</th>
                <th>Open-source support ends</th>
                <th>Commercial support ends</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>4.2</td>
                <td>Planned for November 2026; in release candidate</td>
                <td>31 December 2027</td>
                <td>31 December 2028</td>
              </tr>
              <tr>
                <td>4.1</td>
                <td>June 2026</td>
                <td>31 July 2027</td>
                <td>31 July 2028</td>
              </tr>
              <tr>
                <td>4.0</td>
                <td>November 2025</td>
                <td>31 December 2026</td>
                <td>31 December 2027</td>
              </tr>
              <tr>
                <td>3.5</td>
                <td>May 2025</td>
                <td>Ended 30 June 2026</td>
                <td>30 June 2032</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          Dates come from the{' '}
          <Ext href="https://spring.io/projects/spring-boot">project page</Ext>,
          which is the place to check for current values. A new minor version
          arrives about every six months. Start new projects on the latest
          stable release. If you are on 3.x, free security fixes have already
          stopped, so plan the move to 4.x.
        </p>

        <h2>5. Core concepts</h2>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Term</th>
                <th>Meaning</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Bean</td>
                <td>
                  An object created and managed by Spring, and supplied to other
                  objects that need it.
                </td>
              </tr>
              <tr>
                <td>ApplicationContext</td>
                <td>
                  The container that holds the beans. It creates them, wires them
                  together and closes them at shutdown.
                </td>
              </tr>
              <tr>
                <td>Dependency injection</td>
                <td>
                  A class declares what it needs, usually as constructor
                  parameters, and Spring passes it in. The class never calls{' '}
                  <code>new</code> on its collaborators, which makes it easy to
                  test.
                </td>
              </tr>
              <tr>
                <td>Starter</td>
                <td>
                  A dependency that groups everything for one technology, such as{' '}
                  <code>spring-boot-starter-webmvc</code>. Each has a test
                  counterpart, such as <code>spring-boot-starter-webmvc-test</code>.
                </td>
              </tr>
              <tr>
                <td>Auto-configuration</td>
                <td>
                  Configuration classes that Boot applies when their conditions
                  match. Most back off when you define a bean of the same type.
                </td>
              </tr>
              <tr>
                <td><code>@SpringBootApplication</code></td>
                <td>
                  The annotation on your main class. It turns on
                  auto-configuration and scans its own package and every package
                  below it for your classes.
                </td>
              </tr>
              <tr>
                <td>Environment</td>
                <td>
                  The merged view of all configuration: files, environment
                  variables, system properties and command-line arguments.
                </td>
              </tr>
              <tr>
                <td>Profile</td>
                <td>
                  A named set of configuration and beans that you switch on for
                  one environment, such as <code>prod</code>.
                </td>
              </tr>
              <tr>
                <td>Actuator</td>
                <td>
                  The module that exposes health, metrics and other operational
                  information.
                </td>
              </tr>
              <tr>
                <td>BOM (bill of materials)</td>
                <td>
                  The list of dependency versions Boot manages. Because of it, you
                  leave <code>&lt;version&gt;</code> out of most dependencies.
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2>6. What happens when an application starts</h2>
        <pre>
          <code>{STARTUP_FLOW}</code>
        </pre>
        <p>
          Two consequences are worth remembering. Component scanning starts from
          the package of your main class, so a class in a sibling package is
          silently ignored. And auto-configuration is evaluated after your own
          beans are registered, which is how it knows to step aside when you
          have defined your own <code>DataSource</code>.
        </p>

        <h2>7. What happens during a request</h2>
        <pre>
          <code>{REQUEST_FLOW}</code>
        </pre>
        <p>
          Knowing this chain tells you where a problem lives. A 401 or 403 comes
          from a filter, before your code runs. A 400 usually comes from argument
          binding or validation, before your method body runs. A slow response
          is usually in the repository call, or in the connection pool waiting
          for a free connection.
        </p>

        <h2>8. Finding answers quickly</h2>
        <ul>
          <li>
            <strong>Exact property name:</strong> search the{' '}
            <Ext href={`${DOCS}/appendix/application-properties/index.html`}>
              application properties appendix
            </Ext>
            , or let your IDE complete it from the configuration metadata.
          </li>
          <li>
            <strong>Which version of a library is in use:</strong> the{' '}
            <Ext href={`${DOCS}/appendix/dependency-versions/index.html`}>
              dependency versions appendix
            </Ext>
            , or <code>./mvnw dependency:tree</code> in your own project.
          </li>
          <li>
            <strong>Why something did or did not configure itself:</strong> start
            with <code>--debug</code> to print the condition evaluation report.
          </li>
          <li>
            <strong>What a running application actually uses:</strong> the
            Actuator <code>env</code>, <code>configprops</code>,{' '}
            <code>beans</code> and <code>conditions</code> endpoints.
          </li>
          <li>
            <strong>A class or property that has moved:</strong> the{' '}
            <Ext href="https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.0-Migration-Guide">
              4.0 migration guide
            </Ext>{' '}
            and the release notes for your version.
          </li>
        </ul>

        <div className="doc__refs">
          <h2>Official references</h2>
          <ul>
            {references.map((item) => (
              <li key={item.href}>
                <Ext href={item.href}>{item.en}</Ext>
              </li>
            ))}
          </ul>
        </div>
      </>
    ),
    km: (
      <>
        <p className="doc__lede">
          <Ext href={`${DOCS}/`}>docs.spring.io/spring-boot</Ext> គឺជាសៀវភៅណែនាំផ្លូវការរបស់
          Spring Boot ដែលជា framework ធ្វើឱ្យ application Spring ដែលរួចរាល់សម្រាប់ production
          ដំណើរការបានដោយស្ទើរតែមិនចាំបាច់រៀបចំអ្វី។ វាជ្រើស versions របស់ libraries
          ដែលធ្វើការជាមួយគ្នាបាន កំណត់រចនាសម្ព័ន្ធពួកវាតាមអ្វីដែលវារកឃើញនៅលើ classpath
          របស់អ្នក ហើយវេចខ្ចប់អ្វីៗទាំងអស់ទៅក្នុង jar ដែលដំណើរការបានតែមួយ ជាមួយ web server
          ផ្ទាល់ខ្លួន។ សៀវភៅណែនាំនេះធំ ហើយសន្មតថាអ្នកដឹងថាត្រូវរកនៅទីណា។ ទំព័រនេះគូរផែនទីវា
          ពន្យល់គំនិតដែលអ្វីៗផ្សេងទៀតពឹងផ្អែកលើ ហើយចង្អុលទៅផ្នែកផ្សេងទៀតនៃស៊េរីនេះ
          ដែលដើរកាត់គ្រប់ផ្នែកសំខាន់ៗដោយប្រើ application តូចមួយ។
        </p>

        <div className="doc__note">
          Spring Boot មិនជំនួស Spring Framework ទេ វាស្ថិតនៅពីលើវា។ Framework ផ្តល់
          dependency injection, Spring MVC និង transactions។ Boot បន្ថែមការកំណត់លំនាំដើម
          ការគ្រប់គ្រង version, embedded server និងមុខងារសម្រាប់ production។
          ការបែងចែកនេះប្រាប់អ្នកថាត្រូវរកនៅទីណា៖ របៀបដែល <code>@Transactional</code> ឬ{' '}
          <code>@GetMapping</code> ដំណើរការ មានក្នុងឯកសាររបស់ Framework ចំណែក starters,
          properties និង auto-configuration មានក្នុងឯកសាររបស់ Boot។
        </div>

        <p>
          គ្រប់ទំព័រក្នុងស៊េរីនេះសរសេរសម្រាប់ Spring Boot{' '}
          <strong>{SPRING_BOOT_VERSION}</strong> ដែលជា release ស្ថិរភាពបច្ចុប្បន្ននៅខែវិច្ឆិកា
          ឆ្នាំ 2026។ Spring Boot 4 បានប្តូរឈ្មោះ starters និង packages ជាច្រើន ដូច្នេះមេរៀនចាស់ៗ
          ច្រើនតែ compile មិនជាប់ទេ បើចម្លងតាមដើម។ មើល{' '}
          <Link to="/docs/spring-boot-upgrading">
            ការ Upgrade និងការដោះស្រាយបញ្ហា
          </Link>{' '}
          បើអ្នកមកពី 3.x។
        </p>

        <h2>1. អ្វីដែល Spring Boot បន្ថែម</h2>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>អ្វីដែលបន្ថែម</th>
                <th>វាធ្វើអ្វី</th>
                <th>អ្វីដែលអ្នកត្រូវធ្វើបើគ្មានវា</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Starters</td>
                <td>
                  Dependency តែមួយនាំមកនូវអ្វីៗដែលបច្ចេកវិទ្យាមួយត្រូវការ ក្នុង versions
                  ដែលបានតេស្តជាមួយគ្នា។
                </td>
                <td>ជ្រើស និងផ្គូផ្គង versions របស់ libraries រាប់សិបដោយដៃ។</td>
              </tr>
              <tr>
                <td>Auto-configuration</td>
                <td>
                  បង្កើត beans ពីអ្វីដែលមាននៅលើ classpath និងក្នុង properties របស់អ្នក
                  ហើយដកខ្លួនចេញពេលអ្នកកំណត់ផ្ទាល់ខ្លួន។
                </td>
                <td>សរសេរការកំណត់សម្រាប់ database pool, JSON, ស្រទាប់ web ជាដើម។</td>
              </tr>
              <tr>
                <td>Embedded server</td>
                <td>
                  Tomcat ឬ Jetty ដំណើរការនៅខាងក្នុង application របស់អ្នក ដូច្នេះត្រូវការតែ{' '}
                  <code>java -jar</code> ប៉ុណ្ណោះ។
                </td>
                <td>ដំឡើង server មួយ ហើយ deploy ឯកសារ WAR ទៅវា។</td>
              </tr>
              <tr>
                <td>ការកំណត់ពីខាងក្រៅ</td>
                <td>
                  Jar តែមួយដំណើរការគ្រប់ទីកន្លែង; properties, អថេរ environment និង arguments
                  ផ្លាស់ប្តូរឥរិយាបថរបស់វា។
                </td>
                <td>Build ឡើងវិញ ឬសរសេរកូដផ្ទុកការកំណត់ដោយខ្លួនឯង។</td>
              </tr>
              <tr>
                <td>មុខងារសម្រាប់ production</td>
                <td>
                  Actuator ផ្តល់ health checks, metrics និង tracing ដោយប្រើកូដតិចតួច
                  ឬគ្មានកូដសោះ។
                </td>
                <td>បង្កើត និងថែទាំ endpoints ទាំងនេះដោយខ្លួនឯង។</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          Boot មិនបង្កើតកូដ ហើយមិនត្រូវការ XML ទេ។ អ្វីៗដែលវាកំណត់ គឺជាការកំណត់ Spring
          ធម្មតាដែលអ្នកអាចពិនិត្យមើល និងសរសេរជំនួសបាន។
        </p>

        <h2>2. របៀបរៀបចំគេហទំព័រ</h2>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>ផ្នែក</th>
                <th>មានអ្វីខ្លះ</th>
                <th>អានពេលណា</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Overview, Documentation, Community</td>
                <td>Boot ជាអ្វី ឯកសារត្រូវបានរៀបចំយ៉ាងដូចម្តេច និងកន្លែងសុំជំនួយ</td>
                <td>អ្នកទើបតែស្គាល់ project នេះ</td>
              </tr>
              <tr>
                <td>System Requirements</td>
                <td>Versions ដែលគាំទ្ររបស់ Java, Maven, Gradle, servlet container និង GraalVM</td>
                <td>អ្នកជ្រើស version ឬ upgrade</td>
              </tr>
              <tr>
                <td>Installing Spring Boot</td>
                <td>ការរៀបចំ Java និង build tool ព្រមទាំងការដំឡើង CLI</td>
                <td>អ្នករៀបចំម៉ាស៊ីនថ្មី</td>
              </tr>
              <tr>
                <td>Upgrading Spring Boot</td>
                <td>ជំហាន upgrade និង links ទៅ release notes និង migration guides</td>
                <td>អ្នកប្តូរទៅ version ថ្មី</td>
              </tr>
              <tr>
                <td>Tutorials</td>
                <td>ការបង្កើត application ដំបូងពីថតទទេ</td>
                <td>អ្នកចង់ឃើញថាផ្នែកនីមួយៗភ្ជាប់គ្នាយ៉ាងដូចម្តេច</td>
              </tr>
              <tr>
                <td>Reference</td>
                <td>ដប់ផ្នែកដែលពន្យល់មុខងារនីមួយៗឱ្យស៊ីជម្រៅ</td>
                <td>អ្នកត្រូវយល់ពីមុខងារមួយ</td>
              </tr>
              <tr>
                <td>How-to Guides</td>
                <td>ចម្លើយខ្លីៗចំពោះសំណួរ &ldquo;តើខ្ញុំធ្វើយ៉ាងដូចម្តេច&rdquo; ដែលដាក់ជាក្រុមតាមប្រធានបទ</td>
                <td>អ្នកដឹងគោលដៅ ហើយចង់បានជំហាន</td>
              </tr>
              <tr>
                <td>Build Tool Plugins</td>
                <td>Goals និង tasks របស់ plugin Maven និង Gradle ព្រមទាំងរបៀបកំណត់វា</td>
                <td>អ្នកផ្លាស់ប្តូររបៀបដែល project build ឬវេចខ្ចប់</td>
              </tr>
              <tr>
                <td>Spring Boot CLI</td>
                <td>Command <code>spring</code> សម្រាប់បង្កើត projects និង encode passwords</td>
                <td>អ្នកចូលចិត្តបង្កើត projects ពី terminal</td>
              </tr>
              <tr>
                <td>REST APIs, Java APIs, Kotlin APIs</td>
                <td>HTTP API របស់ Actuator បូកនឹង Javadoc និង KDoc</td>
                <td>អ្នកត្រូវការទម្រង់ response ឬ method signature ច្បាស់លាស់</td>
              </tr>
              <tr>
                <td>Specifications</td>
                <td>ទម្រង់ configuration metadata និងទម្រង់ executable jar</td>
                <td>អ្នកសរសេរ starter ឬឧបករណ៍ build</td>
              </tr>
              <tr>
                <td>Appendix</td>
                <td>
                  គ្រប់ application property ទូទៅ, auto-configuration class, annotation
                  សម្រាប់ test auto-configuration និង version របស់ dependency ដែលត្រូវបានគ្រប់គ្រង
                </td>
                <td>អ្នកត្រូវការឈ្មោះ property ឬ version ច្បាស់លាស់</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          ប៊ូតុងប្តូរ version នៅផ្នែកខាងលើនៃទំព័រនីមួយៗ ប្តូររវាង releases ហើយ release
          នីមួយៗមាន URL ផ្ទាល់ខ្លួន ដូចជា <code>docs.spring.io/spring-boot/4.1.2/</code>។
          URL ដែលគ្មាន version តែងតែបង្ហាញ release ស្ថិរភាពចុងក្រោយ
          ដូច្នេះត្រូវពិនិត្យប៊ូតុងនេះពេលទំព័រមួយមិនត្រូវនឹងកូដដែលអ្នកកំពុងមើល។
        </p>
        <p>
          <Ext href="https://spring.io/guides">មគ្គុទ្ទេសក៍ Spring</Ext> នៅដាច់ដោយឡែកពីសៀវភៅណែនាំនេះ៖
          ជាមេរៀនខ្លីៗផ្តោតលើកិច្ចការ ដែលនីមួយៗបង្កើតបាន application មួយដែលដំណើរការ។
          ប្រើវាដើម្បីធ្វើឱ្យមុខងារមួយដំណើរការ ហើយប្រើ Reference ដើម្បីយល់ពីវា។
        </p>

        <h2>3. ប្រធានបទនីមួយៗនៅទីណា</h2>
        <p>
          Reference មានដប់ផ្នែក។ ស៊េរីនេះដើរតាមផ្នែកដូចគ្នា ហើយបន្ថែមខ្លឹមសារ how-to
          ដែលទាក់ទងនឹងផ្នែកនីមួយៗ។
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>ផ្នែក Reference ផ្លូវការ</th>
                <th>ខ្លឹមសារ</th>
                <th>ទំព័រក្នុងស៊េរីនេះ</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Developing with Spring Boot</td>
                <td>Build systems, រចនាសម្ព័ន្ធកូដ, beans, ការដំណើរការ, DevTools</td>
                <td>
                  <Link to="/docs/spring-boot-getting-started">ចាប់ផ្តើមជាមួយ Spring Boot</Link>
                </td>
              </tr>
              <tr>
                <td>Core Features: ការកំណត់</td>
                <td>ការកំណត់ពីខាងក្រៅ, profiles</td>
                <td>
                  <Link to="/docs/spring-boot-configuration">ការកំណត់រចនាសម្ព័ន្ធ និង Profiles</Link>
                </td>
              </tr>
              <tr>
                <td>Core Features: ផ្នែកដែលនៅសល់</td>
                <td>SpringApplication, logging, JSON, tasks និង scheduling, AOP, i18n, SSL</td>
                <td>
                  <Link to="/docs/spring-boot-core-features">មុខងារស្នូល</Link>
                </td>
              </tr>
              <tr>
                <td>Web</td>
                <td>Spring MVC, WebFlux, embedded servers, graceful shutdown</td>
                <td>
                  <Link to="/docs/spring-boot-web">កម្មវិធី Web និង REST APIs</Link>
                </td>
              </tr>
              <tr>
                <td>Data</td>
                <td>SQL databases, JPA, migrations, NoSQL</td>
                <td>
                  <Link to="/docs/spring-boot-data">ការចូលប្រើទិន្នន័យ</Link>
                </td>
              </tr>
              <tr>
                <td>IO, Messaging</td>
                <td>REST clients, caching, email, Kafka, RabbitMQ, batch, gRPC</td>
                <td>
                  <Link to="/docs/spring-boot-integration">HTTP Clients, Caching និង Messaging</Link>
                </td>
              </tr>
              <tr>
                <td>Web និង Security</td>
                <td>សុវត្ថិភាពលំនាំដើម, filter chains, OAuth2, SAML</td>
                <td>
                  <Link to="/docs/spring-boot-security">សុវត្ថិភាព</Link>
                </td>
              </tr>
              <tr>
                <td>Testing</td>
                <td>Test slices, MockMvc, Testcontainers, test utilities</td>
                <td>
                  <Link to="/docs/spring-boot-testing">ការធ្វើតេស្ត</Link>
                </td>
              </tr>
              <tr>
                <td>Production-ready Features</td>
                <td>Actuator endpoints, health, metrics, tracing, កម្រិត logging</td>
                <td>
                  <Link to="/docs/spring-boot-production">Production</Link>
                </td>
              </tr>
              <tr>
                <td>Packaging</td>
                <td>Executable jars, container images, AOT cache, native images</td>
                <td>
                  <Link to="/docs/spring-boot-packaging">ការវេចខ្ចប់ និងការ Deploy</Link>
                </td>
              </tr>
              <tr>
                <td>Upgrading, release notes</td>
                <td>ការប្តូររវាង versions, កំហុសទូទៅ និងវិធីជួសជុល</td>
                <td>
                  <Link to="/docs/spring-boot-upgrading">ការ Upgrade និងការដោះស្រាយបញ្ហា</Link>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          ទើបតែស្គាល់ Spring? សូមអានស៊េរីនេះតាមលំដាប់។ បើមិនដូច្នោះទេ លោតទៅទំព័រដែលអ្នកត្រូវការ;
          ទំព័រនីមួយៗរាយឯកសារយោងផ្លូវការរបស់ខ្លួននៅខាងចុង។
        </p>

        <h2>4. Versions និងតម្រូវការ</h2>
        <p>Spring Boot {SPRING_BOOT_VERSION} ត្រូវការអ្វីៗខាងក្រោម៖</p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>តម្រូវការ</th>
                <th>Version</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Java</td>
                <td>17 ឬថ្មីជាងនេះ អាចប្រើជាមួយគ្នាបានរហូតដល់ 27</td>
              </tr>
              <tr>
                <td>Spring Framework</td>
                <td>7.0.10 ឬថ្មីជាងនេះ</td>
              </tr>
              <tr>
                <td>Maven</td>
                <td>3.6.3 ឬថ្មីជាងនេះ</td>
              </tr>
              <tr>
                <td>Gradle</td>
                <td>8.14 ឬថ្មីជាងនេះក្នុងខ្សែ 8.x ឬ 9.x</td>
              </tr>
              <tr>
                <td>Kotlin បើអ្នកប្រើ</td>
                <td>2.2 ឬថ្មីជាងនេះ</td>
              </tr>
              <tr>
                <td>Embedded servers</td>
                <td>Tomcat 11.0 ឬ Jetty 12.1 ដែលទាំងពីរប្រើ Servlet 6.1</td>
              </tr>
              <tr>
                <td>GraalVM សម្រាប់ native images</td>
                <td>25 ឬថ្មីជាងនេះ</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          Java 17 ជាកម្រិតអប្បបរមា ប៉ុន្តែ Java 25 ជា release គាំទ្ររយៈពេលវែងថ្មីបំផុត
          ហើយជា version ដែលស៊េរីនេះប្រើ។ Undertow លែងត្រូវបានគាំទ្រហើយ
          វាត្រូវបានដកចេញនៅ Spring Boot 4.0។
        </p>
        <h3>កាលបរិច្ឆេទគាំទ្រ</h3>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>ខ្សែ release</th>
                <th>Release ដំបូង</th>
                <th>ការគាំទ្រ open-source ចប់</th>
                <th>ការគាំទ្រពាណិជ្ជកម្មចប់</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>4.2</td>
                <td>គ្រោងនៅខែវិច្ឆិកា ឆ្នាំ 2026; កំពុងជា release candidate</td>
                <td>31 ធ្នូ 2027</td>
                <td>31 ធ្នូ 2028</td>
              </tr>
              <tr>
                <td>4.1</td>
                <td>មិថុនា 2026</td>
                <td>31 កក្កដា 2027</td>
                <td>31 កក្កដា 2028</td>
              </tr>
              <tr>
                <td>4.0</td>
                <td>វិច្ឆិកា 2025</td>
                <td>31 ធ្នូ 2026</td>
                <td>31 ធ្នូ 2027</td>
              </tr>
              <tr>
                <td>3.5</td>
                <td>ឧសភា 2025</td>
                <td>បានចប់នៅ 30 មិថុនា 2026</td>
                <td>30 មិថុនា 2032</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          កាលបរិច្ឆេទទាំងនេះមកពី{' '}
          <Ext href="https://spring.io/projects/spring-boot">ទំព័រ project</Ext>{' '}
          ដែលជាកន្លែងត្រូវពិនិត្យតម្លៃបច្ចុប្បន្ន។ Minor version ថ្មីចេញប្រហែលរៀងរាល់ប្រាំមួយខែម្តង។
          ចាប់ផ្តើម projects ថ្មីនៅលើ release ស្ថិរភាពចុងក្រោយ។ បើអ្នកនៅលើ 3.x
          ការជួសជុលសុវត្ថិភាពឥតគិតថ្លៃបានឈប់ហើយ ដូច្នេះត្រូវគ្រោងប្តូរទៅ 4.x។
        </p>

        <h2>5. គោលគំនិតស្នូល</h2>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>ពាក្យ</th>
                <th>អត្ថន័យ</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Bean</td>
                <td>Object ដែល Spring បង្កើត និងគ្រប់គ្រង ហើយផ្តល់ឱ្យ objects ផ្សេងទៀតដែលត្រូវការវា។</td>
              </tr>
              <tr>
                <td>ApplicationContext</td>
                <td>Container ដែលផ្ទុក beans។ វាបង្កើតពួកវា ភ្ជាប់ពួកវាជាមួយគ្នា ហើយបិទពួកវាពេល shutdown។</td>
              </tr>
              <tr>
                <td>Dependency injection</td>
                <td>
                  Class មួយប្រកាសអ្វីដែលវាត្រូវការ ជាធម្មតាជា parameters របស់ constructor ហើយ
                  Spring បញ្ជូនវាចូល។ Class នោះមិនដែលហៅ <code>new</code> លើ objects
                  ដែលវាពឹងផ្អែកទេ ដែលធ្វើឱ្យងាយស្រួលតេស្ត។
                </td>
              </tr>
              <tr>
                <td>Starter</td>
                <td>
                  Dependency ដែលដាក់អ្វីៗសម្រាប់បច្ចេកវិទ្យាមួយជាក្រុម ដូចជា{' '}
                  <code>spring-boot-starter-webmvc</code>។ នីមួយៗមានដៃគូសម្រាប់ test ដូចជា{' '}
                  <code>spring-boot-starter-webmvc-test</code>។
                </td>
              </tr>
              <tr>
                <td>Auto-configuration</td>
                <td>
                  Configuration classes ដែល Boot អនុវត្តពេលលក្ខខណ្ឌរបស់វាត្រូវ។ ភាគច្រើនដកខ្លួនចេញ
                  ពេលអ្នកកំណត់ bean ប្រភេទដូចគ្នា។
                </td>
              </tr>
              <tr>
                <td><code>@SpringBootApplication</code></td>
                <td>
                  Annotation នៅលើ main class របស់អ្នក។ វាបើក auto-configuration ហើយ scan
                  package របស់វាផ្ទាល់ និងគ្រប់ package នៅខាងក្រោមវា ដើម្បីរក classes របស់អ្នក។
                </td>
              </tr>
              <tr>
                <td>Environment</td>
                <td>ទិដ្ឋភាពរួមនៃការកំណត់ទាំងអស់៖ ឯកសារ, អថេរ environment, system properties និង command-line arguments។</td>
              </tr>
              <tr>
                <td>Profile</td>
                <td>
                  សំណុំការកំណត់ និង beans ដែលមានឈ្មោះ ដែលអ្នកបើកសម្រាប់ environment មួយ ដូចជា{' '}
                  <code>prod</code>។
                </td>
              </tr>
              <tr>
                <td>Actuator</td>
                <td>Module ដែលបង្ហាញ health, metrics និងព័ត៌មានប្រតិបត្តិការផ្សេងទៀត។</td>
              </tr>
              <tr>
                <td>BOM (bill of materials)</td>
                <td>
                  បញ្ជី versions របស់ dependencies ដែល Boot គ្រប់គ្រង។ ដោយសារវា
                  អ្នកមិនចាំបាច់សរសេរ <code>&lt;version&gt;</code> សម្រាប់ dependencies ភាគច្រើនទេ។
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2>6. អ្វីដែលកើតឡើងពេល application ចាប់ផ្តើម</h2>
        <pre>
          <code>{STARTUP_FLOW}</code>
        </pre>
        <p>
          មានលទ្ធផលពីរដែលគួរចងចាំ។ Component scanning ចាប់ផ្តើមពី package របស់ main class
          ដូច្នេះ class ក្នុង package ដែលនៅក្បែរគ្នាត្រូវបានរំលងដោយស្ងាត់។ ហើយ auto-configuration
          ត្រូវបានវាយតម្លៃបន្ទាប់ពី beans របស់អ្នកត្រូវបានចុះឈ្មោះ
          ដែលនេះជារបៀបវាដឹងថាត្រូវដកខ្លួនចេញពេលអ្នកបានកំណត់ <code>DataSource</code> ផ្ទាល់ខ្លួន។
        </p>

        <h2>7. អ្វីដែលកើតឡើងអំឡុងពេល request</h2>
        <pre>
          <code>{REQUEST_FLOW}</code>
        </pre>
        <p>
          ការដឹងពីខ្សែសង្វាក់នេះប្រាប់អ្នកថាបញ្ហានៅត្រង់ណា។ 401 ឬ 403 មកពី filter មុនពេលកូដរបស់អ្នកដំណើរការ។
          400 ជាធម្មតាមកពី argument binding ឬ validation មុនពេលខ្លួន method របស់អ្នកដំណើរការ។
          Response យឺត ជាធម្មតាស្ថិតនៅក្នុងការហៅ repository ឬក្នុង connection pool
          ដែលកំពុងរង់ចាំ connection ទំនេរ។
        </p>

        <h2>8. ការរកចម្លើយឱ្យលឿន</h2>
        <ul>
          <li>
            <strong>ឈ្មោះ property ច្បាស់លាស់៖</strong> ស្វែងរកក្នុង{' '}
            <Ext href={`${DOCS}/appendix/application-properties/index.html`}>
              appendix របស់ application properties
            </Ext>
            {' '}ឬឱ្យ IDE របស់អ្នកបំពេញវាពី configuration metadata។
          </li>
          <li>
            <strong>Version របស់ library ដែលកំពុងប្រើ៖</strong>{' '}
            <Ext href={`${DOCS}/appendix/dependency-versions/index.html`}>
              appendix របស់ dependency versions
            </Ext>
            {' '}ឬ <code>./mvnw dependency:tree</code> ក្នុង project របស់អ្នក។
          </li>
          <li>
            <strong>មូលហេតុដែលអ្វីមួយបានកំណត់ខ្លួនឯង ឬមិនបានកំណត់៖</strong> ចាប់ផ្តើមជាមួយ{' '}
            <code>--debug</code> ដើម្បីបោះពុម្ពរបាយការណ៍វាយតម្លៃលក្ខខណ្ឌ។
          </li>
          <li>
            <strong>អ្វីដែល application កំពុងដំណើរការប្រើពិតប្រាកដ៖</strong> endpoints របស់ Actuator{' '}
            <code>env</code>, <code>configprops</code>, <code>beans</code> និង{' '}
            <code>conditions</code>។
          </li>
          <li>
            <strong>Class ឬ property ដែលបានផ្លាស់ទី៖</strong>{' '}
            <Ext href="https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.0-Migration-Guide">
              migration guide របស់ 4.0
            </Ext>{' '}
            និង release notes សម្រាប់ version របស់អ្នក។
          </li>
        </ul>

        <div className="doc__refs">
          <h2>ឯកសារយោងផ្លូវការ</h2>
          <ul>
            {references.map((item) => (
              <li key={item.href}>
                <Ext href={item.href}>{item.km}</Ext>
              </li>
            ))}
          </ul>
        </div>
      </>
    ),
  },
}
