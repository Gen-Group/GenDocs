import { Link } from 'react-router-dom'
import type { Doc } from '../types'
import { Ext, SPRING_BOOT_VERSION } from './shared'

const QUICK_PROPERTIES = `# src/main/resources/application.properties
spring.application.name=bookstore
bookstore.support-email=help@example.com

# src/main/resources/application-prod.properties
bookstore.page-size=50`

const BOOKSTORE_PROPERTIES = `package com.example.bookstore;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.context.properties.bind.DefaultValue;

@ConfigurationProperties("bookstore")
public record BookstoreProperties(
        @DefaultValue("20") int pageSize,
        String supportEmail) {
}`

const QUICK_RUNS = `$ java -jar bookstore.jar
$ curl -s localhost:8080/settings
{"pageSize":20,"supportEmail":"help@example.com"}

$ java -jar bookstore.jar --spring.profiles.active=prod
$ curl -s localhost:8080/settings
{"pageSize":50,"supportEmail":"help@example.com"}

$ BOOKSTORE_PAGESIZE=75 java -jar bookstore.jar
$ curl -s localhost:8080/settings
{"pageSize":75,"supportEmail":"help@example.com"}

$ BOOKSTORE_PAGESIZE=75 java -jar bookstore.jar --bookstore.page-size=99
$ curl -s localhost:8080/settings
{"pageSize":99,"supportEmail":"help@example.com"}`

const TRACE_COMMAND = `java -jar bookstore.jar --logging.level.org.springframework.boot.context.config=trace`

const TRACE_OUTPUT = `.b.c.c.ConfigDataEnvironmentContributors : Processing imports [optional:file:./;optional:file:./config/;optional:file:./config/*/]
b.c.c.StandardConfigDataLocationResolver : Skipping missing resource file:./application.yaml
b.c.c.StandardConfigDataLocationResolver : Skipping missing resource file:./application.yml
b.c.c.StandardConfigDataLocationResolver : Skipping missing resource file:./application.xml
b.c.c.StandardConfigDataLocationResolver : Skipping missing resource file:./config/application.yaml
b.c.c.StandardConfigDataLocationResolver : Skipping missing resource file:./config/application.yml
b.c.c.StandardConfigDataLocationResolver : Skipping missing resource file:./config/application.xml
b.c.c.StandardConfigDataLocationResolver : Skipping missing resource file:./config/application.properties
o.s.b.context.config.ConfigDataLoaders   : Loading file [application.properties] using loader org.springframework.boot.context.config.StandardConfigDataLo...`

const SAME_IN_PROPERTIES = `shop.languages[0]=en
shop.languages[1]=km
shop.languages[2]=fr
shop.links.docs=https://docs.example.com
shop.links.help=https://help.example.com`

const SAME_IN_YAML = `shop:
  languages:
  - "en"
  - "km"
  - "fr"
  links:
    docs: "https://docs.example.com"
    help: "https://help.example.com"`

const MULTI_PROPERTIES = `bookstore.page-size=10
#---
spring.config.activate.on-profile=prod
bookstore.page-size=11
#---
spring.config.activate.on-profile=prod & !eu
bookstore.support-email=prod-not-eu@example.com`

const MULTI_RESULT = `# no profile
{"pageSize":10,"supportEmail":"help@example.com"}

# --spring.profiles.active=prod
{"pageSize":11,"supportEmail":"prod-not-eu@example.com"}

# --spring.profiles.active=prod,eu
{"pageSize":11,"supportEmail":"help@example.com"}`

const MULTI_YAML = `bookstore:
  page-size: 10
---
spring:
  config:
    activate:
      on-profile: "prod"
bookstore:
  page-size: 11`

const ENCODING_TEST = `# application.properties saved as UTF-8
shop.links.title=សួស្តី

# what the application receives
{title=áá½áááá¸}`

const ENCODING_FIXES = `# 1. application.yaml is read as UTF-8
shop:
  links:
    title: "សួស្តី"

# 2. escape the characters in application.properties
shop.links.title=\\u179f\\u17bd\\u179f\\u17d2\\u178f\\u17b8

# 3. keep the text in its own file and import it as UTF-8
spring.config.import=file:./text.properties[encoding=utf-8]`

const PLACEHOLDERS = `app.name=Bookstore
app.description=\${app.name} is run by \${app.owner:nobody}
server.port=\${port:8080}`

const PLACEHOLDER_RESULT = `$ java -jar bookstore.jar --port=9000
# the application listens on 9000, and app.description is:
Bookstore is run by nobody`

const RANDOM_PROPS = `app.secret=\${random.value}
app.number=\${random.int}
app.bignumber=\${random.long}
app.uuid=\${random.uuid}
app.under-ten=\${random.int(10)}
app.in-range=\${random.int[1024,65536]}`

const RANDOM_RESULT = `secret=4c9a81794c084ca62763815683c9b291
number=-872826812
bignumber=-5328452149454797928
uuid=358b310a-1c19-422f-8bdd-cad21eb291db
under-ten=8
in-range=34547
secret again=1903df5cd23d943b8683058937af2535`

const ENV_LIST_MAP = `$ SHOP_LANGUAGES_0=km SHOP_LANGUAGES_1=fr \\
  SHOP_LINKS_DOCS=https://A.example SHOP_LINKS_MYDOCS=x \\
  SHOP_CATALOGTIMEOUT=5s SHOP_SHIPPING_FREEOVER=0 \\
  java -jar bookstore.jar

ShopProperties[catalogTimeout=PT5S, maxUpload=10485760B, returnWindow=P14D,
  languages=[km, fr], links={mydocs=x, docs=https://A.example},
  shipping=Shipping[warehouse=Phnom Penh, freeOver=0], maxPageSize=20]`

const MAP_KEYS = `shop.links[/a.b]=one
shop.links./c=two
shop.links.d.e=three

# binds to Map<String, String> as
{/a.b=one, c=two, d.e=three}`

const JSON_FORMS = `# environment variable
SPRING_APPLICATION_JSON='{"bookstore":{"page-size":90}}' java -jar bookstore.jar

# system property
java -Dspring.application.json='{"bookstore":{"page-size":90}}' -jar bookstore.jar

# command-line argument
java -jar bookstore.jar --spring.application.json='{"bookstore":{"page-size":90}}'`

const VALUE_CODE = `@Value("\${bookstore.page-size:20}")
private int kebab;

@Value("\${bookstore.pageSize:20}")
private int camel;

@Value("#{\${bookstore.page-size:20} * 2}")
private int doubled;`

const VALUE_RESULT = `# bookstore.page-size=41 in a file
{"kebab":41,"camel":20,"doubled":82}

# bookstore.pageSize=42 in a file
{"kebab":42,"camel":42,"doubled":84}

# BOOKSTORE_PAGESIZE=43 in the environment
{"kebab":43,"camel":43,"doubled":86}`

const SHOP_PROPERTIES = `package com.example.bookstore;

import java.time.Duration;
import java.time.Period;
import java.util.List;
import java.util.Map;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.PositiveOrZero;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.context.properties.bind.DefaultValue;
import org.springframework.util.unit.DataSize;
import org.springframework.validation.annotation.Validated;

/**
 * Settings for the shop.
 *
 * @param catalogTimeout how long to wait for the catalog service
 * @param maxUpload largest cover image a user can upload
 * @param returnWindow how long a customer can return a book
 * @param languages languages the shop offers
 * @param links named links shown in the page footer
 * @param shipping shipping rules
 * @param maxPageSize largest page a client can request
 */
@ConfigurationProperties("shop")
@Validated
public record ShopProperties(
        @DefaultValue("30s") Duration catalogTimeout,
        @DefaultValue("10MB") DataSize maxUpload,
        @DefaultValue("14d") Period returnWindow,
        @DefaultValue({ "en", "km" }) List<String> languages,
        Map<String, String> links,
        @DefaultValue @Valid Shipping shipping,
        @DefaultValue("20") @Min(1) @Max(200) int maxPageSize) {

    /**
     * Shipping rules.
     *
     * @param warehouse city that ships the orders
     * @param freeOver order total above which shipping is free
     */
    public record Shipping(
            @DefaultValue("Phnom Penh") @NotBlank String warehouse,
            @DefaultValue("5") @PositiveOrZero int freeOver) {
    }
}`

const SHOP_DEFAULTS = `ShopProperties[catalogTimeout=PT30S, maxUpload=10485760B, returnWindow=P14D,
  languages=[en, km], links=null,
  shipping=Shipping[warehouse=Phnom Penh, freeOver=5], maxPageSize=20]`

const MAIL_PROPERTIES = `package com.example.bookstore;

import java.util.ArrayList;
import java.util.List;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties("mail-gateway")
public class MailGatewayProperties {

    /**
     * Whether to send mail at all.
     */
    private boolean enabled;

    /**
     * Host name of the mail gateway.
     */
    private String host = "localhost";

    private final Security security = new Security();

    public boolean isEnabled() {
        return this.enabled;
    }

    public void setEnabled(boolean enabled) {
        this.enabled = enabled;
    }

    public String getHost() {
        return this.host;
    }

    public void setHost(String host) {
        this.host = host;
    }

    public Security getSecurity() {
        return this.security;
    }

    public static class Security {

        private String username;

        private final List<String> roles = new ArrayList<>(List.of("USER"));

        public String getUsername() {
            return this.username;
        }

        public void setUsername(String username) {
            this.username = username;
        }

        public List<String> getRoles() {
            return this.roles;
        }
    }
}`

const MAIL_RESULT = `# no properties set
{"enabled":false,"host":"localhost","username":null,"roles":["USER"]}

# --mail-gateway.enabled=true --mail-gateway.host=smtp.example.com
# --mail-gateway.security.username=books --mail-gateway.security.roles=ADMIN,OPS
{"enabled":true,"host":"smtp.example.com","username":"books","roles":["ADMIN","OPS"]}`

const ENABLE_SCAN = `@SpringBootApplication
@ConfigurationPropertiesScan
public class BookstoreApplication {`

const THIRD_PARTY = `@Configuration(proxyBeanMethods = false)
@EnableConfigurationProperties(MailGatewayProperties.class)
public class ThirdPartyConfiguration {

    @Bean
    @ConfigurationProperties("reports.pool")
    HikariConfig reportsPoolConfig() {
        return new HikariConfig();
    }
}`

const THIRD_PARTY_RESULT = `# --reports.pool.maximum-pool-size=3 --reports.pool.pool-name=reports
{"maximumPoolSize":3,"poolName":"reports"}`

const VALIDATION_ERROR = `APPLICATION FAILED TO START
***************************

Description:

Binding to target com.example.bookstore.ShopProperties failed:

    Property: shop.shipping.freeOver
    Value: "-1"
    Reason: must be greater than or equal to 0

    Property: shop.maxPageSize
    Value: "0"
    Origin: "shop.max-page-size" from property source "commandLineArgs"
    Reason: must be greater than or equal to 1


Action:

Update your application's configuration`

const BIND_ERROR = `Failed to bind properties under 'shop.max-page-size' to int:

    Property: shop.max-page-size
    Value: "abc"
    Origin: "shop.max-page-size" from property source "commandLineArgs"
    Reason: failed to convert java.lang.String to ... int (caused by java.lang.NumberFormatException: For input string: "abc")`

const MERGE_YAML = `shop:
  languages:
  - "en"
  - "km"
  - "fr"
  links:
    docs: "https://docs.example.com"
    help: "https://help.example.com"
---
spring:
  config:
    activate:
      on-profile: "dev"
shop:
  languages:
  - "th"
  links:
    help: "https://dev-help.example.com"
    status: "https://status.example.com"`

const MERGE_RESULT = `# no profile
languages=[en, km, fr]
links={docs=https://docs.example.com, help=https://help.example.com}

# --spring.profiles.active=dev
languages=[th]
links={help=https://dev-help.example.com, status=https://status.example.com, docs=https://docs.example.com}`

const IMPORT_BASIC = `# application.properties
bookstore.page-size=22
spring.config.import=optional:file:./dev.properties

# dev.properties
bookstore.page-size=21`

const IMPORT_RESULT = `# dev.properties absent
{"pageSize":22,"supportEmail":"help@example.com"}

# dev.properties present: the imported file wins over the file that imports it
{"pageSize":21,"supportEmail":"help@example.com"}`

const IMPORT_MISSING = `Description:

Config data resource 'file [missing.properties]' via location 'file:./missing.properties' does not exist

Action:

Check that the value 'file:./missing.properties' at URL [file:application.properties] - 1:22 is correct, or prefix it with 'optional:'`

const IMPORT_FORMS = `# read a properties file as UTF-8
spring.config.import=classpath:import.properties[encoding=utf-8]

# a file with no extension: tell Boot its format
spring.config.import=file:/etc/config/myconfig[.yaml]

# both attributes at once
spring.config.import=file:/etc/config/myconfig[extension=.yaml][encoding=utf-8]

# a whole properties document held in one environment variable
spring.config.import=env:MY_CONFIGURATION

# a local file for development that may not exist
spring.config.import=optional:file:.env[.properties]`

const CONFIGTREE_LAYOUT = `secrets/
  bookstore/
    page-size         contains: 23
    support-email     contains: tree@example.com`

const CONFIGTREE_PROPS = `spring.config.import=optional:configtree:./secrets/`

const CONFIGTREE_RESULT = `{"pageSize":23,"supportEmail":"tree@example.com"}`

const CONFIGTREE_K8S = `# one folder holding the secret files, as Docker and Kubernetes mount them
spring.config.import=optional:configtree:/run/secrets/

# every immediate child folder is a config tree of its own
spring.config.import=optional:configtree:/etc/config/*/`

const CONFIG_NAME = `# look for bookshop.properties as well as application.properties
java -jar bookstore.jar --spring.config.name=application,bookshop

# the environment variable form
SPRING_CONFIG_NAME=application,bookshop java -jar bookstore.jar

# replace the search locations completely, keeping the packaged file
java -jar bookstore.jar --spring.config.location=optional:classpath:/,optional:file:./custom/

# keep the default locations and add one with higher precedence
java -jar bookstore.jar --spring.config.additional-location=optional:file:./custom/`

const ACTIVATE = `# in a file: the command line replaces this value
spring.profiles.active=prod

# on the command line
java -jar bookstore.jar --spring.profiles.active=prod,eu

# as an environment variable
SPRING_PROFILES_ACTIVE=prod java -jar bookstore.jar

# as a system property: it must come before -jar
java -Dspring.profiles.active=prod -jar bookstore.jar

# with the Maven plugin
./mvnw spring-boot:run -Dspring-boot.run.profiles=prod`

const PROFILE_BEANS = `@Configuration(proxyBeanMethods = false)
public class ProfileBeans {

    @Bean
    @Profile("prod")
    ProfileGreeter prodGreeter() {
        return () -> "only in prod";
    }

    @Bean
    @Profile("!prod")
    ProfileGreeter notProdGreeter() {
        return () -> "whenever prod is not active";
    }

    @Bean
    @Profile("prod & eu")
    ProfileGreeter prodAndEuGreeter() {
        return () -> "prod and eu together";
    }

    @Bean
    @Profile({ "dev", "test" })
    ProfileGreeter devOrTestGreeter() {
        return () -> "dev or test";
    }
}`

const PROFILE_BEANS_RESULT = `# no profile
{"active":[],"default":["default"],"greeters":["whenever prod is not active"]}

# prod
{"active":["prod"],"default":["default"],"greeters":["only in prod"]}

# prod,eu
{"active":["prod","eu"],"default":["default"],"greeters":["only in prod","prod and eu together"]}

# dev
{"active":["dev"],"default":["default"],"greeters":["whenever prod is not active","dev or test"]}`

const DEFAULT_PROFILE_LOG = `No active profile set, falling back to 1 default profile: "default"

# --spring.profiles.default=dev
No active profile set, falling back to 1 default profile: "dev"`

const INCLUDE_PROPS = `spring.profiles.include[0]=common
spring.profiles.include[1]=local`

const INCLUDE_LOG = `# --spring.profiles.active=prod
The following 3 profiles are active: "common", "local", "prod"

# no active profile set
The following 2 profiles are active: "common", "local"`

const GROUP_PROPS = `spring.profiles.group.production[0]=proddb
spring.profiles.group.production[1]=prodmq`

const GROUP_LOG = `# --spring.profiles.active=production
The following 3 profiles are active: "production", "proddb", "prodmq"`

const LAST_WINS = `# application-prod.properties sets 12, application-live.properties sets 13

# --spring.profiles.active=prod,live
{"pageSize":13,"supportEmail":"help@example.com"}

# --spring.profiles.active=live,prod
{"pageSize":12,"supportEmail":"help@example.com"}`

const PROFILE_ERROR_ACTIVE = `# spring.profiles.active inside application-prod.properties
Property 'spring.profiles.active' imported from location 'file [application-prod.properties]' is invalid in a profile specific resource [origin: URL [file:application-prod.properties] - 1:24]

# spring.profiles.include in a document with on-profile
Inactive property source 'Config resource 'file [application.properties]' via location 'optional:file:./'' imported from location 'file [application.properties]' cannot contain property 'spring.profiles.include' [origin: URL [file:application.properties] - 2:25]`

const PROFILE_NAME_ERROR = `# --spring.profiles.active=-bad
Caused by: java.lang.IllegalStateException: Profile '-bad' must start and end with a letter or digit`

const EXPAND_MAVEN = `# src/main/resources/application.properties
app.version=@project.version@
app.java-version=@java.version@
app.unknown=@no.such.prop@

# target/classes/application.properties after the build
app.version=0.0.1-SNAPSHOT
app.java-version=25.0.5
app.unknown=@no.such.prop@`

const EXPAND_YAML_OK = `app:
  version: "@project.version@"`

const EXPAND_YAML_ERROR = `while scanning for the next token
found character '@' that cannot start any token. (Do not use @ for indentation)
 in 'reader', line 2, column 12:
      version: @project.version@
               ^`

const EXPAND_NO_PARENT = `<build>
    <resources>
        <resource>
            <directory>src/main/resources</directory>
            <filtering>true</filtering>
        </resource>
    </resources>
    <plugins>
        <plugin>
            <groupId>org.apache.maven.plugins</groupId>
            <artifactId>maven-resources-plugin</artifactId>
            <version>3.5.0</version>
            <configuration>
                <delimiters>
                    <delimiter>@</delimiter>
                </delimiters>
                <useDefaultDelimiters>false</useDefaultDelimiters>
            </configuration>
        </plugin>
    </plugins>
</build>`

