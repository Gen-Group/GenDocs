import { Link } from 'react-router-dom'
import type { Doc } from '../types'
import { Ext, SPRING_BOOT_VERSION } from './shared'

const WIKI = 'https://github.com/spring-projects/spring-boot/wiki'
const DOCS = 'https://docs.spring.io/spring-boot'

const SET_VERSION = `<parent>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-parent</artifactId>
    <version>4.1.2</version>
    <relativePath/>
</parent>`

const MIGRATOR_DEPENDENCY = `<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-properties-migrator</artifactId>
    <scope>runtime</scope>
</dependency>`

const CLASSIC_STARTERS = `<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-classic</artifactId>
</dependency>
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-test-classic</artifactId>
    <scope>test</scope>
</dependency>`

const REMOVED_STARTER_ERROR = `[ERROR] 'dependencies.dependency.version' for org.springframework.boot:spring-boot-starter-aop:jar is missing. @ line 94, column 15`

const COMPILE_ERRORS = `[ERROR] LegacyTests.java:[3,63] package org.springframework.boot.test.autoconfigure.web.servlet does not exist
[ERROR] LegacyTests.java:[4,59] package org.springframework.boot.test.autoconfigure.orm.jpa does not exist
[ERROR] LegacyTests.java:[5,50] package org.springframework.boot.test.mock.mockito does not exist
[ERROR] LegacyTests.java:[6,48] package org.springframework.boot.test.web.client does not exist
[ERROR] LegacyMain.java:[3,38] package com.fasterxml.jackson.databind does not exist
[ERROR] LegacyMain.java:[4,53] package org.springframework.boot.autoconfigure.domain does not exist`

const TEST_BEFORE = `// Spring Boot 3.x
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;

@WebMvcTest(BookController.class)
class BookControllerTests {

    @MockBean
    private BookRepository books;
}`

const TEST_AFTER = `// Spring Boot 4.x
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.test.context.bean.override.mockito.MockitoBean;

@WebMvcTest(BookController.class)
class BookControllerTests {

    @MockitoBean
    private BookRepository books;
}`

const TEST_STARTERS = `<!-- One test starter for each technology you test -->
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-webmvc-test</artifactId>
    <scope>test</scope>
</dependency>
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-data-jpa-test</artifactId>
    <scope>test</scope>
</dependency>`

const MIGRATOR_RENAMED = `WARN o.s.b.c.p.m.PropertiesMigrationListener :
The use of configuration keys that have been renamed was found in the environment:

Property source 'commandLineArgs':
	Key: spring.dao.exceptiontranslation.enabled
		Replacement: spring.persistence.exceptiontranslation.enabled


Each configuration key has been temporarily mapped to its replacement for your convenience. To silence this warning, please update your configuration to use the new keys.`

const MIGRATOR_OUTPUT = `ERROR o.s.b.c.p.m.PropertiesMigrationListener :
The use of configuration keys that are no longer supported was found in the environment:

Property source 'commandLineArgs':
	Key: server.error.include-message
		Reason: Replacement key 'spring.web.error.include-message' uses an incompatible target type


Please refer to the release notes or reference guide for potential alternatives.`

const DIAGNOSTICS = `# Print the condition evaluation report: what auto-configured, and why or why not
java -jar target/bookstore-0.0.1-SNAPSHOT.jar --debug

# Log every request as Spring MVC handles it, and every SQL statement
java -jar target/bookstore-0.0.1-SNAPSHOT.jar --logging.level.web=debug --logging.level.sql=debug

# Find out who brings in a library, and at which version
./mvnw dependency:tree -Dincludes=tools.jackson.core`

const ERR_PORT = `Description:

Web server failed to start. Port 8080 was already in use.

Action:

Identify and stop the process that's listening on port 8080 or configure this application to listen on another port.`

const FIND_PORT = `lsof -nP -iTCP:8080 -sTCP:LISTEN     # macOS and Linux: find the process
java -jar app.jar --server.port=8081  # or run on a different port`

const ERR_DATASOURCE = `Description:

Failed to configure a DataSource: 'url' attribute is not specified and no embedded datasource could be configured.

Reason: Failed to determine a suitable driver class


Action:

Consider the following:
	If you want an embedded database (H2, HSQL or Derby), please put it on the classpath.
	If you have database settings to be loaded from a particular profile you may need to activate it (no profiles are currently active).`

const ERR_MISSING_BEAN = `Description:

Parameter 0 of constructor in com.example.bookstore.BookController required a bean of type 'com.example.bookstore.BookRepository' that could not be found.


Action:

Consider defining a bean of type 'com.example.bookstore.BookRepository' in your configuration.`

const ERR_TWO_BEANS = `Description:

Parameter 0 of constructor in com.example.bookstore.NeedsClock required a single bean, but 2 were found:
	- utc: defined by method 'utc' in class path resource [com/example/bookstore/TwoClocks.class]
	- local: defined by method 'local' in class path resource [com/example/bookstore/TwoClocks.class]

This may be due to missing parameter name information

Action:

Consider marking one of the beans as @Primary, updating the consumer to accept multiple beans, or using @Qualifier to identify the bean that should be consumed

Ensure that your compiler is configured to use the '-parameters' flag.`

const ERR_CYCLE = `Description:

The dependencies of some of the beans in the application context form a cycle:

┌─────┐
|  a defined in URL [...]
↑     ↓
|  b defined in URL [...]
└─────┘


Action:

Relying upon circular references is discouraged and they are prohibited by default. Update your application to remove the dependency cycle between beans.`

const ERR_MANAGED = `Not a managed type: class com.example.bookstore.Book`

const ERR_PARAMETERS = `java.lang.IllegalArgumentException: Name for argument of type [java.lang.Long] not specified, and parameter name information not available via reflection. Ensure that the compiler uses the '-parameters' flag.`

const ERR_MANIFEST = `no main manifest attribute, in target/bookstore-0.0.1-SNAPSHOT.jar.original`

const ERR_TABLE = `WARN org.hibernate.orm.jdbc.error : Table "BOOK" not found (this database is empty); SQL statement:`

const references = [
  { href: `${DOCS}/upgrading.html`, en: 'Upgrading Spring Boot', km: 'ការ Upgrade Spring Boot' },
  { href: `${WIKI}/Spring-Boot-4.0-Migration-Guide`, en: 'Spring Boot 4.0 Migration Guide', km: 'Migration Guide របស់ Spring Boot 4.0' },
  { href: `${WIKI}/Spring-Boot-4.0-Release-Notes`, en: 'Spring Boot 4.0 Release Notes', km: 'Release Notes របស់ Spring Boot 4.0' },
  { href: `${WIKI}/Spring-Boot-4.1-Release-Notes`, en: 'Spring Boot 4.1 Release Notes', km: 'Release Notes របស់ Spring Boot 4.1' },
  { href: `${WIKI}#release-notes`, en: 'All release notes', km: 'Release notes ទាំងអស់' },
  { href: `${WIKI}/Spring-Boot-3.0-Migration-Guide`, en: 'Spring Boot 3.0 Migration Guide', km: 'Migration Guide របស់ Spring Boot 3.0' },
  { href: 'https://github.com/spring-projects/spring-framework/wiki/Spring-Framework-7.0-Release-Notes', en: 'Spring Framework 7.0 Release Notes', km: 'Release Notes របស់ Spring Framework 7.0' },
  { href: 'https://docs.spring.io/spring-security/reference/migration/index.html', en: 'Spring Security migration guide', km: 'Migration guide របស់ Spring Security' },
  { href: 'https://github.com/FasterXML/jackson/blob/main/jackson3/MIGRATING_TO_JACKSON_3.md', en: 'Migrating to Jackson 3', km: 'ការប្តូរទៅ Jackson 3' },
  { href: `${DOCS}/appendix/dependency-versions/index.html`, en: 'Dependency versions', km: 'Versions របស់ dependencies' },
  { href: `${DOCS}/api/java/index.html`, en: 'Spring Boot Javadoc', km: 'Javadoc របស់ Spring Boot' },
  { href: 'https://docs.openrewrite.org/recipes/java/spring/boot4/upgradespringboot_4_0-community-edition', en: 'OpenRewrite recipe for Spring Boot 4.0', km: 'Recipe របស់ OpenRewrite សម្រាប់ Spring Boot 4.0' },
]

export const upgradingDoc: Doc = {
  id: 'doc-spring-boot-upgrading',
  slug: 'spring-boot-upgrading',
  title: {
    en: 'Upgrading and Troubleshooting',
    km: 'ការ Upgrade និងការដោះស្រាយបញ្ហា',
  },
  categoryId: 'spring-boot',
  body: {
    en: (
      <>
        <p className="doc__lede">
          Spring Boot 4 split the framework into small modules, moved to Jackson
          3 and Spring Framework 7, and removed what 3.x had deprecated. Most of
          the work in an upgrade is mechanical: renamed starters, moved imports
          and renamed properties. This page gives the order to do it in and the
          old and new names, then lists the errors you are most likely to meet
          in any Spring Boot application, with the real text each one prints and
          how to fix it.
        </p>

        <div className="doc__note">
          Do not jump straight to 4.1. Go to the latest 3.5.x first and clear its
          deprecation warnings, because those warnings name the replacement. Once
          you are on 4.0 the old API is gone, and all you get is a compile error
          with no hint about what to use instead.
        </div>

        <p>
          The error output in the code blocks, and the table in section 13, come
          from running the series&rsquo; <code>bookstore</code> application on
          Spring Boot {SPRING_BOOT_VERSION} and Java 25, with paths and class
          names shortened. The Java version and missing-class errors in section
          12 are described from general experience and were not reproduced. Text
          can change slightly between versions.
        </p>

        <h2>1. Upgrade path</h2>
        <p>
          Upgrading instructions are the first item in each version&rsquo;s{' '}
          <Ext href={`${WIKI}#release-notes`}>release notes</Ext>. If you skip a
          version, read the notes for the versions you skip as well.
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Coming from</th>
                <th>Read</th>
                <th>Route</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>2.x</td>
                <td>
                  <Ext href={`${WIKI}/Spring-Boot-3.0-Migration-Guide`}>3.0 Migration Guide</Ext>
                </td>
                <td>
                  2.7, then 3.5, then 4.0, then 4.1. The 3.0 step moves{' '}
                  <code>javax.*</code> to <code>jakarta.*</code> and requires
                  Java 17.
                </td>
              </tr>
              <tr>
                <td>3.x</td>
                <td>
                  <Ext href={`${WIKI}/Spring-Boot-4.0-Migration-Guide`}>4.0 Migration Guide</Ext>
                </td>
                <td>Latest 3.5.x, then latest 4.0.x, then latest 4.1.x.</td>
              </tr>
              <tr>
                <td>4.0</td>
                <td>
                  <Ext href={`${WIKI}/Spring-Boot-4.1-Release-Notes`}>4.1 Release Notes</Ext>
                </td>
                <td>Latest 4.0.x, then latest 4.1.x. See section 9.</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2>2. Step by step from 3.x to 4.x</h2>
        <ol>
          <li>
            Work on a branch, with tests passing on your current version. The
            test suite is what tells you whether the upgrade broke anything.
          </li>
          <li>
            Move to the latest 3.5.x. Compile with deprecation warnings visible
            and fix each one. Spring Boot 4.0 removed everything that 3.x
            deprecated.
          </li>
          <li>
            Check the new minimums: Java 17, Kotlin 2.2, GraalVM 25 for native
            images, Jakarta EE 11 and Servlet 6.1. Your third-party libraries
            need to support Spring Framework 7 and Jackson 3 too.
          </li>
          <li>
            Change the version to the latest 4.0.x and add{' '}
            <code>spring-boot-properties-migrator</code> (section 6).
          </li>
          <li>
            If too much breaks at once, add the classic starters (section 3) to
            get back to a compiling project, and then remove them later.
          </li>
          <li>
            Fix starters, imports and properties using the tables below, and get
            the application and its tests passing.
          </li>
          <li>
            Read the release notes for Spring Framework 7.0, Spring Security 7.0
            and Spring Data 2025.1, which change behaviour that Boot does not
            control.
          </li>
          <li>Move to the latest 4.1.x and read section 9.</li>
          <li>
            Remove the migrator, the classic starters and{' '}
            <code>spring-boot-jackson2</code> if you used them. They are for the
            transition only.
          </li>
        </ol>
        <p>Changing the version takes one line, in the parent:</p>
        <pre>
          <code>{SET_VERSION}</code>
        </pre>
        <p>
          With Gradle, change the version of the{' '}
          <code>org.springframework.boot</code> plugin. Also check that your
          wrapper is on Gradle 8.14 or later.
        </p>
        <p>
          To automate the mechanical part, OpenRewrite publishes a{' '}
          <Ext href="https://docs.openrewrite.org/recipes/java/spring/boot4/upgradespringboot_4_0-community-edition">
            recipe for this upgrade
          </Ext>
          . Run it on a branch and review the diff as you would any other change.
        </p>

        <h2>3. Starters</h2>
        <p>
          In 4.x every technology has its own module (
          <code>spring-boot-&lt;technology&gt;</code>), its own starter (
          <code>spring-boot-starter-&lt;technology&gt;</code>) and its own test
          starter (<code>spring-boot-starter-&lt;technology&gt;-test</code>). The
          last column shows what actually happens with the old name on{' '}
          {SPRING_BOOT_VERSION}.
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>3.x</th>
                <th>4.x</th>
                <th>Old name on {SPRING_BOOT_VERSION}</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>spring-boot-starter-web</code></td>
                <td><code>spring-boot-starter-webmvc</code></td>
                <td>Still builds, but deprecated</td>
              </tr>
              <tr>
                <td><code>spring-boot-starter-web-services</code></td>
                <td><code>spring-boot-starter-webservices</code></td>
                <td>Still in the BOM</td>
              </tr>
              <tr>
                <td><code>spring-boot-starter-oauth2-client</code></td>
                <td><code>spring-boot-starter-security-oauth2-client</code></td>
                <td>Still in the BOM</td>
              </tr>
              <tr>
                <td><code>spring-boot-starter-oauth2-resource-server</code></td>
                <td><code>spring-boot-starter-security-oauth2-resource-server</code></td>
                <td>Still in the BOM</td>
              </tr>
              <tr>
                <td><code>spring-boot-starter-aop</code></td>
                <td><code>spring-boot-starter-aspectj</code></td>
                <td>Removed; the build fails</td>
              </tr>
              <tr>
                <td><code>spring-boot-starter-undertow</code></td>
                <td>None. Use Tomcat or Jetty.</td>
                <td>Removed; the build fails</td>
              </tr>
              <tr>
                <td><code>flyway-core</code> alone</td>
                <td><code>spring-boot-starter-flyway</code></td>
                <td>Without the starter, Flyway no longer auto-configures</td>
              </tr>
              <tr>
                <td><code>liquibase-core</code> alone</td>
                <td><code>spring-boot-starter-liquibase</code></td>
                <td>Without the starter, Liquibase no longer auto-configures</td>
              </tr>
              <tr>
                <td>WAR on Tomcat: <code>spring-boot-starter-tomcat</code> as provided</td>
                <td>The migration guide says <code>spring-boot-starter-tomcat-runtime</code></td>
                <td>
                  With Maven, keep the old one: the guide&rsquo;s replacement failed on a
                  real Tomcat in testing. See{' '}
                  <Link to="/docs/spring-boot-packaging">Packaging and Deployment</Link>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>A removed starter fails as soon as Maven reads the project:</p>
        <pre>
          <code>{REMOVED_STARTER_ERROR}</code>
        </pre>
        <p>
          It says the version is missing because the BOM no longer manages that
          artifact. Do not add a version to make the error go away. No such
          artifact exists at {SPRING_BOOT_VERSION}, so change the name.
        </p>
        <h3>The classic starters</h3>
        <p>
          Modularisation means that a class you used to get by accident may no
          longer be on the classpath. The classic starters put all the modules
          back, as in 3.x, so you can fix problems a few at a time:
        </p>
        <pre>
          <code>{CLASSIC_STARTERS}</code>
        </pre>
        <p>
          The sample application builds and passes all its tests with these
          added. They restore the modules, not the old packages, so imports that
          moved still need changing. Treat them as a step on the way, not a
          destination: they keep unused auto-configuration on your classpath and
          so slow startup.
        </p>

        <h2>4. Imports that moved</h2>
        <p>
          The most common first failure is a wall of{' '}
          <code>package ... does not exist</code> errors. These came from
          compiling ordinary 3.x code against {SPRING_BOOT_VERSION}:
        </p>
        <pre>
          <code>{COMPILE_ERRORS}</code>
        </pre>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>3.x</th>
                <th>4.x</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest</code></td>
                <td><code>org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest</code></td>
              </tr>
              <tr>
                <td><code>org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc</code></td>
                <td><code>org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc</code></td>
              </tr>
              <tr>
                <td><code>org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest</code></td>
                <td><code>org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest</code></td>
              </tr>
              <tr>
                <td><code>org.springframework.boot.test.mock.mockito.MockBean</code></td>
                <td><code>org.springframework.test.context.bean.override.mockito.MockitoBean</code></td>
              </tr>
              <tr>
                <td><code>org.springframework.boot.test.mock.mockito.SpyBean</code></td>
                <td><code>org.springframework.test.context.bean.override.mockito.MockitoSpyBean</code></td>
              </tr>
              <tr>
                <td><code>org.springframework.boot.test.web.client.TestRestTemplate</code></td>
                <td><code>org.springframework.boot.resttestclient.TestRestTemplate</code></td>
              </tr>
              <tr>
                <td><code>org.springframework.boot.autoconfigure.domain.EntityScan</code></td>
                <td><code>org.springframework.boot.persistence.autoconfigure.EntityScan</code></td>
              </tr>
              <tr>
                <td><code>org.springframework.boot.env.EnvironmentPostProcessor</code></td>
                <td><code>org.springframework.boot.EnvironmentPostProcessor</code></td>
              </tr>
              <tr>
                <td><code>org.springframework.boot.BootstrapRegistry</code></td>
                <td><code>org.springframework.boot.bootstrap.BootstrapRegistry</code></td>
              </tr>
              <tr>
                <td><code>org.springframework.boot.actuate.health.HealthIndicator</code></td>
                <td><code>org.springframework.boot.health.contributor.HealthIndicator</code></td>
              </tr>
              <tr>
                <td><code>org.springframework.boot.web.server.ErrorPage</code></td>
                <td><code>org.springframework.boot.web.error.ErrorPage</code></td>
              </tr>
              <tr>
                <td><code>org.springframework.boot.autoconfigure.web.ServerProperties</code></td>
                <td><code>org.springframework.boot.web.server.autoconfigure.ServerProperties</code></td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          For a class not listed here, search the{' '}
          <Ext href={`${DOCS}/api/java/index.html`}>Javadoc</Ext> by its simple
          name. Modules follow the pattern{' '}
          <code>org.springframework.boot.&lt;technology&gt;</code>, so the new
          package usually starts with the technology&rsquo;s name. Your IDE can
          also find the class once the right starter is on the classpath. If it
          cannot, the module is missing: add its starter first.
        </p>

        <h2>5. Jackson 3</h2>
        <p>
          Jackson 3 is now the default for JSON. Its group ID and packages moved
          from <code>com.fasterxml.jackson</code> to <code>tools.jackson</code>,
          so code that imports <code>ObjectMapper</code> stops compiling. The
          exception is <code>jackson-annotations</code>, which keeps its old
          name, so <code>@JsonProperty</code> and <code>@JsonIgnore</code> need no
          change.
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>3.x</th>
                <th>4.x</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>ObjectMapper</code> bean</td>
                <td><code>JsonMapper</code> bean. To replace it, define a <code>JsonMapper</code>, not an <code>ObjectMapper</code>.</td>
              </tr>
              <tr>
                <td><code>Jackson2ObjectMapperBuilderCustomizer</code></td>
                <td><code>JsonMapperBuilderCustomizer</code>, in <code>org.springframework.boot.jackson.autoconfigure</code></td>
              </tr>
              <tr>
                <td><code>@JsonComponent</code></td>
                <td><code>@JacksonComponent</code></td>
              </tr>
              <tr>
                <td><code>@JsonMixin</code></td>
                <td><code>@JacksonMixin</code></td>
              </tr>
              <tr>
                <td><code>JsonObjectSerializer</code></td>
                <td><code>ObjectValueSerializer</code></td>
              </tr>
              <tr>
                <td><code>JsonValueDeserializer</code></td>
                <td><code>ObjectValueDeserializer</code></td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          Jackson 3 also changed some defaults, so JSON output can change without
          any compile error. Compare real responses before and after if your API
          has outside clients. Setting{' '}
          <code>spring.jackson.use-jackson2-defaults=true</code> brings the
          defaults close to Jackson 2 while you check.
        </p>
        <p>
          If a library still needs Jackson 2, the deprecated{' '}
          <code>spring-boot-jackson2</code> module provides an{' '}
          <code>ObjectMapper</code> configured through{' '}
          <code>spring.jackson2.*</code>. It exists to ease the migration and
          will be removed in a later 4.x release. See{' '}
          <Link to="/docs/spring-boot-core-features">Core Features</Link> for how
          to configure Jackson 3.
        </p>

        <h2>6. Properties</h2>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>3.x</th>
                <th>4.x</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>server.error.*</code></td>
                <td><code>spring.web.error.*</code></td>
              </tr>
              <tr>
                <td><code>spring.data.mongodb.uri</code>, <code>.host</code> and other connection settings</td>
                <td><code>spring.mongodb.uri</code>, <code>.host</code> and so on. Settings that need Spring Data keep the old prefix.</td>
              </tr>
              <tr>
                <td><code>spring.session.redis.*</code></td>
                <td><code>spring.session.data.redis.*</code></td>
              </tr>
              <tr>
                <td><code>spring.dao.exceptiontranslation.enabled</code></td>
                <td><code>spring.persistence.exceptiontranslation.enabled</code></td>
              </tr>
              <tr>
                <td><code>spring.kafka.retry.topic.backoff.random</code></td>
                <td><code>spring.kafka.retry.topic.backoff.jitter</code>, which is a <code>Duration</code> rather than a boolean</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>Some defaults changed as well:</p>
        <ul>
          <li>
            <code>management.endpoint.health.probes.enabled</code> is now{' '}
            <code>true</code>, so the liveness and readiness groups exist
            everywhere, not only on Kubernetes.
          </li>
          <li>
            <code>spring.devtools.livereload.enabled</code> now defaults to{' '}
            <code>false</code>, and LiveReload is deprecated in 4.1 with no
            replacement.
          </li>
        </ul>
        <h3>The properties migrator</h3>
        <pre>
          <code>{MIGRATOR_DEPENDENCY}</code>
        </pre>
        <p>
          With this on the classpath, Boot checks your configuration at startup
          and reports old keys. Where it can, it maps the old key to the new one
          for that run, so the application keeps working while you fix it:
        </p>
        <pre>
          <code>{MIGRATOR_RENAMED}</code>
        </pre>
        <p>
          Where the new key has a different type, it reports the key at ERROR
          level and does not map it. <code>server.error.*</code> behaves this way:
        </p>
        <pre>
          <code>{MIGRATOR_OUTPUT}</code>
        </pre>
        <p>Three limits to keep in mind:</p>
        <ul>
          <li>
            Both reports are log entries and the application still starts, so
            read the log rather than waiting for a failure. A key in the second
            report has no effect until you change it yourself.
          </li>
          <li>
            It only knows about modules on the classpath. In testing,{' '}
            <code>spring.data.mongodb.uri</code> went unreported in an application
            without the MongoDB module.
          </li>
          <li>
            It does not see properties added late, such as through{' '}
            <code>@PropertySource</code>.
          </li>
        </ul>
        <p>Remove the module when you finish; it is not for production use.</p>

        <h2>7. Tests</h2>
        <p>Most projects need three changes.</p>
        <p>
          <strong>Mock annotations and imports.</strong> <code>@MockBean</code>{' '}
          and <code>@SpyBean</code> are gone. Spring Framework&rsquo;s{' '}
          <code>@MockitoBean</code> and <code>@MockitoSpyBean</code> replace them.
          They work on test class fields but not in{' '}
          <code>@Configuration</code> classes.
        </p>
        <pre>
          <code>{TEST_BEFORE}</code>
        </pre>
        <pre>
          <code>{TEST_AFTER}</code>
        </pre>
        <p>
          <strong>Test starters.</strong> <code>spring-boot-starter-test</code>{' '}
          alone no longer brings in the slices. Add a test starter for each
          technology you test. Each one includes{' '}
          <code>spring-boot-starter-test</code>.
        </p>
        <pre>
          <code>{TEST_STARTERS}</code>
        </pre>
        <p>
          <strong>Test clients.</strong> <code>@SpringBootTest</code> no longer
          provides these automatically:
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>You want</th>
                <th>Add to the test class</th>
                <th>Dependency</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>MockMvc</code> or <code>MockMvcTester</code></td>
                <td><code>@AutoConfigureMockMvc</code></td>
                <td><code>spring-boot-starter-webmvc-test</code></td>
              </tr>
              <tr>
                <td><code>RestTestClient</code> (the recommended option)</td>
                <td><code>@AutoConfigureRestTestClient</code></td>
                <td><code>spring-boot-resttestclient</code></td>
              </tr>
              <tr>
                <td><code>TestRestTemplate</code></td>
                <td><code>@AutoConfigureTestRestTemplate</code></td>
                <td><code>spring-boot-resttestclient</code>, <code>spring-boot-restclient</code></td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          Spring Security test support also moved:{' '}
          <code>@WithMockUser</code> needs{' '}
          <code>spring-boot-starter-security-test</code>. See{' '}
          <Link to="/docs/spring-boot-testing">Testing</Link> for complete
          examples.
        </p>

        <h2>8. What was removed in 4.0</h2>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Removed</th>
                <th>Use instead</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Undertow</td>
                <td>Tomcat, the default, or Jetty</td>
              </tr>
              <tr>
                <td>Embedded launch scripts in executable jars</td>
                <td>A systemd unit that runs <code>java -jar</code>; see <Link to="/docs/spring-boot-packaging">Packaging and Deployment</Link></td>
              </tr>
              <tr>
                <td>The classic uber-jar loader</td>
                <td>Remove any <code>loaderImplementation</code> setting from your build</td>
              </tr>
              <tr>
                <td>Pulsar Reactive auto-configuration</td>
                <td>Configure it yourself</td>
              </tr>
              <tr>
                <td>Spring Session Hazelcast and MongoDB support</td>
                <td>Boot no longer configures them; set them up yourself</td>
              </tr>
              <tr>
                <td>Spock integration</td>
                <td>Restored in 4.1 for Groovy 5</td>
              </tr>
              <tr>
                <td>Everything 3.x marked as deprecated</td>
                <td>The replacement named in the 3.5 deprecation warning</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          Spring Authorization Server is now part of Spring Security, so override
          its version with <code>spring-security.version</code> rather than{' '}
          <code>spring-authorization-server.version</code>.
        </p>

        <h2>9. From 4.0 to 4.1</h2>
        <p>This step is much smaller. Check these items:</p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Change</th>
                <th>What to do</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Everything deprecated in 4.0 was removed</td>
                <td>Clear deprecation warnings on 4.0 before moving</td>
              </tr>
              <tr>
                <td>The <code>layertools</code> jar mode was removed</td>
                <td>Use <code>-Djarmode=tools</code>. Update Dockerfiles that still call the old mode.</td>
              </tr>
              <tr>
                <td><code>-DskipTests</code> no longer skips test AOT processing in the Maven plugin</td>
                <td>Use <code>-Dmaven.test.skip=true</code> to skip it as well</td>
              </tr>
              <tr>
                <td>Constructor-bound <code>Optional</code> parameters bind to <code>Optional.empty()</code> rather than <code>null</code></td>
                <td>Remove null checks on those parameters</td>
              </tr>
              <tr>
                <td><code>spring.data.jpa.repositories.bootstrap-mode</code>: <code>deferred</code> now fails with no suitable <code>AsyncTaskExecutor</code> bean, and <code>lazy</code> no longer sets the auto-configured bootstrap executor</td>
                <td>If you set this property, define the executor, or see the new <code>spring.jpa.bootstrap</code> property</td>
              </tr>
              <tr>
                <td>Tomcat&rsquo;s temporary base directory is cleaned up when the context closes</td>
                <td>Set <code>server.tomcat.basedir</code> if you need to keep it, for example for access logs</td>
              </tr>
              <tr>
                <td>The Gradle <code>BuildInfo</code> task now writes <code>META-INF/build-info.properties</code></td>
                <td>Set <code>filename</code> to restore the old name if something reads it</td>
              </tr>
              <tr>
                <td>Default settings of the Reactor HTTP client builders changed</td>
                <td>Use <code>withHttpClientDefaults</code> or <code>withoutHttpClientDefaults</code> to choose</td>
              </tr>
              <tr>
                <td>jOOQ 3.20 needs Java 21 or later</td>
                <td>Move to Java 21 if you use jOOQ</td>
              </tr>
              <tr>
                <td>Apache Derby support and Devtools LiveReload are deprecated</td>
                <td>Plan to move away from them</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          Spring Boot 4.2 is at release candidate as this is written. Read its{' '}
          <Ext href={`${WIKI}/Spring-Boot-4.2-Release-Notes`}>release notes</Ext>{' '}
          before moving to it.
        </p>
        <h3>What you gain</h3>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Feature</th>
                <th>Since</th>
                <th>Covered in</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>HTTP Service Clients: annotated interfaces with auto-configuration</td>
                <td>4.0</td>
                <td><Link to="/docs/spring-boot-integration">HTTP Clients, Caching and Messaging</Link></td>
              </tr>
              <tr>
                <td>API versioning for Spring MVC and WebFlux</td>
                <td>4.0</td>
                <td><Link to="/docs/spring-boot-web">Web Applications and REST APIs</Link></td>
              </tr>
              <tr>
                <td><code>RestTestClient</code></td>
                <td>4.0</td>
                <td><Link to="/docs/spring-boot-testing">Testing</Link></td>
              </tr>
              <tr>
                <td><code>spring-boot-starter-opentelemetry</code></td>
                <td>4.0</td>
                <td><Link to="/docs/spring-boot-production">Production</Link></td>
              </tr>
              <tr>
                <td>Spring gRPC support</td>
                <td>4.1</td>
                <td><Link to="/docs/spring-boot-integration">HTTP Clients, Caching and Messaging</Link></td>
              </tr>
              <tr>
                <td>Smaller classpaths from modular starters</td>
                <td>4.0</td>
                <td><Link to="/docs/spring-boot-getting-started">Getting Started</Link></td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2>10. Diagnosing any problem</h2>
        <p>
          Read the log from the top. The first error is usually the cause, and
          everything after it is a consequence. At startup, look for the{' '}
          <code>APPLICATION FAILED TO START</code> banner: Spring Boot&rsquo;s
          failure analyzers print a plain description there and suggest a fix.
          When that is not enough:
        </p>
        <pre>
          <code>{DIAGNOSTICS}</code>
        </pre>
        <p>
          <code>--debug</code> does not turn on debug logging everywhere; it
          targets the core loggers and prints the condition evaluation report,
          which shows exactly why each auto-configuration did or did not apply. On
          a running application, the Actuator <code>env</code>,{' '}
          <code>configprops</code>, <code>conditions</code>, <code>beans</code>{' '}
          and <code>mappings</code> endpoints show what it is actually using. See{' '}
          <Link to="/docs/spring-boot-production">Production</Link> for how to
          expose them safely.
        </p>

        <h2>11. Errors at startup</h2>
        <h3>Port already in use</h3>
        <pre>
          <code>{ERR_PORT}</code>
        </pre>
        <p>
          Usually an earlier run of your own application is still going, often in
          another terminal or IDE tab. Find it or change the port:
        </p>
        <pre>
          <code>{FIND_PORT}</code>
        </pre>
        <h3>Failed to configure a DataSource</h3>
        <pre>
          <code>{ERR_DATASOURCE}</code>
        </pre>
        <p>
          You have a JPA or JDBC starter, but Boot cannot work out which database
          to use. Do one of these: add an embedded database such as H2 for
          development, set <code>spring.datasource.url</code>, or activate the
          profile that holds your database settings. This often appears in
          production when the profile or environment variable was not set. If the
          application does not need a database yet, remove the starter.
        </p>
        <h3>A required bean could not be found</h3>
        <pre>
          <code>{ERR_MISSING_BEAN}</code>
        </pre>
        <p>Check these in order:</p>
        <ul>
          <li>
            The class is in the package of your main class, or below it. A class
            in a sibling package is never scanned. This is the most common cause.
          </li>
          <li>
            The class has a stereotype annotation such as <code>@Service</code>{' '}
            or <code>@Component</code>, or a <code>@Bean</code> method creates it.
          </li>
          <li>
            If it is a class from a library, the starter that configures it is
            on the classpath. After the 4.x split this catches many people: an{' '}
            <code>ObjectMapper</code> or <code>RestClient.Builder</code> no longer
            exists unless the matching module is present.
          </li>
          <li>
            A <code>@Profile</code> or <code>@ConditionalOn...</code> annotation
            is not excluding it. Run with <code>--debug</code> to find out.
          </li>
          <li>
            In a test slice such as <code>@WebMvcTest</code>, only web beans
            exist, so anything else needs a <code>@MockitoBean</code>.
          </li>
        </ul>
        <h3>A single bean was required, but several were found</h3>
        <pre>
          <code>{ERR_TWO_BEANS}</code>
        </pre>
        <p>
          Mark the one to use by default with <code>@Primary</code>, or put{' '}
          <code>@Qualifier</code> on the injection point to choose. If you want
          them all, take a <code>List</code> of that type.
        </p>
        <h3>Circular dependency</h3>
        <pre>
          <code>{ERR_CYCLE}</code>
        </pre>
        <p>
          Two beans need each other, so neither can be constructed first. Spring
          Boot rejects this by default. Fix the design rather than enabling{' '}
          <code>spring.main.allow-circular-references</code>: move the shared
          logic into a third class that both depend on, or publish an event
          instead of making a direct call.
        </p>
        <h3>Not a managed type</h3>
        <pre>
          <code>{ERR_MANAGED}</code>
        </pre>
        <p>
          A repository refers to an entity that JPA did not find. Either the
          entity is outside your main class&rsquo;s package tree, or a custom{' '}
          <code>@EntityScan</code> does not include it. Also confirm the class has{' '}
          <code>@Entity</code> from <code>jakarta.persistence</code>.
        </p>

        <h2>12. Errors in the build</h2>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Message</th>
                <th>Cause and fix</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>package ... does not exist</code></td>
                <td>
                  Either the import moved (section 4), or the module is missing.
                  Add the starter for that technology.
                </td>
              </tr>
              <tr>
                <td><code>'dependencies.dependency.version' ... is missing</code></td>
                <td>
                  The BOM does not manage that artifact: a typo, a removed starter
                  (section 3), or a library Boot does not manage, which does need a
                  version.
                </td>
              </tr>
              <tr>
                <td><code>release version 25 not supported</code></td>
                <td>
                  Your build runs on an older JDK than <code>java.version</code>{' '}
                  asks for. <code>./mvnw -version</code> shows which JDK Maven
                  uses; set <code>JAVA_HOME</code> to a newer one.
                </td>
              </tr>
              <tr>
                <td><code>UnsupportedClassVersionError</code>, &ldquo;compiled by a more recent version of the Java Runtime&rdquo;</td>
                <td>
                  The reverse: you are running on an older JDK than the code was
                  built for. Java 25 class files are version 69, Java 21 is 65,
                  Java 17 is 61. Spring Boot 4 itself needs 17.
                </td>
              </tr>
              <tr>
                <td><code>NoSuchMethodError</code>, <code>NoClassDefFoundError</code> or <code>ClassNotFoundException</code> at runtime</td>
                <td>
                  Mismatched library versions. Remove any version you set by hand
                  on a dependency Boot manages, then look for the culprit with{' '}
                  <code>./mvnw dependency:tree</code>. Check that third-party
                  libraries support Spring Framework 7.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <h3>No main manifest attribute</h3>
        <pre>
          <code>{ERR_MANIFEST}</code>
        </pre>
        <p>
          You ran a jar that is not executable. Either the{' '}
          <code>spring-boot-maven-plugin</code> is missing from the build, or you
          picked up the plain jar: Maven keeps it as{' '}
          <code>*.jar.original</code> and Gradle as <code>*-plain.jar</code>.
        </p>
        <h3>Name for argument not specified</h3>
        <pre>
          <code>{ERR_PARAMETERS}</code>
        </pre>
        <p>
          Spring reads parameter names to match <code>@PathVariable</code>,{' '}
          <code>@RequestParam</code> and constructor-bound properties, and that
          needs the compiler&rsquo;s <code>-parameters</code> flag.{' '}
          <code>spring-boot-starter-parent</code> and the Gradle plugin set it for
          you. You will see this error if you use neither, or if you override the
          compiler configuration; the client only sees a 500. Turn the flag on in
          your build and in your IDE, or name the parameter explicitly, as in{' '}
          <code>@PathVariable("id")</code>.
        </p>

        <h2>13. Errors from HTTP requests</h2>
        <p>
          These come from the sample with Problem Details enabled. Read the{' '}
          <code>detail</code> field: it usually names the problem.
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Status</th>
                <th>Real <code>detail</code></th>
                <th>Cause and fix</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>400</td>
                <td><code>Invalid request content.</code></td>
                <td>
                  Validation failed. Log the field errors, or return them from an
                  exception handler. See{' '}
                  <Link to="/docs/spring-boot-web">Web Applications and REST APIs</Link>.
                </td>
              </tr>
              <tr>
                <td>400</td>
                <td><code>Failed to read request</code></td>
                <td>The JSON body is malformed or does not fit the target type.</td>
              </tr>
              <tr>
                <td>400</td>
                <td><code>Failed to convert 'id' with value: 'abc'</code></td>
                <td>A path or query value cannot convert to the parameter&rsquo;s type.</td>
              </tr>
              <tr>
                <td>404</td>
                <td><code>No static resource nope.</code></td>
                <td>
                  No controller matches, so Spring tried static files last. This
                  message means the mapping is missing. Check the path, the HTTP
                  method and that the controller is being scanned.
                </td>
              </tr>
              <tr>
                <td>405</td>
                <td><code>Method 'PATCH' is not supported.</code></td>
                <td>The path exists, but not for that HTTP method.</td>
              </tr>
              <tr>
                <td>415</td>
                <td><code>{"Content-Type 'application/x-www-form-urlencoded;charset=UTF-8' is not supported."}</code></td>
                <td>
                  The request has no JSON content type. <code>curl -d</code> sends
                  a form by default, so add{' '}
                  <code>-H 'Content-Type: application/json'</code>.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          A <strong>401 or 403</strong> on every request means Spring Security is
          on the classpath and its defaults apply. A POST that gets 401 or 403 while
          a GET works with the same credentials is usually CSRF protection. See{' '}
          <Link to="/docs/spring-boot-security">Security</Link>.
        </p>
        <p>
          A <strong>500</strong> looks different, because an uncaught exception
          is not covered by Problem Details and goes to Boot&rsquo;s{' '}
          <code>/error</code> handler. The response shows nothing useful, and that
          is deliberate, so read the server log:
        </p>
        <pre>
          <code>{ERR_TABLE}</code>
        </pre>
        <p>
          This one means the table does not exist. <code>ddl-auto</code> defaults
          to <code>none</code> unless the database is embedded, so outside H2
          nothing creates your schema: add a migration. See{' '}
          <Link to="/docs/spring-boot-data">Data Access</Link>, which also covers{' '}
          <code>LazyInitializationException</code>.
        </p>
        <p>
          A browser showing a <strong>Whitelabel Error Page</strong> is Boot&rsquo;s
          default HTML error view with no custom error page set up. The cause is
          whatever status it reports.
        </p>

        <h2>Checklist</h2>
        <ul>
          <li>Tests pass on the current version before you start, and the work is on a branch.</li>
          <li>The project went through the latest 3.5.x, with deprecation warnings cleared.</li>
          <li>Java, Kotlin, Gradle and third-party libraries meet the 4.x minimums.</li>
          <li>Starters use the 4.x names, and a test starter exists for each technology under test.</li>
          <li>Imports are updated, including <code>@MockitoBean</code> in place of <code>@MockBean</code>.</li>
          <li>JSON responses were compared before and after the move to Jackson 3.</li>
          <li>The startup log shows no report from <code>spring-boot-properties-migrator</code>.</li>
          <li>Dockerfiles use <code>-Djarmode=tools</code>, and nothing depends on embedded launch scripts.</li>
          <li>The migrator, classic starters and <code>spring-boot-jackson2</code> are gone from the final build.</li>
          <li>The application is on a release that still receives support.</li>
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
          Spring Boot 4 បានបំបែក framework ជា modules តូចៗ ប្តូរទៅ Jackson 3 និង Spring
          Framework 7 ហើយដកចេញនូវអ្វីដែល 3.x បានសម្គាល់ថា deprecated។ ការងារភាគច្រើនក្នុងការ
          upgrade គឺជាការងារតាមទម្រង់៖ starters ដែលប្តូរឈ្មោះ, imports ដែលផ្លាស់ទី និង properties
          ដែលប្តូរឈ្មោះ។ ទំព័រនេះប្រាប់លំដាប់ដែលត្រូវធ្វើ និងឈ្មោះចាស់និងថ្មី
          រួចរាយកំហុសដែលអ្នកទំនងជាជួបបំផុតនៅក្នុង application Spring Boot ណាមួយ
          ជាមួយអក្សរពិតដែលកំហុសនីមួយៗបោះពុម្ព និងវិធីជួសជុល។
        </p>

        <div className="doc__note">
          កុំលោតទៅ 4.1 ផ្ទាល់។ ទៅ 3.5.x ចុងក្រោយជាមុនសិន ហើយដោះស្រាយការព្រមាន deprecation
          របស់វា ព្រោះការព្រមានទាំងនោះប្រាប់ឈ្មោះអ្វីដែលជំនួស។ នៅពេលអ្នកនៅលើ 4.0 ហើយ API ចាស់បាត់អស់
          ហើយអ្វីដែលអ្នកទទួលបានគឺកំហុស compile ដែលគ្មានតម្រុយថាត្រូវប្រើអ្វីជំនួស។
        </div>

        <p>
          លទ្ធផលកំហុសក្នុងប្លុកកូដ និងតារាងក្នុងផ្នែកទី 13 មកពីការដំណើរការ application{' '}
          <code>bookstore</code> របស់ស៊េរីនេះ នៅលើ Spring Boot {SPRING_BOOT_VERSION} និង Java 25
          ដោយកាត់ paths និងឈ្មោះ classes ឱ្យខ្លី។ កំហុសអំពី version របស់ Java និង class
          ដែលបាត់ក្នុងផ្នែកទី 12 ត្រូវបានពិពណ៌នាពីបទពិសោធន៍ទូទៅ ហើយមិនត្រូវបានបង្កើតឡើងវិញទេ។
          អក្សរអាចប្រែប្រួលបន្តិចរវាង versions។
        </p>

        <h2>1. ផ្លូវ Upgrade</h2>
        <p>
          ការណែនាំសម្រាប់ upgrade គឺជាធាតុទីមួយនៅក្នុង{' '}
          <Ext href={`${WIKI}#release-notes`}>release notes</Ext> របស់ version នីមួយៗ។
          បើអ្នករំលង version ណាមួយ សូមអាន notes របស់ versions ដែលអ្នករំលងផងដែរ។
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>មកពី</th>
                <th>អាន</th>
                <th>ផ្លូវ</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>2.x</td>
                <td>
                  <Ext href={`${WIKI}/Spring-Boot-3.0-Migration-Guide`}>Migration Guide របស់ 3.0</Ext>
                </td>
                <td>
                  2.7 បន្ទាប់មក 3.5 បន្ទាប់មក 4.0 បន្ទាប់មក 4.1។ ជំហាន 3.0 ប្តូរ{' '}
                  <code>javax.*</code> ទៅ <code>jakarta.*</code> ហើយទាមទារ Java 17។
                </td>
              </tr>
              <tr>
                <td>3.x</td>
                <td>
                  <Ext href={`${WIKI}/Spring-Boot-4.0-Migration-Guide`}>Migration Guide របស់ 4.0</Ext>
                </td>
                <td>3.5.x ចុងក្រោយ បន្ទាប់មក 4.0.x ចុងក្រោយ បន្ទាប់មក 4.1.x ចុងក្រោយ។</td>
              </tr>
              <tr>
                <td>4.0</td>
                <td>
                  <Ext href={`${WIKI}/Spring-Boot-4.1-Release-Notes`}>Release Notes របស់ 4.1</Ext>
                </td>
                <td>4.0.x ចុងក្រោយ បន្ទាប់មក 4.1.x ចុងក្រោយ។ មើលផ្នែកទី 9។</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2>2. ម្តងមួយជំហានពី 3.x ទៅ 4.x</h2>
        <ol>
          <li>
            ធ្វើការនៅលើ branch មួយ ដោយ tests ត្រូវជោគជ័យនៅលើ version បច្ចុប្បន្នរបស់អ្នក។
            Test suite គឺជាអ្វីដែលប្រាប់អ្នកថាការ upgrade បានធ្វើឱ្យអ្វីខូចឬអត់។
          </li>
          <li>
            ប្តូរទៅ 3.5.x ចុងក្រោយ។ Compile ដោយឱ្យឃើញការព្រមាន deprecation
            ហើយជួសជុលម្តងមួយៗ។ Spring Boot 4.0 បានដកអ្វីៗទាំងអស់ដែល 3.x បានសម្គាល់ថា deprecated។
          </li>
          <li>
            ពិនិត្យកម្រិតអប្បបរមាថ្មី៖ Java 17, Kotlin 2.2, GraalVM 25 សម្រាប់ native images,
            Jakarta EE 11 និង Servlet 6.1។ Libraries ពីភាគីទីបីរបស់អ្នកក៏ត្រូវគាំទ្រ Spring
            Framework 7 និង Jackson 3 ផងដែរ។
          </li>
          <li>
            ប្តូរ version ទៅ 4.0.x ចុងក្រោយ ហើយបន្ថែម{' '}
            <code>spring-boot-properties-migrator</code> (ផ្នែកទី 6)។
          </li>
          <li>
            បើមានអ្វីខូចច្រើនពេកក្នុងពេលតែមួយ បន្ថែម classic starters (ផ្នែកទី 3)
            ដើម្បីត្រឡប់ទៅ project ដែល compile បាន ហើយដកវាចេញនៅពេលក្រោយ។
          </li>
          <li>
            ជួសជុល starters, imports និង properties ដោយប្រើតារាងខាងក្រោម
            ហើយធ្វើឱ្យ application និង tests របស់វាជោគជ័យ។
          </li>
          <li>
            អាន release notes របស់ Spring Framework 7.0, Spring Security 7.0 និង Spring
            Data 2025.1 ដែលផ្លាស់ប្តូរឥរិយាបថដែល Boot មិនគ្រប់គ្រង។
          </li>
          <li>ប្តូរទៅ 4.1.x ចុងក្រោយ ហើយអានផ្នែកទី 9។</li>
          <li>
            ដក migrator, classic starters និង <code>spring-boot-jackson2</code> ចេញ
            បើអ្នកបានប្រើវា។ ពួកវាសម្រាប់តែរយៈពេលផ្លាស់ប្តូរប៉ុណ្ណោះ។
          </li>
        </ol>
        <p>ការប្តូរ version ត្រូវការតែមួយបន្ទាត់ នៅក្នុង parent៖</p>
        <pre>
          <code>{SET_VERSION}</code>
        </pre>
        <p>
          ជាមួយ Gradle ប្តូរ version របស់ plugin <code>org.springframework.boot</code>។
          ពិនិត្យផងដែរថា wrapper របស់អ្នកនៅលើ Gradle 8.14 ឬថ្មីជាងនេះ។
        </p>
        <p>
          ដើម្បីធ្វើផ្នែកតាមទម្រង់ដោយស្វ័យប្រវត្តិ OpenRewrite ផ្តល់{' '}
          <Ext href="https://docs.openrewrite.org/recipes/java/spring/boot4/upgradespringboot_4_0-community-edition">
            recipe សម្រាប់ការ upgrade នេះ
          </Ext>
          ។ ដំណើរការវានៅលើ branch មួយ ហើយពិនិត្យ diff ដូចការផ្លាស់ប្តូរផ្សេងទៀតដែរ។
        </p>

        <h2>3. Starters</h2>
        <p>
          នៅក្នុង 4.x បច្ចេកវិទ្យានីមួយៗមាន module ផ្ទាល់ខ្លួន (
          <code>spring-boot-&lt;technology&gt;</code>), starter ផ្ទាល់ខ្លួន (
          <code>spring-boot-starter-&lt;technology&gt;</code>) និង test starter ផ្ទាល់ខ្លួន (
          <code>spring-boot-starter-&lt;technology&gt;-test</code>)។
          ជួរឈរចុងក្រោយបង្ហាញអ្វីដែលកើតឡើងពិតប្រាកដជាមួយឈ្មោះចាស់នៅលើ {SPRING_BOOT_VERSION}។
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>3.x</th>
                <th>4.x</th>
                <th>ឈ្មោះចាស់នៅលើ {SPRING_BOOT_VERSION}</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>spring-boot-starter-web</code></td>
                <td><code>spring-boot-starter-webmvc</code></td>
                <td>នៅតែ build បាន ប៉ុន្តែ deprecated</td>
              </tr>
              <tr>
                <td><code>spring-boot-starter-web-services</code></td>
                <td><code>spring-boot-starter-webservices</code></td>
                <td>នៅតែមានក្នុង BOM</td>
              </tr>
              <tr>
                <td><code>spring-boot-starter-oauth2-client</code></td>
                <td><code>spring-boot-starter-security-oauth2-client</code></td>
                <td>នៅតែមានក្នុង BOM</td>
              </tr>
              <tr>
                <td><code>spring-boot-starter-oauth2-resource-server</code></td>
                <td><code>spring-boot-starter-security-oauth2-resource-server</code></td>
                <td>នៅតែមានក្នុង BOM</td>
              </tr>
              <tr>
                <td><code>spring-boot-starter-aop</code></td>
                <td><code>spring-boot-starter-aspectj</code></td>
                <td>ត្រូវបានដកចេញ; build បរាជ័យ</td>
              </tr>
              <tr>
                <td><code>spring-boot-starter-undertow</code></td>
                <td>គ្មានទេ។ ប្រើ Tomcat ឬ Jetty។</td>
                <td>ត្រូវបានដកចេញ; build បរាជ័យ</td>
              </tr>
              <tr>
                <td><code>flyway-core</code> តែឯង</td>
                <td><code>spring-boot-starter-flyway</code></td>
                <td>បើគ្មាន starter នោះ Flyway លែង auto-configure ទៀតហើយ</td>
              </tr>
              <tr>
                <td><code>liquibase-core</code> តែឯង</td>
                <td><code>spring-boot-starter-liquibase</code></td>
                <td>បើគ្មាន starter នោះ Liquibase លែង auto-configure ទៀតហើយ</td>
              </tr>
              <tr>
                <td>WAR លើ Tomcat៖ <code>spring-boot-starter-tomcat</code> ជា provided</td>
                <td>Migration guide និយាយឱ្យប្រើ <code>spring-boot-starter-tomcat-runtime</code></td>
                <td>
                  ជាមួយ Maven សូមរក្សាឈ្មោះចាស់៖ អ្វីដែល guide ណែនាំឱ្យជំនួស បានបរាជ័យលើ Tomcat
                  ពិតក្នុងការតេស្ត។ មើល{' '}
                  <Link to="/docs/spring-boot-packaging">ការវេចខ្ចប់ និងការ Deploy</Link>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>Starter ដែលត្រូវបានដកចេញ បរាជ័យភ្លាមពេល Maven អាន project៖</p>
        <pre>
          <code>{REMOVED_STARTER_ERROR}</code>
        </pre>
        <p>
          វានិយាយថា version បាត់ ព្រោះ BOM លែងគ្រប់គ្រង artifact នោះទៀតហើយ។
          កុំបន្ថែម version ដើម្បីឱ្យកំហុសបាត់។ គ្មាន artifact បែបនេះនៅ {SPRING_BOOT_VERSION} ទេ
          ដូច្នេះត្រូវប្តូរឈ្មោះ។
        </p>
        <h3>Classic starters</h3>
        <p>
          ការបំបែកជា modules មានន័យថា class ដែលអ្នកធ្លាប់ទទួលបានដោយចៃដន្យ អាចលែងមាននៅលើ
          classpath។ Classic starters ដាក់ modules ទាំងអស់ត្រឡប់មកវិញដូចក្នុង 3.x
          ដូច្នេះអ្នកអាចជួសជុលបញ្ហាម្តងបន្តិចៗ៖
        </p>
        <pre>
          <code>{CLASSIC_STARTERS}</code>
        </pre>
        <p>
          Application គំរូ build បាន ហើយ tests ទាំងអស់ជោគជ័យពេលបន្ថែមវា។ វាស្តារ modules
          មិនមែន packages ចាស់ទេ ដូច្នេះ imports ដែលបានផ្លាស់ទីនៅតែត្រូវប្តូរ។
          ចាត់ទុកវាជាជំហានមួយតាមផ្លូវ មិនមែនជាគោលដៅទេ៖ វារក្សា auto-configuration ដែលមិនប្រើនៅលើ
          classpath របស់អ្នក ហើយធ្វើឱ្យការចាប់ផ្តើមយឺត។
        </p>

        <h2>4. Imports ដែលបានផ្លាស់ទី</h2>
        <p>
          បរាជ័យទីមួយដែលជួបញឹកញាប់បំផុត គឺកំហុស <code>package ... does not exist</code>{' '}
          មួយជួរវែង។ កំហុសទាំងនេះមកពីការ compile កូដ 3.x ធម្មតានឹង {SPRING_BOOT_VERSION}៖
        </p>
        <pre>
          <code>{COMPILE_ERRORS}</code>
        </pre>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>3.x</th>
                <th>4.x</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest</code></td>
                <td><code>org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest</code></td>
              </tr>
              <tr>
                <td><code>org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc</code></td>
                <td><code>org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc</code></td>
              </tr>
              <tr>
                <td><code>org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest</code></td>
                <td><code>org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest</code></td>
              </tr>
              <tr>
                <td><code>org.springframework.boot.test.mock.mockito.MockBean</code></td>
                <td><code>org.springframework.test.context.bean.override.mockito.MockitoBean</code></td>
              </tr>
              <tr>
                <td><code>org.springframework.boot.test.mock.mockito.SpyBean</code></td>
                <td><code>org.springframework.test.context.bean.override.mockito.MockitoSpyBean</code></td>
              </tr>
              <tr>
                <td><code>org.springframework.boot.test.web.client.TestRestTemplate</code></td>
                <td><code>org.springframework.boot.resttestclient.TestRestTemplate</code></td>
              </tr>
              <tr>
                <td><code>org.springframework.boot.autoconfigure.domain.EntityScan</code></td>
                <td><code>org.springframework.boot.persistence.autoconfigure.EntityScan</code></td>
              </tr>
              <tr>
                <td><code>org.springframework.boot.env.EnvironmentPostProcessor</code></td>
                <td><code>org.springframework.boot.EnvironmentPostProcessor</code></td>
              </tr>
              <tr>
                <td><code>org.springframework.boot.BootstrapRegistry</code></td>
                <td><code>org.springframework.boot.bootstrap.BootstrapRegistry</code></td>
              </tr>
              <tr>
                <td><code>org.springframework.boot.actuate.health.HealthIndicator</code></td>
                <td><code>org.springframework.boot.health.contributor.HealthIndicator</code></td>
              </tr>
              <tr>
                <td><code>org.springframework.boot.web.server.ErrorPage</code></td>
                <td><code>org.springframework.boot.web.error.ErrorPage</code></td>
              </tr>
              <tr>
                <td><code>org.springframework.boot.autoconfigure.web.ServerProperties</code></td>
                <td><code>org.springframework.boot.web.server.autoconfigure.ServerProperties</code></td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          សម្រាប់ class ដែលមិនមានក្នុងបញ្ជីនេះ ស្វែងរកក្នុង{' '}
          <Ext href={`${DOCS}/api/java/index.html`}>Javadoc</Ext> តាមឈ្មោះខ្លីរបស់វា។
          Modules ធ្វើតាមទម្រង់ <code>org.springframework.boot.&lt;technology&gt;</code>{' '}
          ដូច្នេះ package ថ្មីជាធម្មតាចាប់ផ្តើមដោយឈ្មោះបច្ចេកវិទ្យា។ IDE របស់អ្នកក៏អាចរក class
          នោះឃើញដែរ នៅពេល starter ត្រឹមត្រូវនៅលើ classpath។ បើវារកមិនឃើញ មានន័យថា module បាត់៖
          បន្ថែម starter របស់វាជាមុនសិន។
        </p>

        <h2>5. Jackson 3</h2>
        <p>
          Jackson 3 ឥឡូវជាលំនាំដើមសម្រាប់ JSON។ Group ID និង packages របស់វាបានផ្លាស់ទីពី{' '}
          <code>com.fasterxml.jackson</code> ទៅ <code>tools.jackson</code> ដូច្នេះកូដដែល
          import <code>ObjectMapper</code> លែង compile បាន។ ករណីលើកលែងគឺ{' '}
          <code>jackson-annotations</code> ដែលរក្សាឈ្មោះចាស់ ដូច្នេះ <code>@JsonProperty</code>{' '}
          និង <code>@JsonIgnore</code> មិនត្រូវការផ្លាស់ប្តូរទេ។
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>3.x</th>
                <th>4.x</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Bean <code>ObjectMapper</code></td>
                <td>Bean <code>JsonMapper</code>។ ដើម្បីជំនួសវា ត្រូវកំណត់ <code>JsonMapper</code> មិនមែន <code>ObjectMapper</code> ទេ។</td>
              </tr>
              <tr>
                <td><code>Jackson2ObjectMapperBuilderCustomizer</code></td>
                <td><code>JsonMapperBuilderCustomizer</code> នៅក្នុង <code>org.springframework.boot.jackson.autoconfigure</code></td>
              </tr>
              <tr>
                <td><code>@JsonComponent</code></td>
                <td><code>@JacksonComponent</code></td>
              </tr>
              <tr>
                <td><code>@JsonMixin</code></td>
                <td><code>@JacksonMixin</code></td>
              </tr>
              <tr>
                <td><code>JsonObjectSerializer</code></td>
                <td><code>ObjectValueSerializer</code></td>
              </tr>
              <tr>
                <td><code>JsonValueDeserializer</code></td>
                <td><code>ObjectValueDeserializer</code></td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          Jackson 3 ក៏បានផ្លាស់ប្តូរលំនាំដើមមួយចំនួនដែរ ដូច្នេះ JSON output អាចប្រែប្រួលដោយគ្មានកំហុស
          compile។ ប្រៀបធៀប responses ពិតមុននិងក្រោយ បើ API របស់អ្នកមាន clients ពីខាងក្រៅ។ ការកំណត់{' '}
          <code>spring.jackson.use-jackson2-defaults=true</code> នាំលំនាំដើមឱ្យជិតនឹង Jackson 2
          ខណៈអ្នកកំពុងពិនិត្យ។
        </p>
        <p>
          បើ library មួយនៅតែត្រូវការ Jackson 2, module <code>spring-boot-jackson2</code>{' '}
          ដែល deprecated ផ្តល់ <code>ObjectMapper</code> ដែលកំណត់តាម{' '}
          <code>spring.jackson2.*</code>។ វាមានសម្រាប់សម្រួលការផ្លាស់ប្តូរ
          ហើយនឹងត្រូវដកចេញនៅក្នុង release 4.x ពេលក្រោយ។ មើល{' '}
          <Link to="/docs/spring-boot-core-features">មុខងារស្នូល</Link>{' '}
          សម្រាប់របៀបកំណត់ Jackson 3។
        </p>

        <h2>6. Properties</h2>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>3.x</th>
                <th>4.x</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>server.error.*</code></td>
                <td><code>spring.web.error.*</code></td>
              </tr>
              <tr>
                <td><code>spring.data.mongodb.uri</code>, <code>.host</code> និងការកំណត់ connection ផ្សេងទៀត</td>
                <td><code>spring.mongodb.uri</code>, <code>.host</code> ជាដើម។ ការកំណត់ដែលត្រូវការ Spring Data រក្សា prefix ចាស់។</td>
              </tr>
              <tr>
                <td><code>spring.session.redis.*</code></td>
                <td><code>spring.session.data.redis.*</code></td>
              </tr>
              <tr>
                <td><code>spring.dao.exceptiontranslation.enabled</code></td>
                <td><code>spring.persistence.exceptiontranslation.enabled</code></td>
              </tr>
              <tr>
                <td><code>spring.kafka.retry.topic.backoff.random</code></td>
                <td><code>spring.kafka.retry.topic.backoff.jitter</code> ដែលជា <code>Duration</code> ជំនួសឱ្យ boolean</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>លំនាំដើមមួយចំនួនក៏បានផ្លាស់ប្តូរដែរ៖</p>
        <ul>
          <li>
            <code>management.endpoint.health.probes.enabled</code> ឥឡូវជា <code>true</code>{' '}
            ដូច្នេះក្រុម liveness និង readiness មាននៅគ្រប់ទីកន្លែង មិនមែនតែលើ Kubernetes ទេ។
          </li>
          <li>
            <code>spring.devtools.livereload.enabled</code> ឥឡូវមានលំនាំដើម <code>false</code>{' '}
            ហើយ LiveReload ត្រូវបាន deprecated នៅក្នុង 4.1 ដោយគ្មានអ្វីជំនួស។
          </li>
        </ul>
        <h3>Properties migrator</h3>
        <pre>
          <code>{MIGRATOR_DEPENDENCY}</code>
        </pre>
        <p>
          នៅពេលវានៅលើ classpath, Boot ពិនិត្យការកំណត់របស់អ្នកពេលចាប់ផ្តើម ហើយរាយការណ៍ keys ចាស់។
          ពេលអាចធ្វើបាន វាភ្ជាប់ key ចាស់ទៅ key ថ្មីសម្រាប់ការដំណើរការនោះ ដូច្នេះ application
          នៅតែដំណើរការខណៈអ្នកកំពុងជួសជុល៖
        </p>
        <pre>
          <code>{MIGRATOR_RENAMED}</code>
        </pre>
        <p>
          ពេល key ថ្មីមានប្រភេទខុសគ្នា វារាយការណ៍ key នោះនៅកម្រិត ERROR ហើយមិនភ្ជាប់វាទេ។{' '}
          <code>server.error.*</code> មានឥរិយាបថបែបនេះ៖
        </p>
        <pre>
          <code>{MIGRATOR_OUTPUT}</code>
        </pre>
        <p>ដែនកំណត់បីដែលត្រូវចងចាំ៖</p>
        <ul>
          <li>
            របាយការណ៍ទាំងពីរជា log entries ហើយ application នៅតែចាប់ផ្តើម ដូច្នេះត្រូវអាន log
            ជាជាងរង់ចាំការបរាជ័យ។ Key ក្នុងរបាយការណ៍ទីពីរគ្មានប្រសិទ្ធភាពទេ
            រហូតដល់អ្នកប្តូរវាដោយខ្លួនឯង។
          </li>
          <li>
            វាស្គាល់តែ modules នៅលើ classpath ប៉ុណ្ណោះ។ ក្នុងការតេស្ត{' '}
            <code>spring.data.mongodb.uri</code> មិនត្រូវបានរាយការណ៍ទេ នៅក្នុង application
            ដែលគ្មាន module MongoDB។
          </li>
          <li>
            វាមិនឃើញ properties ដែលបន្ថែមយឺត ដូចជាតាម <code>@PropertySource</code> ទេ។
          </li>
        </ul>
        <p>ដក module នេះចេញពេលអ្នកធ្វើរួច; វាមិនមែនសម្រាប់ប្រើក្នុង production ទេ។</p>

        <h2>7. Tests</h2>
        <p>Projects ភាគច្រើនត្រូវការការផ្លាស់ប្តូរបី។</p>
        <p>
          <strong>Mock annotations និង imports។</strong> <code>@MockBean</code> និង{' '}
          <code>@SpyBean</code> បានបាត់ហើយ។ <code>@MockitoBean</code> និង{' '}
          <code>@MockitoSpyBean</code> របស់ Spring Framework ជំនួសវា។ ពួកវាដំណើរការលើ fields
          របស់ test class ប៉ុន្តែមិនដំណើរការនៅក្នុង classes <code>@Configuration</code> ទេ។
        </p>
        <pre>
          <code>{TEST_BEFORE}</code>
        </pre>
        <pre>
          <code>{TEST_AFTER}</code>
        </pre>
        <p>
          <strong>Test starters។</strong> <code>spring-boot-starter-test</code>{' '}
          តែឯងលែងនាំ slices មកទៀតហើយ។ បន្ថែម test starter សម្រាប់បច្ចេកវិទ្យានីមួយៗដែលអ្នកតេស្ត។
          នីមួយៗរួមបញ្ចូល <code>spring-boot-starter-test</code>។
        </p>
        <pre>
          <code>{TEST_STARTERS}</code>
        </pre>
        <p>
          <strong>Test clients។</strong> <code>@SpringBootTest</code>{' '}
          លែងផ្តល់អ្វីៗខាងក្រោមដោយស្វ័យប្រវត្តិទៀតហើយ៖
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>អ្នកចង់បាន</th>
                <th>បន្ថែមទៅ test class</th>
                <th>Dependency</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>MockMvc</code> ឬ <code>MockMvcTester</code></td>
                <td><code>@AutoConfigureMockMvc</code></td>
                <td><code>spring-boot-starter-webmvc-test</code></td>
              </tr>
              <tr>
                <td><code>RestTestClient</code> (ជម្រើសដែលត្រូវបានណែនាំ)</td>
                <td><code>@AutoConfigureRestTestClient</code></td>
                <td><code>spring-boot-resttestclient</code></td>
              </tr>
              <tr>
                <td><code>TestRestTemplate</code></td>
                <td><code>@AutoConfigureTestRestTemplate</code></td>
                <td><code>spring-boot-resttestclient</code>, <code>spring-boot-restclient</code></td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          ការគាំទ្រ test របស់ Spring Security ក៏បានផ្លាស់ទីដែរ៖ <code>@WithMockUser</code>{' '}
          ត្រូវការ <code>spring-boot-starter-security-test</code>។ មើល{' '}
          <Link to="/docs/spring-boot-testing">ការធ្វើតេស្ត</Link> សម្រាប់ឧទាហរណ៍ពេញលេញ។
        </p>

        <h2>8. អ្វីដែលត្រូវបានដកចេញនៅ 4.0</h2>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>បានដកចេញ</th>
                <th>ប្រើជំនួសវិញ</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Undertow</td>
                <td>Tomcat ដែលជាលំនាំដើម ឬ Jetty</td>
              </tr>
              <tr>
                <td>Embedded launch scripts នៅក្នុង executable jars</td>
                <td>Systemd unit ដែលដំណើរការ <code>java -jar</code>; មើល <Link to="/docs/spring-boot-packaging">ការវេចខ្ចប់ និងការ Deploy</Link></td>
              </tr>
              <tr>
                <td>Classic uber-jar loader</td>
                <td>ដកការកំណត់ <code>loaderImplementation</code> ណាមួយចេញពី build របស់អ្នក</td>
              </tr>
              <tr>
                <td>Auto-configuration របស់ Pulsar Reactive</td>
                <td>កំណត់វាដោយខ្លួនឯង</td>
              </tr>
              <tr>
                <td>ការគាំទ្រ Spring Session Hazelcast និង MongoDB</td>
                <td>Boot លែងកំណត់វាឱ្យទៀតហើយ; រៀបចំវាដោយខ្លួនឯង</td>
              </tr>
              <tr>
                <td>ការរួមបញ្ចូល Spock</td>
                <td>ត្រូវបានស្តារវិញនៅ 4.1 សម្រាប់ Groovy 5</td>
              </tr>
              <tr>
                <td>អ្វីៗទាំងអស់ដែល 3.x បានសម្គាល់ថា deprecated</td>
                <td>អ្វីដែលជំនួស ដែលមានឈ្មោះក្នុងការព្រមាន deprecation របស់ 3.5</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          Spring Authorization Server ឥឡូវជាផ្នែកមួយនៃ Spring Security ដូច្នេះត្រូវ override
          version របស់វាដោយ <code>spring-security.version</code> ជំនួសឱ្យ{' '}
          <code>spring-authorization-server.version</code>។
        </p>

        <h2>9. ពី 4.0 ទៅ 4.1</h2>
        <p>ជំហាននេះតូចជាងច្រើន។ ពិនិត្យធាតុទាំងនេះ៖</p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>ការផ្លាស់ប្តូរ</th>
                <th>អ្វីដែលត្រូវធ្វើ</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>អ្វីៗទាំងអស់ដែល deprecated នៅ 4.0 ត្រូវបានដកចេញ</td>
                <td>ដោះស្រាយការព្រមាន deprecation នៅលើ 4.0 មុនពេលប្តូរ</td>
              </tr>
              <tr>
                <td>Jar mode <code>layertools</code> ត្រូវបានដកចេញ</td>
                <td>ប្រើ <code>-Djarmode=tools</code>។ ធ្វើបច្ចុប្បន្នភាព Dockerfiles ដែលនៅតែហៅ mode ចាស់។</td>
              </tr>
              <tr>
                <td><code>-DskipTests</code> លែងរំលង test AOT processing នៅក្នុង plugin Maven</td>
                <td>ប្រើ <code>-Dmaven.test.skip=true</code> ដើម្បីរំលងវាផងដែរ</td>
              </tr>
              <tr>
                <td>Parameters <code>Optional</code> ដែល bind តាម constructor ឥឡូវ bind ទៅ <code>Optional.empty()</code> ជំនួសឱ្យ <code>null</code></td>
                <td>ដកការពិនិត្យ null លើ parameters ទាំងនោះ</td>
              </tr>
              <tr>
                <td><code>spring.data.jpa.repositories.bootstrap-mode</code>៖ <code>deferred</code> ឥឡូវបរាជ័យបើគ្មាន bean <code>AsyncTaskExecutor</code> សមរម្យ ហើយ <code>lazy</code> លែងកំណត់ bootstrap executor ដែល auto-configure ទៀតហើយ</td>
                <td>បើអ្នកកំណត់ property នេះ ត្រូវកំណត់ executor ឬមើល property ថ្មី <code>spring.jpa.bootstrap</code></td>
              </tr>
              <tr>
                <td>ថត base បណ្តោះអាសន្នរបស់ Tomcat ត្រូវបានសម្អាតពេល context បិទ</td>
                <td>កំណត់ <code>server.tomcat.basedir</code> បើអ្នកត្រូវរក្សាវាទុក ឧទាហរណ៍សម្រាប់ access logs</td>
              </tr>
              <tr>
                <td>Task <code>BuildInfo</code> របស់ Gradle ឥឡូវសរសេរ <code>META-INF/build-info.properties</code></td>
                <td>កំណត់ <code>filename</code> ដើម្បីស្តារឈ្មោះចាស់ បើមានអ្វីអានវា</td>
              </tr>
              <tr>
                <td>ការកំណត់លំនាំដើមរបស់ Reactor HTTP client builders បានផ្លាស់ប្តូរ</td>
                <td>ប្រើ <code>withHttpClientDefaults</code> ឬ <code>withoutHttpClientDefaults</code> ដើម្បីជ្រើសរើស</td>
              </tr>
              <tr>
                <td>jOOQ 3.20 ត្រូវការ Java 21 ឬថ្មីជាងនេះ</td>
                <td>ប្តូរទៅ Java 21 បើអ្នកប្រើ jOOQ</td>
              </tr>
              <tr>
                <td>ការគាំទ្រ Apache Derby និង Devtools LiveReload ត្រូវបាន deprecated</td>
                <td>គ្រោងឈប់ប្រើវា</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          Spring Boot 4.2 កំពុងស្ថិតនៅកម្រិត release candidate ពេលសរសេរនេះ។ អាន{' '}
          <Ext href={`${WIKI}/Spring-Boot-4.2-Release-Notes`}>release notes</Ext>{' '}
          របស់វាមុនពេលប្តូរទៅវា។
        </p>
        <h3>អ្វីដែលអ្នកទទួលបាន</h3>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>មុខងារ</th>
                <th>ចាប់ពី</th>
                <th>មាននៅក្នុង</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>HTTP Service Clients៖ interfaces ដែលមាន annotations ជាមួយ auto-configuration</td>
                <td>4.0</td>
                <td><Link to="/docs/spring-boot-integration">HTTP Clients, Caching និង Messaging</Link></td>
              </tr>
              <tr>
                <td>API versioning សម្រាប់ Spring MVC និង WebFlux</td>
                <td>4.0</td>
                <td><Link to="/docs/spring-boot-web">កម្មវិធី Web និង REST APIs</Link></td>
              </tr>
              <tr>
                <td><code>RestTestClient</code></td>
                <td>4.0</td>
                <td><Link to="/docs/spring-boot-testing">ការធ្វើតេស្ត</Link></td>
              </tr>
              <tr>
                <td><code>spring-boot-starter-opentelemetry</code></td>
                <td>4.0</td>
                <td><Link to="/docs/spring-boot-production">Production</Link></td>
              </tr>
              <tr>
                <td>ការគាំទ្រ Spring gRPC</td>
                <td>4.1</td>
                <td><Link to="/docs/spring-boot-integration">HTTP Clients, Caching និង Messaging</Link></td>
              </tr>
              <tr>
                <td>Classpaths តូចជាងមុន ដោយសារ modular starters</td>
                <td>4.0</td>
                <td><Link to="/docs/spring-boot-getting-started">ចាប់ផ្តើមជាមួយ Spring Boot</Link></td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2>10. ការរកមូលហេតុនៃបញ្ហាណាមួយ</h2>
        <p>
          អាន log ពីខាងលើ។ កំហុសទីមួយជាធម្មតាជាមូលហេតុ ហើយអ្វីៗបន្ទាប់ពីនោះជាផលវិបាក។
          ពេលចាប់ផ្តើម រកមើលបដា <code>APPLICATION FAILED TO START</code>៖ failure analyzers
          របស់ Spring Boot បោះពុម្ពការពិពណ៌នាសាមញ្ញនៅទីនោះ ហើយណែនាំវិធីជួសជុល។ នៅពេលនោះមិនគ្រប់គ្រាន់៖
        </p>
        <pre>
          <code>{DIAGNOSTICS}</code>
        </pre>
        <p>
          <code>--debug</code> មិនបើក debug logging នៅគ្រប់ទីកន្លែងទេ; វាផ្តោតលើ core loggers
          ហើយបោះពុម្ពរបាយការណ៍វាយតម្លៃលក្ខខណ្ឌ ដែលបង្ហាញច្បាស់ថាហេតុអ្វី auto-configuration
          នីមួយៗបានអនុវត្ត ឬមិនបានអនុវត្ត។ នៅលើ application ដែលកំពុងដំណើរការ endpoints របស់ Actuator{' '}
          <code>env</code>, <code>configprops</code>, <code>conditions</code>, <code>beans</code>{' '}
          និង <code>mappings</code> បង្ហាញអ្វីដែលវាកំពុងប្រើពិតប្រាកដ។ មើល{' '}
          <Link to="/docs/spring-boot-production">Production</Link>{' '}
          សម្រាប់របៀបបង្ហាញវាដោយសុវត្ថិភាព។
        </p>

        <h2>11. កំហុសពេលចាប់ផ្តើម</h2>
        <h3>Port កំពុងត្រូវបានប្រើរួចហើយ</h3>
        <pre>
          <code>{ERR_PORT}</code>
        </pre>
        <p>
          ជាធម្មតា ការដំណើរការមុនរបស់ application អ្នកនៅតែដំណើរការ ជារឿយៗនៅក្នុង terminal ឬ tab
          IDE ផ្សេង។ រកវា ឬប្តូរ port៖
        </p>
        <pre>
          <code>{FIND_PORT}</code>
        </pre>
        <h3>Failed to configure a DataSource</h3>
        <pre>
          <code>{ERR_DATASOURCE}</code>
        </pre>
        <p>
          អ្នកមាន starter JPA ឬ JDBC ប៉ុន្តែ Boot មិនអាចដឹងថាត្រូវប្រើ database ណាទេ។
          ធ្វើមួយក្នុងចំណោមទាំងនេះ៖ បន្ថែម embedded database ដូចជា H2 សម្រាប់ការអភិវឌ្ឍ, កំណត់{' '}
          <code>spring.datasource.url</code> ឬបើក profile ដែលផ្ទុកការកំណត់ database របស់អ្នក។
          នេះច្រើនកើតឡើងក្នុង production ពេល profile ឬអថេរ environment មិនត្រូវបានកំណត់។ បើ
          application មិនទាន់ត្រូវការ database ទេ សូមដក starter នោះចេញ។
        </p>
        <h3>រក bean ដែលត្រូវការមិនឃើញ</h3>
        <pre>
          <code>{ERR_MISSING_BEAN}</code>
        </pre>
        <p>ពិនិត្យទាំងនេះតាមលំដាប់៖</p>
        <ul>
          <li>
            Class ស្ថិតនៅក្នុង package របស់ main class ឬនៅខាងក្រោមវា។ Class ក្នុង package
            ដែលនៅក្បែរគ្នាមិនដែលត្រូវបាន scan ទេ។ នេះជាមូលហេតុដែលកើតឡើងញឹកញាប់បំផុត។
          </li>
          <li>
            Class មាន stereotype annotation ដូចជា <code>@Service</code> ឬ{' '}
            <code>@Component</code> ឬមាន method <code>@Bean</code> ដែលបង្កើតវា។
          </li>
          <li>
            បើវាជា class ពី library ត្រូវប្រាកដថា starter ដែលកំណត់វានៅលើ classpath។ ក្រោយការបំបែក 4.x
            រឿងនេះធ្វើឱ្យមនុស្សជាច្រើនជួបបញ្ហា៖ <code>ObjectMapper</code> ឬ{' '}
            <code>RestClient.Builder</code> លែងមានទៀតហើយ លុះត្រាតែ module ដែលត្រូវគ្នាមានវត្តមាន។
          </li>
          <li>
            Annotation <code>@Profile</code> ឬ <code>@ConditionalOn...</code>{' '}
            មិនកំពុងដកវាចេញ។ ដំណើរការជាមួយ <code>--debug</code> ដើម្បីដឹង។
          </li>
          <li>
            នៅក្នុង test slice ដូចជា <code>@WebMvcTest</code> មានតែ web beans ប៉ុណ្ណោះ
            ដូច្នេះអ្វីផ្សេងទៀតត្រូវការ <code>@MockitoBean</code>។
          </li>
        </ul>
        <h3>ត្រូវការ bean តែមួយ ប៉ុន្តែរកឃើញច្រើន</h3>
        <pre>
          <code>{ERR_TWO_BEANS}</code>
        </pre>
        <p>
          សម្គាល់មួយដែលត្រូវប្រើជាលំនាំដើមដោយ <code>@Primary</code> ឬដាក់{' '}
          <code>@Qualifier</code> នៅកន្លែង inject ដើម្បីជ្រើសរើស។ បើអ្នកចង់បានទាំងអស់ ទទួលយក{' '}
          <code>List</code> នៃប្រភេទនោះ។
        </p>
        <h3>Circular dependency</h3>
        <pre>
          <code>{ERR_CYCLE}</code>
        </pre>
        <p>
          Beans ពីរត្រូវការគ្នាទៅវិញទៅមក ដូច្នេះគ្មានមួយណាអាចបង្កើតមុនបានទេ។ Spring Boot
          បដិសេធរឿងនេះតាមលំនាំដើម។ ជួសជុលការរចនា ជាជាងបើក{' '}
          <code>spring.main.allow-circular-references</code>៖ ផ្លាស់ទី logic រួមទៅ class
          ទីបីដែលទាំងពីរពឹងផ្អែក ឬបោះ event ជំនួសឱ្យការហៅផ្ទាល់។
        </p>
        <h3>Not a managed type</h3>
        <pre>
          <code>{ERR_MANAGED}</code>
        </pre>
        <p>
          Repository មួយយោងទៅ entity ដែល JPA រកមិនឃើញ។ Entity នៅក្រៅមែកធាង package របស់ main
          class ឬ <code>@EntityScan</code> ផ្ទាល់ខ្លួនមិនរួមបញ្ចូលវា។ ពិនិត្យផងដែរថា class នោះមាន{' '}
          <code>@Entity</code> ពី <code>jakarta.persistence</code>។
        </p>

        <h2>12. កំហុសក្នុង build</h2>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>សារ</th>
                <th>មូលហេតុ និងវិធីជួសជុល</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>package ... does not exist</code></td>
                <td>
                  Import បានផ្លាស់ទី (ផ្នែកទី 4) ឬ module បាត់។ បន្ថែម starter សម្រាប់បច្ចេកវិទ្យានោះ។
                </td>
              </tr>
              <tr>
                <td><code>'dependencies.dependency.version' ... is missing</code></td>
                <td>
                  BOM មិនគ្រប់គ្រង artifact នោះទេ៖ វាយខុស, starter ដែលត្រូវបានដកចេញ (ផ្នែកទី 3) ឬ
                  library ដែល Boot មិនគ្រប់គ្រង ដែលត្រូវការ version ពិតមែន។
                </td>
              </tr>
              <tr>
                <td><code>release version 25 not supported</code></td>
                <td>
                  Build របស់អ្នកដំណើរការលើ JDK ចាស់ជាងអ្វីដែល <code>java.version</code> ស្នើ។{' '}
                  <code>./mvnw -version</code> បង្ហាញ JDK ដែល Maven ប្រើ; កំណត់{' '}
                  <code>JAVA_HOME</code> ទៅ JDK ថ្មីជាងនេះ។
                </td>
              </tr>
              <tr>
                <td><code>UnsupportedClassVersionError</code>, &ldquo;compiled by a more recent version of the Java Runtime&rdquo;</td>
                <td>
                  ផ្ទុយពីខាងលើ៖ អ្នកកំពុងដំណើរការលើ JDK ចាស់ជាង JDK ដែលកូដត្រូវបាន build។ Class files
                  របស់ Java 25 ជា version 69, Java 21 ជា 65, Java 17 ជា 61។ Spring Boot 4
                  ខ្លួនវាត្រូវការ 17។
                </td>
              </tr>
              <tr>
                <td><code>NoSuchMethodError</code>, <code>NoClassDefFoundError</code> ឬ <code>ClassNotFoundException</code> ពេលដំណើរការ</td>
                <td>
                  Versions របស់ libraries មិនត្រូវគ្នា។ ដក version ណាដែលអ្នកកំណត់ដោយដៃលើ dependency
                  ដែល Boot គ្រប់គ្រង រួចរកមូលហេតុដោយ <code>./mvnw dependency:tree</code>។
                  ពិនិត្យថា libraries ពីភាគីទីបីគាំទ្រ Spring Framework 7។
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <h3>No main manifest attribute</h3>
        <pre>
          <code>{ERR_MANIFEST}</code>
        </pre>
        <p>
          អ្នកបានដំណើរការ jar ដែលមិនអាចដំណើរការបាន។ <code>spring-boot-maven-plugin</code>{' '}
          បាត់ពី build ឬអ្នកបានយក jar ធម្មតា៖ Maven រក្សាវាជា <code>*.jar.original</code> ហើយ
          Gradle រក្សាជា <code>*-plain.jar</code>។
        </p>
        <h3>Name for argument not specified</h3>
        <pre>
          <code>{ERR_PARAMETERS}</code>
        </pre>
        <p>
          Spring អានឈ្មោះ parameters ដើម្បីផ្គូផ្គង <code>@PathVariable</code>,{' '}
          <code>@RequestParam</code> និង properties ដែល bind តាម constructor
          ហើយនោះត្រូវការ flag <code>-parameters</code> របស់ compiler។{' '}
          <code>spring-boot-starter-parent</code> និង plugin Gradle កំណត់វាឱ្យអ្នក។
          អ្នកនឹងឃើញកំហុសនេះបើអ្នកមិនប្រើទាំងពីរ ឬបើអ្នក override ការកំណត់ compiler; client ឃើញតែ
          500 ប៉ុណ្ណោះ។ បើក flag នេះនៅក្នុង build និងក្នុង IDE របស់អ្នក ឬដាក់ឈ្មោះ parameter ច្បាស់លាស់
          ដូចក្នុង <code>@PathVariable("id")</code>។
        </p>

        <h2>13. កំហុសពី HTTP requests</h2>
        <p>
          ទាំងនេះមកពី application គំរូដែលបើក Problem Details។ អាន field <code>detail</code>៖
          ជាធម្មតាវាប្រាប់ឈ្មោះបញ្ហា។
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Status</th>
                <th><code>detail</code> ពិត</th>
                <th>មូលហេតុ និងវិធីជួសជុល</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>400</td>
                <td><code>Invalid request content.</code></td>
                <td>
                  Validation បរាជ័យ។ Log កំហុសតាម field ឬបញ្ជូនវាត្រឡប់ពី exception handler។ មើល{' '}
                  <Link to="/docs/spring-boot-web">កម្មវិធី Web និង REST APIs</Link>។
                </td>
              </tr>
              <tr>
                <td>400</td>
                <td><code>Failed to read request</code></td>
                <td>JSON body ខុសទម្រង់ ឬមិនត្រូវនឹងប្រភេទគោលដៅ។</td>
              </tr>
              <tr>
                <td>400</td>
                <td><code>Failed to convert 'id' with value: 'abc'</code></td>
                <td>តម្លៃ path ឬ query មិនអាចបំប្លែងទៅប្រភេទរបស់ parameter បានទេ។</td>
              </tr>
              <tr>
                <td>404</td>
                <td><code>No static resource nope.</code></td>
                <td>
                  គ្មាន controller ណាត្រូវទេ ដូច្នេះ Spring បានសាកឯកសារ static ជាចុងក្រោយ។
                  សារនេះមានន័យថា mapping បាត់។ ពិនិត្យ path, HTTP method និងថា controller
                  កំពុងត្រូវបាន scan។
                </td>
              </tr>
              <tr>
                <td>405</td>
                <td><code>Method 'PATCH' is not supported.</code></td>
                <td>Path មាន ប៉ុន្តែមិនមែនសម្រាប់ HTTP method នោះទេ។</td>
              </tr>
              <tr>
                <td>415</td>
                <td><code>{"Content-Type 'application/x-www-form-urlencoded;charset=UTF-8' is not supported."}</code></td>
                <td>
                  Request គ្មាន content type ជា JSON ទេ។ <code>curl -d</code>{' '}
                  បញ្ជូន form តាមលំនាំដើម ដូច្នេះត្រូវបន្ថែម{' '}
                  <code>-H 'Content-Type: application/json'</code>។
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          <strong>401 ឬ 403</strong> លើគ្រប់ request មានន័យថា Spring Security នៅលើ classpath
          ហើយលំនាំដើមរបស់វាត្រូវបានអនុវត្ត។ POST ដែលទទួល 401 ឬ 403 ខណៈ GET ដំណើរការជាមួយ credentials ដូចគ្នា
          ជាធម្មតាគឺការការពារ CSRF។ មើល <Link to="/docs/spring-boot-security">សុវត្ថិភាព</Link>។
        </p>
        <p>
          <strong>500</strong> មើលទៅខុសគ្នា ព្រោះ exception ដែលមិនត្រូវបានចាប់
          មិនស្ថិតក្នុង Problem Details ទេ ហើយទៅកាន់ handler <code>/error</code> របស់ Boot។
          Response មិនបង្ហាញអ្វីមានប្រយោជន៍ទេ ហើយនោះជាចេតនា ដូច្នេះត្រូវអាន log របស់ server៖
        </p>
        <pre>
          <code>{ERR_TABLE}</code>
        </pre>
        <p>
          កំហុសនេះមានន័យថា table មិនមានទេ។ <code>ddl-auto</code> មានលំនាំដើម{' '}
          <code>none</code> លុះត្រាតែ database ជាប្រភេទ embedded ដូច្នេះក្រៅពី H2
          គ្មានអ្វីបង្កើត schema របស់អ្នកទេ៖ ត្រូវបន្ថែម migration។ មើល{' '}
          <Link to="/docs/spring-boot-data">ការចូលប្រើទិន្នន័យ</Link> ដែលនិយាយផងដែរអំពី{' '}
          <code>LazyInitializationException</code>។
        </p>
        <p>
          Browser ដែលបង្ហាញ <strong>Whitelabel Error Page</strong> គឺជា HTML error view
          លំនាំដើមរបស់ Boot ដែលគ្មានទំព័រកំហុសផ្ទាល់ខ្លួន។ មូលហេតុគឺ status អ្វីដែលវារាយការណ៍។
        </p>

        <h2>បញ្ជីពិនិត្យ</h2>
        <ul>
          <li>Tests ជោគជ័យនៅលើ version បច្ចុប្បន្នមុនពេលចាប់ផ្តើម ហើយការងារស្ថិតនៅលើ branch មួយ។</li>
          <li>Project បានឆ្លងកាត់ 3.5.x ចុងក្រោយ ដោយបានដោះស្រាយការព្រមាន deprecation។</li>
          <li>Java, Kotlin, Gradle និង libraries ពីភាគីទីបី បំពេញកម្រិតអប្បបរមារបស់ 4.x។</li>
          <li>Starters ប្រើឈ្មោះ 4.x ហើយមាន test starter សម្រាប់បច្ចេកវិទ្យានីមួយៗដែលត្រូវតេស្ត។</li>
          <li>Imports ត្រូវបានធ្វើបច្ចុប្បន្នភាព រួមទាំង <code>@MockitoBean</code> ជំនួស <code>@MockBean</code>។</li>
          <li>JSON responses ត្រូវបានប្រៀបធៀបមុននិងក្រោយការប្តូរទៅ Jackson 3។</li>
          <li>Log ពេលចាប់ផ្តើមមិនបង្ហាញរបាយការណ៍ពី <code>spring-boot-properties-migrator</code>។</li>
          <li>Dockerfiles ប្រើ <code>-Djarmode=tools</code> ហើយគ្មានអ្វីពឹងលើ embedded launch scripts ទេ។</li>
          <li>Migrator, classic starters និង <code>spring-boot-jackson2</code> ត្រូវបានដកចេញពី build ចុងក្រោយ។</li>
          <li>Application ស្ថិតនៅលើ release ដែលនៅតែទទួលបានការគាំទ្រ។</li>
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