const EXPAND_GRADLE = `// build.gradle
tasks.named('processResources') {
    expand(project.properties)
}

# application.properties: Gradle expands \${name}; escape Spring placeholders as \\\${...}
app.name=\${name}
app.description=\${description}`

const PROCESSOR_MAVEN = `<plugin>
    <groupId>org.apache.maven.plugins</groupId>
    <artifactId>maven-compiler-plugin</artifactId>
    <configuration>
        <annotationProcessorPaths>
            <path>
                <groupId>org.springframework.boot</groupId>
                <artifactId>spring-boot-configuration-processor</artifactId>
            </path>
        </annotationProcessorPaths>
    </configuration>
</plugin>`

const PROCESSOR_GRADLE = `dependencies {
    annotationProcessor "org.springframework.boot:spring-boot-configuration-processor"
}`

const METADATA_RESULT = `// target/classes/META-INF/spring-configuration-metadata.json (excerpt)
{"name": "shop.catalog-timeout", "type": "java.time.Duration",
 "description": "how long to wait for the catalog service",
 "sourceType": "com.example.bookstore.ShopProperties", "defaultValue": "30s"}

{"name": "shop.languages", "type": "java.util.List<java.lang.String>",
 "description": "languages the shop offers",
 "sourceType": "com.example.bookstore.ShopProperties", "defaultValue": "[en, km]"}

{"name": "mail-gateway.host", "type": "java.lang.String",
 "description": "Host name of the mail gateway.",
 "sourceType": "com.example.bookstore.MailGatewayProperties", "defaultValue": "localhost"}`

const ACTUATOR_ENABLE = `management.endpoints.web.exposure.include=health,env,configprops
management.endpoint.env.show-values=when-authorized
management.endpoint.configprops.show-values=when-authorized`

const CONFIGPROPS_OUTPUT = `$ BOOKSTORE_PAGESIZE=75 java -jar bookstore.jar
$ curl -s localhost:8080/actuator/configprops/bookstore
{
    "contexts": {
        "bookstore": {
            "beans": {
                "bookstore-com.example.bookstore.BookstoreProperties": {
                    "inputs": {
                        "pageSize": {
                            "value": "75",
                            "origin": "System Environment Property \\"BOOKSTORE_PAGESIZE\\""
                        },
                        "supportEmail": {
                            "value": "help@example.com",
                            "origin": "class path resource [application.properties] from bookstore-0.0.1-SNAPSHOT.jar - 4:25"
                        }
                    },
                    "prefix": "bookstore",
                    "properties": {
                        "pageSize": 75,
                        "supportEmail": "help@example.com"
                    }
                }
            }
        }
    }
}`

const ENV_OUTPUT = `# bookstore.page-size=60 in ./application.properties, BOOKSTORE_PAGESIZE=75 in the environment
$ curl -s localhost:8080/actuator/env/bookstore.page-size
{"activeProfiles":[],"defaultProfiles":["default"],
 "property":{"source":"Config resource 'file [application.properties]' via location 'optional:file:./'","value":"60"},
 "propertySources":[{"name":"server.ports"},{"name":"commandLineArgs"},{"name":"servletConfigInitParams"},
  {"name":"servletContextInitParams"},{"name":"systemProperties"},{"name":"systemEnvironment"},{"name":"random"},
  {"name":"Config resource 'file [application.properties]' via location 'optional:file:./'",
   "property":{"origin":"URL [file:application.properties] - 1:21","value":"60"}},
  {"name":"Config resource 'class path resource [application.properties]' via location 'optional:classpath:/'"},
  {"name":"applicationInfo"},{"name":"Management Server"}]}

$ curl -s localhost:8080/actuator/env/BOOKSTORE_PAGESIZE
{..."property":{"source":"systemEnvironment","value":"75"},...}`

const MASKED_OUTPUT = `# the default, show-values=never
"property":{"source":"Config resource 'file [application.properties]' via location 'optional:file:./'","value":"******"}

# show-values=always with --spring.datasource.password=s3cret
"property":{"source":"commandLineArgs","value":"s3cret"}`

const DOCS = 'https://docs.spring.io/spring-boot'

const references = [
  { href: `${DOCS}/reference/features/external-config.html`, en: 'Externalized configuration', km: 'ការកំណត់ពីខាងក្រៅ' },
  { href: `${DOCS}/reference/features/profiles.html`, en: 'Profiles', km: 'Profiles' },
  { href: `${DOCS}/how-to/properties-and-configuration.html`, en: 'How-to: properties and configuration', km: 'How-to: properties និងការកំណត់' },
  { href: `${DOCS}/appendix/application-properties/index.html`, en: 'Common application properties', km: 'Application properties ទូទៅ' },
  { href: `${DOCS}/specification/configuration-metadata/index.html`, en: 'Configuration metadata', km: 'Configuration metadata' },
  { href: `${DOCS}/specification/configuration-metadata/annotation-processor.html`, en: 'The configuration annotation processor', km: 'Annotation processor សម្រាប់ការកំណត់' },
  { href: `${DOCS}/reference/actuator/endpoints.html`, en: 'Actuator endpoints', km: 'Endpoints របស់ Actuator' },
  { href: `${DOCS}/api/rest/actuator/env.html`, en: 'Actuator env endpoint', km: 'Endpoint env របស់ Actuator' },
  { href: `${DOCS}/api/rest/actuator/configprops.html`, en: 'Actuator configprops endpoint', km: 'Endpoint configprops របស់ Actuator' },
  { href: 'https://spring.io/projects/spring-cloud-vault', en: 'Spring Cloud Vault', km: 'Spring Cloud Vault' },
]

export const configurationDoc: Doc = {
  id: 'doc-spring-boot-configuration',
  slug: 'spring-boot-configuration',
  title: {
    en: 'Configuration and Profiles',
    km: 'ការកំណត់រចនាសម្ព័ន្ធ និង Profiles',
  },
  categoryId: 'spring-boot',
  body: {
    en: (
      <>
        <p className="doc__lede">
          Externalized configuration means the same jar runs everywhere, and only
          its settings change. This page covers Spring Boot {SPRING_BOOT_VERSION}
          &rsquo;s configuration in full: where values can come from and which one
          wins, how names are matched, how to bind them to typed objects, how to
          load secrets, and how profiles switch settings and beans on for one
          environment. Each result below was produced by running the{' '}
          <code>bookstore</code> sample from{' '}
          <Link to="/docs/spring-boot-getting-started">Getting Started</Link>.
        </p>

        <div className="doc__note">
          Configuration is a stack of sources, and the highest source that defines
          a key wins. Put safe defaults in the jar, and override them from outside
          it per environment. When a value surprises you, ask the Actuator{' '}
          <code>configprops</code> endpoint: it shows the value that was actually
          bound and the origin it came from.
        </div>

        <h2>1. A first example</h2>
        <p>
          The sample keeps two settings in a typed class, with one default in code
          and the rest in files:
        </p>
        <pre>
          <code>{QUICK_PROPERTIES}</code>
        </pre>
        <pre>
          <code>{BOOKSTORE_PROPERTIES}</code>
        </pre>
        <p>
          The <code>/settings</code> endpoint returns this object as JSON. The same
          jar gives four different answers:
        </p>
        <pre>
          <code>{QUICK_RUNS}</code>
        </pre>

        <h2>2. Property source precedence</h2>
        <p>
          A property source is any place values can come from. Boot merges them into
          one view called the <code>Environment</code>. This is the full order, from
          lowest to highest precedence:
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Order</th>
                <th>Source</th>
                <th>Notes</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>1 (lowest)</td>
                <td>Default properties</td>
                <td>Set in code with <code>SpringApplication.setDefaultProperties(Map)</code>.</td>
              </tr>
              <tr>
                <td>2</td>
                <td><code>@PropertySource</code> on a <code>@Configuration</code> class</td>
                <td>
                  Added during context refresh, which is too late for{' '}
                  <code>logging.*</code> and <code>spring.main.*</code>. It cannot
                  load YAML or multi-document files.
                </td>
              </tr>
              <tr>
                <td>3</td>
                <td>Config data files</td>
                <td><code>application.properties</code> and YAML. Section 3 gives their internal order.</td>
              </tr>
              <tr>
                <td>4</td>
                <td><code>RandomValuePropertySource</code></td>
                <td>Provides only <code>random.*</code> values.</td>
              </tr>
              <tr>
                <td>5</td>
                <td>OS environment variables</td>
                <td>The usual choice for containers.</td>
              </tr>
              <tr>
                <td>6</td>
                <td>Java system properties</td>
                <td><code>-Dname=value</code> and <code>System.getProperties()</code>.</td>
              </tr>
              <tr>
                <td>7</td>
                <td>JNDI attributes from <code>java:comp/env</code></td>
                <td>Only in an application server.</td>
              </tr>
              <tr>
                <td>8</td>
                <td><code>ServletContext</code> init parameters</td>
                <td>Only in a servlet environment.</td>
              </tr>
              <tr>
                <td>9</td>
                <td><code>ServletConfig</code> init parameters</td>
                <td>Only in a servlet environment.</td>
              </tr>
              <tr>
                <td>10</td>
                <td><code>SPRING_APPLICATION_JSON</code></td>
                <td>Inline JSON in an environment variable or system property.</td>
              </tr>
              <tr>
                <td>11</td>
                <td>Command-line arguments</td>
                <td><code>--name=value</code>.</td>
              </tr>
              <tr>
                <td>12</td>
                <td><code>properties</code> attribute on tests</td>
                <td>On <code>@SpringBootTest</code> and the test slice annotations.</td>
              </tr>
              <tr>
                <td>13</td>
                <td><code>@DynamicPropertySource</code> in tests</td>
                <td>See <Link to="/docs/spring-boot-testing">Testing</Link>.</td>
              </tr>
              <tr>
                <td>14</td>
                <td><code>@TestPropertySource</code> on tests</td>
                <td>See <Link to="/docs/spring-boot-testing">Testing</Link>.</td>
              </tr>
              <tr>
                <td>15 (highest)</td>
                <td>DevTools global settings</td>
                <td>In <code>$HOME/.config/spring-boot</code>, only while DevTools is active.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <h3>The order, tested</h3>
        <p>
          Each row adds one more source to the sample, starting from the jar and
          working upwards. The last column is the <code>pageSize</code> returned by{' '}
          <code>/settings</code>. Relative paths are relative to the folder you run{' '}
          <code>java</code> from.
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>What was added</th>
                <th>Active profile</th>
                <th>Result</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Nothing: the <code>@DefaultValue</code> in the record</td>
                <td>None</td>
                <td>20</td>
              </tr>
              <tr>
                <td><code>application-prod.properties</code> in the jar sets 50</td>
                <td><code>prod</code></td>
                <td>50</td>
              </tr>
              <tr>
                <td><code>./application.properties</code> sets 60</td>
                <td>None</td>
                <td>60</td>
              </tr>
              <tr>
                <td>The same file: an outside file beats a profile file inside the jar</td>
                <td><code>prod</code></td>
                <td>60</td>
              </tr>
              <tr>
                <td><code>./application-prod.properties</code> sets 65</td>
                <td><code>prod</code></td>
                <td>65</td>
              </tr>
              <tr>
                <td><code>./application.yaml</code> sets 61, next to the properties file</td>
                <td>None</td>
                <td>60</td>
              </tr>
              <tr>
                <td><code>./config/application.properties</code> sets 70</td>
                <td>None</td>
                <td>70</td>
              </tr>
              <tr>
                <td>The same file: a profile file beats a plain file from a stronger folder</td>
                <td><code>prod</code></td>
                <td>65</td>
              </tr>
              <tr>
                <td><code>./config/sub/application.properties</code> sets 72</td>
                <td>None</td>
                <td>72</td>
              </tr>
              <tr>
                <td><code>BOOKSTORE_PAGESIZE=75</code> in the environment</td>
                <td>None</td>
                <td>75</td>
              </tr>
              <tr>
                <td><code>-Dbookstore.page-size=80</code></td>
                <td>None</td>
                <td>80</td>
              </tr>
              <tr>
                <td><code>SPRING_APPLICATION_JSON</code> with 90</td>
                <td>None</td>
                <td>90</td>
              </tr>
              <tr>
                <td><code>--bookstore.page-size=99</code></td>
                <td>None</td>
                <td>99</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2>3. Config file locations and order</h2>
        <p>
          Boot looks for <code>application.properties</code> and{' '}
          <code>application.yaml</code> in these places. Later entries override
          earlier ones:
        </p>
        <ol>
          <li>The classpath root, which is <code>src/main/resources</code> in your project.</li>
          <li>The <code>/config</code> package on the classpath.</li>
          <li>The current directory.</li>
          <li>The <code>config/</code> subdirectory of the current directory.</li>
          <li>Immediate child directories of <code>config/</code>.</li>
        </ol>
        <p>Between those files, the kinds of file are considered in this order:</p>
        <ol>
          <li>Application properties packaged inside your jar.</li>
          <li>Profile-specific properties packaged inside your jar.</li>
          <li>Application properties outside your jar.</li>
          <li>Profile-specific properties outside your jar.</li>
        </ol>
        <p>
          This is why a file you place next to the jar can change a production value
          with no rebuild. The current directory is where you started the process, not
          where the jar is. To see what Boot tried to load, raise one logger to{' '}
          <code>trace</code>:
        </p>
        <pre>
          <code>{TRACE_COMMAND}</code>
        </pre>
        <pre>
          <code>{TRACE_OUTPUT}</code>
        </pre>
        <p>
          Use one format throughout an application. If both{' '}
          <code>application.properties</code> and <code>application.yaml</code> exist
          in one location, the properties file takes precedence, as the table above
          shows.
        </p>

        <h2>4. Properties or YAML</h2>
        <p>
          Both formats end up as the same flat keys in the <code>Environment</code>.
          These two listings are equivalent:
        </p>
        <pre>
          <code>{SAME_IN_PROPERTIES}</code>
        </pre>
        <pre>
          <code>{SAME_IN_YAML}</code>
        </pre>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Topic</th>
                <th>Properties</th>
                <th>YAML</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Shape</td>
                <td>One full key per line. Easy to search and to compare.</td>
                <td>Nested. Less repetition for deep keys, but indentation matters.</td>
              </tr>
              <tr>
                <td>Lists</td>
                <td><code>name[0]=a</code> or <code>name=a,b</code></td>
                <td>A YAML list, or <code>a,b</code></td>
              </tr>
              <tr>
                <td>Document separator</td>
                <td><code>#---</code> or <code>!---</code></td>
                <td><code>---</code></td>
              </tr>
              <tr>
                <td>Non-Latin text</td>
                <td>Needs a workaround. See below.</td>
                <td>Works directly.</td>
              </tr>
              <tr>
                <td><code>@PropertySource</code></td>
                <td>Supported, for single-document files.</td>
                <td>Not supported.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          Choose YAML if your configuration is deeply nested, or holds Khmer or other
          non-Latin text. Otherwise properties files are the simpler choice. YAML
          support comes from SnakeYAML, which <code>spring-boot-starter</code> already
          includes. Quote string values in YAML, because a bare value such as{' '}
          <code>no</code> or <code>@token@</code> is not read as you expect.
        </p>
        <h3>Khmer text in application.properties</h3>
        <p>
          This trap matters for any non-Latin language. Properties files are read as
          ISO-8859-1, so UTF-8 Khmer text arrives corrupted, with no error:
        </p>
        <pre>
          <code>{ENCODING_TEST}</code>
        </pre>
        <p>Each of these three fixes returned the correct text in testing:</p>
        <pre>
          <code>{ENCODING_FIXES}</code>
        </pre>
        <h3>Multi-document files</h3>
        <p>
          One physical file can hold several logical documents, processed from top to
          bottom, with later ones overriding earlier ones. In a properties file, the
          separator must be <code>#---</code> or <code>!---</code>, with no space
          before it and exactly three hyphens.
        </p>
        <pre>
          <code>{MULTI_PROPERTIES}</code>
        </pre>
        <pre>
          <code>{MULTI_RESULT}</code>
        </pre>
        <pre>
          <code>{MULTI_YAML}</code>
        </pre>
        <p>
          <code>spring.config.activate.on-profile</code> and{' '}
          <code>spring.config.activate.on-cloud-platform</code> limit a document to
          certain conditions. Section 11 covers profile expressions.
        </p>

        <h2>5. Placeholders and random values</h2>
        <h3>Placeholders</h3>
        <p>
          A value can refer to another property with{' '}
          <code>{'${name}'}</code>, and give a fallback with{' '}
          <code>{'${name:default}'}</code>:
        </p>
        <pre>
          <code>{PLACEHOLDERS}</code>
        </pre>
        <pre>
          <code>{PLACEHOLDER_RESULT}</code>
        </pre>
        <p>
          The third line creates a short argument: <code>--port=9000</code> in place
          of <code>--server.port=9000</code>. It also picks up a <code>PORT</code>{' '}
          environment variable, which some hosting platforms set for you.
        </p>
        <ul>
          <li>
            <strong>Use the canonical form inside a placeholder:</strong> kebab-case
            and lower case, as in <code>{'${bookstore.page-size}'}</code>. Section 6
            shows what goes wrong otherwise.
          </li>
          <li>
            <strong>A missing placeholder may not fail.</strong> With{' '}
            <code>{'bookstore.support-email=${no.such.value}'}</code> the application
            started, and returned the text unchanged:{' '}
            <code>{'{"pageSize":20,"supportEmail":"${no.such.value}"}'}</code>. Give a
            placeholder a default where a missing value is acceptable, and check the
            result in <code>configprops</code> where it is not.
          </li>
        </ul>
        <h3>Random values</h3>
        <pre>
          <code>{RANDOM_PROPS}</code>
        </pre>
        <p>Reading these from the running application:</p>
        <pre>
          <code>{RANDOM_RESULT}</code>
        </pre>
        <p>
          In <code>{'random.int[1024,65536]'}</code> the maximum is exclusive. Note the
          last line: every read through the <code>Environment</code> produced a new
          value. If two components must share a generated value, read it once and pass
          it around, and do not use this for anything that must stay the same across
          restarts or instances.
        </p>

        <h2>6. Relaxed binding and environment variables</h2>
        <p>
          Boot does not require an exact match between a property name and a Java field
          name. For the <code>pageSize</code> component of{' '}
          <code>BookstoreProperties</code>:
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Form</th>
                <th>Where to use it</th>
                <th>Tested result</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>bookstore.page-size</code></td>
                <td>Files. Kebab case is the recommended form.</td>
                <td>Bound</td>
              </tr>
              <tr>
                <td><code>bookstore.pageSize</code></td>
                <td>Files and system properties</td>
                <td>Bound</td>
              </tr>
              <tr>
                <td><code>bookstore.page_size</code></td>
                <td>Files and system properties</td>
                <td>Bound</td>
              </tr>
              <tr>
                <td><code>BOOKSTORE_PAGESIZE</code></td>
                <td>Environment variables</td>
                <td>Bound as an environment variable. Ignored when written in a properties file.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Source</th>
                <th>Simple values</th>
                <th>Lists</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Properties files</td>
                <td>Camel case, kebab case or underscore</td>
                <td><code>[ ]</code> notation or comma-separated</td>
              </tr>
              <tr>
                <td>YAML files</td>
                <td>Camel case, kebab case or underscore</td>
                <td>A YAML list or comma-separated</td>
              </tr>
              <tr>
                <td>Environment variables</td>
                <td>Upper case with underscore as the delimiter</td>
                <td>Numbers surrounded by underscores</td>
              </tr>
              <tr>
                <td>System properties</td>
                <td>Camel case, kebab case or underscore</td>
                <td><code>[ ]</code> notation or comma-separated</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          The prefix in <code>@ConfigurationProperties</code> itself must be in kebab
          case, such as <code>mail-gateway</code>.
        </p>
        <h3>Environment variable rules</h3>
        <p>To turn a property name into an environment variable:</p>
        <ol>
          <li>Replace dots with underscores.</li>
          <li>Remove dashes.</li>
          <li>Convert to upper case.</li>
        </ol>
        <p>
          So <code>spring.main.log-startup-info</code> becomes{' '}
          <code>SPRING_MAIN_LOGSTARTUPINFO</code>. In testing on 4.1.2,{' '}
          <code>BOOKSTORE_PAGE_SIZE</code>, which keeps the dash as an underscore, also
          bound, even though the documentation does not list that form. When both were
          set, <code>BOOKSTORE_PAGESIZE</code> won. Use the documented form.
        </p>
        <p>
          Lists use the index between underscores, or a comma-separated value. Map keys
          are lower-cased, because Boot lower-cases the variable name before binding;
          the value keeps its case. A variable cannot therefore supply a map key with
          upper-case letters.
        </p>
        <pre>
          <code>{ENV_LIST_MAP}</code>
        </pre>
        <p>
          A property such as <code>{'my.service[0].other'}</code> becomes{' '}
          <code>MY_SERVICE_0_OTHER</code>. If several applications share one
          environment, <code>SpringApplication.setEnvironmentPrefix</code> makes this
          one read variables with a prefix, such as{' '}
          <code>INPUT_REMOTE_TIMEOUT</code>.
        </p>
        <h3>Map keys</h3>
        <p>
          Outside square brackets, a key keeps only letters, digits, <code>-</code> and{' '}
          <code>.</code>, so use brackets to preserve other characters. In YAML, quote
          the bracketed key.
        </p>
        <pre>
          <code>{MAP_KEYS}</code>
        </pre>

        <h2>7. Command-line arguments and SPRING_APPLICATION_JSON</h2>
        <p>
          <code>SpringApplication</code> turns each argument starting with{' '}
          <code>--</code> into a property, and it sits above all files and environment
          variables. To turn this off, call{' '}
          <code>SpringApplication.setAddCommandLineProperties(false)</code>.
        </p>
        <p>
          A <code>-D</code> option is a JVM option, so it must come before{' '}
          <code>-jar</code>. In a test,{' '}
          <code>java -jar bookstore.jar -Dspring.profiles.active=prod</code> started
          with the default profile, because everything after the jar name is an
          application argument, and this one does not start with <code>--</code>.
        </p>
        <p>
          <code>SPRING_APPLICATION_JSON</code> packs many properties into one value.
          It helps when a platform makes it hard to set many variables, or when a name
          cannot be used as a variable:
        </p>
        <pre>
          <code>{JSON_FORMS}</code>
        </pre>
        <p>
          A JSON <code>null</code> cannot remove a value. With{' '}
          <code>{'{"bookstore":{"page-size":null}}'}</code> set and a file supplying 72,
          the result was still 72, because a null counts as missing.
        </p>

        <h2>8. @Value and @ConfigurationProperties</h2>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Feature</th>
                <th><code>@ConfigurationProperties</code></th>
                <th><code>@Value</code></th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Relaxed binding</td>
                <td>Yes</td>
                <td>Limited</td>
              </tr>
              <tr>
                <td>Metadata for IDE completion</td>
                <td>Yes</td>
                <td>No</td>
              </tr>
              <tr>
                <td>SpEL expressions</td>
                <td>No</td>
                <td>Yes</td>
              </tr>
              <tr>
                <td>Validation with <code>@Validated</code></td>
                <td>Yes</td>
                <td>No</td>
              </tr>
              <tr>
                <td>Grouping and reuse</td>
                <td>One typed object for the whole group</td>
                <td>One field per key, repeated wherever it is used</td>
              </tr>
              <tr>
                <td>A required key is missing</td>
                <td>The field is <code>null</code> unless validated</td>
                <td>Startup fails</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          Use <code>@ConfigurationProperties</code> for your own settings. Use{' '}
          <code>@Value</code> for one isolated value, or where you need an expression.
        </p>
        <h3>@Value</h3>
        <pre>
          <code>{VALUE_CODE}</code>
        </pre>
        <pre>
          <code>{VALUE_RESULT}</code>
        </pre>
        <p>
          The results confirm the rule from section 5. The kebab-case key found all
          three forms. The camelCase key missed <code>bookstore.page-size</code> in a
          file and fell back to 20, which is the kind of quiet mistake that is hard to
          find later. A key with no default stops startup with{' '}
          <code>{"Could not resolve placeholder 'bookstore.no-such-key' in value \"${bookstore.no-such-key}\""}</code>.
        </p>
        <h3>Records and constructor binding</h3>
        <p>
          A record is the shortest way to write an immutable settings class, and it is
          the default choice. This class covers the features in the rest of this
          section:
        </p>
        <pre>
          <code>{SHOP_PROPERTIES}</code>
        </pre>
        <p>With nothing configured, it binds to:</p>
        <pre>
          <code>{SHOP_DEFAULTS}</code>
        </pre>
        <p>A plain class with a single constructor binds in the same way. The rules are:</p>
        <ul>
          <li>
            The class must be compiled with <code>-parameters</code>. The Boot Gradle
            plugin and the Maven starter parent both do this.
          </li>
          <li>
            The class must be registered by scanning or by{' '}
            <code>@EnableConfigurationProperties</code>. Constructor binding does not
            apply to a <code>@Component</code> or a <code>@Bean</code> method.
          </li>
          <li>
            With several constructors, mark the one to use with{' '}
            <code>@ConstructorBinding</code>.
          </li>
          <li>
            Do not use <code>Optional</code> for a property. A plain type that may be{' '}
            <code>null</code>, or one with a default, is clearer.
          </li>
        </ul>
        <h3>@DefaultValue</h3>
        <ul>
          <li>
            The annotation&rsquo;s text is converted to the target type, so{' '}
            <code>@DefaultValue("30s")</code> works on a <code>Duration</code>.
          </li>
          <li>
            <strong>For a list, write each element separately.</strong>{' '}
            <code>{'@DefaultValue({ "en", "km" })'}</code> gives two elements.{' '}
            <code>@DefaultValue("en,km")</code> gave one element holding the whole
            string, printed as <code>[en,km]</code>, and nothing warned about it.
          </li>
          <li>
            <strong>A nested object is <code>null</code> when none of its keys are set.</strong>{' '}
            An empty <code>@DefaultValue</code> on the parameter, as on{' '}
            <code>shipping</code> above, always creates it, so its own defaults apply.
          </li>
          <li>
            <strong>A map or list with no default is <code>null</code></strong>, as{' '}
            <code>links</code> shows above.
          </li>
          <li>
            <strong>Defaults do not reach the <code>Environment</code>.</strong>{' '}
            <code>{'@Value("${shop.max-page-size}")'}</code> does not see the 20 declared
            on the record, so it needs a default of its own.
          </li>
        </ul>
        <h3>JavaBean binding</h3>
        <p>
          The older style uses a no-argument constructor with getters and setters. Use
          it when you need a mutable class, or when a framework requires one. Keep the
          initial value in the field:
        </p>
        <pre>
          <code>{MAIL_PROPERTIES}</code>
        </pre>
        <pre>
          <code>{MAIL_RESULT}</code>
        </pre>
        <p>
          Setters may be left out only for initialised nested objects, and for
          collections and maps that are initialised with a mutable implementation, as{' '}
          <code>security</code> and <code>roles</code> are here. If you use Lombok, do
          not let it generate a constructor that would turn on constructor binding.
        </p>
        <h3>Registering the class</h3>
        <p>
          A <code>@ConfigurationProperties</code> class does nothing until it is
          registered. Scanning is the normal choice in an application:
        </p>
        <pre>
          <code>{ENABLE_SCAN}</code>
        </pre>
        <p>
          Use <code>@EnableConfigurationProperties</code> in auto-configuration, or to
          register a class conditionally. To bind properties to a class you do not own,
          put <code>@ConfigurationProperties</code> on a <code>@Bean</code> method:
        </p>
        <pre>
          <code>{THIRD_PARTY}</code>
        </pre>
        <pre>
          <code>{THIRD_PARTY_RESULT}</code>
        </pre>
        <p>
          A scanned or enabled class gets a bean name of the form{' '}
          <code>{'<prefix>-<fully qualified class name>'}</code>, such as{' '}
          <code>bookstore-com.example.bookstore.BookstoreProperties</code>. Inject it
          like any other bean. Keep these classes free of other beans; they should deal
          only with the environment.
        </p>
        <h3>Validation</h3>
        <p>
          Add <code>@Validated</code> and constraint annotations, with{' '}
          <code>spring-boot-starter-validation</code> on the classpath. Nested objects
          need <code>@Valid</code> for their constraints to run. Validation makes a bad
          setting stop the application at startup, not fail at some later request:
        </p>
        <pre>
          <code>{VALIDATION_ERROR}</code>
        </pre>
        <h3>Duration, Period and DataSize</h3>
        <p>
          Write these types in your properties class in place of a bare number, so the
          unit is part of the value. These results were all read back from the running
          application:
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Type</th>
                <th>Property value</th>
                <th>Bound value</th>
                <th>Rule</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>Duration</code></td>
                <td><code>500</code></td>
                <td><code>PT0.5S</code></td>
                <td>A bare number is milliseconds, unless <code>@DurationUnit</code> changes it.</td>
              </tr>
              <tr>
                <td><code>Duration</code></td>
                <td><code>500ms</code></td>
                <td><code>PT0.5S</code></td>
                <td>Units: <code>ns</code>, <code>us</code>, <code>ms</code>, <code>s</code>, <code>m</code>, <code>h</code>, <code>d</code>.</td>
              </tr>
              <tr>
                <td><code>Duration</code></td>
                <td><code>2h</code></td>
                <td><code>PT2H</code></td>
                <td>Value and unit together.</td>
              </tr>
              <tr>
                <td><code>Duration</code></td>
                <td><code>PT2M</code></td>
                <td><code>PT2M</code></td>
                <td>ISO-8601 also works.</td>
              </tr>
              <tr>
                <td><code>Period</code></td>
                <td><code>30</code></td>
                <td><code>P30D</code></td>
                <td>A bare number is days, unless <code>@PeriodUnit</code> changes it.</td>
              </tr>
              <tr>
                <td><code>Period</code></td>
                <td><code>1y3d</code></td>
                <td><code>P1Y3D</code></td>
                <td>Units: <code>y</code>, <code>m</code>, <code>w</code>, <code>d</code>.</td>
              </tr>
              <tr>
                <td><code>Period</code></td>
                <td><code>1m2w</code></td>
                <td><code>P1M14D</code></td>
                <td>A week is stored as 7 days.</td>
              </tr>
              <tr>
                <td><code>Period</code></td>
                <td><code>P1Y2M</code></td>
                <td><code>P1Y2M</code></td>
                <td>ISO-8601 also works.</td>
              </tr>
              <tr>
                <td><code>DataSize</code></td>
                <td><code>1048576</code></td>
                <td><code>1048576B</code></td>
                <td>A bare number is bytes, unless <code>@DataSizeUnit</code> changes it.</td>
              </tr>
              <tr>
                <td><code>DataSize</code></td>
                <td><code>512KB</code></td>
                <td><code>524288B</code></td>
                <td>Units: <code>B</code>, <code>KB</code>, <code>MB</code>, <code>GB</code>, <code>TB</code>. They count in 1024s.</td>
              </tr>
              <tr>
                <td><code>DataSize</code></td>
                <td><code>2GB</code></td>
                <td><code>2147483648B</code></td>
                <td>Value and unit together.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          When you replace an old <code>long</code> property, set the unit annotation
          to match what the number used to mean, so existing configuration keeps
          working. An unknown unit, such as <code>5x</code>, stops startup with{' '}
          <code>{"java.lang.IllegalArgumentException: Unknown unit 'x'"}</code>. A value
          of the wrong type gives this:
        </p>
        <pre>
          <code>{BIND_ERROR}</code>
        </pre>
        <p>
          For your own types, register a <code>Converter</code> bean with{' '}
          <code>@ConfigurationPropertiesBinding</code>. Declare its <code>@Bean</code>{' '}
          method <code>static</code>, because these beans are created very early.
        </p>
        <h3>List and map merging</h3>
        <p>
          Lists from different sources are not merged: the highest source replaces the
          entire list. Maps are merged key by key. The rules apply to all property
          sources, not only files.
        </p>
        <pre>
          <code>{MERGE_YAML}</code>
        </pre>
        <pre>
          <code>{MERGE_RESULT}</code>
        </pre>
        <p>
          The <code>dev</code> profile&rsquo;s one-item list removed the other three
          languages, while <code>docs</code> survived in the map. To change one list
          element in an environment, repeat the whole list.
        </p>

        <h2>9. Importing and locating configuration</h2>
        <h3>spring.config.import</h3>
        <p>
          A config file can pull in others. The imported values override the file that
          imports them, wherever the line appears in that file.
        </p>
        <pre>
          <code>{IMPORT_BASIC}</code>
        </pre>
        <pre>
          <code>{IMPORT_RESULT}</code>
        </pre>
        <p>
          Without the <code>optional:</code> prefix, a missing location stops startup.
          The prefix also works on <code>spring.config.location</code> and{' '}
          <code>spring.config.additional-location</code>:
        </p>
        <pre>
          <code>{IMPORT_MISSING}</code>
        </pre>
        <p>
          To ignore every missing location, set <code>spring.config.on-not-found=ignore</code>{' '}
          as a system property or an environment variable. A test with{' '}
          <code>-Dspring.config.on-not-found=ignore</code> started normally. Prefer{' '}
          <code>optional:</code> on the specific location, so that a typo elsewhere
          still fails.
        </p>
        <pre>
          <code>{IMPORT_FORMS}</code>
        </pre>
        <p>
          A location that starts with <code>/</code> or a prefix such as{' '}
          <code>file:</code> or <code>classpath:</code> is fixed. Any other location is
          relative to the file that declares the import. Each location is imported only
          once, however many times it is declared, and profile-specific variants of an
          imported file are also considered.
        </p>
        <h3>Config trees: configtree:</h3>
        <p>
          Kubernetes and Docker can mount configuration as a folder of files. With{' '}
          <code>configtree:</code>, the folder and file names form the property name and
          the file content is the value:
        </p>
        <pre>
          <code>{CONFIGTREE_LAYOUT}</code>
        </pre>
        <pre>
          <code>{CONFIGTREE_PROPS}</code>
        </pre>
        <pre>
          <code>{CONFIGTREE_RESULT}</code>
        </pre>
        <p>
          In this test the files ended in a newline, as files often do, and the bound
          value did not include it.
        </p>
        <pre>
          <code>{CONFIGTREE_K8S}</code>
        </pre>
        <h3>spring.config.name and spring.config.location</h3>
        <pre>
          <code>{CONFIG_NAME}</code>
        </pre>
        <ul>
          <li>
            <strong>They must be set outside config files.</strong> Boot reads them before
            it loads any file. <code>spring.config.name=bookshop</code> inside{' '}
            <code>application.properties</code> had no effect. Use a command-line argument,
            a system property or an environment variable.
          </li>
          <li>
            <strong><code>spring.config.name</code> and <code>spring.config.location</code> replace the defaults.</strong>{' '}
            With only <code>--spring.config.name=bookshop</code>, or only{' '}
            <code>--spring.config.location=optional:file:./custom/</code>, the packaged{' '}
            <code>application.properties</code> was no longer read. The sample then failed
            to start, because the API version settings in that file were gone. The commands
            above keep it.
          </li>
          <li>
            <strong>A directory must end in <code>/</code>.</strong> Without it, startup
            fails with{' '}
            <code>{"File extension is not known to any PropertySourceLoader. If the location is meant to reference a directory, it must end in '/' or File.separator"}</code>.
          </li>
          <li>
            <strong>Commas and semicolons differ.</strong> Comma-separated locations are
            processed in order. Items separated by <code>;</code> form a group at one
            level, which matters for how profile files override each other.
          </li>
        </ul>
        <p>
          The rule for most applications: use <code>spring.config.additional-location</code>{' '}
          or a <code>config/</code> folder next to the jar, and leave the defaults in place.
        </p>

        <h2>10. Handling secrets</h2>
        <p>
          Everything in <code>src/main/resources</code> goes into the jar, and into your
          Git history. Keep real passwords out of both. In order of preference:
        </p>
        <ol>
          <li>
            <strong>A secret manager.</strong> Boot has no built-in encryption for property
            values. <Ext href="https://spring.io/projects/spring-cloud-vault">Spring Cloud Vault</Ext>{' '}
            stores configuration in HashiCorp Vault, and cloud providers have similar
            integrations.
          </li>
          <li>
            <strong>Mounted files with <code>configtree:</code>.</strong> Kubernetes Secrets
            and Docker secrets arrive as files, so they do not appear in the process
            environment.
          </li>
          <li>
            <strong>Environment variables.</strong> These are simple and widely supported, but
            they can leak into child processes, crash reports and <code>docker inspect</code>.
          </li>
          <li>
            <strong>A local file for development only.</strong> Use{' '}
            <code>{'spring.config.import=optional:file:.env[.properties]'}</code>, and add{' '}
            <code>.env</code> to <code>.gitignore</code>.
          </li>
        </ol>
        <p>
          A <code>.env</code> file imported this way is read as a properties file, not as
          environment variables. In testing, <code>bookstore.support-email=...</code> in that
          file was bound, but <code>BOOKSTORE_PAGESIZE=27</code> was ignored and the page size
          stayed at 20. Use property-style names in it.
        </p>
        <p>
          Check what your running application exposes. The next section shows that Actuator
          masks all values by default, and that <code>show-values=always</code> prints
          passwords in clear text. To decrypt values yourself, an{' '}
          <code>EnvironmentPostProcessor</code> can change the <code>Environment</code> before
          the application starts. See <Link to="/docs/spring-boot-security">Security</Link> for
          how to protect the endpoints.
        </p>

        <h2>11. Profiles</h2>
        <p>
          A profile is a named set of configuration and beans, switched on for one
          environment. Typical names are <code>dev</code>, <code>test</code> and{' '}
          <code>prod</code>. Use profiles for real differences between environments. Avoid
          one profile per customer or per setting: values that vary that much belong in
          external properties.
        </p>
        <h3>Activating profiles</h3>
        <pre>
          <code>{ACTIVATE}</code>
        </pre>
        <p>
          <code>spring.profiles.active</code> follows the normal precedence, so a value on the
          command line replaces one in a file. A test with <code>prod</code> in a file and{' '}
          <code>--spring.profiles.active=dev</code> ran with only <code>dev</code>. The log
          always states the result. Check that line first when a profile seems not to apply.
        </p>
        <h3>Profile-specific files</h3>
        <p>
          <code>application-prod.properties</code> and <code>application-prod.yaml</code> are
          loaded from the same locations as <code>application.properties</code>, and always
          override the non-specific file. With several active profiles, the last one wins:
        </p>
        <pre>
          <code>{LAST_WINS}</code>
        </pre>
        <h3>The default profile</h3>
        <p>
          If no profile is active, the profile named <code>default</code> is, so{' '}
          <code>application-default.properties</code> is loaded. In a test that file set 15
          with no profile, and had no effect under <code>dev</code>.{' '}
          <code>spring.profiles.default</code> changes the name:
        </p>
        <pre>
          <code>{DEFAULT_PROFILE_LOG}</code>
        </pre>
        <h3>@Profile on beans</h3>
        <p>
          <code>@Profile</code> limits a <code>@Component</code>, a <code>@Configuration</code>{' '}
          class or a <code>@Bean</code> method to certain profiles. It accepts{' '}
          <code>!</code> for not, <code>{'&'}</code> for and, and <code>|</code> for or:
        </p>
        <pre>
          <code>{PROFILE_BEANS}</code>
        </pre>
        <pre>
          <code>{PROFILE_BEANS_RESULT}</code>
        </pre>
        <p>
          A configuration properties class registered through{' '}
          <code>@EnableConfigurationProperties</code> needs <code>@Profile</code> on that{' '}
          <code>@Configuration</code> class. A scanned one can carry <code>@Profile</code>{' '}
          itself. Avoid making the application&rsquo;s logic depend on{' '}
          <code>prod</code> checks: inject a different bean or a different value.
        </p>
        <h3>spring.profiles.include</h3>
        <p>
          <code>include</code> adds profiles on top of the active ones, and they come first, so
          the active profile can override them:
        </p>
        <pre>
          <code>{INCLUDE_PROPS}</code>
        </pre>
        <pre>
          <code>{INCLUDE_LOG}</code>
        </pre>
        <p>
          Note the second run: with an included profile present, the <code>default</code>{' '}
          profile does not activate. The Java equivalent is{' '}
          <code>SpringApplication.setAdditionalProfiles</code>, which you call before the
          application runs.
        </p>
        <h3>Profile groups</h3>
        <p>A group gives one name to several profiles:</p>
        <pre>
          <code>{GROUP_PROPS}</code>
        </pre>
        <pre>
          <code>{GROUP_LOG}</code>
        </pre>
        <p>
          Prefer a group over <code>include</code> when several profiles belong together for one
          purpose, because it activates them only when that purpose is selected.
        </p>
        <h3>spring.config.activate.on-profile</h3>
        <p>
          Section 4 showed this in a multi-document file. It accepts a name, a list where any
          one must match, or an expression such as <code>prod | staging</code> or{' '}
          <code>{'prod & !eu'}</code>. Both forms of file work; a single multi-document file
          keeps related settings together, while separate files are easier to replace from
          outside the jar.
        </p>
        <h3>Restrictions</h3>
        <p>
          <code>spring.profiles.active</code>, <code>spring.profiles.default</code>,{' '}
          <code>spring.profiles.include</code> and <code>spring.profiles.group</code> can only
          appear in non-profile-specific documents. They cannot be set in{' '}
          <code>application-prod.properties</code> or in a document with{' '}
          <code>on-profile</code>, because that would let a profile activate other profiles
          partway through loading. Both mistakes stop startup:
        </p>
        <pre>
          <code>{PROFILE_ERROR_ACTIVE}</code>
        </pre>
        <h3>Naming</h3>
        <p>
          By default, profile names may contain letters, numbers and the characters{' '}
          <code>-</code>, <code>_</code>, <code>.</code>, <code>+</code> and <code>@</code>, and
          must start and end with a letter or number:
        </p>
        <pre>
          <code>{PROFILE_NAME_ERROR}</code>
        </pre>
        <p>
          <code>spring.profiles.validate=false</code> in a config file removes this check, and
          the same run then started with the profile <code>-bad</code>. Keep the check on, and
          use short lower-case names. In tests, activate profiles with{' '}
          <code>@ActiveProfiles</code>; see <Link to="/docs/spring-boot-testing">Testing</Link>.
        </p>

        <h2>12. Build-time property expansion</h2>
        <p>
          Some values already exist in your build file, such as the project version. With the
          starter parent, Maven replaces <code>@name@</code> tokens in{' '}
          <code>application*.properties</code> and YAML files when it copies them to{' '}
          <code>target/classes</code>:
        </p>
        <pre>
          <code>{EXPAND_MAVEN}</code>
        </pre>
        <ul>
          <li>
            <strong>Why <code>@</code>:</strong> the parent changes Maven&rsquo;s delimiter so
            that it does not touch Spring&rsquo;s <code>{'${...}'}</code> placeholders. The{' '}
            <code>resource.delimiter</code> property controls it.
          </li>
          <li>
            <strong>Unknown tokens stay as text.</strong> There is no build error for a
            misspelled name, as <code>app.unknown</code> shows.
          </li>
          <li>
            <strong><code>@java.version@</code> is not your POM value.</strong> The POM said 25,
            but the output was 25.0.5, the running JDK&rsquo;s version from the Java system
            property of the same name. Use your own property name to get the POM value.
          </li>
          <li>
            <strong>Quote tokens in YAML.</strong> <code>@</code> cannot start a YAML value, so
            an unexpanded token breaks parsing, as happens if the file is loaded without Maven
            filtering it.
          </li>
          <li><strong>Test resources are not filtered</strong>, only <code>src/main/resources</code>.</li>
        </ul>
        <pre>
          <code>{EXPAND_YAML_OK}</code>
        </pre>
        <pre>
          <code>{EXPAND_YAML_ERROR}</code>
        </pre>
        <p>Without the starter parent, set up the filtering yourself:</p>
        <pre>
          <code>{EXPAND_NO_PARENT}</code>
        </pre>
        <p>
          Gradle does this with the <code>processResources</code> task. Its{' '}
          <code>expand</code> method uses the same <code>{'${...}'}</code> syntax as Spring, so
          any Spring placeholders in those files must be escaped:
        </p>
        <pre>
          <code>{EXPAND_GRADLE}</code>
        </pre>

        <h2>13. Configuration metadata</h2>
        <p>
          The <code>spring-boot-configuration-processor</code> annotation processor reads your{' '}
          <code>@ConfigurationProperties</code> classes while compiling, and writes a JSON file.
          IDEs use it to offer completion, documentation and validation for your own keys in{' '}
          <code>application.properties</code>. It has no effect at runtime.
        </p>
        <pre>
          <code>{PROCESSOR_MAVEN}</code>
        </pre>
        <pre>
          <code>{PROCESSOR_GRADLE}</code>
        </pre>
        <p>
          The Maven configuration needs <code>maven-compiler-plugin</code> 3.12.0 or later, which
          the starter parent provides, and it takes the processor&rsquo;s version from the parent.
          Building the classes in this page produced:
        </p>
        <pre>
          <code>{METADATA_RESULT}</code>
        </pre>
        <ul>
          <li>
            <strong>Descriptions</strong> come from field Javadoc on a JavaBean class, and from{' '}
            <code>@param</code> tags on a record, as written in <code>ShopProperties</code>. Write
            plain text, because the processor copies it as is.
          </li>
          <li>
            <strong>Defaults</strong> come from field initial values and{' '}
            <code>@DefaultValue</code>. The processor cannot detect a default on a collection
            built in a field initialiser; <code>mail-gateway.security.roles</code> has none in the
            generated file.
          </li>
          <li>
            <strong>Extra entries</strong> go in{' '}
            <code>META-INF/additional-spring-configuration-metadata.json</code>, which the
            processor merges into the result. Use it for keys that no class binds, such as those
            read with <code>@Value</code>.
          </li>
          <li>
            <strong>With Lombok</strong>, make sure Lombok&rsquo;s processor runs first. List them
            in that order.
          </li>
        </ul>

        <h2>14. Debugging configuration</h2>
        <h3>Expose the endpoints</h3>
        <p>
          The Actuator <code>env</code> and <code>configprops</code> endpoints are not exposed by
          default; the sample answers 404 at <code>/actuator/env</code>. Add them where only
          trusted people can reach them. They show all values as <code>******</code> until you
          change <code>show-values</code>, whose default is <code>never</code>:
        </p>
        <pre>
          <code>{ACTUATOR_ENABLE}</code>
        </pre>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th><code>show-values</code></th>
                <th>Result</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>never</code></td>
                <td>All values masked. This is the default.</td>
              </tr>
              <tr>
                <td><code>when-authorized</code></td>
                <td>Clear text for an authenticated user with the right role. An anonymous caller in the test saw <code>******</code>.</td>
              </tr>
              <tr>
                <td><code>always</code></td>
                <td>Clear text for everyone who can reach the endpoint, including passwords.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <pre>
          <code>{MASKED_OUTPUT}</code>
        </pre>
        <h3>configprops: what was bound</h3>
        <p>
          Start here. It shows the final value of each <code>@ConfigurationProperties</code> bean
          and where each value came from, down to the file and line. This run set{' '}
          <code>show-values</code> to <code>always</code>, to show the values:
        </p>
        <pre>
          <code>{CONFIGPROPS_OUTPUT}</code>
        </pre>
        <h3>env: what each source holds</h3>
        <p>
          <code>/actuator/env</code> lists all sources from highest to lowest precedence.{' '}
          <code>/actuator/env/NAME</code> shows one key. Be careful with this lookup, because it
          does not behave like binding. In the test below, the application was really using 75,
          as <code>configprops</code> shows above, but the kebab-case lookup reported the 60 from
          the file, because the environment variable is stored under a different name:
        </p>
        <pre>
          <code>{ENV_OUTPUT}</code>
        </pre>
        <p>
          When only the environment variable was set, the same kebab-case lookup returned an
          empty 404 response. Look up the name exactly as the source writes it, and trust{' '}
          <code>configprops</code> for the value in use. More on these endpoints is on the{' '}
          <Link to="/docs/spring-boot-production">Production</Link> page.
        </p>
        <h3>A debugging sequence</h3>
        <ol>
          <li>Check the profile line in the startup log.</li>
          <li>Look at <code>configprops</code> for the bound value and its origin.</li>
          <li>Look at <code>env</code> to see which sources hold the key, and under which name.</li>
          <li>
            If a file seems ignored, log{' '}
            <code>org.springframework.boot.context.config</code> at <code>trace</code>, as in
            section 3.
          </li>
          <li>Check that the working directory is the one you think it is.</li>
        </ol>

        <h2>15. Troubleshooting</h2>
        <ol>
          <li>
            <strong>A setting in a file has no effect.</strong> Something higher in section 2 is
            setting it, often an environment variable or a profile file. Check{' '}
            <code>configprops</code>.
          </li>
          <li>
            <strong>Binding to target com.example.bookstore.ShopProperties failed</strong> A value
            broke a validation constraint. The message names the property, the value and the
            rule. Fix the value where <code>Origin</code> says it was set.
          </li>
          <li>
            <strong>{"Failed to bind properties under 'shop.max-page-size' to int"}</strong> The value
            cannot convert to the target type. Check for a typo or a wrong unit.
          </li>
          <li>
            <strong>{"Could not resolve placeholder 'bookstore.no-such-key'"}</strong> An{' '}
            <code>@Value</code> names a key that no source defines. Define it or add a default with{' '}
            <code>:</code>.
          </li>
          <li>
            <strong>{"Config data resource 'file [missing.properties]' via location 'file:./missing.properties' does not exist"}</strong>{' '}
            Fix the path, or add <code>optional:</code> if the file may be absent.
          </li>
          <li>
            <strong>{"Property 'spring.profiles.active' imported from location ... is invalid in a profile specific resource"}</strong>{' '}
            Move the line to a non-profile file. Use a group for profiles that belong together.
          </li>
          <li>
            <strong>{"Profile '-bad' must start and end with a letter or digit"}</strong> Rename the
            profile.
          </li>
          <li>
            <strong>{"found character '@' that cannot start any token"}</strong> Quote the token in
            YAML, and check that the file went through the Maven build. An IDE run that skips
            resource filtering shows the same error.
          </li>
          <li>
            <strong>Khmer text looks like <code>áá½áááá¸</code>.</strong> A properties file was read
            as ISO-8859-1. See the three fixes in section 4.
          </li>
          <li>
            <strong>A value is <code>null</code> even though it is set.</strong> Check the prefix and
            the name, then check that the class is registered. A misspelled key is not an error by
            default.
          </li>
          <li>
            <strong>A profile does not activate from <code>-D</code>.</strong> The option came after{' '}
            <code>-jar</code>. Move it before.
          </li>
        </ol>

        <h2>Checklist</h2>
        <ul>
          <li>Safe defaults live in the jar, and environments override them from outside.</li>
          <li>No real password or token is in <code>src/main/resources</code> or Git.</li>
          <li>Your own settings use <code>@ConfigurationProperties</code> records with <code>@Validated</code>.</li>
          <li>Property names in files are lower-case kebab, as are names in <code>@Value</code> and placeholders.</li>
          <li>Time and size settings use <code>Duration</code>, <code>Period</code> and <code>DataSize</code>.</li>
          <li>List defaults use <code>{'@DefaultValue({ "a", "b" })'}</code>, and overrides repeat the whole list.</li>
          <li>Non-Latin text is in YAML, escaped, or imported with <code>[encoding=utf-8]</code>.</li>
          <li>Optional locations have the <code>optional:</code> prefix, and required ones do not.</li>
          <li><code>spring.profiles.*</code> keys appear only in non-profile documents.</li>
          <li>The startup log shows the profiles you expect.</li>
          <li><code>env</code> and <code>configprops</code> are secured, and <code>show-values</code> is not <code>always</code>.</li>
          <li>The metadata processor is configured for classes that other developers will set.</li>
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
          ការកំណត់ពីខាងក្រៅមានន័យថា jar តែមួយដំណើរការគ្រប់ទីកន្លែង ហើយមានតែការកំណត់របស់វាប៉ុណ្ណោះដែលផ្លាស់ប្តូរ។
          ទំព័រនេះគ្របដណ្តប់ការកំណត់របស់ Spring Boot {SPRING_BOOT_VERSION} ពេញលេញ៖
          តម្លៃអាចមកពីណាខ្លះ ហើយមួយណាឈ្នះ ឈ្មោះត្រូវបានផ្គូផ្គងយ៉ាងដូចម្តេច របៀបភ្ជាប់ពួកវាទៅ
          objects ដែលមានប្រភេទ របៀបផ្ទុកអាថ៌កំបាំង និងរបៀបដែល profiles បើកការកំណត់ និង beans
          សម្រាប់ environment មួយ។ លទ្ធផលនីមួយៗខាងក្រោមបានមកពីការដំណើរការគំរូ{' '}
          <code>bookstore</code> ពី{' '}
          <Link to="/docs/spring-boot-getting-started">ចាប់ផ្តើមជាមួយ Spring Boot</Link>។
        </p>

        <div className="doc__note">
          ការកំណត់គឺជាជង់នៃប្រភព ហើយប្រភពខ្ពស់បំផុតដែលកំណត់ key មួយឈ្នះ។ ដាក់តម្លៃលំនាំដើមដែលមានសុវត្ថិភាពក្នុង
          jar ហើយសរសេរជំនួសពីខាងក្រៅតាម environment នីមួយៗ។ ពេលតម្លៃមួយធ្វើឱ្យអ្នកភ្ញាក់ផ្អើល
          សូមសួរ endpoint <code>configprops</code> របស់ Actuator៖
          វាបង្ហាញតម្លៃដែលបានភ្ជាប់ពិតប្រាកដ និងប្រភពដែលវាមកពី។
        </div>

        <h2>1. ឧទាហរណ៍ដំបូង</h2>
        <p>
          គំរូនេះរក្សាការកំណត់ពីរក្នុង class ដែលមានប្រភេទ ដោយមានតម្លៃលំនាំដើមមួយក្នុងកូដ
          ហើយផ្នែកដែលនៅសល់ក្នុងឯកសារ៖
        </p>
        <pre>
          <code>{QUICK_PROPERTIES}</code>
        </pre>
        <pre>
          <code>{BOOKSTORE_PROPERTIES}</code>
        </pre>
        <p>
          Endpoint <code>/settings</code> ត្រឡប់ object នេះជា JSON។ Jar តែមួយផ្តល់ចម្លើយបួនខុសគ្នា៖
        </p>
        <pre>
          <code>{QUICK_RUNS}</code>
        </pre>

        <h2>2. អាទិភាពនៃ property sources</h2>
        <p>
          Property source គឺជាកន្លែងណាក៏ដោយដែលតម្លៃអាចមកពី។ Boot បញ្ចូលពួកវាទៅក្នុងទិដ្ឋភាពតែមួយហៅថា{' '}
          <code>Environment</code>។ នេះជាលំដាប់ពេញលេញ ពីអាទិភាពទាបបំផុតទៅខ្ពស់បំផុត៖
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>លំដាប់</th>
                <th>ប្រភព</th>
                <th>កំណត់សម្គាល់</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>1 (ទាបបំផុត)</td>
                <td>Default properties</td>
                <td>កំណត់ក្នុងកូដដោយ <code>SpringApplication.setDefaultProperties(Map)</code>។</td>
              </tr>
              <tr>
                <td>2</td>
                <td><code>@PropertySource</code> លើ class <code>@Configuration</code></td>
                <td>
                  បន្ថែមអំឡុងពេល context refresh ដែលយឺតពេកសម្រាប់{' '}
                  <code>logging.*</code> និង <code>spring.main.*</code>។
                  វាមិនអាចផ្ទុក YAML ឬឯកសារ multi-document បានទេ។
                </td>
              </tr>
              <tr>
                <td>3</td>
                <td>ឯកសារ config data</td>
                <td><code>application.properties</code> និង YAML។ ផ្នែកទី 3 ផ្តល់លំដាប់ខាងក្នុងរបស់ពួកវា។</td>
              </tr>
              <tr>
                <td>4</td>
                <td><code>RandomValuePropertySource</code></td>
                <td>ផ្តល់តែតម្លៃ <code>random.*</code> ប៉ុណ្ណោះ។</td>
              </tr>
              <tr>
                <td>5</td>
                <td>អថេរ environment របស់ OS</td>
                <td>ជម្រើសធម្មតាសម្រាប់ containers។</td>
              </tr>
              <tr>
                <td>6</td>
                <td>Java system properties</td>
                <td><code>-Dname=value</code> និង <code>System.getProperties()</code>។</td>
              </tr>
              <tr>
                <td>7</td>
                <td>JNDI attributes ពី <code>java:comp/env</code></td>
                <td>តែក្នុង application server ប៉ុណ្ណោះ។</td>
              </tr>
              <tr>
                <td>8</td>
                <td>Init parameters របស់ <code>ServletContext</code></td>
                <td>តែក្នុង servlet environment ប៉ុណ្ណោះ។</td>
              </tr>
              <tr>
                <td>9</td>
                <td>Init parameters របស់ <code>ServletConfig</code></td>
                <td>តែក្នុង servlet environment ប៉ុណ្ណោះ។</td>
              </tr>
              <tr>
                <td>10</td>
                <td><code>SPRING_APPLICATION_JSON</code></td>
                <td>JSON ក្នុងជួរនៅក្នុងអថេរ environment ឬ system property។</td>
              </tr>
              <tr>
                <td>11</td>
                <td>Command-line arguments</td>
                <td><code>--name=value</code>។</td>
              </tr>
              <tr>
                <td>12</td>
                <td>Attribute <code>properties</code> លើតេស្ត</td>
                <td>លើ <code>@SpringBootTest</code> និង annotations របស់ test slice។</td>
              </tr>
              <tr>
                <td>13</td>
                <td><code>@DynamicPropertySource</code> ក្នុងតេស្ត</td>
                <td>មើល <Link to="/docs/spring-boot-testing">ការធ្វើតេស្ត</Link>។</td>
              </tr>
              <tr>
                <td>14</td>
                <td><code>@TestPropertySource</code> លើតេស្ត</td>
                <td>មើល <Link to="/docs/spring-boot-testing">ការធ្វើតេស្ត</Link>។</td>
              </tr>
              <tr>
                <td>15 (ខ្ពស់បំផុត)</td>
                <td>ការកំណត់សកលរបស់ DevTools</td>
                <td>នៅក្នុង <code>$HOME/.config/spring-boot</code> តែពេល DevTools សកម្មប៉ុណ្ណោះ។</td>
              </tr>
            </tbody>
          </table>
        </div>
        <h3>លំដាប់នេះ ដែលបានតេស្ត</h3>
        <p>
          ជួរនីមួយៗបន្ថែមប្រភពមួយទៀតទៅគំរូ ដោយចាប់ផ្តើមពី jar ហើយឡើងទៅលើ។ ជួរឈរចុងក្រោយគឺ{' '}
          <code>pageSize</code> ដែល <code>/settings</code> ត្រឡប់។ ផ្លូវដែលទាក់ទងគឺធៀបនឹងថតដែលអ្នកដំណើរការ{' '}
          <code>java</code>។
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>អ្វីដែលបានបន្ថែម</th>
                <th>Profile សកម្ម</th>
                <th>លទ្ធផល</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>គ្មានអ្វីសោះ៖ <code>@DefaultValue</code> ក្នុង record</td>
                <td>គ្មាន</td>
                <td>20</td>
              </tr>
              <tr>
                <td><code>application-prod.properties</code> ក្នុង jar កំណត់ 50</td>
                <td><code>prod</code></td>
                <td>50</td>
              </tr>
              <tr>
                <td><code>./application.properties</code> កំណត់ 60</td>
                <td>គ្មាន</td>
                <td>60</td>
              </tr>
              <tr>
                <td>ឯកសារដដែល៖ ឯកសារនៅខាងក្រៅឈ្នះឯកសារ profile ក្នុង jar</td>
                <td><code>prod</code></td>
                <td>60</td>
              </tr>
              <tr>
                <td><code>./application-prod.properties</code> កំណត់ 65</td>
                <td><code>prod</code></td>
                <td>65</td>
              </tr>
              <tr>
                <td><code>./application.yaml</code> កំណត់ 61 នៅក្បែរឯកសារ properties</td>
                <td>គ្មាន</td>
                <td>60</td>
              </tr>
              <tr>
                <td><code>./config/application.properties</code> កំណត់ 70</td>
                <td>គ្មាន</td>
                <td>70</td>
              </tr>
              <tr>
                <td>ឯកសារដដែល៖ ឯកសារ profile ឈ្នះឯកសារធម្មតាពីថតដែលខ្លាំងជាង</td>
                <td><code>prod</code></td>
                <td>65</td>
              </tr>
              <tr>
                <td><code>./config/sub/application.properties</code> កំណត់ 72</td>
                <td>គ្មាន</td>
                <td>72</td>
              </tr>
              <tr>
                <td><code>BOOKSTORE_PAGESIZE=75</code> ក្នុង environment</td>
                <td>គ្មាន</td>
                <td>75</td>
              </tr>
              <tr>
                <td><code>-Dbookstore.page-size=80</code></td>
                <td>គ្មាន</td>
                <td>80</td>
              </tr>
              <tr>
                <td><code>SPRING_APPLICATION_JSON</code> ជាមួយ 90</td>
                <td>គ្មាន</td>
                <td>90</td>
              </tr>
              <tr>
                <td><code>--bookstore.page-size=99</code></td>
                <td>គ្មាន</td>
                <td>99</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2>3. ទីតាំង និងលំដាប់នៃឯកសារ config</h2>
        <p>
          Boot រក <code>application.properties</code> និង{' '}
          <code>application.yaml</code> នៅកន្លែងទាំងនេះ។ ធាតុក្រោយៗសរសេរជំនួសធាតុមុនៗ៖
        </p>
        <ol>
          <li>Root នៃ classpath ដែលជា <code>src/main/resources</code> ក្នុង project របស់អ្នក។</li>
          <li>Package <code>/config</code> នៅលើ classpath។</li>
          <li>ថតបច្ចុប្បន្ន។</li>
          <li>ថតរង <code>config/</code> នៃថតបច្ចុប្បន្ន។</li>
          <li>ថតកូនផ្ទាល់នៃ <code>config/</code>។</li>
        </ol>
        <p>ក្នុងចំណោមឯកសារទាំងនោះ ប្រភេទឯកសារត្រូវបានពិចារណាតាមលំដាប់នេះ៖</p>
        <ol>
          <li>Application properties ដែលវេចខ្ចប់ក្នុង jar របស់អ្នក។</li>
          <li>Properties តាម profile ដែលវេចខ្ចប់ក្នុង jar របស់អ្នក។</li>
          <li>Application properties នៅក្រៅ jar របស់អ្នក។</li>
          <li>Properties តាម profile នៅក្រៅ jar របស់អ្នក។</li>
        </ol>
        <p>
          នេះជាមូលហេតុដែលឯកសារដែលអ្នកដាក់ក្បែរ jar អាចផ្លាស់ប្តូរតម្លៃ production ដោយមិនចាំបាច់
          build ឡើងវិញ។ ថតបច្ចុប្បន្នគឺជាកន្លែងដែលអ្នកចាប់ផ្តើម process មិនមែនកន្លែងដែល jar នៅទេ។
          ដើម្បីមើលអ្វីដែល Boot បានព្យាយាមផ្ទុក សូមដំឡើង logger មួយទៅ{' '}
          <code>trace</code>៖
        </p>
        <pre>
          <code>{TRACE_COMMAND}</code>
        </pre>
        <pre>
          <code>{TRACE_OUTPUT}</code>
        </pre>
        <p>
          ប្រើទម្រង់តែមួយពេញ application។ បើ <code>application.properties</code> និង{' '}
          <code>application.yaml</code> មានក្នុងទីតាំងតែមួយ ឯកសារ properties មានអាទិភាព
          ដូចតារាងខាងលើបង្ហាញ។
        </p>

        <h2>4. Properties ឬ YAML</h2>
        <p>
          ទម្រង់ទាំងពីរក្លាយជា keys រាបស្មើដូចគ្នាក្នុង <code>Environment</code>។ បញ្ជីទាំងពីរនេះស្មើគ្នា៖
        </p>
        <pre>
          <code>{SAME_IN_PROPERTIES}</code>
        </pre>
        <pre>
          <code>{SAME_IN_YAML}</code>
        </pre>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>ប្រធានបទ</th>
                <th>Properties</th>
                <th>YAML</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>រូបរាង</td>
                <td>Key ពេញមួយក្នុងមួយបន្ទាត់។ ងាយស្វែងរក និងប្រៀបធៀប។</td>
                <td>ជាលំដាប់ថ្នាក់។ ស្ទួនតិចសម្រាប់ keys ជ្រៅ ប៉ុន្តែការចូលបន្ទាត់សំខាន់។</td>
              </tr>
              <tr>
                <td>បញ្ជី</td>
                <td><code>name[0]=a</code> ឬ <code>name=a,b</code></td>
                <td>បញ្ជី YAML ឬ <code>a,b</code></td>
              </tr>
              <tr>
                <td>សញ្ញាបំបែក document</td>
                <td><code>#---</code> ឬ <code>!---</code></td>
                <td><code>---</code></td>
              </tr>
              <tr>
                <td>អក្សរមិនមែនឡាតាំង</td>
                <td>ត្រូវការវិធីដោះស្រាយ។ មើលខាងក្រោម។</td>
                <td>ដំណើរការដោយផ្ទាល់។</td>
              </tr>
              <tr>
                <td><code>@PropertySource</code></td>
                <td>គាំទ្រ សម្រាប់ឯកសារ document តែមួយ។</td>
                <td>មិនគាំទ្រ។</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          ជ្រើស YAML បើការកំណត់របស់អ្នកមានលំដាប់ថ្នាក់ជ្រៅ ឬមានអក្សរខ្មែរ ឬអក្សរមិនមែនឡាតាំងផ្សេងទៀត។
          បើមិនដូច្នោះទេ ឯកសារ properties គឺជាជម្រើសសាមញ្ញជាង។ ការគាំទ្រ YAML មកពី SnakeYAML ដែល{' '}
          <code>spring-boot-starter</code> មានស្រាប់។ ដាក់សញ្ញាសម្រង់លើតម្លៃ string ក្នុង YAML
          ព្រោះតម្លៃទទេដូចជា <code>no</code> ឬ <code>@token@</code> មិនត្រូវបានអានដូចអ្នករំពឹងទេ។
        </p>
        <h3>អក្សរខ្មែរក្នុង application.properties</h3>
        <p>
          អន្ទាក់នេះសំខាន់សម្រាប់ភាសាមិនមែនឡាតាំងទាំងអស់។ ឯកសារ properties ត្រូវបានអានជា
          ISO-8859-1 ដូច្នេះអក្សរខ្មែរ UTF-8 មកដល់ដោយខូច ហើយគ្មានកំហុសទេ៖
        </p>
        <pre>
          <code>{ENCODING_TEST}</code>
        </pre>
        <p>វិធីជួសជុលទាំងបីនេះនីមួយៗបានត្រឡប់អក្សរត្រឹមត្រូវក្នុងការតេស្ត៖</p>
        <pre>
          <code>{ENCODING_FIXES}</code>
        </pre>
        <h3>ឯកសារ multi-document</h3>
        <p>
          ឯកសារមួយអាចមាន documents ជាច្រើន ដែលដំណើរការពីលើចុះក្រោម ហើយមួយក្រោយសរសេរជំនួសមួយមុន។
          ក្នុងឯកសារ properties សញ្ញាបំបែកត្រូវតែជា <code>#---</code> ឬ <code>!---</code>{' '}
          ដោយគ្មានចន្លោះនៅពីមុខ និងមានសញ្ញាដកបីយ៉ាងពិតប្រាកដ។
        </p>
        <pre>
          <code>{MULTI_PROPERTIES}</code>
        </pre>
        <pre>
          <code>{MULTI_RESULT}</code>
        </pre>
        <pre>
          <code>{MULTI_YAML}</code>
        </pre>
        <p>
          <code>spring.config.activate.on-profile</code> និង{' '}
          <code>spring.config.activate.on-cloud-platform</code> កំណត់ document
          មួយឱ្យអនុវត្តតែក្រោមលក្ខខណ្ឌជាក់លាក់។ ផ្នែកទី 11 និយាយអំពី profile expressions។
        </p>

        <h2>5. Placeholders និងតម្លៃចៃដន្យ</h2>
        <h3>Placeholders</h3>
        <p>
          តម្លៃមួយអាចយោងទៅ property ផ្សេងដោយ <code>{'${name}'}</code> ហើយផ្តល់តម្លៃបម្រុងដោយ{' '}
          <code>{'${name:default}'}</code>៖
        </p>
        <pre>
          <code>{PLACEHOLDERS}</code>
        </pre>
        <pre>
          <code>{PLACEHOLDER_RESULT}</code>
        </pre>
        <p>
          បន្ទាត់ទីបីបង្កើត argument ខ្លី៖ <code>--port=9000</code> ជំនួស{' '}
          <code>--server.port=9000</code>។ វាក៏ទទួលអថេរ environment <code>PORT</code>{' '}
          ដែល hosting platforms ខ្លះកំណត់ឱ្យអ្នកដែរ។
        </p>
        <ul>
          <li>
            <strong>ប្រើទម្រង់ canonical ក្នុង placeholder៖</strong> kebab-case និងអក្សរតូច ដូចជា{' '}
            <code>{'${bookstore.page-size}'}</code>។ ផ្នែកទី 6 បង្ហាញអ្វីដែលខុសបើមិនធ្វើដូច្នេះ។
          </li>
          <li>
            <strong>Placeholder ដែលបាត់អាចមិនបរាជ័យទេ។</strong> ជាមួយ{' '}
            <code>{'bookstore.support-email=${no.such.value}'}</code> application បានចាប់ផ្តើម
            ហើយត្រឡប់អត្ថបទដដែល៖{' '}
            <code>{'{"pageSize":20,"supportEmail":"${no.such.value}"}'}</code>។ ផ្តល់តម្លៃលំនាំដើមដល់
            placeholder ពេលតម្លៃបាត់អាចទទួលយកបាន ហើយពិនិត្យលទ្ធផលក្នុង{' '}
            <code>configprops</code> ពេលវាមិនអាចទទួលយកបាន។
          </li>
        </ul>
        <h3>តម្លៃចៃដន្យ</h3>
        <pre>
          <code>{RANDOM_PROPS}</code>
        </pre>
        <p>អានពួកវាពី application ដែលកំពុងដំណើរការ៖</p>
        <pre>
          <code>{RANDOM_RESULT}</code>
        </pre>
        <p>
          ក្នុង <code>{'random.int[1024,65536]'}</code> តម្លៃអតិបរមាមិនរាប់បញ្ចូលទេ។
          សូមកត់សម្គាល់បន្ទាត់ចុងក្រោយ៖ ការអាននីមួយៗតាម <code>Environment</code> បង្កើតតម្លៃថ្មី។
          បើ components ពីរត្រូវចែករំលែកតម្លៃដែលបានបង្កើត សូមអានវាម្តង ហើយបញ្ជូនវាបន្ត
          ហើយកុំប្រើវាសម្រាប់អ្វីដែលត្រូវតែនៅដដែលឆ្លងកាត់ការ restart ឬ instances។
        </p>

        <h2>6. Relaxed binding និងអថេរ environment</h2>
        <p>
          Boot មិនតម្រូវឱ្យឈ្មោះ property និងឈ្មោះ field របស់ Java ត្រូវគ្នាពិតប្រាកដទេ។ សម្រាប់
          component <code>pageSize</code> នៃ <code>BookstoreProperties</code>៖
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>ទម្រង់</th>
                <th>ប្រើនៅទីណា</th>
                <th>លទ្ធផលតេស្ត</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>bookstore.page-size</code></td>
                <td>ឯកសារ។ Kebab case គឺជាទម្រង់ដែលបានណែនាំ។</td>
                <td>បានភ្ជាប់</td>
              </tr>
              <tr>
                <td><code>bookstore.pageSize</code></td>
                <td>ឯកសារ និង system properties</td>
                <td>បានភ្ជាប់</td>
              </tr>
              <tr>
                <td><code>bookstore.page_size</code></td>
                <td>ឯកសារ និង system properties</td>
                <td>បានភ្ជាប់</td>
              </tr>
              <tr>
                <td><code>BOOKSTORE_PAGESIZE</code></td>
                <td>អថេរ environment</td>
                <td>បានភ្ជាប់ជាអថេរ environment។ ត្រូវបានមិនអើពើពេលសរសេរក្នុងឯកសារ properties។</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>ប្រភព</th>
                <th>តម្លៃសាមញ្ញ</th>
                <th>បញ្ជី</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>ឯកសារ properties</td>
                <td>Camel case, kebab case ឬ underscore</td>
                <td>ទម្រង់ <code>[ ]</code> ឬបំបែកដោយក្បៀស</td>
              </tr>
              <tr>
                <td>ឯកសារ YAML</td>
                <td>Camel case, kebab case ឬ underscore</td>
                <td>បញ្ជី YAML ឬបំបែកដោយក្បៀស</td>
              </tr>
              <tr>
                <td>អថេរ environment</td>
                <td>អក្សរធំ ដោយមាន underscore ជាសញ្ញាបំបែក</td>
                <td>លេខដែលមាន underscore នៅសងខាង</td>
              </tr>
              <tr>
                <td>System properties</td>
                <td>Camel case, kebab case ឬ underscore</td>
                <td>ទម្រង់ <code>[ ]</code> ឬបំបែកដោយក្បៀស</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          Prefix ក្នុង <code>@ConfigurationProperties</code> ខ្លួនឯងត្រូវតែជា kebab case ដូចជា{' '}
          <code>mail-gateway</code>។
        </p>
        <h3>ច្បាប់សម្រាប់អថេរ environment</h3>
        <p>ដើម្បីប្តូរឈ្មោះ property ទៅជាអថេរ environment៖</p>
        <ol>
          <li>ជំនួសចំណុចដោយ underscore។</li>
          <li>ដកសញ្ញាដកចេញ។</li>
          <li>ប្តូរទៅជាអក្សរធំ។</li>
        </ol>
        <p>
          ដូច្នេះ <code>spring.main.log-startup-info</code> ក្លាយជា{' '}
          <code>SPRING_MAIN_LOGSTARTUPINFO</code>។ ក្នុងការតេស្តលើ 4.1.2{' '}
          <code>BOOKSTORE_PAGE_SIZE</code> ដែលរក្សាសញ្ញាដកជា underscore ក៏បានភ្ជាប់ដែរ
          ទោះបីឯកសារមិនរាយទម្រង់នោះក៏ដោយ។ ពេលកំណត់ទាំងពីរ <code>BOOKSTORE_PAGESIZE</code>{' '}
          បានឈ្នះ។ សូមប្រើទម្រង់ដែលមានក្នុងឯកសារ។
        </p>
        <p>
          បញ្ជីប្រើលេខ index នៅចន្លោះ underscores ឬតម្លៃដែលបំបែកដោយក្បៀស។ Keys របស់ map
          ត្រូវបានប្តូរជាអក្សរតូច ព្រោះ Boot ប្តូរឈ្មោះអថេរជាអក្សរតូចមុនពេលភ្ជាប់; តម្លៃរក្សាទម្រង់អក្សរដដែល។
          ដូច្នេះអថេរមួយមិនអាចផ្តល់ key របស់ map ដែលមានអក្សរធំបានទេ។
        </p>
        <pre>
          <code>{ENV_LIST_MAP}</code>
        </pre>
        <p>
          Property ដូចជា <code>{'my.service[0].other'}</code> ក្លាយជា{' '}
          <code>MY_SERVICE_0_OTHER</code>។ បើ applications ច្រើនចែករំលែក environment តែមួយ{' '}
          <code>SpringApplication.setEnvironmentPrefix</code> ធ្វើឱ្យ application
          នេះអានអថេរដែលមាន prefix ដូចជា <code>INPUT_REMOTE_TIMEOUT</code>។
        </p>
        <h3>Keys របស់ map</h3>
        <p>
          នៅក្រៅតង្កៀបការ៉េ key រក្សាតែអក្សរ លេខ <code>-</code> និង <code>.</code>{' '}
          ដូច្នេះត្រូវប្រើតង្កៀបដើម្បីរក្សាតួអក្សរផ្សេងទៀត។ ក្នុង YAML ត្រូវដាក់សញ្ញាសម្រង់លើ
          key ដែលមានតង្កៀប។
        </p>
        <pre>
          <code>{MAP_KEYS}</code>
        </pre>

        <h2>7. Command-line arguments និង SPRING_APPLICATION_JSON</h2>
        <p>
          <code>SpringApplication</code> ប្តូរ argument នីមួយៗដែលចាប់ផ្តើមដោយ{' '}
          <code>--</code> ទៅជា property ហើយវាស្ថិតនៅពីលើឯកសារ និងអថេរ environment ទាំងអស់។
          ដើម្បីបិទវា សូមហៅ <code>SpringApplication.setAddCommandLineProperties(false)</code>។
        </p>
        <p>
          ជម្រើស <code>-D</code> គឺជាជម្រើសរបស់ JVM ដូច្នេះវាត្រូវតែនៅមុន <code>-jar</code>។
          ក្នុងការតេស្ត <code>java -jar bookstore.jar -Dspring.profiles.active=prod</code>{' '}
          បានចាប់ផ្តើមជាមួយ profile លំនាំដើម ព្រោះអ្វីៗនៅក្រោយឈ្មោះ jar គឺជា argument របស់
          application ហើយមួយនេះមិនចាប់ផ្តើមដោយ <code>--</code> ទេ។
        </p>
        <p>
          <code>SPRING_APPLICATION_JSON</code> ខ្ចប់ properties ច្រើនទៅក្នុងតម្លៃតែមួយ។
          វាជួយពេល platform ធ្វើឱ្យពិបាកកំណត់អថេរច្រើន ឬពេលឈ្មោះមួយមិនអាចប្រើជាអថេរបាន៖
        </p>
        <pre>
          <code>{JSON_FORMS}</code>
        </pre>
        <p>
          JSON <code>null</code> មិនអាចដកតម្លៃចេញបានទេ។ ពេលកំណត់{' '}
          <code>{'{"bookstore":{"page-size":null}}'}</code> ហើយឯកសារមួយផ្តល់ 72 លទ្ធផលនៅតែ 72
          ព្រោះ null ត្រូវបានចាត់ទុកថាបាត់។
        </p>

        <h2>8. @Value និង @ConfigurationProperties</h2>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>មុខងារ</th>
                <th><code>@ConfigurationProperties</code></th>
                <th><code>@Value</code></th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Relaxed binding</td>
                <td>បាទ/ចាស</td>
                <td>មានកំណត់</td>
              </tr>
              <tr>
                <td>Metadata សម្រាប់ IDE completion</td>
                <td>បាទ/ចាស</td>
                <td>ទេ</td>
              </tr>
              <tr>
                <td>SpEL expressions</td>
                <td>ទេ</td>
                <td>បាទ/ចាស</td>
              </tr>
              <tr>
                <td>Validation ជាមួយ <code>@Validated</code></td>
                <td>បាទ/ចាស</td>
                <td>ទេ</td>
              </tr>
              <tr>
                <td>ការដាក់ជាក្រុម និងការប្រើឡើងវិញ</td>
                <td>Object មានប្រភេទមួយសម្រាប់ក្រុមទាំងមូល</td>
                <td>Field មួយក្នុងមួយ key ដែលស្ទួនគ្រប់កន្លែងប្រើ</td>
              </tr>
              <tr>
                <td>Key ដែលត្រូវការបាត់</td>
                <td>Field ជា <code>null</code> លើកលែងតែមាន validation</td>
                <td>ការចាប់ផ្តើមបរាជ័យ</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          ប្រើ <code>@ConfigurationProperties</code> សម្រាប់ការកំណត់របស់អ្នក។ ប្រើ{' '}
          <code>@Value</code> សម្រាប់តម្លៃដាច់ដោយឡែកមួយ ឬកន្លែងដែលអ្នកត្រូវការ expression។
        </p>
        <h3>@Value</h3>
        <pre>
          <code>{VALUE_CODE}</code>
        </pre>
        <pre>
          <code>{VALUE_RESULT}</code>
        </pre>
        <p>
          លទ្ធផលបញ្ជាក់ច្បាប់ពីផ្នែកទី 5។ Key kebab-case រកឃើញទម្រង់ទាំងបី។ Key camelCase
          មិនឃើញ <code>bookstore.page-size</code> ក្នុងឯកសារ ហើយត្រឡប់ទៅ 20
          ដែលជាកំហុសស្ងាត់ពិបាករកនៅពេលក្រោយ។ Key ដែលគ្មានតម្លៃលំនាំដើមបញ្ឈប់ការចាប់ផ្តើមជាមួយ{' '}
          <code>{"Could not resolve placeholder 'bookstore.no-such-key' in value \"${bookstore.no-such-key}\""}</code>។
        </p>
        <h3>Records និង constructor binding</h3>
        <p>
          Record គឺជាវិធីខ្លីបំផុតក្នុងការសរសេរ class ការកំណត់ដែលមិនផ្លាស់ប្តូរ
          ហើយវាជាជម្រើសលំនាំដើម។ Class នេះគ្របដណ្តប់មុខងារក្នុងផ្នែកដែលនៅសល់នេះ៖
        </p>
        <pre>
          <code>{SHOP_PROPERTIES}</code>
        </pre>
        <p>បើគ្មានការកំណត់អ្វីទេ វាភ្ជាប់ទៅ៖</p>
        <pre>
          <code>{SHOP_DEFAULTS}</code>
        </pre>
        <p>Class ធម្មតាដែលមាន constructor តែមួយភ្ជាប់តាមវិធីដូចគ្នា។ ច្បាប់មានដូចនេះ៖</p>
        <ul>
          <li>
            Class ត្រូវតែ compile ជាមួយ <code>-parameters</code>។ Gradle plugin របស់ Boot
            និង Maven starter parent សុទ្ធតែធ្វើដូច្នេះ។
          </li>
          <li>
            Class ត្រូវតែចុះឈ្មោះដោយការ scan ឬដោយ <code>@EnableConfigurationProperties</code>។
            Constructor binding មិនអនុវត្តចំពោះ <code>@Component</code> ឬ method{' '}
            <code>@Bean</code> ទេ។
          </li>
          <li>
            បើមាន constructors ច្រើន សូមសម្គាល់មួយដែលត្រូវប្រើដោយ{' '}
            <code>@ConstructorBinding</code>។
          </li>
          <li>
            កុំប្រើ <code>Optional</code> សម្រាប់ property។ ប្រភេទធម្មតាដែលអាចជា{' '}
            <code>null</code> ឬមួយដែលមានតម្លៃលំនាំដើម ច្បាស់ជាង។
          </li>
        </ul>
        <h3>@DefaultValue</h3>
        <ul>
          <li>
            អត្ថបទរបស់ annotation ត្រូវបានបំប្លែងទៅប្រភេទគោលដៅ ដូច្នេះ{' '}
            <code>@DefaultValue("30s")</code> ដំណើរការលើ <code>Duration</code>។
          </li>
          <li>
            <strong>សម្រាប់បញ្ជី ត្រូវសរសេរធាតុនីមួយៗដាច់ដោយឡែក។</strong>{' '}
            <code>{'@DefaultValue({ "en", "km" })'}</code> ផ្តល់ធាតុពីរ។{' '}
            <code>@DefaultValue("en,km")</code> បានផ្តល់ធាតុមួយដែលមាន string ទាំងមូល
            បោះពុម្ពជា <code>[en,km]</code> ហើយគ្មានអ្វីព្រមានទេ។
          </li>
          <li>
            <strong>Object ខាងក្នុងជា <code>null</code> ពេលគ្មាន key របស់វាត្រូវបានកំណត់។</strong>{' '}
            <code>@DefaultValue</code> ទទេលើ parameter ដូចលើ <code>shipping</code> ខាងលើ
            បង្កើតវាជានិច្ច ដូច្នេះតម្លៃលំនាំដើមរបស់វាអនុវត្ត។
          </li>
          <li>
            <strong>Map ឬបញ្ជីដែលគ្មានតម្លៃលំនាំដើមជា <code>null</code></strong> ដូច{' '}
            <code>links</code> បង្ហាញខាងលើ។
          </li>
          <li>
            <strong>តម្លៃលំនាំដើមមិនទៅដល់ <code>Environment</code> ទេ។</strong>{' '}
            <code>{'@Value("${shop.max-page-size}")'}</code> មើលមិនឃើញ 20 ដែលប្រកាសលើ record
            ដូច្នេះវាត្រូវការតម្លៃលំនាំដើមផ្ទាល់ខ្លួន។
          </li>
        </ul>
        <h3>JavaBean binding</h3>
        <p>
          រចនាបថចាស់ប្រើ constructor គ្មាន argument ជាមួយ getters និង setters។ ប្រើវាពេលអ្នកត្រូវការ
          class ដែលផ្លាស់ប្តូរបាន ឬពេល framework មួយតម្រូវ។ រក្សាតម្លៃដំបូងក្នុង field៖
        </p>
        <pre>
          <code>{MAIL_PROPERTIES}</code>
        </pre>
        <pre>
          <code>{MAIL_RESULT}</code>
        </pre>
        <p>
          អាចលុប setters បានតែសម្រាប់ objects ខាងក្នុងដែលបានចាប់ផ្តើមតម្លៃ និងសម្រាប់ collections
          និង maps ដែលចាប់ផ្តើមជាមួយ implementation ដែលផ្លាស់ប្តូរបាន ដូច{' '}
          <code>security</code> និង <code>roles</code> នៅទីនេះ។ បើអ្នកប្រើ Lombok
          កុំឱ្យវាបង្កើត constructor ដែលនឹងបើក constructor binding។
        </p>
        <h3>ការចុះឈ្មោះ class</h3>
        <p>
          Class <code>@ConfigurationProperties</code> មិនធ្វើអ្វីទេរហូតដល់វាត្រូវបានចុះឈ្មោះ។
          ការ scan គឺជាជម្រើសធម្មតាក្នុង application៖
        </p>
        <pre>
          <code>{ENABLE_SCAN}</code>
        </pre>
        <p>
          ប្រើ <code>@EnableConfigurationProperties</code> ក្នុង auto-configuration
          ឬដើម្បីចុះឈ្មោះ class តាមលក្ខខណ្ឌ។ ដើម្បីភ្ជាប់ properties ទៅ class ដែលអ្នកមិនមែនជាម្ចាស់
          សូមដាក់ <code>@ConfigurationProperties</code> លើ method <code>@Bean</code>៖
        </p>
        <pre>
          <code>{THIRD_PARTY}</code>
        </pre>
        <pre>
          <code>{THIRD_PARTY_RESULT}</code>
        </pre>
        <p>
          Class ដែលបាន scan ឬបើកទទួលបានឈ្មោះ bean តាមទម្រង់{' '}
          <code>{'<prefix>-<fully qualified class name>'}</code> ដូចជា{' '}
          <code>bookstore-com.example.bookstore.BookstoreProperties</code>។ Inject វាដូច bean
          ផ្សេងទៀត។ កុំឱ្យ classes ទាំងនេះពឹងលើ beans ផ្សេង; ពួកវាគួរធ្វើការតែជាមួយ environment
          ប៉ុណ្ណោះ។
        </p>
        <h3>Validation</h3>
        <p>
          បន្ថែម <code>@Validated</code> និង constraint annotations ដោយមាន{' '}
          <code>spring-boot-starter-validation</code> នៅលើ classpath។ Objects ខាងក្នុងត្រូវការ{' '}
          <code>@Valid</code> ដើម្បីឱ្យ constraints របស់វាដំណើរការ។ Validation
          ធ្វើឱ្យការកំណត់មិនត្រឹមត្រូវបញ្ឈប់ application ពេលចាប់ផ្តើម មិនមែនបរាជ័យនៅ request ណាមួយពេលក្រោយទេ៖
        </p>
        <pre>
          <code>{VALIDATION_ERROR}</code>
        </pre>
        <h3>Duration, Period និង DataSize</h3>
        <p>
          ប្រើប្រភេទទាំងនេះក្នុង properties class របស់អ្នកជំនួសលេខទទេ ដូច្នេះឯកតាជាផ្នែកមួយនៃតម្លៃ។
          លទ្ធផលទាំងនេះសុទ្ធតែអានត្រឡប់ពី application ដែលកំពុងដំណើរការ៖
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>ប្រភេទ</th>
                <th>តម្លៃ property</th>
                <th>តម្លៃដែលបានភ្ជាប់</th>
                <th>ច្បាប់</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>Duration</code></td>
                <td><code>500</code></td>
                <td><code>PT0.5S</code></td>
                <td>លេខទទេគឺមីលីវិនាទី លើកលែងតែ <code>@DurationUnit</code> ផ្លាស់ប្តូរវា។</td>
              </tr>
              <tr>
                <td><code>Duration</code></td>
                <td><code>500ms</code></td>
                <td><code>PT0.5S</code></td>
                <td>ឯកតា៖ <code>ns</code>, <code>us</code>, <code>ms</code>, <code>s</code>, <code>m</code>, <code>h</code>, <code>d</code>។</td>
              </tr>
              <tr>
                <td><code>Duration</code></td>
                <td><code>2h</code></td>
                <td><code>PT2H</code></td>
                <td>តម្លៃ និងឯកតាជាមួយគ្នា។</td>
              </tr>
              <tr>
                <td><code>Duration</code></td>
                <td><code>PT2M</code></td>
                <td><code>PT2M</code></td>
                <td>ISO-8601 ក៏ដំណើរការដែរ។</td>
              </tr>
              <tr>
                <td><code>Period</code></td>
                <td><code>30</code></td>
                <td><code>P30D</code></td>
                <td>លេខទទេគឺថ្ងៃ លើកលែងតែ <code>@PeriodUnit</code> ផ្លាស់ប្តូរវា។</td>
              </tr>
              <tr>
                <td><code>Period</code></td>
                <td><code>1y3d</code></td>
                <td><code>P1Y3D</code></td>
                <td>ឯកតា៖ <code>y</code>, <code>m</code>, <code>w</code>, <code>d</code>។</td>
              </tr>
              <tr>
                <td><code>Period</code></td>
                <td><code>1m2w</code></td>
                <td><code>P1M14D</code></td>
                <td>មួយសប្តាហ៍ត្រូវបានរក្សាទុកជា 7 ថ្ងៃ។</td>
              </tr>
              <tr>
                <td><code>Period</code></td>
                <td><code>P1Y2M</code></td>
                <td><code>P1Y2M</code></td>
                <td>ISO-8601 ក៏ដំណើរការដែរ។</td>
              </tr>
              <tr>
                <td><code>DataSize</code></td>
                <td><code>1048576</code></td>
                <td><code>1048576B</code></td>
                <td>លេខទទេគឺ bytes លើកលែងតែ <code>@DataSizeUnit</code> ផ្លាស់ប្តូរវា។</td>
              </tr>
              <tr>
                <td><code>DataSize</code></td>
                <td><code>512KB</code></td>
                <td><code>524288B</code></td>
                <td>ឯកតា៖ <code>B</code>, <code>KB</code>, <code>MB</code>, <code>GB</code>, <code>TB</code>។ ពួកវារាប់ជា 1024។</td>
              </tr>
              <tr>
                <td><code>DataSize</code></td>
                <td><code>2GB</code></td>
                <td><code>2147483648B</code></td>
                <td>តម្លៃ និងឯកតាជាមួយគ្នា។</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          ពេលអ្នកជំនួស property <code>long</code> ចាស់ សូមកំណត់ annotation ឯកតាឱ្យត្រូវនឹងអត្ថន័យចាស់របស់លេខនោះ
          ដូច្នេះការកំណត់ដែលមានស្រាប់នៅតែដំណើរការ។ ឯកតាមិនស្គាល់ ដូចជា <code>5x</code>{' '}
          បញ្ឈប់ការចាប់ផ្តើមជាមួយ{' '}
          <code>{"java.lang.IllegalArgumentException: Unknown unit 'x'"}</code>។
          តម្លៃខុសប្រភេទផ្តល់លទ្ធផលនេះ៖
        </p>
        <pre>
          <code>{BIND_ERROR}</code>
        </pre>
        <p>
          សម្រាប់ប្រភេទផ្ទាល់ខ្លួន សូមចុះឈ្មោះ bean <code>Converter</code> ជាមួយ{' '}
          <code>@ConfigurationPropertiesBinding</code>។ ប្រកាស method <code>@Bean</code> របស់វាជា{' '}
          <code>static</code> ព្រោះ beans ទាំងនេះត្រូវបានបង្កើតលឿនណាស់។
        </p>
        <h3>ការបញ្ចូលបញ្ជី និង map</h3>
        <p>
          បញ្ជីពីប្រភពផ្សេងៗមិនត្រូវបានបញ្ចូលគ្នាទេ៖ ប្រភពខ្ពស់បំផុតជំនួសបញ្ជីទាំងមូល។ Maps
          ត្រូវបានបញ្ចូលគ្នាតាម key នីមួយៗ។ ច្បាប់ទាំងនេះអនុវត្តចំពោះ property sources ទាំងអស់
          មិនមែនតែឯកសារទេ។
        </p>
        <pre>
          <code>{MERGE_YAML}</code>
        </pre>
        <pre>
          <code>{MERGE_RESULT}</code>
        </pre>
        <p>
          បញ្ជីធាតុមួយរបស់ profile <code>dev</code> បានដកភាសាបីផ្សេងទៀតចេញ ខណៈ{' '}
          <code>docs</code> នៅរស់ក្នុង map។ ដើម្បីផ្លាស់ប្តូរធាតុបញ្ជីមួយក្នុង environment មួយ
          សូមសរសេរបញ្ជីទាំងមូលឡើងវិញ។
        </p>

        <h2>9. ការ import និងការកំណត់ទីតាំងការកំណត់</h2>
        <h3>spring.config.import</h3>
        <p>
          ឯកសារ config មួយអាចទាញឯកសារផ្សេងទៀតចូល។ តម្លៃដែលបាន import សរសេរជំនួសឯកសារដែល
          import ពួកវា មិនថាបន្ទាត់នោះនៅត្រង់ណាក្នុងឯកសារនោះទេ។
        </p>
        <pre>
          <code>{IMPORT_BASIC}</code>
        </pre>
        <pre>
          <code>{IMPORT_RESULT}</code>
        </pre>
        <p>
          បើគ្មាន prefix <code>optional:</code> ទេ ទីតាំងដែលបាត់នឹងបញ្ឈប់ការចាប់ផ្តើម។
          Prefix នេះក៏ដំណើរការលើ <code>spring.config.location</code> និង{' '}
          <code>spring.config.additional-location</code> ដែរ៖
        </p>
        <pre>
          <code>{IMPORT_MISSING}</code>
        </pre>
        <p>
          ដើម្បីមិនអើពើទីតាំងដែលបាត់ទាំងអស់ សូមកំណត់{' '}
          <code>spring.config.on-not-found=ignore</code> ជា system property ឬអថេរ environment។
          ការតេស្តជាមួយ <code>-Dspring.config.on-not-found=ignore</code> បានចាប់ផ្តើមធម្មតា។
          គួរប្រើ <code>optional:</code> លើទីតាំងជាក់លាក់ ដើម្បីឱ្យកំហុសអក្ខរាវិរុទ្ធកន្លែងផ្សេងនៅតែបរាជ័យ។
        </p>
        <pre>
          <code>{IMPORT_FORMS}</code>
        </pre>
        <p>
          ទីតាំងដែលចាប់ផ្តើមដោយ <code>/</code> ឬ prefix ដូចជា <code>file:</code> ឬ{' '}
          <code>classpath:</code> គឺថេរ។ ទីតាំងផ្សេងទៀតគឺធៀបនឹងឯកសារដែលប្រកាស import។
          ទីតាំងនីមួយៗត្រូវបាន import តែម្តង ទោះបីប្រកាសប៉ុន្មានដងក៏ដោយ ហើយឯកសារតាម profile
          នៃឯកសារដែលបាន import ក៏ត្រូវបានពិចារណាដែរ។
        </p>
        <h3>Config trees៖ configtree:</h3>
        <p>
          Kubernetes និង Docker អាច mount ការកំណត់ជាថតឯកសារ។ ជាមួយ <code>configtree:</code>{' '}
          ឈ្មោះថត និងឯកសារបង្កើតជាឈ្មោះ property ហើយខ្លឹមសារឯកសារគឺជាតម្លៃ៖
        </p>
        <pre>
          <code>{CONFIGTREE_LAYOUT}</code>
        </pre>
        <pre>
          <code>{CONFIGTREE_PROPS}</code>
        </pre>
        <pre>
          <code>{CONFIGTREE_RESULT}</code>
        </pre>
        <p>
          ក្នុងការតេស្តនេះ ឯកសារបញ្ចប់ដោយបន្ទាត់ថ្មី ដូចឯកសារជាញឹកញាប់ធ្វើ
          ហើយតម្លៃដែលបានភ្ជាប់មិនរួមបញ្ចូលវាទេ។
        </p>
        <pre>
          <code>{CONFIGTREE_K8S}</code>
        </pre>
        <h3>spring.config.name និង spring.config.location</h3>
        <pre>
          <code>{CONFIG_NAME}</code>
        </pre>
        <ul>
          <li>
            <strong>ពួកវាត្រូវតែកំណត់នៅក្រៅឯកសារ config។</strong> Boot អានពួកវាមុនពេលផ្ទុកឯកសារណាមួយ។{' '}
            <code>spring.config.name=bookshop</code> ក្នុង{' '}
            <code>application.properties</code> គ្មានប្រសិទ្ធភាពទេ។ សូមប្រើ command-line argument,
            system property ឬអថេរ environment។
          </li>
          <li>
            <strong><code>spring.config.name</code> និង <code>spring.config.location</code> ជំនួសតម្លៃលំនាំដើម។</strong>{' '}
            ជាមួយតែ <code>--spring.config.name=bookshop</code> ឬតែ{' '}
            <code>--spring.config.location=optional:file:./custom/</code>{' '}
            <code>application.properties</code> ដែលបានវេចខ្ចប់លែងត្រូវបានអានទៀត។
            បន្ទាប់មកគំរូបានបរាជ័យក្នុងការចាប់ផ្តើម ព្រោះការកំណត់ API version ក្នុងឯកសារនោះបាត់។
            Commands ខាងលើរក្សាវា។
          </li>
          <li>
            <strong>ថតត្រូវតែបញ្ចប់ដោយ <code>/</code>។</strong> បើគ្មានវាទេ ការចាប់ផ្តើមបរាជ័យជាមួយ{' '}
            <code>{"File extension is not known to any PropertySourceLoader. If the location is meant to reference a directory, it must end in '/' or File.separator"}</code>។
          </li>
          <li>
            <strong>ក្បៀស និង semicolon ខុសគ្នា។</strong> ទីតាំងដែលបំបែកដោយក្បៀសដំណើរការតាមលំដាប់។
            ធាតុដែលបំបែកដោយ <code>;</code> បង្កើតជាក្រុមនៅកម្រិតតែមួយ
            ដែលសំខាន់ចំពោះរបៀបឯកសារ profile សរសេរជំនួសគ្នា។
          </li>
        </ul>
        <p>
          ច្បាប់សម្រាប់ applications ភាគច្រើន៖ ប្រើ{' '}
          <code>spring.config.additional-location</code> ឬថត <code>config/</code> ក្បែរ jar
          ហើយទុកតម្លៃលំនាំដើមនៅដដែល។
        </p>

        <h2>10. ការគ្រប់គ្រងអាថ៌កំបាំង</h2>
        <p>
          អ្វីៗក្នុង <code>src/main/resources</code> ចូលទៅក្នុង jar និងប្រវត្តិ Git របស់អ្នក។
          សូមរក្សា passwords ពិតឱ្យនៅក្រៅទាំងពីរ។ តាមលំដាប់ដែលគួរជ្រើស៖
        </p>
        <ol>
          <li>
            <strong>Secret manager។</strong> Boot គ្មានការអ៊ិនគ្រីបតម្លៃ property ស្រាប់ទេ។{' '}
            <Ext href="https://spring.io/projects/spring-cloud-vault">Spring Cloud Vault</Ext>{' '}
            រក្សាការកំណត់ក្នុង HashiCorp Vault ហើយអ្នកផ្តល់ cloud មានការរួមបញ្ចូលស្រដៀងគ្នា។
          </li>
          <li>
            <strong>ឯកសារដែល mount ជាមួយ <code>configtree:</code>។</strong> Kubernetes Secrets
            និង Docker secrets មកជាឯកសារ ដូច្នេះពួកវាមិនលេចឡើងក្នុង environment របស់ process ទេ។
          </li>
          <li>
            <strong>អថេរ environment។</strong> ទាំងនេះសាមញ្ញ និងត្រូវបានគាំទ្រទូលំទូលាយ
            ប៉ុន្តែពួកវាអាចលេចធ្លាយទៅ child processes, crash reports និង{' '}
            <code>docker inspect</code>។
          </li>
          <li>
            <strong>ឯកសារក្នុងម៉ាស៊ីនសម្រាប់តែការអភិវឌ្ឍ។</strong> ប្រើ{' '}
            <code>{'spring.config.import=optional:file:.env[.properties]'}</code> ហើយបន្ថែម{' '}
            <code>.env</code> ទៅ <code>.gitignore</code>។
          </li>
        </ol>
        <p>
          ឯកសារ <code>.env</code> ដែល import តាមវិធីនេះត្រូវបានអានជាឯកសារ properties
          មិនមែនជាអថេរ environment ទេ។ ក្នុងការតេស្ត <code>bookstore.support-email=...</code>{' '}
          ក្នុងឯកសារនោះត្រូវបានភ្ជាប់ ប៉ុន្តែ <code>BOOKSTORE_PAGESIZE=27</code>{' '}
          ត្រូវបានមិនអើពើ ហើយទំហំទំព័រនៅតែ 20។ សូមប្រើឈ្មោះបែប property ក្នុងវា។
        </p>
        <p>
          ពិនិត្យអ្វីដែល application ដែលកំពុងដំណើរការរបស់អ្នកបង្ហាញ។ ផ្នែកបន្ទាប់បង្ហាញថា Actuator
          បិទបាំងតម្លៃទាំងអស់តាមលំនាំដើម ហើយ <code>show-values=always</code> បោះពុម្ព passwords
          ជាអក្សរច្បាស់។ ដើម្បីឌិគ្រីបតម្លៃដោយខ្លួនឯង <code>EnvironmentPostProcessor</code>{' '}
          អាចផ្លាស់ប្តូរ <code>Environment</code> មុនពេល application ចាប់ផ្តើម។ មើល{' '}
          <Link to="/docs/spring-boot-security">សុវត្ថិភាព</Link> សម្រាប់របៀបការពារ endpoints។
        </p>

        <h2>11. Profiles</h2>
        <p>
          Profile គឺជាសំណុំការកំណត់ និង beans ដែលមានឈ្មោះ ដែលបើកសម្រាប់ environment មួយ។
          ឈ្មោះធម្មតាគឺ <code>dev</code>, <code>test</code> និង <code>prod</code>។ ប្រើ profiles
          សម្រាប់ភាពខុសគ្នាពិតរវាង environments។ ជៀសវាង profile មួយក្នុងមួយអតិថិជន
          ឬមួយក្នុងមួយការកំណត់៖ តម្លៃដែលប្រែប្រួលច្រើនបែបនោះគួរនៅក្នុង properties ខាងក្រៅ។
        </p>
        <h3>ការបើក profiles</h3>
        <pre>
          <code>{ACTIVATE}</code>
        </pre>
        <p>
          <code>spring.profiles.active</code> ធ្វើតាមអាទិភាពធម្មតា ដូច្នេះតម្លៃលើ command line
          ជំនួសតម្លៃក្នុងឯកសារ។ ការតេស្តដែលមាន <code>prod</code> ក្នុងឯកសារ និង{' '}
          <code>--spring.profiles.active=dev</code> បានដំណើរការជាមួយតែ <code>dev</code>។ Log
          តែងតែបញ្ជាក់លទ្ធផល។ ពិនិត្យបន្ទាត់នោះមុនគេពេល profile ហាក់ដូចជាមិនអនុវត្ត។
        </p>
        <h3>ឯកសារតាម profile</h3>
        <p>
          <code>application-prod.properties</code> និង <code>application-prod.yaml</code>{' '}
          ត្រូវបានផ្ទុកពីទីតាំងដូច <code>application.properties</code>
          ហើយតែងតែសរសេរជំនួសឯកសារមិនជាក់លាក់។ បើមាន profiles សកម្មច្រើន មួយចុងក្រោយឈ្នះ៖
        </p>
        <pre>
          <code>{LAST_WINS}</code>
        </pre>
        <h3>Default profile</h3>
        <p>
          បើគ្មាន profile សកម្មទេ profile ឈ្មោះ <code>default</code> សកម្ម ដូច្នេះ{' '}
          <code>application-default.properties</code> ត្រូវបានផ្ទុក។ ក្នុងការតេស្ត
          ឯកសារនោះកំណត់ 15 ពេលគ្មាន profile ហើយគ្មានប្រសិទ្ធភាពក្រោម <code>dev</code>។{' '}
          <code>spring.profiles.default</code> ផ្លាស់ប្តូរឈ្មោះ៖
        </p>
        <pre>
          <code>{DEFAULT_PROFILE_LOG}</code>
        </pre>
        <h3>@Profile លើ beans</h3>
        <p>
          <code>@Profile</code> កំណត់ <code>@Component</code>, class <code>@Configuration</code>{' '}
          ឬ method <code>@Bean</code> ឱ្យនៅតែក្នុង profiles ជាក់លាក់។ វាទទួល{' '}
          <code>!</code> សម្រាប់ not, <code>{'&'}</code> សម្រាប់ and និង <code>|</code> សម្រាប់ or៖
        </p>
        <pre>
          <code>{PROFILE_BEANS}</code>
        </pre>
        <pre>
          <code>{PROFILE_BEANS_RESULT}</code>
        </pre>
        <p>
          Configuration properties class ដែលចុះឈ្មោះតាម{' '}
          <code>@EnableConfigurationProperties</code> ត្រូវការ <code>@Profile</code> លើ class{' '}
          <code>@Configuration</code> នោះ។ មួយដែលបាន scan អាចដាក់ <code>@Profile</code>{' '}
          លើខ្លួនវាបាន។ ជៀសវាងធ្វើឱ្យ logic របស់ application ពឹងលើការពិនិត្យ <code>prod</code>៖
          សូម inject bean ផ្សេង ឬតម្លៃផ្សេង។
        </p>
        <h3>spring.profiles.include</h3>
        <p>
          <code>include</code> បន្ថែម profiles ពីលើ profiles សកម្ម ហើយពួកវាមកមុន ដូច្នេះ profile
          សកម្មអាចសរសេរជំនួសពួកវាបាន៖
        </p>
        <pre>
          <code>{INCLUDE_PROPS}</code>
        </pre>
        <pre>
          <code>{INCLUDE_LOG}</code>
        </pre>
        <p>
          សូមកត់សម្គាល់ការដំណើរការទីពីរ៖ ពេលមាន profile ដែលបាន include profile{' '}
          <code>default</code> មិនសកម្មទេ។ ទម្រង់ Java គឺ{' '}
          <code>SpringApplication.setAdditionalProfiles</code> ដែលអ្នកហៅមុនពេល application
          ដំណើរការ។
        </p>
        <h3>Profile groups</h3>
        <p>Group ផ្តល់ឈ្មោះតែមួយដល់ profiles ច្រើន៖</p>
        <pre>
          <code>{GROUP_PROPS}</code>
        </pre>
        <pre>
          <code>{GROUP_LOG}</code>
        </pre>
        <p>
          គួរប្រើ group ជាជាង <code>include</code> ពេល profiles ច្រើនជាប់ទាក់ទងគ្នាសម្រាប់គោលបំណងមួយ
          ព្រោះវាបើកពួកវាតែពេលគោលបំណងនោះត្រូវបានជ្រើស។
        </p>
        <h3>spring.config.activate.on-profile</h3>
        <p>
          ផ្នែកទី 4 បានបង្ហាញវានេះក្នុងឯកសារ multi-document។ វាទទួលឈ្មោះមួយ បញ្ជីដែលត្រូវតែត្រូវយ៉ាងហោចមួយ
          ឬ expression ដូចជា <code>prod | staging</code> ឬ{' '}
          <code>{'prod & !eu'}</code>។ ទម្រង់ឯកសារទាំងពីរដំណើរការបាន; ឯកសារ multi-document
          តែមួយរក្សាការកំណត់ដែលទាក់ទងគ្នាជាមួយគ្នា ខណៈឯកសារដាច់ដោយឡែកងាយជំនួសពីក្រៅ jar ជាង។
        </p>
        <h3>ការរឹតបន្តឹង</h3>
        <p>
          <code>spring.profiles.active</code>, <code>spring.profiles.default</code>,{' '}
          <code>spring.profiles.include</code> និង <code>spring.profiles.group</code>{' '}
          អាចលេចឡើងតែក្នុង documents មិនជាក់លាក់នឹង profile ប៉ុណ្ណោះ។ ពួកវាមិនអាចកំណត់ក្នុង{' '}
          <code>application-prod.properties</code> ឬក្នុង document ដែលមាន{' '}
          <code>on-profile</code> ទេ ព្រោះវានឹងអនុញ្ញាតឱ្យ profile មួយបើក profiles ផ្សេងទៀតពាក់កណ្តាលផ្លូវផ្ទុក។
          កំហុសទាំងពីរបញ្ឈប់ការចាប់ផ្តើម៖
        </p>
        <pre>
          <code>{PROFILE_ERROR_ACTIVE}</code>
        </pre>
        <h3>ការដាក់ឈ្មោះ</h3>
        <p>
          តាមលំនាំដើម ឈ្មោះ profile អាចមានអក្សរ លេខ និងតួអក្សរ{' '}
          <code>-</code>, <code>_</code>, <code>.</code>, <code>+</code> និង <code>@</code>{' '}
          ហើយត្រូវតែចាប់ផ្តើម និងបញ្ចប់ដោយអក្សរ ឬលេខ៖
        </p>
        <pre>
          <code>{PROFILE_NAME_ERROR}</code>
        </pre>
        <p>
          <code>spring.profiles.validate=false</code> ក្នុងឯកសារ config ដកការពិនិត្យនេះចេញ
          ហើយការដំណើរការដដែលបានចាប់ផ្តើមជាមួយ profile <code>-bad</code>។
          សូមទុកការពិនិត្យឱ្យបើក ហើយប្រើឈ្មោះខ្លីជាអក្សរតូច។ ក្នុងតេស្ត សូមបើក profiles ដោយ{' '}
          <code>@ActiveProfiles</code>; មើល <Link to="/docs/spring-boot-testing">ការធ្វើតេស្ត</Link>។
        </p>

        <h2>12. ការពង្រីក property ពេល build</h2>
        <p>
          តម្លៃខ្លះមានរួចហើយក្នុងឯកសារ build របស់អ្នក ដូចជា version របស់ project។ ជាមួយ starter
          parent, Maven ជំនួស tokens <code>@name@</code> ក្នុង{' '}
          <code>application*.properties</code> និងឯកសារ YAML ពេលវាចម្លងពួកវាទៅ{' '}
          <code>target/classes</code>៖
        </p>
        <pre>
          <code>{EXPAND_MAVEN}</code>
        </pre>
        <ul>
          <li>
            <strong>ហេតុអ្វី <code>@</code>៖</strong> parent ផ្លាស់ប្តូរសញ្ញាកំណត់ព្រំដែនរបស់ Maven
            ដើម្បីកុំឱ្យវាប៉ះ placeholders <code>{'${...}'}</code> របស់ Spring។ Property{' '}
            <code>resource.delimiter</code> គ្រប់គ្រងវា។
          </li>
          <li>
            <strong>Tokens មិនស្គាល់នៅជាអត្ថបទដដែល។</strong> គ្មានកំហុស build
            សម្រាប់ឈ្មោះសរសេរខុសទេ ដូច <code>app.unknown</code> បង្ហាញ។
          </li>
          <li>
            <strong><code>@java.version@</code> មិនមែនជាតម្លៃក្នុង POM របស់អ្នកទេ។</strong> POM
            និយាយថា 25 ប៉ុន្តែលទ្ធផលគឺ 25.0.5 ដែលជា version របស់ JDK ដែលកំពុងដំណើរការ ពី Java
            system property ឈ្មោះដូចគ្នា។ ប្រើឈ្មោះ property ផ្ទាល់ខ្លួនដើម្បីទទួលតម្លៃ POM។
          </li>
          <li>
            <strong>ដាក់សញ្ញាសម្រង់លើ tokens ក្នុង YAML។</strong> <code>@</code>{' '}
            មិនអាចចាប់ផ្តើមតម្លៃ YAML បានទេ ដូច្នេះ token ដែលមិនបានពង្រីកធ្វើឱ្យការ parse ខូច
            ដូចកើតឡើងបើឯកសារត្រូវបានផ្ទុកដោយ Maven មិនបាន filter។
          </li>
          <li><strong>Test resources មិនត្រូវបាន filter ទេ</strong> មានតែ <code>src/main/resources</code> ប៉ុណ្ណោះ។</li>
        </ul>
        <pre>
          <code>{EXPAND_YAML_OK}</code>
        </pre>
        <pre>
          <code>{EXPAND_YAML_ERROR}</code>
        </pre>
        <p>បើគ្មាន starter parent ទេ សូមរៀបចំការ filter ដោយខ្លួនឯង៖</p>
        <pre>
          <code>{EXPAND_NO_PARENT}</code>
        </pre>
        <p>
          Gradle ធ្វើដូច្នេះជាមួយ task <code>processResources</code>។ Method{' '}
          <code>expand</code> របស់វាប្រើទម្រង់ <code>{'${...}'}</code> ដូច Spring ដូច្នេះ placeholders
          របស់ Spring ក្នុងឯកសារទាំងនោះត្រូវតែ escape៖
        </p>
        <pre>
          <code>{EXPAND_GRADLE}</code>
        </pre>

        <h2>13. Configuration metadata</h2>
        <p>
          Annotation processor <code>spring-boot-configuration-processor</code> អាន classes{' '}
          <code>@ConfigurationProperties</code> របស់អ្នកពេល compile ហើយសរសេរឯកសារ JSON មួយ។ IDEs
          ប្រើវាដើម្បីផ្តល់ completion, ឯកសារ និង validation សម្រាប់ keys ផ្ទាល់ខ្លួនរបស់អ្នកក្នុង{' '}
          <code>application.properties</code>។ វាគ្មានប្រសិទ្ធភាពពេលដំណើរការទេ។
        </p>
        <pre>
          <code>{PROCESSOR_MAVEN}</code>
        </pre>
        <pre>
          <code>{PROCESSOR_GRADLE}</code>
        </pre>
        <p>
          ការកំណត់ Maven ត្រូវការ <code>maven-compiler-plugin</code> 3.12.0 ឬថ្មីជាងនេះ ដែល starter
          parent ផ្តល់ឱ្យ ហើយវាយក version របស់ processor ពី parent។ ការ build classes
          ក្នុងទំព័រនេះបានបង្កើត៖
        </p>
        <pre>
          <code>{METADATA_RESULT}</code>
        </pre>
        <ul>
          <li>
            <strong>ការពិពណ៌នា</strong> មកពី Javadoc លើ field នៃ class JavaBean និងពី tags{' '}
            <code>@param</code> លើ record ដូចសរសេរក្នុង <code>ShopProperties</code>។
            សូមសរសេរអត្ថបទធម្មតា ព្រោះ processor ចម្លងវាដដែល។
          </li>
          <li>
            <strong>តម្លៃលំនាំដើម</strong> មកពីតម្លៃដំបូងរបស់ field និង{' '}
            <code>@DefaultValue</code>។ Processor មិនអាចរកឃើញតម្លៃលំនាំដើមលើ collection
            ដែលបង្កើតក្នុង field initialiser ទេ; <code>mail-gateway.security.roles</code>{' '}
            គ្មានវាក្នុងឯកសារដែលបានបង្កើត។
          </li>
          <li>
            <strong>ធាតុបន្ថែម</strong> ចូលទៅក្នុង{' '}
            <code>META-INF/additional-spring-configuration-metadata.json</code> ដែល processor
            បញ្ចូលទៅក្នុងលទ្ធផល។ ប្រើវាសម្រាប់ keys ដែលគ្មាន class ណាភ្ជាប់ ដូចជាអ្វីដែលអានដោយ{' '}
            <code>@Value</code>។
          </li>
          <li>
            <strong>ជាមួយ Lombok</strong> សូមប្រាកដថា processor របស់ Lombok ដំណើរការមុន។
            រាយពួកវាតាមលំដាប់នោះ។
          </li>
        </ul>

        <h2>14. ការ debug ការកំណត់</h2>
        <h3>បង្ហាញ endpoints</h3>
        <p>
          Endpoints <code>env</code> និង <code>configprops</code> របស់ Actuator មិនត្រូវបានបង្ហាញតាមលំនាំដើមទេ;
          គំរូឆ្លើយ 404 នៅ <code>/actuator/env</code>។ បន្ថែមពួកវានៅកន្លែងដែលមានតែអ្នកទុកចិត្តអាចចូលបាន។
          ពួកវាបង្ហាញតម្លៃទាំងអស់ជា <code>******</code> រហូតដល់អ្នកផ្លាស់ប្តូរ{' '}
          <code>show-values</code> ដែលតម្លៃលំនាំដើមគឺ <code>never</code>៖
        </p>
        <pre>
          <code>{ACTUATOR_ENABLE}</code>
        </pre>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th><code>show-values</code></th>
                <th>លទ្ធផល</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>never</code></td>
                <td>តម្លៃទាំងអស់ត្រូវបានបិទបាំង។ នេះជាតម្លៃលំនាំដើម។</td>
              </tr>
              <tr>
                <td><code>when-authorized</code></td>
                <td>អក្សរច្បាស់សម្រាប់អ្នកប្រើដែលបាន authenticate និងមាន role ត្រឹមត្រូវ។ អ្នកហៅអនាមិកក្នុងការតេស្តបានឃើញ <code>******</code>។</td>
              </tr>
              <tr>
                <td><code>always</code></td>
                <td>អក្សរច្បាស់សម្រាប់អ្នកដែលអាចចូល endpoint បានទាំងអស់ រួមទាំង passwords។</td>
              </tr>
            </tbody>
          </table>
        </div>
        <pre>
          <code>{MASKED_OUTPUT}</code>
        </pre>
        <h3>configprops៖ អ្វីដែលបានភ្ជាប់</h3>
        <p>
          ចាប់ផ្តើមនៅទីនេះ។ វាបង្ហាញតម្លៃចុងក្រោយនៃ bean <code>@ConfigurationProperties</code>{' '}
          នីមួយៗ និងកន្លែងដែលតម្លៃនីមួយៗមកពី រហូតដល់ឯកសារ និងបន្ទាត់។ ការដំណើរការនេះកំណត់{' '}
          <code>show-values</code> ទៅ <code>always</code> ដើម្បីបង្ហាញតម្លៃ៖
        </p>
        <pre>
          <code>{CONFIGPROPS_OUTPUT}</code>
        </pre>
        <h3>env៖ អ្វីដែលប្រភពនីមួយៗមាន</h3>
        <p>
          <code>/actuator/env</code> រាយប្រភពទាំងអស់ពីអាទិភាពខ្ពស់បំផុតទៅទាបបំផុត។{' '}
          <code>/actuator/env/NAME</code> បង្ហាញ key មួយ។ សូមប្រយ័ត្នជាមួយការរកមើលនេះ
          ព្រោះវាមិនមានឥរិយាបថដូចការភ្ជាប់ទេ។ ក្នុងការតេស្តខាងក្រោម application ពិតជាកំពុងប្រើ 75
          ដូច <code>configprops</code> បង្ហាញខាងលើ ប៉ុន្តែការរកមើលតាម kebab-case រាយការណ៍ 60
          ពីឯកសារ ព្រោះអថេរ environment ត្រូវបានរក្សាទុកក្រោមឈ្មោះផ្សេង៖
        </p>
        <pre>
          <code>{ENV_OUTPUT}</code>
        </pre>
        <p>
          ពេលកំណត់តែអថេរ environment ការរកមើល kebab-case ដដែលបានត្រឡប់ response 404 ទទេ។
          រកមើលឈ្មោះឱ្យដូចប្រភពសរសេរ ហើយទុកចិត្ត <code>configprops</code>{' '}
          សម្រាប់តម្លៃដែលកំពុងប្រើ។ ព័ត៌មានបន្ថែមអំពី endpoints ទាំងនេះនៅលើទំព័រ{' '}
          <Link to="/docs/spring-boot-production">Production</Link>។
        </p>
        <h3>លំដាប់ការ debug</h3>
        <ol>
          <li>ពិនិត្យបន្ទាត់ profile ក្នុង log ចាប់ផ្តើម។</li>
          <li>មើល <code>configprops</code> សម្រាប់តម្លៃដែលបានភ្ជាប់ និងប្រភពរបស់វា។</li>
          <li>មើល <code>env</code> ដើម្បីដឹងថាប្រភពណាមាន key នោះ និងក្រោមឈ្មោះអ្វី។</li>
          <li>
            បើឯកសារមួយហាក់ដូចជាត្រូវបានមិនអើពើ សូមកត់ត្រា{' '}
            <code>org.springframework.boot.context.config</code> នៅកម្រិត <code>trace</code>{' '}
            ដូចក្នុងផ្នែកទី 3។
          </li>
          <li>ពិនិត្យថាថតធ្វើការជាថតដែលអ្នកគិត។</li>
        </ol>

        <h2>15. ការដោះស្រាយបញ្ហា</h2>
        <ol>
          <li>
            <strong>ការកំណត់ក្នុងឯកសារគ្មានប្រសិទ្ធភាព។</strong> មានអ្វីមួយខ្ពស់ជាងក្នុងផ្នែកទី 2
            កំពុងកំណត់វា ជាញឹកញាប់គឺអថេរ environment ឬឯកសារ profile។ ពិនិត្យ{' '}
            <code>configprops</code>។
          </li>
          <li>
            <strong>Binding to target com.example.bookstore.ShopProperties failed</strong>{' '}
            តម្លៃមួយបានរំលោភ validation constraint។ សារនេះដាក់ឈ្មោះ property តម្លៃ និងច្បាប់។
            កែតម្លៃនៅកន្លែងដែល <code>Origin</code> និយាយថាវាត្រូវបានកំណត់។
          </li>
          <li>
            <strong>{"Failed to bind properties under 'shop.max-page-size' to int"}</strong>{' '}
            តម្លៃមិនអាចបំប្លែងទៅប្រភេទគោលដៅបានទេ។ ពិនិត្យកំហុសអក្ខរាវិរុទ្ធ ឬឯកតាខុស។
          </li>
          <li>
            <strong>{"Could not resolve placeholder 'bookstore.no-such-key'"}</strong>{' '}
            <code>@Value</code> ដាក់ឈ្មោះ key ដែលគ្មានប្រភពណាកំណត់។ កំណត់វា ឬបន្ថែមតម្លៃលំនាំដើមដោយ{' '}
            <code>:</code>។
          </li>
          <li>
            <strong>{"Config data resource 'file [missing.properties]' via location 'file:./missing.properties' does not exist"}</strong>{' '}
            កែផ្លូវ ឬបន្ថែម <code>optional:</code> បើឯកសារអាចមិនមាន។
          </li>
          <li>
            <strong>{"Property 'spring.profiles.active' imported from location ... is invalid in a profile specific resource"}</strong>{' '}
            ផ្លាស់បន្ទាត់នោះទៅឯកសារមិនមែន profile។ ប្រើ group សម្រាប់ profiles ដែលជាប់ទាក់ទងគ្នា។
          </li>
          <li>
            <strong>{"Profile '-bad' must start and end with a letter or digit"}</strong>{' '}
            ប្តូរឈ្មោះ profile។
          </li>
          <li>
            <strong>{"found character '@' that cannot start any token"}</strong> ដាក់សញ្ញាសម្រង់លើ
            token ក្នុង YAML ហើយពិនិត្យថាឯកសារបានឆ្លងកាត់ Maven build។ ការដំណើរការក្នុង IDE
            ដែលរំលងការ filter resources បង្ហាញកំហុសដូចគ្នា។
          </li>
          <li>
            <strong>អក្សរខ្មែរមើលទៅដូច <code>áá½áááá¸</code>។</strong> ឯកសារ properties
            ត្រូវបានអានជា ISO-8859-1។ មើលវិធីជួសជុលទាំងបីក្នុងផ្នែកទី 4។
          </li>
          <li>
            <strong>តម្លៃជា <code>null</code> ទោះបីបានកំណត់។</strong> ពិនិត្យ prefix និងឈ្មោះ
            បន្ទាប់មកពិនិត្យថា class ត្រូវបានចុះឈ្មោះ។ Key សរសេរខុសមិនមែនជាកំហុសតាមលំនាំដើមទេ។
          </li>
          <li>
            <strong>Profile មិនសកម្មពី <code>-D</code>។</strong> ជម្រើសនេះនៅក្រោយ{' '}
            <code>-jar</code>។ ផ្លាស់វាទៅមុខ។
          </li>
        </ol>

        <h2>បញ្ជីពិនិត្យ</h2>
        <ul>
          <li>តម្លៃលំនាំដើមដែលមានសុវត្ថិភាពនៅក្នុង jar ហើយ environments សរសេរជំនួសពួកវាពីខាងក្រៅ។</li>
          <li>គ្មាន password ឬ token ពិតក្នុង <code>src/main/resources</code> ឬ Git។</li>
          <li>ការកំណត់ផ្ទាល់ខ្លួនប្រើ records <code>@ConfigurationProperties</code> ជាមួយ <code>@Validated</code>។</li>
          <li>ឈ្មោះ property ក្នុងឯកសារជា kebab អក្សរតូច ដូចឈ្មោះក្នុង <code>@Value</code> និង placeholders។</li>
          <li>ការកំណត់ពេលវេលា និងទំហំប្រើ <code>Duration</code>, <code>Period</code> និង <code>DataSize</code>។</li>
          <li>តម្លៃលំនាំដើមបញ្ជីប្រើ <code>{'@DefaultValue({ "a", "b" })'}</code> ហើយការសរសេរជំនួសសរសេរបញ្ជីទាំងមូលឡើងវិញ។</li>
          <li>អក្សរមិនមែនឡាតាំងនៅក្នុង YAML, escape ឬ import ជាមួយ <code>[encoding=utf-8]</code>។</li>
          <li>ទីតាំងមិនតម្រូវមាន prefix <code>optional:</code> ហើយទីតាំងតម្រូវគ្មានទេ។</li>
          <li>Keys <code>spring.profiles.*</code> លេចឡើងតែក្នុង documents មិនមែន profile។</li>
          <li>Log ចាប់ផ្តើមបង្ហាញ profiles ដែលអ្នករំពឹង។</li>
          <li><code>env</code> និង <code>configprops</code> មានសុវត្ថិភាព ហើយ <code>show-values</code> មិនមែនជា <code>always</code>។</li>
          <li>Metadata processor ត្រូវបានកំណត់សម្រាប់ classes ដែលអ្នកអភិវឌ្ឍផ្សេងទៀតនឹងកំណត់។</li>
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
