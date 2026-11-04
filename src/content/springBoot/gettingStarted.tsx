import { Link } from 'react-router-dom'
import type { Doc } from '../types'
import { Ext, SPRING_BOOT_VERSION } from './shared'

const JDK_INSTALL = `# SDKMAN! (macOS, Linux, WSL): list the builds, then install one identifier
curl -s "https://get.sdkman.io" | bash
sdk list java
sdk install java 25.0.5.0+8-tem

# Homebrew (macOS): the cask registers the JDK with the system
brew install --cask temurin@25

# Homebrew formula: works too, but needs a symlink before /usr/bin/java can find it
brew install openjdk@25
sudo ln -sfn $HOMEBREW_PREFIX/opt/openjdk@25/libexec/openjdk.jdk /Library/Java/JavaVirtualMachines/openjdk-25.jdk

# winget (Windows)
winget install EclipseAdoptium.Temurin.25.JDK`

const JAVA_VERSION = `$ java -version
openjdk version "25.0.5" 2026-10-20 LTS
OpenJDK Runtime Environment Corretto-25.0.5.0.10 (build 25.0.5+10-LTS)
OpenJDK 64-Bit Server VM Corretto-25.0.5.0.10 (build 25.0.5+10-LTS, mixed mode, sharing)`

const INITIALIZR_CURL = `curl https://start.spring.io/starter.zip \\
  -d type=maven-project \\
  -d language=java \\
  -d bootVersion=4.1.2 \\
  -d javaVersion=25 \\
  -d groupId=com.example \\
  -d artifactId=bookstore \\
  -d name=bookstore \\
  -d packageName=com.example.bookstore \\
  -d dependencies=web,data-jpa,validation,actuator,devtools,h2 \\
  -o bookstore.zip

unzip bookstore.zip -d bookstore`

const INITIALIZR_HELP = `# every parameter, its default, and every dependency id
curl -H 'Accept: text/plain' https://start.spring.io`

const CLI_INSTALL = `# SDKMAN!: name the version, because its default can lag behind the latest release
sdk install springboot 4.1.2

# Homebrew (macOS)
brew tap spring-io/tap
brew install spring-boot

# MacPorts (macOS)
sudo port install spring-boot-cli

# Scoop (Windows)
scoop bucket add extras
scoop install springboot

# Manual: unpack this archive and put its bin folder on your PATH
# https://repo1.maven.org/maven2/org/springframework/boot/spring-boot-cli/4.1.2/spring-boot-cli-4.1.2-bin.tar.gz`

const CLI_RUN = `$ spring --version
Spring CLI v4.1.2

$ spring init --build=maven --dependencies=web,data-jpa --java-version=25 my-project
Using service at https://start.spring.io
Project extracted to '/path/to/my-project'

$ spring encodepassword secret
{bcrypt}$2a$10$Rh5rPRmmYNQ778LP/V7L4OMQlOCcld7DZghufvOudbLu1fi8PhBDu`

const PROJECT_TREE = `bookstore/
|- .gitattributes
|- .gitignore
|- HELP.md
|- mvnw                     Maven wrapper for macOS and Linux
|- mvnw.cmd                 Maven wrapper for Windows
|- .mvn/wrapper/
|  '- maven-wrapper.properties
|- pom.xml                  the build file
'- src/
   |- main/
   |  |- java/com/example/bookstore/
   |  |  '- BookstoreApplication.java
   |  '- resources/
   |     '- application.properties
   '- test/java/com/example/bookstore/
      '- BookstoreApplicationTests.java`

const POM_XML = `<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
    xsi:schemaLocation="http://maven.apache.org/POM/4.0.0 https://maven.apache.org/xsd/maven-4.0.0.xsd">
    <modelVersion>4.0.0</modelVersion>

    <parent>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-parent</artifactId>
        <version>4.1.2</version>
        <relativePath/> <!-- lookup parent from repository -->
    </parent>

    <groupId>com.example</groupId>
    <artifactId>bookstore</artifactId>
    <version>0.0.1-SNAPSHOT</version>
    <name>bookstore</name>

    <properties>
        <java.version>25</java.version>
    </properties>

    <dependencies>
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-h2console</artifactId>
        </dependency>
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-actuator</artifactId>
        </dependency>
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-data-jpa</artifactId>
        </dependency>
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-validation</artifactId>
        </dependency>
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-webmvc</artifactId>
        </dependency>

        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-devtools</artifactId>
            <scope>runtime</scope>
            <optional>true</optional>
        </dependency>
        <dependency>
            <groupId>com.h2database</groupId>
            <artifactId>h2</artifactId>
            <scope>runtime</scope>
        </dependency>

        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-actuator-test</artifactId>
            <scope>test</scope>
        </dependency>
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-data-jpa-test</artifactId>
            <scope>test</scope>
        </dependency>
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-validation-test</artifactId>
            <scope>test</scope>
        </dependency>
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-webmvc-test</artifactId>
            <scope>test</scope>
        </dependency>
    </dependencies>

    <build>
        <plugins>
            <plugin>
                <groupId>org.springframework.boot</groupId>
                <artifactId>spring-boot-maven-plugin</artifactId>
            </plugin>
        </plugins>
    </build>
</project>`

const DEP_TREE = `$ ./mvnw dependency:tree
com.example:hello:jar:0.0.1-SNAPSHOT
+- org.springframework.boot:spring-boot-starter-webmvc:jar:4.1.2:compile
|  +- org.springframework.boot:spring-boot-starter:jar:4.1.2:compile
|  |  +- org.springframework.boot:spring-boot-starter-logging:jar:4.1.2:compile
|  |  |  +- ch.qos.logback:logback-classic:jar:1.5.38:compile
...
|  +- org.springframework.boot:spring-boot-starter-jackson:jar:4.1.2:compile
|  |  \\- org.springframework.boot:spring-boot-jackson:jar:4.1.2:compile
|  |     \\- tools.jackson.core:jackson-databind:jar:3.1.7:compile
...
|  +- org.springframework.boot:spring-boot-starter-tomcat:jar:4.1.2:compile
|  |  +- org.springframework.boot:spring-boot-starter-tomcat-runtime:jar:4.1.2:compile
|  |  |  +- org.apache.tomcat.embed:tomcat-embed-core:jar:11.0.27:compile
...
|  \\- org.springframework.boot:spring-boot-webmvc:jar:4.1.2:compile
|     +- org.springframework.boot:spring-boot-servlet:jar:4.1.2:compile
|     \\- org.springframework:spring-webmvc:jar:7.0.10:compile`

const BUILD_GRADLE = `plugins {
    id 'java'
    id 'org.springframework.boot' version '4.1.2'
    id 'io.spring.dependency-management' version '1.1.7'
}

group = 'com.example'
version = '0.0.1-SNAPSHOT'

java {
    toolchain {
        languageVersion = JavaLanguageVersion.of(25)
    }
}

repositories {
    mavenCentral()
}

dependencies {
    implementation 'org.springframework.boot:spring-boot-starter-webmvc'
    developmentOnly 'org.springframework.boot:spring-boot-devtools'
    testImplementation 'org.springframework.boot:spring-boot-starter-webmvc-test'
    testRuntimeOnly 'org.junit.platform:junit-platform-launcher'
}

tasks.named('test') {
    useJUnitPlatform()
}`

const OVERRIDE_MAVEN = `<properties>
    <java.version>25</java.version>
    <h2.version>2.3.232</h2.version>
</properties>`

const OVERRIDE_TREE = `$ ./mvnw dependency:tree -Dincludes=com.h2database
# without the property
\\- com.h2database:h2:jar:2.4.240:runtime
# with the property
\\- com.h2database:h2:jar:2.3.232:runtime`

const OVERRIDE_GRADLE = `// with the io.spring.dependency-management plugin
ext['h2.version'] = '2.3.232'`

const POM_NO_PARENT = `<properties>
    <maven.compiler.release>25</maven.compiler.release>
    <maven.compiler.parameters>true</maven.compiler.parameters>
    <project.build.sourceEncoding>UTF-8</project.build.sourceEncoding>
    <spring-boot.version>4.1.2</spring-boot.version>
</properties>

<dependencyManagement>
    <dependencies>
        <!-- An override must come before the BOM import -->
        <dependency>
            <groupId>com.h2database</groupId>
            <artifactId>h2</artifactId>
            <version>2.3.232</version>
        </dependency>
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-dependencies</artifactId>
            <version>\${spring-boot.version}</version>
            <type>pom</type>
            <scope>import</scope>
        </dependency>
    </dependencies>
</dependencyManagement>

<build>
    <plugins>
        <plugin>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-maven-plugin</artifactId>
            <version>\${spring-boot.version}</version>
            <executions>
                <execution>
                    <goals>
                        <goal>repackage</goal>
                    </goals>
                </execution>
            </executions>
        </plugin>
    </plugins>
</build>`

const GRADLE_PLATFORM = `dependencies {
    implementation platform(org.springframework.boot.gradle.plugin.SpringBootPlugin.BOM_COORDINATES)
}`

const MAIN_CLASS = `package com.example.bookstore;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class BookstoreApplication {

    public static void main(String[] args) {
        SpringApplication.run(BookstoreApplication.class, args);
    }

}`

const LAYOUT = `com.example.bookstore
|- BookstoreApplication.java      main class, in the root package
|- book/
|  |- Book.java
|  |- BookController.java
|  |- BookRepository.java
|  '- BookService.java
'- order/
   |- Order.java
   |- OrderController.java
   |- OrderRepository.java
   '- OrderService.java`

const SIBLING_OUTPUT = `# main class in com.example.hello, controller in com.example.other
$ curl -s localhost:8080/hello
Hello, World!
$ curl -s localhost:8080/outside
{"timestamp":"2026-11-04T10:32:21.131Z","status":404,"error":"Not Found","path":"/outside"}`

const SCAN_BASE = `@SpringBootApplication(scanBasePackages = "com.example")
public class HelloApplication {`

const DEFAULT_PACKAGE_OUTPUT = `** WARNING ** : Your ApplicationContext is unlikely to start due to a @ComponentScan of the default package.
...
Caused by: java.lang.NoClassDefFoundError: org/aspectj/lang/annotation/Pointcut`

const NOTIFIERS = `public interface Notifier {

    String send(String message);
}

@Component
@Primary
public class EmailNotifier implements Notifier {

    @Override
    public String send(String message) {
        return "email: " + message;
    }
}

@Component
public class SmsNotifier implements Notifier {

    @Override
    public String send(String message) {
        return "sms: " + message;
    }
}`

const NOTIFICATION_SERVICE = `@Service
public class NotificationService {

    private final Notifier notifier;

    private final Notifier urgent;

    private final List<Notifier> all;

    private final Clock clock;

    public NotificationService(Notifier notifier, @Qualifier("smsNotifier") Notifier urgent,
            List<Notifier> all, Clock clock) {
        this.notifier = notifier; // EmailNotifier, because it is @Primary
        this.urgent = urgent; // SmsNotifier, selected by bean name
        this.all = all; // every Notifier bean
        this.clock = clock; // from the @Bean method in ClockConfiguration
    }

    public List<String> describe() {
        return List.of(this.notifier.send("hello"), this.urgent.send("hello"),
                "beans of this type: " + this.all.size(), "clock: " + this.clock.getZone());
    }
}`

const DI_OUTPUT = `$ curl -s localhost:8080/notify
["email: hello","sms: hello","beans of this type: 2","clock: Z"]`

const CLOCK_CONFIG = `@Configuration(proxyBeanMethods = false)
public class ClockConfiguration {

    @Bean
    Clock clock() {
        return Clock.systemUTC();
    }
}`

const PROXY_CODE = `@Configuration // proxyBeanMethods defaults to true
static class Proxied {

    @Bean
    Engine engine() {
        return new Engine();
    }

    @Bean
    Car car() {
        return new Car(engine()); // intercepted: returns the singleton
    }
}

@Configuration(proxyBeanMethods = false)
static class Lite {

    @Bean
    Engine engine() {
        return new Engine();
    }

    @Bean
    Car wrong() {
        return new Car(engine()); // a plain method call: a second Engine
    }

    @Bean
    Car right(Engine engine) {
        return new Car(engine); // ask for the bean as a parameter
    }
}`

const AUTOWIRED_CODE = `@Service
public class ReceiptPrinter {

    private final Notifier notifier;

    private final PrintStream out;

    @Autowired
    public ReceiptPrinter(Notifier notifier) {
        this(notifier, System.out);
    }

    public ReceiptPrinter(Notifier notifier, PrintStream out) {
        this.notifier = notifier;
        this.out = out;
    }
}`

const TWO_BEANS_ERROR = `APPLICATION FAILED TO START
***************************

Description:

Parameter 0 of constructor in com.example.hello.NotificationService required a single bean, but 2 were found:
	- emailNotifier: defined in URL [...]
	- smsNotifier: defined in URL [...]

This may be due to missing parameter name information

Action:

Consider marking one of the beans as @Primary, updating the consumer to accept multiple beans, or using @Qualifier to identify the bean that should be consumed
...`

const IMPORTS_FILE = `$ unzip -p spring-boot-webmvc-4.1.2.jar \\
    META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports
org.springframework.boot.webmvc.autoconfigure.DispatcherServletAutoConfiguration
org.springframework.boot.webmvc.autoconfigure.WebMvcAutoConfiguration
org.springframework.boot.webmvc.autoconfigure.WebMvcObservationAutoConfiguration
org.springframework.boot.webmvc.autoconfigure.actuate.endpoint.web.WebMvcHealthEndpointExtensionAutoConfiguration
org.springframework.boot.webmvc.autoconfigure.actuate.web.mappings.WebMvcMappingsAutoConfiguration
org.springframework.boot.webmvc.autoconfigure.error.ErrorMvcAutoConfiguration`

const AUTOCONFIG_SHAPE = `@AutoConfiguration
@ConditionalOnClass(HikariDataSource.class)
@ConditionalOnBooleanProperty(name = "example.pool.enabled", matchIfMissing = true)
public class AutoConfigShape {

    @Bean
    @ConditionalOnMissingBean(DataSource.class)
    DataSource dataSource() {
        return new HikariDataSource();
    }
}`

const DEBUG_COMMANDS = `java -jar target/bookstore-0.0.1-SNAPSHOT.jar --debug
./mvnw spring-boot:run -Dspring-boot.run.arguments=--debug
DEBUG=true java -jar target/bookstore-0.0.1-SNAPSHOT.jar`

const DEBUG_REPORT = `============================
CONDITIONS EVALUATION REPORT
============================


Positive matches:
-----------------

   DataSourceAutoConfiguration matched:
      - @ConditionalOnClass found required classes 'javax.sql.DataSource', 'org.springframework.jdbc.datasource.embedded.EmbeddedDatabaseType' (OnClassCondition)
      - @ConditionalOnMissingBean (types: io.r2dbc.spi.ConnectionFactory; SearchStrategy: all) did not find any beans (OnBeanCondition)
...
Negative matches:
-----------------

   AopAutoConfiguration.AspectJAutoProxyingConfiguration.JdkDynamicAutoProxyConfiguration:
      Did not match:
         - @ConditionalOnBooleanProperty (spring.aop.proxy-target-class=false) did not find property 'spring.aop.proxy-target-class' (OnPropertyCondition)
...
   AppOpticsMetricsExportAutoConfiguration:
      Did not match:
         - @ConditionalOnClass did not find required class 'io.micrometer.appoptics.AppOpticsMeterRegistry' (OnClassCondition)
...
Exclusions:
-----------

    org.springframework.boot.h2console.autoconfigure.H2ConsoleAutoConfiguration


Unconditional classes:
----------------------
...
    org.springframework.boot.autoconfigure.context.ConfigurationPropertiesAutoConfiguration`

const EXCLUDE_JAVA = `import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.jdbc.autoconfigure.DataSourceAutoConfiguration;

@SpringBootApplication(exclude = DataSourceAutoConfiguration.class)
public class MyApplication {`

const EXCLUDE_PROPERTY = `spring.autoconfigure.exclude=org.springframework.boot.h2console.autoconfigure.H2ConsoleAutoConfiguration`

const HELLO_CONTROLLER = `package com.example.bookstore;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class HelloController {

    @GetMapping("/hello")
    public String hello(@RequestParam(defaultValue = "World") String name) {
        return "Hello, " + name + "!";
    }
}`

const STARTUP_LOG = `$ java -jar target/bookstore-0.0.1-SNAPSHOT.jar
 :: Spring Boot ::                (v4.1.2)

2026-11-04T17:18:12.185+07:00  INFO 72495 --- [bookstore] [           main] c.e.bookstore.BookstoreApplication       : Starting BookstoreApplication v0.0.1-SNAPSHOT using Java 25.0.5 ...
2026-11-04T17:18:12.187+07:00  INFO 72495 --- [bookstore] [           main] c.e.bookstore.BookstoreApplication       : No active profile set, falling back to 1 default profile: "default"
2026-11-04T17:18:13.122+07:00  INFO 72495 --- [bookstore] [           main] o.s.boot.tomcat.TomcatWebServer          : Tomcat initialized with port 8080 (http)
...
2026-11-04T17:18:14.846+07:00  INFO 72495 --- [bookstore] [           main] o.s.boot.tomcat.TomcatWebServer          : Tomcat started on port 8080 (http) with context path '/'
2026-11-04T17:18:14.851+07:00  INFO 72495 --- [bookstore] [           main] c.e.bookstore.BookstoreApplication       : Started BookstoreApplication in 2.923 seconds ...`

const HELLO_OUTPUT = `$ curl -s localhost:8080/hello
Hello, World!

$ curl -s "localhost:8080/hello?name=Spring"
Hello, Spring!

$ curl -si "localhost:8080/hello?name=Spring"
HTTP/1.1 200
Content-Type: text/plain;charset=UTF-8
Content-Length: 14
Date: Wed, 04 Nov 2026 10:30:38 GMT

Hello, Spring!`

const NOT_FOUND_OUTPUT = `# from curl, or any client that accepts JSON
{"timestamp":"2026-11-04T10:30:47.032Z","status":404,"error":"Not Found","path":"/nope"}

# from a browser, which asks for HTML
<html><body><h1>Whitelabel Error Page</h1><p>This application has no explicit mapping for /error, so you are seeing this as a fallback.</p>...`

const RUN_MAVEN = `# run from source
./mvnw spring-boot:run

# pass application arguments, profiles and JVM options
./mvnw spring-boot:run -Dspring-boot.run.arguments="--server.port=9000 --debug"
./mvnw spring-boot:run -Dspring-boot.run.profiles=dev,local
./mvnw spring-boot:run -Dspring-boot.run.jvmArguments="-Xmx256m"`

const RUN_GRADLE = `./gradlew bootRun
./gradlew bootRun --args='--spring.profiles.active=dev'`

const RUN_JAR = `./mvnw package
java -jar target/bookstore-0.0.1-SNAPSHOT.jar

# Gradle puts the jar in build/libs
./gradlew bootJar
java -jar build/libs/bookstore-0.0.1-SNAPSHOT.jar

# JVM options go before -jar, application arguments after the jar name
java -Xmx256m -jar target/bookstore-0.0.1-SNAPSHOT.jar --server.port=9000

# let a debugger attach on port 8000
java -agentlib:jdwp=server=y,transport=dt_socket,address=8000,suspend=n \\
     -jar target/bookstore-0.0.1-SNAPSHOT.jar`

const DEVTOOLS_MAVEN = `<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-devtools</artifactId>
    <scope>runtime</scope>
    <optional>true</optional>
</dependency>`

const DEVTOOLS_GRADLE = `dependencies {
    developmentOnly 'org.springframework.boot:spring-boot-devtools'
}`

const DEVTOOLS_LOG = `2026-11-04T17:35:17.155+07:00  INFO 22219 --- [  restartedMain] .e.DevToolsPropertyDefaultsPostProcessor : Devtools property defaults active! Set 'spring.devtools.add-properties' to 'false' to disable
2026-11-04T17:35:17.155+07:00  INFO 22219 --- [  restartedMain] .e.DevToolsPropertyDefaultsPostProcessor : For additional web related logging consider setting the 'logging.level.web' property to 'DEBUG'
2026-11-04T17:35:17.884+07:00  INFO 22219 --- [  restartedMain] com.example.hello.HelloApplication       : Started HelloApplication in 0.968 seconds (process running for 1.189)

# change HelloController, then in a second terminal: ./mvnw compile

2026-11-04T17:35:22.467+07:00  INFO 22219 --- [  restartedMain] com.example.hello.HelloApplication       : Started HelloApplication in 0.121 seconds (process running for 5.771)
2026-11-04T17:35:22.468+07:00  INFO 22219 --- [  restartedMain] .ConditionEvaluationDeltaLoggingListener : Condition evaluation unchanged`

const DEVTOOLS_TUNING = `# keep the default exclusions and add your own
spring.devtools.restart.additional-exclude=reports/**

# watch a folder that is not on the classpath
spring.devtools.restart.additional-paths=../shared-config

# restart only when this file changes
spring.devtools.restart.trigger-file=.reloadtrigger

# raise these if a restart picks up only some of your changes
spring.devtools.restart.poll-interval=2s
spring.devtools.restart.quiet-period=1s

# stop watching for changes
spring.devtools.restart.enabled=false`

const DEVTOOLS_REMOTE = `<plugin>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-maven-plugin</artifactId>
    <configuration>
        <includeOptional>true</includeOptional>
        <excludeDevtools>false</excludeDevtools>
    </configuration>
</plugin>`

const DOCS = 'https://docs.spring.io/spring-boot'

const references = [
  { href: `${DOCS}/installing.html`, en: 'Installing Spring Boot', km: 'ការដំឡើង Spring Boot' },
  { href: `${DOCS}/tutorial/first-application/index.html`, en: 'Developing your first application', km: 'ការបង្កើត application ដំបូងរបស់អ្នក' },
  { href: `${DOCS}/reference/using/build-systems.html`, en: 'Build systems and starters', km: 'Build systems និង starters' },
  { href: `${DOCS}/reference/using/structuring-your-code.html`, en: 'Structuring your code', km: 'ការរៀបចំរចនាសម្ព័ន្ធកូដ' },
  { href: `${DOCS}/reference/using/configuration-classes.html`, en: 'Configuration classes', km: 'Configuration classes' },
  { href: `${DOCS}/reference/using/auto-configuration.html`, en: 'Auto-configuration', km: 'Auto-configuration' },
  { href: `${DOCS}/reference/using/spring-beans-and-dependency-injection.html`, en: 'Spring beans and dependency injection', km: 'Spring beans និង dependency injection' },
  { href: `${DOCS}/reference/using/using-the-springbootapplication-annotation.html`, en: 'Using @SpringBootApplication', km: 'ការប្រើ @SpringBootApplication' },
  { href: `${DOCS}/reference/using/running-your-application.html`, en: 'Running your application', km: 'ការដំណើរការ application របស់អ្នក' },
  { href: `${DOCS}/reference/using/devtools.html`, en: 'Developer tools', km: 'Developer tools' },
  { href: `${DOCS}/cli/using-the-cli.html`, en: 'Using the CLI', km: 'ការប្រើ CLI' },
  { href: `${DOCS}/maven-plugin/using.html`, en: 'Maven plugin: using the plugin', km: 'Maven plugin: ការប្រើ plugin' },
  { href: `${DOCS}/maven-plugin/run.html`, en: 'Maven plugin: running your application', km: 'Maven plugin: ការដំណើរការ application' },
  { href: `${DOCS}/gradle-plugin/managing-dependencies.html`, en: 'Gradle plugin: managing dependencies', km: 'Gradle plugin: ការគ្រប់គ្រង dependencies' },
  { href: `${DOCS}/gradle-plugin/running.html`, en: 'Gradle plugin: running your application', km: 'Gradle plugin: ការដំណើរការ application' },
  { href: `${DOCS}/appendix/dependency-versions/properties.html`, en: 'Version properties', km: 'Properties សម្រាប់ version' },
  { href: `${DOCS}/appendix/auto-configuration-classes/index.html`, en: 'Auto-configuration classes', km: 'Auto-configuration classes' },
  { href: 'https://start.spring.io/', en: 'Spring Initializr', km: 'Spring Initializr' },
  { href: 'https://sdkman.io/', en: 'SDKMAN!', km: 'SDKMAN!' },
  { href: 'https://adoptium.net/', en: 'Eclipse Temurin JDK', km: 'Eclipse Temurin JDK' },
  { href: 'https://maven.apache.org/wrapper/', en: 'Maven Wrapper', km: 'Maven Wrapper' },
  { href: 'https://docs.gradle.org/current/userguide/gradle_wrapper.html', en: 'Gradle Wrapper', km: 'Gradle Wrapper' },
]

export const gettingStartedDoc: Doc = {
  id: 'doc-spring-boot-getting-started',
  slug: 'spring-boot-getting-started',
  title: {
    en: 'Getting Started with Spring Boot',
    km: 'ចាប់ផ្តើមជាមួយ Spring Boot',
  },
  categoryId: 'spring-boot',
  body: {
    en: (
      <>
        <p className="doc__lede">
          This page takes you from a machine with no Java installed to a running
          Spring Boot {SPRING_BOOT_VERSION} application with its own web
          endpoint. Along the way it explains what each generated file does, how
          Boot chooses library versions, how your classes become beans, and what
          auto-configuration decides on your behalf. The application it starts
          is <code>bookstore</code>, the sample that every page in this series
          extends.
        </p>

        <div className="doc__note">
          Keep your main class in the root package, and let the build manage
          versions. Most first-week failures come from breaking one of those two
          rules: a controller in a sibling package is never scanned and answers
          404 with no error in the log, and a hand-picked library version
          conflicts with the set Boot tested together.
        </div>

        <h2>1. What you need</h2>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Tool</th>
                <th>Version</th>
                <th>Notes</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>JDK</td>
                <td>17 or later, compatible up to and including 27</td>
                <td>This series uses Java 25, the newest long-term support release.</td>
              </tr>
              <tr>
                <td>Maven</td>
                <td>3.6.3 or later</td>
                <td>You do not need to install it. Generated projects include a wrapper.</td>
              </tr>
              <tr>
                <td>Gradle</td>
                <td>8.14 or later in the 8.x line, or 9.x</td>
                <td>The same applies: generated projects include a wrapper.</td>
              </tr>
              <tr>
                <td>Editor</td>
                <td>Any</td>
                <td>
                  Boot needs no special IDE support. IntelliJ IDEA, VS Code and
                  Eclipse all import Maven and Gradle projects.
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <h3>Install a JDK</h3>
        <p>
          A JDK (Java Development Kit) contains the compiler and the runtime. A
          runtime on its own cannot build your project. Install from a package
          manager, because it also handles upgrades:
        </p>
        <pre>
          <code>{JDK_INSTALL}</code>
        </pre>
        <p>
          SDKMAN! suits you best if you work on several projects, because{' '}
          <code>sdk use java</code> switches the JDK per terminal. Its
          identifiers change with every Java update, so run{' '}
          <code>sdk list java</code> and copy the current one; the identifier
          above was its default in November 2026. The vendor makes little
          difference for development: Temurin, Corretto, Liberica and Microsoft
          builds are all OpenJDK.
        </p>
        <p>Open a new terminal, then check the result:</p>
        <pre>
          <code>{JAVA_VERSION}</code>
        </pre>
        <p>
          The first number must be 17 or higher, and at least the{' '}
          <code>java.version</code> your project asks for. The wrappers find Java
          through <code>JAVA_HOME</code> if it is set, otherwise through your{' '}
          <code>PATH</code>. If <code>java -version</code> shows one version and
          the build uses another, <code>JAVA_HOME</code> points at the other one.
        </p>

        <h2>2. Maven or Gradle</h2>
        <p>
          A build tool downloads your dependencies, compiles your code, runs your
          tests and packages the result. Boot supports both main Java build tools
          through its own plugin for each.
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Topic</th>
                <th>Maven</th>
                <th>Gradle</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Build file</td>
                <td><code>pom.xml</code>, declarative XML</td>
                <td><code>build.gradle</code> or <code>build.gradle.kts</code>, a script</td>
              </tr>
              <tr>
                <td>Wrapper scripts</td>
                <td><code>mvnw</code>, <code>mvnw.cmd</code></td>
                <td><code>gradlew</code>, <code>gradlew.bat</code></td>
              </tr>
              <tr>
                <td>Wrapper settings</td>
                <td><code>.mvn/wrapper/maven-wrapper.properties</code></td>
                <td><code>gradle/wrapper/gradle-wrapper.properties</code></td>
              </tr>
              <tr>
                <td>Output folder</td>
                <td><code>target/</code></td>
                <td><code>build/libs/</code> for jars</td>
              </tr>
              <tr>
                <td>Strength</td>
                <td>Every project looks the same, and there is little to learn.</td>
                <td>Faster incremental builds, and more flexible for large multi-module builds.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          If you have no reason to choose otherwise, use Maven, which this series
          shows first. Use Gradle if your team already does, or if your build
          needs custom logic. The choice does not affect your application code.
        </p>
        <h3>Always use the wrapper</h3>
        <p>
          A wrapper is a small script committed with your code. The first time it
          runs, it downloads the exact build tool version the project names, so
          every developer and CI server builds with the same version and nobody
          has to install anything. A project generated in November 2026 pins
          Maven 3.10.0 or Gradle 9.8.2. Run <code>./mvnw</code> and{' '}
          <code>./gradlew</code> on macOS and Linux, and <code>mvnw.cmd</code> and{' '}
          <code>gradlew.bat</code> on Windows. Commit all the wrapper files.
        </p>

        <h2>3. Create a project with Spring Initializr</h2>
        <p>
          <Ext href="https://start.spring.io/">Spring Initializr</Ext> generates
          a project skeleton with a working build file, a main class and a test.
          The website, the <code>curl</code> interface, IDE wizards and the{' '}
          <code>spring init</code> command all call this same service, so they
          ask for the same fields.
        </p>
        <h3>Every field</h3>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Field</th>
                <th>API parameter and default</th>
                <th>What it means and what to choose</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Project</td>
                <td><code>type</code>, default <code>gradle-project</code></td>
                <td>
                  The build tool: Gradle - Groovy, Gradle - Kotlin or Maven. Use{' '}
                  <code>maven-project</code> for Maven.
                </td>
              </tr>
              <tr>
                <td>Language</td>
                <td><code>language</code>, default <code>java</code></td>
                <td>Java, Kotlin or Groovy. This series uses Java.</td>
              </tr>
              <tr>
                <td>Spring Boot</td>
                <td><code>bootVersion</code>, default <code>4.1.2</code></td>
                <td>
                  Choose the highest version with no suffix. RC and SNAPSHOT
                  versions are previews and are not for real projects.
                </td>
              </tr>
              <tr>
                <td>Group</td>
                <td><code>groupId</code>, default <code>com.example</code></td>
                <td>Your organisation, usually a reversed domain name.</td>
              </tr>
              <tr>
                <td>Artifact</td>
                <td><code>artifactId</code>, default <code>demo</code></td>
                <td>The project name in the build, and the start of the jar file name.</td>
              </tr>
              <tr>
                <td>Name</td>
                <td><code>name</code>, blank by default</td>
                <td>
                  A display name. The main class name comes from it, so{' '}
                  <code>bookstore</code> gives <code>BookstoreApplication</code>.
                </td>
              </tr>
              <tr>
                <td>Description</td>
                <td><code>description</code>, blank by default</td>
                <td>Free text that goes into the build file.</td>
              </tr>
              <tr>
                <td>Package name</td>
                <td><code>packageName</code>, default <code>com.example.demo</code></td>
                <td>
                  The root package of your code. Use lower-case letters and dots;
                  Java package names cannot contain hyphens.
                </td>
              </tr>
              <tr>
                <td>Packaging</td>
                <td><code>packaging</code>, default <code>jar</code></td>
                <td>
                  Keep Jar. Choose War only to deploy into an existing servlet
                  container; it adds a <code>ServletInitializer</code> class.
                </td>
              </tr>
              <tr>
                <td>Configuration</td>
                <td><code>configurationFileFormat</code>, default <code>properties</code></td>
                <td>
                  Whether you get <code>application.properties</code> or{' '}
                  <code>application.yaml</code>. See{' '}
                  <Link to="/docs/spring-boot-configuration">Configuration and Profiles</Link>.
                </td>
              </tr>
              <tr>
                <td>Java</td>
                <td><code>javaVersion</code>, default <code>17</code></td>
                <td>
                  Offered values are 17, 21, 25 and 27. Choose a version you have
                  installed; this series uses 25.
                </td>
              </tr>
              <tr>
                <td>Dependencies</td>
                <td><code>dependencies</code>, none by default</td>
                <td>A comma-separated list of ids such as <code>web</code> and <code>data-jpa</code>.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          The dependency ids are not starter names. In 4.1.2 the id{' '}
          <code>web</code> adds <code>spring-boot-starter-webmvc</code> and its
          test starter, and <code>h2</code> adds the database driver and{' '}
          <code>spring-boot-h2console</code>.
        </p>
        <h3>From the website</h3>
        <p>
          Open <Ext href="https://start.spring.io/">start.spring.io</Ext>, set the
          fields, choose your dependencies, and generate the project. You get a
          zip file. Unpack it and open the folder in your editor.
        </p>
        <h3>From a terminal with curl</h3>
        <p>This command creates the sample used throughout this series:</p>
        <pre>
          <code>{INITIALIZR_CURL}</code>
        </pre>
        <p>
          Always pass <code>type</code>. Without it the service returns a Gradle
          project, even if the rest of your commands assume Maven. To see all the
          parameters and every dependency id:
        </p>
        <pre>
          <code>{INITIALIZR_HELP}</code>
        </pre>
        <h3>From an IDE</h3>
        <p>
          IntelliJ IDEA, VS Code with the Spring Boot Extension Pack, and Spring
          Tools for Eclipse offer new-project wizards that call the same service.
          Menu names change between versions. If your edition has no wizard,
          download the zip from the website and open the folder: every modern Java
          IDE imports a Maven or Gradle project directly.
        </p>
        <h3>From the Spring Boot CLI</h3>
        <p>
          The CLI is an optional command-line tool. Install it with any of these:
        </p>
        <pre>
          <code>{CLI_INSTALL}</code>
        </pre>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Command</th>
                <th>What it does</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>spring init</code></td>
                <td>Creates a project through start.spring.io.</td>
              </tr>
              <tr>
                <td><code>spring init --list</code></td>
                <td>Lists the dependency ids and project types the service offers.</td>
              </tr>
              <tr>
                <td><code>spring encodepassword</code></td>
                <td>Encodes a password for Spring Security, using bcrypt by default.</td>
              </tr>
              <tr>
                <td><code>spring shell</code></td>
                <td>Starts a nested shell with tab completion.</td>
              </tr>
              <tr>
                <td><code>spring version</code></td>
                <td>Prints the CLI version; <code>spring --version</code> does the same.</td>
              </tr>
              <tr>
                <td><code>spring help init</code></td>
                <td>Shows every option of a command.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <pre>
          <code>{CLI_RUN}</code>
        </pre>
        <p>
          Pass <code>--build=maven</code> if you want Maven. The help text and the
          official documentation say Maven is the default, but in November 2026{' '}
          <code>spring init</code> with no build option produced a Gradle project,
          the same default the service uses. Older tutorials also show{' '}
          <code>spring run</code> with Groovy scripts; that command is not in this
          version.
        </p>

        <h2>4. A tour of the project</h2>
        <pre>
          <code>{PROJECT_TREE}</code>
        </pre>
        <p>
          Maven and Gradle both expect source code in <code>src/main/java</code>,
          non-code files in <code>src/main/resources</code>, and tests in{' '}
          <code>src/test/java</code>. Files in <code>src/main/resources</code> end
          up on the classpath, which is why Boot can find{' '}
          <code>application.properties</code> at runtime. The generated file holds
          one line, <code>spring.application.name=bookstore</code>.
        </p>
        <h3>pom.xml</h3>
        <p>
          The generated file also contains empty <code>description</code>,{' '}
          <code>url</code>, <code>licenses</code>, <code>developers</code> and{' '}
          <code>scm</code> elements, which stop your project inheriting those
          values from the parent. They are removed here for reading. Fill them in
          or leave them; this shorter version builds and runs the same way.
        </p>
        <pre>
          <code>{POM_XML}</code>
        </pre>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Part</th>
                <th>What it does</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>parent</code></td>
                <td>
                  Inherits from <code>spring-boot-starter-parent</code>. This one
                  element sets the version of Boot and of everything Boot manages,
                  UTF-8 source encoding, compilation with{' '}
                  <code>-parameters</code>, resource filtering for{' '}
                  <code>application*.properties</code> and YAML files, and a{' '}
                  <code>repackage</code> execution for the plugin.
                </td>
              </tr>
              <tr>
                <td><code>relativePath</code></td>
                <td>Empty, so Maven takes the parent from the repository and not from a nearby folder.</td>
              </tr>
              <tr>
                <td><code>java.version</code></td>
                <td>
                  The Java release to compile for. The parent&rsquo;s value is 17;
                  this property overrides it.
                </td>
              </tr>
              <tr>
                <td>Starters</td>
                <td>
                  Dependencies named <code>spring-boot-starter-*</code>. Each one
                  brings in a whole technology, with no <code>version</code>{' '}
                  element because the parent supplies it.
                </td>
              </tr>
              <tr>
                <td><code>spring-boot-devtools</code></td>
                <td>
                  Development-time restarts. <code>optional</code> stops it
                  reaching other projects that depend on yours. See section 12.
                </td>
              </tr>
              <tr>
                <td><code>h2</code> with <code>runtime</code> scope</td>
                <td>
                  An in-memory database. Your code does not compile against it, so
                  it is only needed when the application runs.
                </td>
              </tr>
              <tr>
                <td>Test starters</td>
                <td>
                  Boot 4 has one test starter per technology, such as{' '}
                  <code>spring-boot-starter-webmvc-test</code>.{' '}
                  <code>test</code> scope keeps them out of the packaged jar.
                </td>
              </tr>
              <tr>
                <td><code>spring-boot-maven-plugin</code></td>
                <td>
                  Adds the <code>spring-boot:run</code> goal and rebuilds the
                  normal jar into an executable one during <code>package</code>.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          Each starter is a list of other dependencies. Run{' '}
          <code>./mvnw dependency:tree</code> to see what one brings in. This real
          output, shortened with <code>...</code>, comes from a project with only
          the web starter:
        </p>
        <pre>
          <code>{DEP_TREE}</code>
        </pre>
        <p>
          The starter for Spring MVC brought in logging, Jackson 3, Tomcat and
          Spring itself. If you follow an older tutorial,{' '}
          <code>spring-boot-starter-web</code> still resolves in 4.1.2, but it is
          deprecated in favour of <code>spring-boot-starter-webmvc</code>.
        </p>
        <h3>build.gradle</h3>
        <p>
          The same choices in Gradle, as Initializr generates them for a smaller
          project with <code>web</code> and <code>devtools</code>:
        </p>
        <pre>
          <code>{BUILD_GRADLE}</code>
        </pre>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Maven</th>
                <th>Gradle</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>spring-boot-starter-parent</code></td>
                <td>
                  The <code>org.springframework.boot</code> and{' '}
                  <code>io.spring.dependency-management</code> plugins
                </td>
              </tr>
              <tr>
                <td><code>java.version</code></td>
                <td><code>java.toolchain.languageVersion</code></td>
              </tr>
              <tr>
                <td>compile scope, the default</td>
                <td><code>implementation</code></td>
              </tr>
              <tr>
                <td><code>runtime</code> scope</td>
                <td><code>runtimeOnly</code></td>
              </tr>
              <tr>
                <td><code>test</code> scope</td>
                <td><code>testImplementation</code></td>
              </tr>
              <tr>
                <td><code>optional</code> for DevTools</td>
                <td><code>developmentOnly</code></td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          A Gradle toolchain asks for a specific Java version, separately from the
          JDK that runs Gradle itself, so a mismatch shows up as a toolchain error
          in the build.
        </p>

        <h2>5. Dependency management</h2>
        <p>
          A BOM (bill of materials) is a published list of library versions that
          work together. Boot&rsquo;s BOM is called{' '}
          <code>spring-boot-dependencies</code>, and the starter parent inherits
          from it. It covers all the Spring modules and a selected list of third
          party libraries, so you leave <code>version</code> out of those
          dependencies. When you upgrade Boot, all of them move together. These
          are some of the versions that 4.1.2 manages:
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Library</th>
                <th>Property</th>
                <th>Managed version</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Spring Framework</td>
                <td><code>spring-framework.version</code></td>
                <td>7.0.10</td>
              </tr>
              <tr>
                <td>Tomcat</td>
                <td><code>tomcat.version</code></td>
                <td>11.0.27</td>
              </tr>
              <tr>
                <td>Jackson</td>
                <td><code>jackson-bom.version</code></td>
                <td>3.1.7</td>
              </tr>
              <tr>
                <td>Hibernate</td>
                <td><code>hibernate.version</code></td>
                <td>7.4.13.Final</td>
              </tr>
              <tr>
                <td>HikariCP</td>
                <td><code>hikaricp.version</code></td>
                <td>7.0.2</td>
              </tr>
              <tr>
                <td>H2</td>
                <td><code>h2.version</code></td>
                <td>2.4.240</td>
              </tr>
              <tr>
                <td>JUnit Jupiter</td>
                <td><code>junit-jupiter.version</code></td>
                <td>6.0.3</td>
              </tr>
              <tr>
                <td>Logback</td>
                <td><code>logback.version</code></td>
                <td>1.5.38</td>
              </tr>
            </tbody>
          </table>
        </div>
        <h3>Override one managed version</h3>
        <p>
          Set the matching property. The usual reason is to take a security fix
          before the next Boot release arrives. The full list of properties is in
          the{' '}
          <Ext href={`${DOCS}/appendix/dependency-versions/properties.html`}>
            version properties appendix
          </Ext>
          .
        </p>
        <pre>
          <code>{OVERRIDE_MAVEN}</code>
        </pre>
        <pre>
          <code>{OVERRIDE_TREE}</code>
        </pre>
        <pre>
          <code>{OVERRIDE_GRADLE}</code>
        </pre>
        <p>
          Boot tests each release against its own set of versions, so testing an
          override is your responsibility. Remove it when you next upgrade Boot.
          Do not override the Spring Framework version; the Boot documentation
          advises against it, because each Boot release is built on a specific
          Framework base version. Do not put a <code>version</code> element on a
          dependency that Boot manages either, because the next Boot upgrade will
          leave it behind with no warning.
        </p>
        <h3>Use the BOM without the parent</h3>
        <p>
          Your company may require its own parent POM, and Maven allows only one
          parent. Import the BOM to keep the version list. You then lose
          everything else the parent did, so set it yourself. A web application
          built and ran with these sections in its <code>pom.xml</code>:
        </p>
        <pre>
          <code>{POM_NO_PARENT}</code>
        </pre>
        <ul>
          <li>
            <strong>The Java release and <code>-parameters</code>:</strong> set
            with <code>maven.compiler.release</code> and{' '}
            <code>maven.compiler.parameters</code>. Without{' '}
            <code>-parameters</code>, Spring cannot read parameter names at
            runtime.
          </li>
          <li>
            <strong>The plugin version and the <code>repackage</code> goal:</strong>{' '}
            without the goal, <code>package</code> produces a jar that does not
            start.
          </li>
          <li>
            <strong>Version overrides:</strong> version properties no longer work.
            Add a <code>dependencyManagement</code> entry above the BOM import, as
            shown.
          </li>
          <li>
            <strong>Resource filtering:</strong> not set up. Add it if you use{' '}
            <code>@project.version@</code> style values.
          </li>
        </ul>
        <p>
          In Gradle, the <code>io.spring.dependency-management</code> plugin is
          optional. Gradle&rsquo;s own platform support can give faster builds,
          but version properties do not work with it:
        </p>
        <pre>
          <code>{GRADLE_PLATFORM}</code>
        </pre>

        <h2>6. The main class and @SpringBootApplication</h2>
        <pre>
          <code>{MAIN_CLASS}</code>
        </pre>
        <p>
          <code>main</code> is the standard Java entry point.{' '}
          <code>SpringApplication.run</code> creates the application context,
          starts the web server and passes your command-line arguments along. It
          takes your class as an argument so that it can read the annotation. The{' '}
          <Link to="/docs/spring-boot-docs">Guide</Link> shows the full startup
          sequence, and{' '}
          <Link to="/docs/spring-boot-core-features">Core Features</Link> shows
          how to customise it.
        </p>
        <p>
          <code>@SpringBootApplication</code> is a shortcut for three annotations:
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Annotation</th>
                <th>What it enables</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>@SpringBootConfiguration</code></td>
                <td>
                  Marks this class as a configuration source, so it can declare{' '}
                  <code>@Bean</code> methods. Tests also search for it to find
                  your application.
                </td>
              </tr>
              <tr>
                <td><code>@EnableAutoConfiguration</code></td>
                <td>Turns on auto-configuration. See section 9.</td>
              </tr>
              <tr>
                <td><code>@ComponentScan</code></td>
                <td>Finds your annotated classes in this package and every package below it.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          Use exactly one <code>@SpringBootApplication</code> in an application.
          Its attributes, such as <code>exclude</code> and{' '}
          <code>scanBasePackages</code>, pass through to the annotations it
          combines.
        </p>

        <h2>7. Structuring your code</h2>
        <p>
          Boot requires no particular layout, but one rule matters: put the main
          class in a root package above all your other classes. Component
          scanning, <code>@Entity</code> scanning and Spring Data repository
          scanning all start from the package of that class.
        </p>
        <h3>What a sibling package does</h3>
        <p>
          Spring never looks in a package outside the root. Nothing fails at
          startup, and the endpoint answers 404:
        </p>
        <pre>
          <code>{SIBLING_OUTPUT}</code>
        </pre>
        <p>
          The right fix is to move the class under the root package. If that is
          impossible, for instance when the class comes from a shared module, name
          the packages to scan:
        </p>
        <pre>
          <code>{SCAN_BASE}</code>
        </pre>
        <h3>Never use the default package</h3>
        <p>
          A class with no <code>package</code> line is in the default package.
          With the main class there, Spring reads every class from every jar on
          the classpath. Boot prints a warning. In a test with only the web
          starter, the application then failed to start, because scanning picked
          up classes inside library jars whose optional dependencies were absent:
        </p>
        <pre>
          <code>{DEFAULT_PACKAGE_OUTPUT}</code>
        </pre>
        <p>
          Use a reversed domain name as your package, such as{' '}
          <code>com.example.bookstore</code>.
        </p>
        <h3>Package by feature</h3>
        <pre>
          <code>{LAYOUT}</code>
        </pre>
        <p>
          Group classes by what they are for, not by their technical type. A
          change to orders then stays in one folder, and classes that other
          features should not call can be package-private. Packages named{' '}
          <code>controller</code>, <code>service</code> and{' '}
          <code>repository</code> work for very small applications, but they
          spread every feature across every folder as the code grows. To enforce
          these boundaries with tests, look at{' '}
          <Ext href="https://spring.io/projects/spring-modulith">Spring Modulith</Ext>.
        </p>

        <h2>8. Beans and dependency injection</h2>
        <p>
          A bean is an object that Spring creates and manages. By default there is
          one instance of each bean for the whole application. Dependency
          injection means a class declares what it needs, and Spring supplies it.
          There are two ways to make a bean: annotate a class so scanning finds it,
          or write a <code>@Bean</code> method that returns an object.
        </p>
        <h3>Stereotype annotations</h3>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Annotation</th>
                <th>Use it for</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>@Component</code></td>
                <td>Any class that does not fit one of the roles below.</td>
              </tr>
              <tr>
                <td><code>@Service</code></td>
                <td>Business logic. It behaves like <code>@Component</code> and states the role.</td>
              </tr>
              <tr>
                <td><code>@Repository</code></td>
                <td>Hand-written data access. Database exceptions are translated to Spring&rsquo;s own types.</td>
              </tr>
              <tr>
                <td><code>@Controller</code></td>
                <td>A Spring MVC controller whose methods return view names.</td>
              </tr>
              <tr>
                <td><code>@RestController</code></td>
                <td>A controller whose return values become the response body. This is the usual choice for APIs.</td>
              </tr>
              <tr>
                <td><code>@Configuration</code></td>
                <td>A class that holds <code>@Bean</code> methods.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          The default bean name is the class name with a lower-case first letter,
          so <code>SmsNotifier</code> becomes <code>smsNotifier</code>. A{' '}
          <code>@Bean</code> method&rsquo;s name becomes its bean name.
        </p>
        <h3>Constructor injection</h3>
        <p>
          Declare what a class needs as constructor parameters. With one
          constructor, no annotation is needed. Use this form always: the fields
          can be <code>final</code>, a missing dependency fails at startup, and a
          unit test can call <code>new</code> with test doubles and no Spring at
          all. Field injection with <code>@Autowired</code> on a private field also
          works, but it hides dependencies and makes the class hard to create
          outside Spring.
        </p>
        <h3>@Primary and @Qualifier</h3>
        <p>
          When two beans have the same type, Spring needs to know which one you
          want. Each public type below lives in its own file:
        </p>
        <pre>
          <code>{NOTIFIERS}</code>
        </pre>
        <pre>
          <code>{NOTIFICATION_SERVICE}</code>
        </pre>
        <p>A small controller at <code>/notify</code> returns <code>describe()</code>:</p>
        <pre>
          <code>{DI_OUTPUT}</code>
        </pre>
        <ul>
          <li>
            <strong><code>@Primary</code></strong> sets the bean to use when
            nothing more specific is asked for. Put it on the normal case.
          </li>
          <li>
            <strong><code>@Qualifier</code></strong> asks for one bean by name at
            the injection point, and it takes priority over{' '}
            <code>@Primary</code>.
          </li>
          <li>
            <strong><code>List&lt;Notifier&gt;</code></strong> receives every bean
            of the type, which suits a plug-in style design.
          </li>
        </ul>
        <p>
          With two beans and none of these, startup stops with a clear message. The
          line about parameter names is a general hint; the starter parent already
          compiles with <code>-parameters</code>.
        </p>
        <pre>
          <code>{TWO_BEANS_ERROR}</code>
        </pre>
        <h3>@Bean and @Configuration</h3>
        <p>
          Use a <code>@Bean</code> method when you cannot annotate the class,
          because it comes from a library, or when creating it takes some logic.
          The <code>Clock</code> injected above is made this way:
        </p>
        <pre>
          <code>{CLOCK_CONFIG}</code>
        </pre>
        <p>
          <code>proxyBeanMethods</code> controls what happens when one{' '}
          <code>@Bean</code> method calls another. By default Spring generates a
          subclass of your configuration class that intercepts those calls and
          returns the existing bean. With <code>proxyBeanMethods = false</code>{' '}
          there is no subclass, and the call is an ordinary Java call that creates
          a new object. A test confirmed all three behaviours below:
        </p>
        <pre>
          <code>{PROXY_CODE}</code>
        </pre>
        <p>
          Prefer <code>proxyBeanMethods = false</code>, as the Boot documentation
          does in its examples, and take other beans as method parameters. There is
          no generated subclass to create, and the dependency is visible in the
          method signature.
        </p>
        <h3>@Autowired</h3>
        <p>
          You need <code>@Autowired</code> only when a class has more than one
          constructor, to mark the one Spring should use:
        </p>
        <pre>
          <code>{AUTOWIRED_CODE}</code>
        </pre>
        <p>
          Without it, Spring looks for a no-argument constructor and fails with{' '}
          <code>No default constructor found</code>.
        </p>

        <h2>9. Auto-configuration</h2>
        <p>
          Auto-configuration is how adding a dependency produces working beans
          with no configuration from you. Add{' '}
          <code>spring-boot-starter-data-jpa</code> and H2, and you get a
          connection pool, a <code>DataSource</code> and an{' '}
          <code>EntityManagerFactory</code>. These are ordinary configuration
          classes with conditions on them.
        </p>
        <h3>How it works</h3>
        <ol>
          <li>
            <code>@EnableAutoConfiguration</code> reads a file named{' '}
            <code>META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports</code>{' '}
            from every jar on the classpath. Across all the modules of Boot 4.1.2
            these files list more than 300 classes.
          </li>
          <li>Boot evaluates the conditions on each listed class.</li>
          <li>
            Classes whose conditions match contribute beans. They are evaluated
            after your own beans are registered, so a condition can see what you
            defined.
          </li>
        </ol>
        <pre>
          <code>{IMPORTS_FILE}</code>
        </pre>
        <p>
          In simplified form, an auto-configuration class looks like this. It
          applies only when a class is on the classpath, unless a property turns
          it off, and its bean steps aside if you defined your own:
        </p>
        <pre>
          <code>{AUTOCONFIG_SHAPE}</code>
        </pre>
        <p>
          To write your own, see{' '}
          <Link to="/docs/spring-boot-core-features">Core Features</Link>.
        </p>
        <h3>Conditions</h3>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Annotation</th>
                <th>Matches when</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>@ConditionalOnClass</code></td>
                <td>A class is on the classpath. This is how a dependency switches a feature on.</td>
              </tr>
              <tr>
                <td><code>@ConditionalOnMissingClass</code></td>
                <td>A class is not on the classpath.</td>
              </tr>
              <tr>
                <td><code>@ConditionalOnBean</code></td>
                <td>A bean of a type exists.</td>
              </tr>
              <tr>
                <td><code>@ConditionalOnMissingBean</code></td>
                <td>No bean of a type exists. This is how Boot steps aside for yours.</td>
              </tr>
              <tr>
                <td><code>@ConditionalOnSingleCandidate</code></td>
                <td>Exactly one bean of a type exists, or one is marked primary.</td>
              </tr>
              <tr>
                <td><code>@ConditionalOnProperty</code></td>
                <td>A property has a given value.</td>
              </tr>
              <tr>
                <td><code>@ConditionalOnBooleanProperty</code></td>
                <td>A property is true or false.</td>
              </tr>
              <tr>
                <td><code>@ConditionalOnResource</code></td>
                <td>A file is on the classpath.</td>
              </tr>
              <tr>
                <td><code>@ConditionalOnWebApplication</code></td>
                <td>
                  The application is a web application.{' '}
                  <code>@ConditionalOnNotWebApplication</code> is the opposite.
                </td>
              </tr>
              <tr>
                <td><code>@ConditionalOnThreading</code></td>
                <td>Platform or virtual threads are in use.</td>
              </tr>
              <tr>
                <td><code>@ConditionalOnJava</code></td>
                <td>The Java version is in a range.</td>
              </tr>
              <tr>
                <td><code>@ConditionalOnCloudPlatform</code></td>
                <td>The application runs on a given platform, such as Kubernetes.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <h3>Changing what it does</h3>
        <p>Try these in order, because each one is more invasive than the last:</p>
        <ol>
          <li>
            <strong>Set a property.</strong> Most auto-configured beans read their
            settings from properties, such as <code>spring.datasource.url</code>.
          </li>
          <li>
            <strong>Define your own bean.</strong> With your own{' '}
            <code>DataSource</code> bean, the auto-configured one is not created.
          </li>
          <li><strong>Exclude the auto-configuration class.</strong> See below.</li>
        </ol>
        <h3>See what was decided: --debug</h3>
        <p>
          Start with the debug switch and Boot logs a report of every decision.
          The <code>debug=true</code> property does the same thing:
        </p>
        <pre>
          <code>{DEBUG_COMMANDS}</code>
        </pre>
        <p>
          Here is an excerpt from the sample&rsquo;s report. The Exclusions entry
          appears because this run also set the exclude property shown further
          down; otherwise that section says <code>None</code>.
        </p>
        <pre>
          <code>{DEBUG_REPORT}</code>
        </pre>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Section</th>
                <th>What it tells you</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Positive matches</td>
                <td>What was applied, and which conditions allowed it.</td>
              </tr>
              <tr>
                <td>Negative matches</td>
                <td>What was skipped, and the exact condition that failed. Look here when a feature is missing.</td>
              </tr>
              <tr>
                <td>Exclusions</td>
                <td>What you excluded on purpose.</td>
              </tr>
              <tr>
                <td>Unconditional classes</td>
                <td>Auto-configuration that has no class-level conditions.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          On a running application, the Actuator <code>conditions</code> endpoint
          returns the same information. See{' '}
          <Link to="/docs/spring-boot-production">Production</Link>.
        </p>
        <h3>Excluding auto-configuration</h3>
        <pre>
          <code>{EXCLUDE_JAVA}</code>
        </pre>
        <pre>
          <code>{EXCLUDE_PROPERTY}</code>
        </pre>
        <p>
          Use <code>excludeName</code> with the full class name if the class is not
          on your compile classpath. The property suits exclusions that apply to
          only one environment. Three traps, all seen in real runs:
        </p>
        <ul>
          <li>
            <strong>Old names fail silently.</strong> Boot 4 moved these classes
            into per-technology packages, such as{' '}
            <code>org.springframework.boot.jdbc.autoconfigure</code>. Setting{' '}
            <code>spring.autoconfigure.exclude</code> to the 3.x name{' '}
            <code>org.springframework.boot.autoconfigure.jdbc.DataSourceAutoConfiguration</code>{' '}
            raises no error and excludes nothing. Check the Exclusions section of
            the report. The{' '}
            <Ext href={`${DOCS}/appendix/auto-configuration-classes/index.html`}>
              auto-configuration classes appendix
            </Ext>{' '}
            has the current names.
          </li>
          <li>
            <strong>Only auto-configuration classes can be excluded.</strong>{' '}
            Naming any other class stops startup with{' '}
            <code>The following classes could not be excluded because they are not auto-configuration classes</code>.
          </li>
          <li>
            <strong>Other features may depend on what you exclude.</strong>{' '}
            Excluding <code>DataSourceAutoConfiguration</code> from the sample
            means JPA is not configured either, and startup then fails on the
            missing <code>BookRepository</code>, a long way from the real cause.
          </li>
        </ul>

        <h2>10. Your first endpoint</h2>
        <p>Add this class next to the main class:</p>
        <pre>
          <code>{HELLO_CONTROLLER}</code>
        </pre>
        <ul>
          <li>
            <strong><code>@RestController</code></strong> makes this a bean and
            says the return value is the response body.
          </li>
          <li>
            <strong><code>@GetMapping</code></strong> routes{' '}
            <code>GET /hello</code> to this method.
          </li>
          <li>
            <strong><code>@RequestParam</code></strong> reads the{' '}
            <code>name</code> query parameter and uses <code>World</code> if it is
            absent. The method parameter&rsquo;s name supplies the query parameter
            name, which is one reason the build compiles with{' '}
            <code>-parameters</code>.
          </li>
        </ul>
        <p>
          Start the application with <code>./mvnw spring-boot:run</code>, or package
          it and run the jar as shown here:
        </p>
        <pre>
          <code>{STARTUP_LOG}</code>
        </pre>
        <p>
          Read the log from the top when something is wrong. These lines show the
          Boot and Java versions, the active profile, the port and the startup
          time. Then call it from a second terminal:
        </p>
        <pre>
          <code>{HELLO_OUTPUT}</code>
        </pre>
        <p>
          Press <code>Ctrl+C</code> in the first terminal to stop the application.
          A path with no handler returns Boot&rsquo;s default error response, in
          JSON or HTML depending on what the client accepts:
        </p>
        <pre>
          <code>{NOT_FOUND_OUTPUT}</code>
        </pre>
        <p>
          The Whitelabel page is the normal error page for browsers, not a sign of
          a broken installation. The{' '}
          <Link to="/docs/spring-boot-web">Web</Link> page builds the full REST API
          and replaces this default with structured errors.
        </p>

        <h2>11. Three ways to run it</h2>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Method</th>
                <th>Use it for</th>
                <th>Notes</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Build plugin</td>
                <td>The terminal during development</td>
                <td>Compiles first, then runs from class files in a separate process.</td>
              </tr>
              <tr>
                <td>IDE</td>
                <td>Daily development and debugging</td>
                <td>Run the main class like any Java program. Breakpoints need no setup.</td>
              </tr>
              <tr>
                <td><code>java -jar</code></td>
                <td>Production, and checking the packaged result</td>
                <td>DevTools is turned off automatically.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <h3>The build plugin</h3>
        <pre>
          <code>{RUN_MAVEN}</code>
        </pre>
        <pre>
          <code>{RUN_GRADLE}</code>
        </pre>
        <p>
          The Maven plugin starts the application in a separate process, so a{' '}
          <code>-D</code> option on the Maven command line does not reach your
          application; use <code>spring-boot.run.jvmArguments</code>. The goal also
          compiles your tests before it starts, so a test that does not compile
          stops the application from running.
        </p>
        <h3>The IDE</h3>
        <p>
          Import the project, open the main class and run it. If you start it twice
          you get the &ldquo;Port 8080 was already in use&rdquo; error; stop the
          first run, or use your IDE&rsquo;s restart button.
        </p>
        <h3>The packaged jar</h3>
        <pre>
          <code>{RUN_JAR}</code>
        </pre>
        <p>
          <code>./mvnw package</code> creates two files. For a web-only project
          they were about 20 MB for the executable jar and about 3 KB for the{' '}
          <code>.jar.original</code> file, which holds only your own classes. For
          the sample with JPA, the jar is about 56 MB. Stop the process with{' '}
          <code>Ctrl+C</code> or a normal <code>kill</code>. See{' '}
          <Link to="/docs/spring-boot-packaging">Packaging and Deployment</Link> for
          what is inside the jar and how to run it in production.
        </p>

        <h2>12. Developer tools</h2>
        <p>
          <code>spring-boot-devtools</code> shortens the edit and test cycle by
          restarting the application when your compiled classes change, and by
          turning off caches that would hide your edits.
        </p>
        <pre>
          <code>{DEVTOOLS_MAVEN}</code>
        </pre>
        <pre>
          <code>{DEVTOOLS_GRADLE}</code>
        </pre>
        <h3>Automatic restart</h3>
        <p>
          DevTools uses two classloaders. Jars that do not change go in a base
          classloader. Your own classes go in a restart classloader, which is thrown
          away and rebuilt on each restart. That is why a restart is much faster
          than a cold start. In this real run of a small project, the first start
          took 0.968 seconds and the restart took 0.121 seconds:
        </p>
        <pre>
          <code>{DEVTOOLS_LOG}</code>
        </pre>
        <p>
          The trigger is a change to the classpath, not a saved source file, so the
          file has to be compiled. Eclipse compiles on save. In IntelliJ IDEA, use
          Build Project. On the command line, run <code>./mvnw compile</code> or{' '}
          <code>./gradlew build</code> in a second terminal. The{' '}
          <code>restartedMain</code> thread name in the log confirms DevTools is
          active. Changes under <code>static</code>, <code>public</code>,{' '}
          <code>resources</code>, <code>templates</code> and{' '}
          <code>META-INF/resources</code> do not trigger a restart.
        </p>
        <pre>
          <code>{DEVTOOLS_TUNING}</code>
        </pre>
        <p>
          The defaults are a 1 second poll interval and a 400 millisecond quiet
          period. Setting <code>spring.devtools.restart.enabled</code> to false in a
          properties file stops the file watcher but still creates the restart
          classloader. To disable the classloader as well, start with{' '}
          <code>-Dspring.devtools.restart.enabled=false</code>.
        </p>
        <h3>Property defaults</h3>
        <p>
          DevTools applies the following settings, so that what you see during
          development is current and errors are detailed. Set{' '}
          <code>spring.devtools.add-properties=false</code> to turn them off.
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Property</th>
                <th>Value</th>
              </tr>
            </thead>
            <tbody>
              <tr><td><code>management.tracing.sampling.probability</code></td><td>1.0</td></tr>
              <tr><td><code>server.servlet.jsp.init-parameters.development</code></td><td>true</td></tr>
              <tr><td><code>server.servlet.session.persistent</code></td><td>true</td></tr>
              <tr><td><code>spring.docker.compose.readiness.wait</code></td><td>only-if-started</td></tr>
              <tr><td><code>spring.freemarker.cache</code></td><td>false</td></tr>
              <tr><td><code>spring.graphql.graphiql.enabled</code></td><td>true</td></tr>
              <tr><td><code>spring.groovy.template.cache</code></td><td>false</td></tr>
              <tr><td><code>spring.h2.console.enabled</code></td><td>true</td></tr>
              <tr><td><code>spring.mustache.servlet.cache</code></td><td>false</td></tr>
              <tr><td><code>spring.mvc.log-resolved-exception</code></td><td>true</td></tr>
              <tr><td><code>spring.reactor.netty.shutdown-quiet-period</code></td><td>0s</td></tr>
              <tr><td><code>spring.template.provider.cache</code></td><td>false</td></tr>
              <tr><td><code>spring.thymeleaf.cache</code></td><td>false</td></tr>
              <tr><td><code>spring.web.error.include-binding-errors</code></td><td>always</td></tr>
              <tr><td><code>spring.web.error.include-message</code></td><td>always</td></tr>
              <tr><td><code>spring.web.error.include-stacktrace</code></td><td>always</td></tr>
              <tr><td><code>spring.web.resources.cache.period</code></td><td>0</td></tr>
              <tr><td><code>spring.web.resources.chain.cache</code></td><td>false</td></tr>
            </tbody>
          </table>
        </div>
        <p>
          This table explains a common surprise: an application behaves differently
          in development and production. Under <code>java -jar</code>, DevTools is
          no longer there to set these values, so error responses lose their stack
          traces and the H2 console goes back to its normal off state.
        </p>
        <h3>In production</h3>
        <p>
          DevTools turns itself off when the application starts from{' '}
          <code>java -jar</code> or a special classloader, and the build plugins
          leave it out of the repackaged jar by default. A listing of the packaged
          jar confirmed no DevTools file inside, so you do not need to remove the
          dependency before building for production.
        </p>
        <h3>LiveReload</h3>
        <p>
          DevTools includes a LiveReload server that tells a browser extension to
          refresh when a resource changes. It is deprecated as of Spring Boot 4.1.0
          with no replacement, and it is off by default:{' '}
          <code>spring.devtools.livereload.enabled</code> is false. Do not build new
          workflows on it.
        </p>
        <h3>Global settings</h3>
        <p>
          Settings for every project on your machine go in{' '}
          <code>$HOME/.config/spring-boot/spring-boot-devtools.properties</code>, or
          the <code>.yaml</code> or <code>.yml</code> variants. These files have the
          highest precedence of all property sources while DevTools is active, and
          they do not support profiles.
        </p>
        <h3>Remote applications</h3>
        <p>
          DevTools can also push class changes to an application running elsewhere.
          This is a security risk, because a remote client can change running code.
          Enable it only on a trusted network or over SSL, and{' '}
          <strong>never on a production deployment</strong>. It requires including
          DevTools in the jar, setting <code>spring.devtools.remote.secret</code> to a
          strong value, and running <code>RemoteSpringApplication</code> from your IDE
          with the remote URL as its argument. It does not support WebFlux.
        </p>
        <pre>
          <code>{DEVTOOLS_REMOTE}</code>
        </pre>
        <h3>When restart causes problems</h3>
        <p>
          The two classloaders occasionally cause classloading errors, most often in
          multi-module projects. First disable restart. If the problem goes away,
          list the affected jars in <code>META-INF/spring-devtools.properties</code>{' '}
          with keys starting <code>restart.include.</code> or{' '}
          <code>restart.exclude.</code>. Restart also does not work with AspectJ
          weaving, and code that deserializes with <code>ObjectInputStream</code> can
          fail.
        </p>

        <h2>13. Command reference</h2>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Task</th>
                <th>Maven</th>
                <th>Gradle</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Run from source</td>
                <td><code>./mvnw spring-boot:run</code></td>
                <td><code>./gradlew bootRun</code></td>
              </tr>
              <tr>
                <td>Compile</td>
                <td><code>./mvnw compile</code></td>
                <td><code>./gradlew classes</code></td>
              </tr>
              <tr>
                <td>Run tests</td>
                <td><code>./mvnw test</code></td>
                <td><code>./gradlew test</code></td>
              </tr>
              <tr>
                <td>Run one test class</td>
                <td><code>./mvnw test -Dtest=BookApiTests</code></td>
                <td><code>./gradlew test --tests BookApiTests</code></td>
              </tr>
              <tr>
                <td>Build the executable jar</td>
                <td><code>./mvnw package</code></td>
                <td><code>./gradlew bootJar</code></td>
              </tr>
              <tr>
                <td>Build and run all checks</td>
                <td><code>./mvnw verify</code></td>
                <td><code>./gradlew build</code></td>
              </tr>
              <tr>
                <td>Build, skipping tests</td>
                <td><code>./mvnw package -DskipTests</code></td>
                <td><code>./gradlew bootJar</code></td>
              </tr>
              <tr>
                <td>Delete build output</td>
                <td><code>./mvnw clean</code></td>
                <td><code>./gradlew clean</code></td>
              </tr>
              <tr>
                <td>Show the dependency tree</td>
                <td><code>./mvnw dependency:tree</code></td>
                <td><code>./gradlew dependencies</code></td>
              </tr>
              <tr>
                <td>Build a container image</td>
                <td><code>./mvnw spring-boot:build-image</code></td>
                <td><code>./gradlew bootBuildImage</code></td>
              </tr>
              <tr>
                <td>List plugin goals or tasks</td>
                <td><code>./mvnw spring-boot:help</code></td>
                <td><code>./gradlew tasks</code></td>
              </tr>
              <tr>
                <td>Show the build tool version</td>
                <td><code>./mvnw -v</code></td>
                <td><code>./gradlew --version</code></td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2>14. Troubleshooting</h2>
        <p>
          Each bold text below is the real error text. Failures during startup appear
          under <code>APPLICATION FAILED TO START</code>, followed by a description
          and a suggested action. Read those first, before any stack trace.
        </p>
        <h3>Build and tooling errors</h3>
        <ol>
          <li>
            <strong>The operation couldn&rsquo;t be completed. Unable to locate a Java Runtime.</strong>{' '}
            macOS found no JDK. Install one, or check that <code>JAVA_HOME</code>{' '}
            points at a JDK folder.
          </li>
          <li>
            <strong>Fatal error compiling: error: release version 99 not supported</strong>{' '}
            The project&rsquo;s <code>java.version</code> is newer than the JDK running
            the build. Install that JDK, or lower the property.
          </li>
          <li>
            <strong>permission denied: ./mvnw</strong> The script lost its executable
            flag, which can happen with a zip file or a Windows checkout. Run{' '}
            <code>chmod +x mvnw</code> and commit the change.
          </li>
          <li>
            <strong>No plugin found for prefix &apos;spring-boot&apos;</strong> You are
            not in the folder containing <code>pom.xml</code>, so Maven cannot see the
            plugin.
          </li>
          <li>
            <strong>&apos;dependencies.dependency.version&apos; for org.apache.commons:commons-text:jar is missing.</strong>{' '}
            Boot does not manage that library, or the artifact name has a typo. The
            same message appeared for the misspelled{' '}
            <code>spring-boot-starter-webmcv</code>. Fix the name, or add a{' '}
            <code>version</code> element.
          </li>
          <li>
            <strong>package org.springframework.boot.autoconfigure.jdbc does not exist</strong>{' '}
            The code uses a package from Boot 3.x. See{' '}
            <Link to="/docs/spring-boot-upgrading">Upgrading and Troubleshooting</Link>.
          </li>
          <li>
            <strong>no main manifest attribute, in target/hello-0.0.1-SNAPSHOT.jar</strong>{' '}
            The Boot plugin is missing or its <code>repackage</code> goal did not run,
            so this is a plain jar. The file size shows it: about 3 KB against about 20
            MB. Add <code>spring-boot-maven-plugin</code> and rebuild.
          </li>
        </ol>
        <h3>Startup errors</h3>
        <ol>
          <li>
            <strong>Web server failed to start. Port 8080 was already in use.</strong>{' '}
            Another process has the port, often a previous run of your application.
            Find it with <code>lsof -i :8080</code> on macOS and Linux, or{' '}
            <code>netstat -ano | findstr :8080</code> on Windows. Stop it, or start
            with <code>--server.port=9000</code>.
          </li>
          <li>
            <strong>Failed to configure a DataSource: &apos;url&apos; attribute is not specified and no embedded datasource could be configured.</strong>{' '}
            A JPA or JDBC starter is present with no database. Add H2 for development,
            or set <code>spring.datasource.url</code>. If those settings live in a
            profile, activate it.
          </li>
          <li>
            <strong>Parameter 0 of constructor in com.example.bookstore.BookController required a bean of type &apos;com.example.bookstore.BookRepository&apos; that could not be found.</strong>{' '}
            Check that the class is under the root package, that it has a stereotype
            annotation or is a repository interface, and that its auto-configuration
            was not excluded.
          </li>
          <li>
            <strong>required a single bean, but 2 were found</strong> See{' '}
            <code>@Primary</code> and <code>@Qualifier</code> in section 8.
          </li>
          <li>
            <strong>Your ApplicationContext is unlikely to start due to a @ComponentScan of the default package.</strong>{' '}
            Add a <code>package</code> line to the main class.
          </li>
        </ol>
        <h3>Runtime and test problems</h3>
        <ol>
          <li>
            <strong>A 404 from an endpoint you wrote, with no error in the log.</strong>{' '}
            The controller is outside the root package, so it was never scanned. Move it.
          </li>
          <li>
            <strong>Unable to find a @SpringBootConfiguration by searching packages upwards from the test.</strong>{' '}
            The test class is not under the main class&rsquo;s package. Give it the same
            root package. See <Link to="/docs/spring-boot-testing">Testing</Link>.
          </li>
          <li>
            <strong>DevTools does not restart.</strong> The change has not been compiled,
            or the application is running from <code>java -jar</code>. Look for the{' '}
            <code>restartedMain</code> thread in the log.
          </li>
        </ol>

        <h2>Checklist</h2>
        <ul>
          <li><code>java -version</code> shows at least the project&rsquo;s <code>java.version</code>.</li>
          <li>The wrapper files are committed, and you run <code>./mvnw</code> or <code>./gradlew</code>.</li>
          <li>The main class is in the root package, with one <code>@SpringBootApplication</code>.</li>
          <li>Managed dependencies have no <code>version</code> element.</li>
          <li>Every version override has a reason, and is removed at the next Boot upgrade.</li>
          <li>Classes use constructor injection, with <code>final</code> fields.</li>
          <li>Configuration classes use <code>proxyBeanMethods = false</code>.</li>
          <li>Excluded auto-configuration classes appear under Exclusions in the <code>--debug</code> report.</li>
          <li>The application also runs from <code>java -jar</code>, not only from your IDE.</li>
          <li>Remote DevTools is not enabled in any deployed application.</li>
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
          ទំព័រនេះនាំអ្នកពីម៉ាស៊ីនដែលមិនទាន់មាន Java រហូតដល់ application Spring Boot{' '}
          {SPRING_BOOT_VERSION} ដែលកំពុងដំណើរការ និងមាន web endpoint ផ្ទាល់ខ្លួន។
          នៅតាមផ្លូវ វាពន្យល់ថាឯកសារដែលបានបង្កើតនីមួយៗធ្វើអ្វី Boot ជ្រើស versions របស់
          libraries យ៉ាងដូចម្តេច classes របស់អ្នកក្លាយជា beans យ៉ាងដូចម្តេច និងអ្វីដែល
          auto-configuration សម្រេចជំនួសអ្នក។ Application ដែលទំព័រនេះចាប់ផ្តើមគឺ{' '}
          <code>bookstore</code> ដែលជាគំរូដែលគ្រប់ទំព័រក្នុងស៊េរីនេះពង្រីកបន្ត។
        </p>

        <div className="doc__note">
          រក្សា main class របស់អ្នកនៅក្នុង root package ហើយឱ្យ build គ្រប់គ្រង versions។
          បរាជ័យភាគច្រើននៅសប្តាហ៍ដំបូងកើតពីការរំលោភច្បាប់មួយក្នុងចំណោមច្បាប់ទាំងពីរនេះ៖
          controller ក្នុង package ដែលនៅក្បែរគ្នាមិនត្រូវបាន scan ទេ ហើយឆ្លើយ 404
          ដោយគ្មានកំហុសក្នុង log ហើយ version របស់ library ដែលជ្រើសដោយដៃអាចប៉ះទង្គិចជាមួយសំណុំដែល
          Boot បានតេស្តជាមួយគ្នា។
        </div>

        <h2>1. អ្វីដែលអ្នកត្រូវការ</h2>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>ឧបករណ៍</th>
                <th>Version</th>
                <th>កំណត់សម្គាល់</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>JDK</td>
                <td>17 ឬថ្មីជាងនេះ អាចប្រើជាមួយគ្នាបានរហូតដល់ 27</td>
                <td>ស៊េរីនេះប្រើ Java 25 ដែលជា release គាំទ្ររយៈពេលវែងថ្មីបំផុត។</td>
              </tr>
              <tr>
                <td>Maven</td>
                <td>3.6.3 ឬថ្មីជាងនេះ</td>
                <td>អ្នកមិនចាំបាច់ដំឡើងវាទេ។ Projects ដែលបានបង្កើតមាន wrapper ស្រាប់។</td>
              </tr>
              <tr>
                <td>Gradle</td>
                <td>8.14 ឬថ្មីជាងនេះក្នុងខ្សែ 8.x ឬ 9.x</td>
                <td>ដូចគ្នាដែរ៖ projects ដែលបានបង្កើតមាន wrapper ស្រាប់។</td>
              </tr>
              <tr>
                <td>កម្មវិធីកែកូដ</td>
                <td>ណាក៏បាន</td>
                <td>
                  Boot មិនត្រូវការការគាំទ្រពិសេសពី IDE ទេ។ IntelliJ IDEA, VS Code និង
                  Eclipse សុទ្ធតែ import projects Maven និង Gradle បាន។
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <h3>ដំឡើង JDK</h3>
        <p>
          JDK (Java Development Kit) មាន compiler និង runtime។ Runtime តែឯងមិនអាច build
          project របស់អ្នកបានទេ។ សូមដំឡើងពី package manager ព្រោះវាក៏ជួយ upgrade ផងដែរ៖
        </p>
        <pre>
          <code>{JDK_INSTALL}</code>
        </pre>
        <p>
          SDKMAN! សមបំផុតបើអ្នកធ្វើការលើ projects ច្រើន ព្រោះ{' '}
          <code>sdk use java</code> ប្តូរ JDK តាម terminal នីមួយៗ។ Identifiers
          របស់វាផ្លាស់ប្តូររាល់ពេល Java update ដូច្នេះត្រូវដំណើរការ{' '}
          <code>sdk list java</code> ហើយចម្លងតម្លៃបច្ចុប្បន្ន; identifier ខាងលើជាតម្លៃលំនាំដើមរបស់វានៅខែវិច្ឆិកា
          ឆ្នាំ 2026។ អ្នកផ្គត់ផ្គង់មិនសូវខុសគ្នាទេសម្រាប់ការអភិវឌ្ឍ៖ builds របស់ Temurin, Corretto,
          Liberica និង Microsoft សុទ្ធតែជា OpenJDK។
        </p>
        <p>បើក terminal ថ្មី រួចពិនិត្យលទ្ធផល៖</p>
        <pre>
          <code>{JAVA_VERSION}</code>
        </pre>
        <p>
          លេខដំបូងត្រូវតែ 17 ឬខ្ពស់ជាងនេះ ហើយយ៉ាងហោចស្មើនឹង{' '}
          <code>java.version</code> ដែល project របស់អ្នកស្នើ។ Wrappers រក Java តាម{' '}
          <code>JAVA_HOME</code> បើវាត្រូវបានកំណត់ បើមិនដូច្នោះទេ តាម{' '}
          <code>PATH</code> របស់អ្នក។ បើ <code>java -version</code> បង្ហាញ version មួយ
          ហើយ build ប្រើ version មួយទៀត នោះ <code>JAVA_HOME</code> កំពុងចង្អុលទៅ version មួយទៀតនោះ។
        </p>

        <h2>2. Maven ឬ Gradle</h2>
        <p>
          Build tool ទាញយក dependencies របស់អ្នក compile កូដ ដំណើរការតេស្ត និងវេចខ្ចប់លទ្ធផល។
          Boot គាំទ្រ build tools សំខាន់ទាំងពីររបស់ Java តាមរយៈ plugin ផ្ទាល់ខ្លួនសម្រាប់នីមួយៗ។
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>ប្រធានបទ</th>
                <th>Maven</th>
                <th>Gradle</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>ឯកសារ build</td>
                <td><code>pom.xml</code> ជា XML បែបប្រកាស</td>
                <td><code>build.gradle</code> ឬ <code>build.gradle.kts</code> ជា script</td>
              </tr>
              <tr>
                <td>Wrapper scripts</td>
                <td><code>mvnw</code>, <code>mvnw.cmd</code></td>
                <td><code>gradlew</code>, <code>gradlew.bat</code></td>
              </tr>
              <tr>
                <td>ការកំណត់ wrapper</td>
                <td><code>.mvn/wrapper/maven-wrapper.properties</code></td>
                <td><code>gradle/wrapper/gradle-wrapper.properties</code></td>
              </tr>
              <tr>
                <td>ថតលទ្ធផល</td>
                <td><code>target/</code></td>
                <td><code>build/libs/</code> សម្រាប់ jars</td>
              </tr>
              <tr>
                <td>ចំណុចខ្លាំង</td>
                <td>គ្រប់ project មានរូបរាងដូចគ្នា ហើយមានអ្វីត្រូវរៀនតិច។</td>
                <td>Build បន្តបន្ទាប់លឿនជាង ហើយបត់បែនជាងសម្រាប់ build ធំៗដែលមាន modules ច្រើន។</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          បើអ្នកគ្មានហេតុផលជ្រើសផ្សេងទេ សូមប្រើ Maven ដែលស៊េរីនេះបង្ហាញមុនគេ។ ប្រើ Gradle
          បើក្រុមរបស់អ្នកប្រើវារួចហើយ ឬបើ build របស់អ្នកត្រូវការ logic ផ្ទាល់ខ្លួន។
          ជម្រើសនេះមិនប៉ះពាល់ដល់កូដ application របស់អ្នកទេ។
        </p>
        <h3>ប្រើ wrapper ជានិច្ច</h3>
        <p>
          Wrapper គឺជា script តូចមួយដែល commit ជាមួយកូដរបស់អ្នក។ ពេលដំណើរការលើកដំបូង
          វាទាញយក build tool តាម version ដែល project បានកំណត់ ដូច្នេះអ្នកអភិវឌ្ឍ និង CI server
          ទាំងអស់ build ជាមួយ version ដូចគ្នា ហើយគ្មាននរណាត្រូវដំឡើងអ្វីទេ។ Project
          ដែលបានបង្កើតនៅខែវិច្ឆិកា ឆ្នាំ 2026 កំណត់ Maven 3.10.0 ឬ Gradle 9.8.2។ ប្រើ{' '}
          <code>./mvnw</code> និង <code>./gradlew</code> លើ macOS និង Linux ហើយប្រើ{' '}
          <code>mvnw.cmd</code> និង <code>gradlew.bat</code> លើ Windows។ សូម commit
          ឯកសារ wrapper ទាំងអស់។
        </p>

        <h2>3. បង្កើត project ជាមួយ Spring Initializr</h2>
        <p>
          <Ext href="https://start.spring.io/">Spring Initializr</Ext> បង្កើតគ្រោង project
          ដែលមានឯកសារ build ដែលដំណើរការបាន main class មួយ និងតេស្តមួយ។ គេហទំព័រ, ចំណុចប្រទាក់{' '}
          <code>curl</code>, wizards របស់ IDE និង command <code>spring init</code>{' '}
          សុទ្ធតែហៅសេវាតែមួយនេះ ដូច្នេះពួកវាសួររកវាលដូចគ្នា។
        </p>
        <h3>វាលនីមួយៗ</h3>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>វាល</th>
                <th>Parameter របស់ API និងតម្លៃលំនាំដើម</th>
                <th>អត្ថន័យ និងអ្វីដែលត្រូវជ្រើស</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Project</td>
                <td><code>type</code> លំនាំដើម <code>gradle-project</code></td>
                <td>
                  Build tool៖ Gradle - Groovy, Gradle - Kotlin ឬ Maven។ ប្រើ{' '}
                  <code>maven-project</code> សម្រាប់ Maven។
                </td>
              </tr>
              <tr>
                <td>Language</td>
                <td><code>language</code> លំនាំដើម <code>java</code></td>
                <td>Java, Kotlin ឬ Groovy។ ស៊េរីនេះប្រើ Java។</td>
              </tr>
              <tr>
                <td>Spring Boot</td>
                <td><code>bootVersion</code> លំនាំដើម <code>4.1.2</code></td>
                <td>
                  ជ្រើស version ខ្ពស់បំផុតដែលគ្មានបច្ច័យ។ Versions RC និង SNAPSHOT
                  គឺជាការមើលជាមុន មិនមែនសម្រាប់ projects ពិតទេ។
                </td>
              </tr>
              <tr>
                <td>Group</td>
                <td><code>groupId</code> លំនាំដើម <code>com.example</code></td>
                <td>ស្ថាប័នរបស់អ្នក ជាធម្មតាជាឈ្មោះ domain បញ្ច្រាស។</td>
              </tr>
              <tr>
                <td>Artifact</td>
                <td><code>artifactId</code> លំនាំដើម <code>demo</code></td>
                <td>ឈ្មោះ project ក្នុង build និងផ្នែកដើមនៃឈ្មោះឯកសារ jar។</td>
              </tr>
              <tr>
                <td>Name</td>
                <td><code>name</code> ទទេតាមលំនាំដើម</td>
                <td>
                  ឈ្មោះសម្រាប់បង្ហាញ។ ឈ្មោះ main class មកពីវា ដូច្នេះ{' '}
                  <code>bookstore</code> ផ្តល់ <code>BookstoreApplication</code>។
                </td>
              </tr>
              <tr>
                <td>Description</td>
                <td><code>description</code> ទទេតាមលំនាំដើម</td>
                <td>អត្ថបទសេរីដែលចូលទៅក្នុងឯកសារ build។</td>
              </tr>
              <tr>
                <td>Package name</td>
                <td><code>packageName</code> លំនាំដើម <code>com.example.demo</code></td>
                <td>
                  Root package នៃកូដរបស់អ្នក។ ប្រើអក្សរតូច និងចំណុច; ឈ្មោះ package របស់ Java
                  មិនអាចមានសញ្ញាដកបានទេ។
                </td>
              </tr>
              <tr>
                <td>Packaging</td>
                <td><code>packaging</code> លំនាំដើម <code>jar</code></td>
                <td>
                  រក្សា Jar។ ជ្រើស War តែពេល deploy ទៅ servlet container ដែលមានស្រាប់ប៉ុណ្ណោះ;
                  វាបន្ថែម class <code>ServletInitializer</code>។
                </td>
              </tr>
              <tr>
                <td>Configuration</td>
                <td><code>configurationFileFormat</code> លំនាំដើម <code>properties</code></td>
                <td>
                  ថាតើអ្នកទទួលបាន <code>application.properties</code> ឬ{' '}
                  <code>application.yaml</code>។ មើល{' '}
                  <Link to="/docs/spring-boot-configuration">ការកំណត់រចនាសម្ព័ន្ធ និង Profiles</Link>។
                </td>
              </tr>
              <tr>
                <td>Java</td>
                <td><code>javaVersion</code> លំនាំដើម <code>17</code></td>
                <td>
                  តម្លៃដែលមានគឺ 17, 21, 25 និង 27។ ជ្រើស version ដែលអ្នកបានដំឡើង;
                  ស៊េរីនេះប្រើ 25។
                </td>
              </tr>
              <tr>
                <td>Dependencies</td>
                <td><code>dependencies</code> គ្មានតាមលំនាំដើម</td>
                <td>បញ្ជី ids ដែលបំបែកដោយក្បៀស ដូចជា <code>web</code> និង <code>data-jpa</code>។</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          Ids របស់ dependency មិនមែនជាឈ្មោះ starter ទេ។ ក្នុង 4.1.2 id{' '}
          <code>web</code> បន្ថែម <code>spring-boot-starter-webmvc</code> និង starter
          សម្រាប់តេស្តរបស់វា ហើយ <code>h2</code> បន្ថែម database driver និង{' '}
          <code>spring-boot-h2console</code>។
        </p>
        <h3>ពីគេហទំព័រ</h3>
        <p>
          បើក <Ext href="https://start.spring.io/">start.spring.io</Ext> កំណត់វាលទាំងនោះ
          ជ្រើស dependencies របស់អ្នក ហើយបង្កើត project។ អ្នកទទួលបានឯកសារ zip មួយ។ ពន្លាវា
          ហើយបើកថតនោះក្នុងកម្មវិធីកែកូដរបស់អ្នក។
        </p>
        <h3>ពី terminal ជាមួយ curl</h3>
        <p>Command នេះបង្កើតគំរូដែលប្រើពេញស៊េរីនេះ៖</p>
        <pre>
          <code>{INITIALIZR_CURL}</code>
        </pre>
        <p>
          ត្រូវបញ្ជូន <code>type</code> ជានិច្ច។ បើគ្មានវាទេ សេវានេះនឹងផ្តល់ project Gradle
          ទោះបី commands ផ្សេងទៀតរបស់អ្នកសន្មតថាជា Maven ក៏ដោយ។ ដើម្បីមើល parameters
          ទាំងអស់ និង id របស់ dependency នីមួយៗ៖
        </p>
        <pre>
          <code>{INITIALIZR_HELP}</code>
        </pre>
        <h3>ពី IDE</h3>
        <p>
          IntelliJ IDEA, VS Code ជាមួយ Spring Boot Extension Pack និង Spring Tools សម្រាប់
          Eclipse ផ្តល់ wizards បង្កើត project ថ្មីដែលហៅសេវាតែមួយនេះ។ ឈ្មោះ menu
          ផ្លាស់ប្តូរតាម version។ បើ edition របស់អ្នកគ្មាន wizard ទេ សូមទាញយក zip ពីគេហទំព័រ
          ហើយបើកថតនោះ៖ IDE Java ទំនើបគ្រប់ប្រភេទ import project Maven ឬ Gradle បានដោយផ្ទាល់។
        </p>
        <h3>ពី Spring Boot CLI</h3>
        <p>CLI គឺជាឧបករណ៍ command-line ដែលមិនតម្រូវ។ ដំឡើងវាដោយប្រើវិធីណាមួយខាងក្រោម៖</p>
        <pre>
          <code>{CLI_INSTALL}</code>
        </pre>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Command</th>
                <th>វាធ្វើអ្វី</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>spring init</code></td>
                <td>បង្កើត project តាមរយៈ start.spring.io។</td>
              </tr>
              <tr>
                <td><code>spring init --list</code></td>
                <td>រាយ ids របស់ dependency និងប្រភេទ project ដែលសេវានេះផ្តល់។</td>
              </tr>
              <tr>
                <td><code>spring encodepassword</code></td>
                <td>Encode password សម្រាប់ Spring Security ដោយប្រើ bcrypt តាមលំនាំដើម។</td>
              </tr>
              <tr>
                <td><code>spring shell</code></td>
                <td>ចាប់ផ្តើម shell ខាងក្នុងដែលមាន tab completion។</td>
              </tr>
              <tr>
                <td><code>spring version</code></td>
                <td>បោះពុម្ព version របស់ CLI; <code>spring --version</code> ធ្វើដូចគ្នា។</td>
              </tr>
              <tr>
                <td><code>spring help init</code></td>
                <td>បង្ហាញជម្រើសទាំងអស់របស់ command មួយ។</td>
              </tr>
            </tbody>
          </table>
        </div>
        <pre>
          <code>{CLI_RUN}</code>
        </pre>
        <p>
          បញ្ជូន <code>--build=maven</code> បើអ្នកចង់បាន Maven។ អត្ថបទជំនួយ និងឯកសារផ្លូវការនិយាយថា
          Maven ជាតម្លៃលំនាំដើម ប៉ុន្តែនៅខែវិច្ឆិកា ឆ្នាំ 2026 <code>spring init</code>{' '}
          ដែលគ្មានជម្រើស build បានបង្កើត project Gradle ដូចតម្លៃលំនាំដើមរបស់សេវា។ មេរៀនចាស់ៗក៏បង្ហាញ{' '}
          <code>spring run</code> ជាមួយ scripts Groovy ដែរ; command នោះមិនមានក្នុង version នេះទេ។
        </p>

        <h2>4. ដំណើរទស្សនា project</h2>
        <pre>
          <code>{PROJECT_TREE}</code>
        </pre>
        <p>
          Maven និង Gradle ទាំងពីររំពឹងថាកូដប្រភពនៅក្នុង <code>src/main/java</code>{' '}
          ឯកសារមិនមែនកូដនៅក្នុង <code>src/main/resources</code> ហើយតេស្តនៅក្នុង{' '}
          <code>src/test/java</code>។ ឯកសារក្នុង <code>src/main/resources</code>{' '}
          ទៅដល់ classpath ដែលនេះជាមូលហេតុដែល Boot អាចរក{' '}
          <code>application.properties</code> ឃើញពេលដំណើរការ។ ឯកសារដែលបានបង្កើតមានមួយបន្ទាត់គឺ{' '}
          <code>spring.application.name=bookstore</code>។
        </p>
        <h3>pom.xml</h3>
        <p>
          ឯកសារដែលបានបង្កើតក៏មាន elements ទទេ <code>description</code>,{' '}
          <code>url</code>, <code>licenses</code>, <code>developers</code> និង{' '}
          <code>scm</code> ដែលរារាំង project របស់អ្នកមិនឱ្យទទួលតម្លៃទាំងនោះពី parent។
          ពួកវាត្រូវបានដកចេញនៅទីនេះដើម្បីងាយអាន។ អ្នកអាចបំពេញ ឬទុកវាក៏បាន;
          កំណែខ្លីនេះ build និងដំណើរការដូចគ្នា។
        </p>
        <pre>
          <code>{POM_XML}</code>
        </pre>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>ផ្នែក</th>
                <th>វាធ្វើអ្វី</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>parent</code></td>
                <td>
                  ទទួលមរតកពី <code>spring-boot-starter-parent</code>។ Element តែមួយនេះកំណត់
                  version របស់ Boot និងអ្វីៗទាំងអស់ដែល Boot គ្រប់គ្រង ការ encode ប្រភពជា
                  UTF-8 ការ compile ជាមួយ <code>-parameters</code> ការ filter resources សម្រាប់{' '}
                  <code>application*.properties</code> និងឯកសារ YAML ព្រមទាំង execution{' '}
                  <code>repackage</code> សម្រាប់ plugin។
                </td>
              </tr>
              <tr>
                <td><code>relativePath</code></td>
                <td>ទទេ ដូច្នេះ Maven យក parent ពី repository មិនមែនពីថតក្បែរនោះទេ។</td>
              </tr>
              <tr>
                <td><code>java.version</code></td>
                <td>
                  Release របស់ Java ដែលត្រូវ compile សម្រាប់។ តម្លៃរបស់ parent គឺ 17;
                  property នេះសរសេរជំនួសវា។
                </td>
              </tr>
              <tr>
                <td>Starters</td>
                <td>
                  Dependencies ដែលមានឈ្មោះ <code>spring-boot-starter-*</code>។ នីមួយៗនាំមកនូវបច្ចេកវិទ្យាមួយទាំងមូល
                  ដោយគ្មាន element <code>version</code>{' '}
                  ព្រោះ parent ផ្តល់វាឱ្យ។
                </td>
              </tr>
              <tr>
                <td><code>spring-boot-devtools</code></td>
                <td>
                  ការ restart ពេលអភិវឌ្ឍ។ <code>optional</code> រារាំងវាមិនឱ្យទៅដល់ projects
                  ផ្សេងទៀតដែលពឹងផ្អែកលើរបស់អ្នក។ មើលផ្នែកទី 12។
                </td>
              </tr>
              <tr>
                <td><code>h2</code> ជាមួយ scope <code>runtime</code></td>
                <td>
                  Database ក្នុង memory។ កូដរបស់អ្នកមិន compile ជាមួយវាទេ
                  ដូច្នេះត្រូវការវាតែពេល application ដំណើរការប៉ុណ្ណោះ។
                </td>
              </tr>
              <tr>
                <td>Starters សម្រាប់តេស្ត</td>
                <td>
                  Boot 4 មាន starter សម្រាប់តេស្តមួយក្នុងបច្ចេកវិទ្យានីមួយៗ ដូចជា{' '}
                  <code>spring-boot-starter-webmvc-test</code>។{' '}
                  Scope <code>test</code> រក្សាពួកវាឱ្យនៅក្រៅ jar ដែលបានវេចខ្ចប់។
                </td>
              </tr>
              <tr>
                <td><code>spring-boot-maven-plugin</code></td>
                <td>
                  បន្ថែម goal <code>spring-boot:run</code> ហើយ build jar ធម្មតាឡើងវិញឱ្យទៅជា
                  jar ដែលដំណើរការបានអំឡុងពេល <code>package</code>។
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          Starter នីមួយៗគឺជាបញ្ជី dependencies ផ្សេងទៀត។ ដំណើរការ{' '}
          <code>./mvnw dependency:tree</code> ដើម្បីមើលអ្វីដែលវានាំមក។ លទ្ធផលពិតនេះ
          ដែលបានកាត់ខ្លីដោយ <code>...</code> មកពី project ដែលមានតែ web starter៖
        </p>
        <pre>
          <code>{DEP_TREE}</code>
        </pre>
        <p>
          Starter សម្រាប់ Spring MVC បាននាំមកនូវ logging, Jackson 3, Tomcat និង Spring
          ខ្លួនឯង។ បើអ្នកកំពុងធ្វើតាមមេរៀនចាស់ <code>spring-boot-starter-web</code>{' '}
          នៅតែ resolve បានក្នុង 4.1.2 ប៉ុន្តែវាត្រូវបាន deprecated ដោយប្រើ{' '}
          <code>spring-boot-starter-webmvc</code> ជំនួស។
        </p>
        <h3>build.gradle</h3>
        <p>
          ជម្រើសដូចគ្នាក្នុង Gradle ដូចដែល Initializr បង្កើតសម្រាប់ project តូចជាងដែលមាន{' '}
          <code>web</code> និង <code>devtools</code>៖
        </p>
        <pre>
          <code>{BUILD_GRADLE}</code>
        </pre>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Maven</th>
                <th>Gradle</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>spring-boot-starter-parent</code></td>
                <td>
                  Plugins <code>org.springframework.boot</code> និង{' '}
                  <code>io.spring.dependency-management</code>
                </td>
              </tr>
              <tr>
                <td><code>java.version</code></td>
                <td><code>java.toolchain.languageVersion</code></td>
              </tr>
              <tr>
                <td>Scope compile ដែលជាតម្លៃលំនាំដើម</td>
                <td><code>implementation</code></td>
              </tr>
              <tr>
                <td>Scope <code>runtime</code></td>
                <td><code>runtimeOnly</code></td>
              </tr>
              <tr>
                <td>Scope <code>test</code></td>
                <td><code>testImplementation</code></td>
              </tr>
              <tr>
                <td><code>optional</code> សម្រាប់ DevTools</td>
                <td><code>developmentOnly</code></td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          Gradle toolchain ស្នើ Java version ជាក់លាក់មួយ ដាច់ដោយឡែកពី JDK ដែលដំណើរការ
          Gradle ខ្លួនឯង ដូច្នេះការមិនត្រូវគ្នាបង្ហាញជាកំហុស toolchain ក្នុង build។
        </p>

        <h2>5. ការគ្រប់គ្រង dependencies</h2>
        <p>
          BOM (bill of materials) គឺជាបញ្ជី versions របស់ libraries ដែលបានផ្សព្វផ្សាយ
          ហើយធ្វើការជាមួយគ្នាបាន។ BOM របស់ Boot មានឈ្មោះ{' '}
          <code>spring-boot-dependencies</code> ហើយ starter parent ទទួលមរតកពីវា។
          វាគ្របដណ្តប់ modules Spring ទាំងអស់ និងបញ្ជីជ្រើសរើសនៃ libraries ភាគីទីបី
          ដូច្នេះអ្នកមិនចាំបាច់សរសេរ <code>version</code> សម្រាប់ dependencies ទាំងនោះទេ។
          ពេលអ្នក upgrade Boot ពួកវាទាំងអស់ផ្លាស់ទីជាមួយគ្នា។ ខាងក្រោមនេះជា versions
          មួយចំនួនដែល 4.1.2 គ្រប់គ្រង៖
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Library</th>
                <th>Property</th>
                <th>Version ដែលត្រូវបានគ្រប់គ្រង</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Spring Framework</td>
                <td><code>spring-framework.version</code></td>
                <td>7.0.10</td>
              </tr>
              <tr>
                <td>Tomcat</td>
                <td><code>tomcat.version</code></td>
                <td>11.0.27</td>
              </tr>
              <tr>
                <td>Jackson</td>
                <td><code>jackson-bom.version</code></td>
                <td>3.1.7</td>
              </tr>
              <tr>
                <td>Hibernate</td>
                <td><code>hibernate.version</code></td>
                <td>7.4.13.Final</td>
              </tr>
              <tr>
                <td>HikariCP</td>
                <td><code>hikaricp.version</code></td>
                <td>7.0.2</td>
              </tr>
              <tr>
                <td>H2</td>
                <td><code>h2.version</code></td>
                <td>2.4.240</td>
              </tr>
              <tr>
                <td>JUnit Jupiter</td>
                <td><code>junit-jupiter.version</code></td>
                <td>6.0.3</td>
              </tr>
              <tr>
                <td>Logback</td>
                <td><code>logback.version</code></td>
                <td>1.5.38</td>
              </tr>
            </tbody>
          </table>
        </div>
        <h3>សរសេរជំនួស version ដែលត្រូវបានគ្រប់គ្រងមួយ</h3>
        <p>
          កំណត់ property ដែលត្រូវគ្នា។ មូលហេតុធម្មតាគឺដើម្បីយកការជួសជុលសុវត្ថិភាព
          មុនពេល release បន្ទាប់របស់ Boot មកដល់។ បញ្ជី properties ពេញលេញមាននៅក្នុង{' '}
          <Ext href={`${DOCS}/appendix/dependency-versions/properties.html`}>
            appendix របស់ version properties
          </Ext>
          ។
        </p>
        <pre>
          <code>{OVERRIDE_MAVEN}</code>
        </pre>
        <pre>
          <code>{OVERRIDE_TREE}</code>
        </pre>
        <pre>
          <code>{OVERRIDE_GRADLE}</code>
        </pre>
        <p>
          Boot តេស្ត release នីមួយៗជាមួយសំណុំ versions របស់វាផ្ទាល់ ដូច្នេះការតេស្តការសរសេរជំនួសគឺជាទំនួលខុសត្រូវរបស់អ្នក។
          ដកវាចេញពេលអ្នក upgrade Boot លើកក្រោយ។ កុំសរសេរជំនួស version របស់ Spring
          Framework; ឯកសាររបស់ Boot ណែនាំកុំឱ្យធ្វើដូច្នេះ ព្រោះ release នីមួយៗរបស់ Boot
          ត្រូវបានបង្កើតលើ version មូលដ្ឋានជាក់លាក់មួយរបស់ Framework។ ក៏កុំដាក់ element{' '}
          <code>version</code> លើ dependency ដែល Boot គ្រប់គ្រងដែរ ព្រោះការ upgrade Boot
          លើកក្រោយនឹងទុកវាចោលនៅពីក្រោយដោយគ្មានការព្រមាន។
        </p>
        <h3>ប្រើ BOM ដោយគ្មាន parent</h3>
        <p>
          ក្រុមហ៊ុនរបស់អ្នកអាចតម្រូវឱ្យប្រើ parent POM ផ្ទាល់ខ្លួន ហើយ Maven អនុញ្ញាតឱ្យមាន
          parent តែមួយប៉ុណ្ណោះ។ Import BOM ដើម្បីរក្សាបញ្ជី versions។
          បន្ទាប់មកអ្នកបាត់បង់អ្វីៗផ្សេងទៀតដែល parent បានធ្វើ ដូច្នេះត្រូវកំណត់វាដោយខ្លួនឯង។
          Web application មួយបាន build និងដំណើរការជាមួយផ្នែកទាំងនេះក្នុង{' '}
          <code>pom.xml</code> របស់វា៖
        </p>
        <pre>
          <code>{POM_NO_PARENT}</code>
        </pre>
        <ul>
          <li>
            <strong>Release របស់ Java និង <code>-parameters</code>៖</strong> កំណត់ដោយ{' '}
            <code>maven.compiler.release</code> និង{' '}
            <code>maven.compiler.parameters</code>។ បើគ្មាន{' '}
            <code>-parameters</code> ទេ Spring មិនអាចអានឈ្មោះ parameters ពេលដំណើរការបានទេ។
          </li>
          <li>
            <strong>Version របស់ plugin និង goal <code>repackage</code>៖</strong>{' '}
            បើគ្មាន goal នេះទេ <code>package</code> បង្កើត jar ដែលមិនចាប់ផ្តើម។
          </li>
          <li>
            <strong>ការសរសេរជំនួស version៖</strong> version properties លែងដំណើរការ។
            បន្ថែមធាតុ <code>dependencyManagement</code> នៅពីលើការ import BOM ដូចបានបង្ហាញ។
          </li>
          <li>
            <strong>ការ filter resources៖</strong> មិនត្រូវបានរៀបចំទេ។ បន្ថែមវាបើអ្នកប្រើតម្លៃបែប{' '}
            <code>@project.version@</code>។
          </li>
        </ul>
        <p>
          ក្នុង Gradle plugin <code>io.spring.dependency-management</code> គឺមិនតម្រូវទេ។
          ការគាំទ្រ platform ផ្ទាល់របស់ Gradle អាចធ្វើឱ្យ build លឿនជាង ប៉ុន្តែ version
          properties មិនដំណើរការជាមួយវាទេ៖
        </p>
        <pre>
          <code>{GRADLE_PLATFORM}</code>
        </pre>

        <h2>6. Main class និង @SpringBootApplication</h2>
        <pre>
          <code>{MAIN_CLASS}</code>
        </pre>
        <p>
          <code>main</code> គឺជាចំណុចចូលស្តង់ដាររបស់ Java។{' '}
          <code>SpringApplication.run</code> បង្កើត application context ចាប់ផ្តើម web
          server និងបញ្ជូន command-line arguments របស់អ្នកបន្ត។ វាទទួល class របស់អ្នកជា
          argument ដើម្បីអាន annotation។{' '}
          <Link to="/docs/spring-boot-docs">មគ្គុទ្ទេសក៍</Link> បង្ហាញលំដាប់ចាប់ផ្តើមពេញលេញ ហើយ{' '}
          <Link to="/docs/spring-boot-core-features">មុខងារស្នូល</Link>{' '}
          បង្ហាញរបៀបប្តូរតាមបំណង។
        </p>
        <p>
          <code>@SpringBootApplication</code> គឺជាទម្រង់ខ្លីនៃ annotations បី៖
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Annotation</th>
                <th>អ្វីដែលវាបើក</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>@SpringBootConfiguration</code></td>
                <td>
                  សម្គាល់ class នេះជាប្រភពការកំណត់ ដូច្នេះវាអាចប្រកាស methods{' '}
                  <code>@Bean</code> បាន។ តេស្តក៏រកវាដើម្បីស្វែងរក application របស់អ្នកដែរ។
                </td>
              </tr>
              <tr>
                <td><code>@EnableAutoConfiguration</code></td>
                <td>បើក auto-configuration។ មើលផ្នែកទី 9។</td>
              </tr>
              <tr>
                <td><code>@ComponentScan</code></td>
                <td>រក classes ដែលមាន annotation របស់អ្នកក្នុង package នេះ និងគ្រប់ package នៅខាងក្រោមវា។</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          ប្រើ <code>@SpringBootApplication</code> តែមួយគត់ក្នុង application មួយ។
          Attributes របស់វា ដូចជា <code>exclude</code> និង{' '}
          <code>scanBasePackages</code> បញ្ជូនបន្តទៅ annotations ដែលវារួមបញ្ចូល។
        </p>

        <h2>7. ការរៀបចំរចនាសម្ព័ន្ធកូដ</h2>
        <p>
          Boot មិនតម្រូវប្លង់ជាក់លាក់ណាមួយទេ ប៉ុន្តែមានច្បាប់មួយសំខាន់៖ ដាក់ main class ក្នុង
          root package ដែលនៅពីលើ classes ផ្សេងទៀតទាំងអស់របស់អ្នក។ Component scanning, ការ scan{' '}
          <code>@Entity</code> និងការ scan repository របស់ Spring Data
          សុទ្ធតែចាប់ផ្តើមពី package របស់ class នោះ។
        </p>
        <h3>អ្វីដែល package ក្បែរគ្នាធ្វើ</h3>
        <p>
          Spring មិនដែលមើលក្នុង package នៅក្រៅ root ទេ។ គ្មានអ្វីបរាជ័យពេលចាប់ផ្តើមទេ ហើយ
          endpoint ឆ្លើយ 404៖
        </p>
        <pre>
          <code>{SIBLING_OUTPUT}</code>
        </pre>
        <p>
          វិធីជួសជុលត្រឹមត្រូវគឺផ្លាស់ class ទៅក្រោម root package។ បើមិនអាចធ្វើបានទេ
          ឧទាហរណ៍ពេល class មកពី module រួម សូមដាក់ឈ្មោះ packages ដែលត្រូវ scan៖
        </p>
        <pre>
          <code>{SCAN_BASE}</code>
        </pre>
        <h3>កុំប្រើ default package ឡើយ</h3>
        <p>
          Class ដែលគ្មានបន្ទាត់ <code>package</code> ស្ថិតនៅក្នុង default package។ បើ main
          class នៅទីនោះ Spring អានគ្រប់ class ពីគ្រប់ jar នៅលើ classpath។ Boot បោះពុម្ពការព្រមាន។
          ក្នុងការតេស្តដែលមានតែ web starter application បានបរាជ័យក្នុងការចាប់ផ្តើមបន្ទាប់ពីនោះ
          ព្រោះការ scan បានរើស classes ក្នុង jars របស់ libraries ដែល optional dependencies
          របស់វាមិនមាន៖
        </p>
        <pre>
          <code>{DEFAULT_PACKAGE_OUTPUT}</code>
        </pre>
        <p>
          ប្រើឈ្មោះ domain បញ្ច្រាសជា package របស់អ្នក ដូចជា{' '}
          <code>com.example.bookstore</code>។
        </p>
        <h3>ដាក់ package តាមមុខងារ</h3>
        <pre>
          <code>{LAYOUT}</code>
        </pre>
        <p>
          ដាក់ classes ជាក្រុមតាមគោលបំណងរបស់វា មិនមែនតាមប្រភេទបច្ចេកទេសទេ។
          ការផ្លាស់ប្តូរលើ orders នឹងនៅក្នុងថតតែមួយ ហើយ classes ដែលមុខងារផ្សេងមិនគួរហៅ
          អាចជា package-private។ Packages ដែលមានឈ្មោះ <code>controller</code>,{' '}
          <code>service</code> និង <code>repository</code> អាចប្រើបានសម្រាប់ applications
          តូចណាស់ ប៉ុន្តែពួកវាបំបែកមុខងារនីមួយៗទៅគ្រប់ថតនៅពេលកូដកាន់តែធំ។
          ដើម្បីបង្ខំព្រំដែនទាំងនេះដោយតេស្ត សូមមើល{' '}
          <Ext href="https://spring.io/projects/spring-modulith">Spring Modulith</Ext>។
        </p>

        <h2>8. Beans និង dependency injection</h2>
        <p>
          Bean គឺជា object ដែល Spring បង្កើត និងគ្រប់គ្រង។ តាមលំនាំដើម bean នីមួយៗមាន instance
          តែមួយសម្រាប់ application ទាំងមូល។ Dependency injection មានន័យថា class
          មួយប្រកាសអ្វីដែលវាត្រូវការ ហើយ Spring ផ្តល់វាឱ្យ។ មានវិធីពីរក្នុងការបង្កើត bean៖ ដាក់
          annotation លើ class ដើម្បីឱ្យការ scan រកឃើញ ឬសរសេរ method <code>@Bean</code>{' '}
          ដែលត្រឡប់ object មួយ។
        </p>
        <h3>Stereotype annotations</h3>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Annotation</th>
                <th>ប្រើសម្រាប់</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>@Component</code></td>
                <td>Class ណាក៏ដោយដែលមិនត្រូវនឹងតួនាទីខាងក្រោម។</td>
              </tr>
              <tr>
                <td><code>@Service</code></td>
                <td>Business logic។ វាមានឥរិយាបថដូច <code>@Component</code> ហើយបញ្ជាក់តួនាទី។</td>
              </tr>
              <tr>
                <td><code>@Repository</code></td>
                <td>ការចូលប្រើទិន្នន័យដែលសរសេរដោយដៃ។ Exceptions របស់ database ត្រូវបានបកប្រែទៅជាប្រភេទរបស់ Spring ផ្ទាល់។</td>
              </tr>
              <tr>
                <td><code>@Controller</code></td>
                <td>Controller របស់ Spring MVC ដែល methods ត្រឡប់ឈ្មោះ view។</td>
              </tr>
              <tr>
                <td><code>@RestController</code></td>
                <td>Controller ដែលតម្លៃត្រឡប់ក្លាយជា response body។ នេះជាជម្រើសធម្មតាសម្រាប់ APIs។</td>
              </tr>
              <tr>
                <td><code>@Configuration</code></td>
                <td>Class ដែលផ្ទុក methods <code>@Bean</code>។</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          ឈ្មោះ bean លំនាំដើមគឺឈ្មោះ class ដែលអក្សរដំបូងជាអក្សរតូច ដូច្នេះ{' '}
          <code>SmsNotifier</code> ក្លាយជា <code>smsNotifier</code>។ ឈ្មោះរបស់ method{' '}
          <code>@Bean</code> ក្លាយជាឈ្មោះ bean របស់វា។
        </p>
        <h3>Constructor injection</h3>
        <p>
          ប្រកាសអ្វីដែល class ត្រូវការជា parameters របស់ constructor។ បើមាន constructor
          តែមួយ មិនត្រូវការ annotation ទេ។ ត្រូវប្រើទម្រង់នេះជានិច្ច៖ fields អាចជា{' '}
          <code>final</code> dependency ដែលបាត់នឹងបរាជ័យពេលចាប់ផ្តើម ហើយ unit test
          អាចហៅ <code>new</code> ជាមួយ test doubles ដោយមិនត្រូវការ Spring សោះ។ Field injection
          ដោយដាក់ <code>@Autowired</code> លើ private field ក៏ដំណើរការដែរ
          ប៉ុន្តែវាលាក់ dependencies ហើយធ្វើឱ្យពិបាកបង្កើត class នៅក្រៅ Spring។
        </p>
        <h3>@Primary និង @Qualifier</h3>
        <p>
          ពេល beans ពីរមានប្រភេទដូចគ្នា Spring ត្រូវដឹងថាអ្នកចង់បានមួយណា។ Public type
          នីមួយៗខាងក្រោមនៅក្នុងឯកសារដាច់ដោយឡែករបស់វា៖
        </p>
        <pre>
          <code>{NOTIFIERS}</code>
        </pre>
        <pre>
          <code>{NOTIFICATION_SERVICE}</code>
        </pre>
        <p>Controller តូចមួយនៅ <code>/notify</code> ត្រឡប់ <code>describe()</code>៖</p>
        <pre>
          <code>{DI_OUTPUT}</code>
        </pre>
        <ul>
          <li>
            <strong><code>@Primary</code></strong> កំណត់ bean ដែលត្រូវប្រើ
            ពេលគ្មានការស្នើជាក់លាក់ជាងនេះ។ ដាក់វាលើករណីធម្មតា។
          </li>
          <li>
            <strong><code>@Qualifier</code></strong> ស្នើ bean មួយតាមឈ្មោះនៅចំណុច injection
            ហើយវាមានអាទិភាពជាង <code>@Primary</code>។
          </li>
          <li>
            <strong><code>List&lt;Notifier&gt;</code></strong> ទទួល bean ទាំងអស់នៃប្រភេទនោះ
            ដែលសមនឹងការរចនាបែប plug-in។
          </li>
        </ul>
        <p>
          បើមាន beans ពីរ ហើយគ្មានរបស់ទាំងនេះ ការចាប់ផ្តើមនឹងឈប់ជាមួយសារច្បាស់លាស់។
          បន្ទាត់អំពីឈ្មោះ parameters គឺជាការណែនាំទូទៅ; starter parent បាន compile ជាមួយ{' '}
          <code>-parameters</code> រួចហើយ។
        </p>
        <pre>
          <code>{TWO_BEANS_ERROR}</code>
        </pre>
        <h3>@Bean និង @Configuration</h3>
        <p>
          ប្រើ method <code>@Bean</code> ពេលអ្នកមិនអាចដាក់ annotation លើ class បាន ព្រោះវាមកពី
          library ឬពេលការបង្កើតវាត្រូវការ logic ខ្លះ។ <code>Clock</code>{' '}
          ដែលបាន inject ខាងលើត្រូវបានបង្កើតតាមវិធីនេះ៖
        </p>
        <pre>
          <code>{CLOCK_CONFIG}</code>
        </pre>
        <p>
          <code>proxyBeanMethods</code> គ្រប់គ្រងអ្វីដែលកើតឡើងពេល method{' '}
          <code>@Bean</code> មួយហៅមួយទៀត។ តាមលំនាំដើម Spring បង្កើត subclass នៃ configuration
          class របស់អ្នក ដែលស្ទាក់ការហៅទាំងនោះ ហើយត្រឡប់ bean ដែលមានស្រាប់។ ជាមួយ{' '}
          <code>proxyBeanMethods = false</code> គ្មាន subclass ទេ ហើយការហៅនោះជាការហៅ Java
          ធម្មតាដែលបង្កើត object ថ្មី។ តេស្តមួយបានបញ្ជាក់ឥរិយាបថទាំងបីខាងក្រោម៖
        </p>
        <pre>
          <code>{PROXY_CODE}</code>
        </pre>
        <p>
          គួរប្រើ <code>proxyBeanMethods = false</code> ដូចឯកសារ Boot ធ្វើក្នុងឧទាហរណ៍របស់វា
          ហើយទទួល beans ផ្សេងទៀតជា parameters របស់ method។ គ្មាន subclass
          ដែលត្រូវបង្កើតទេ ហើយ dependency មើលឃើញនៅក្នុង signature របស់ method។
        </p>
        <h3>@Autowired</h3>
        <p>
          អ្នកត្រូវការ <code>@Autowired</code> តែពេល class មាន constructor ច្រើនជាងមួយ
          ដើម្បីសម្គាល់មួយដែល Spring គួរប្រើ៖
        </p>
        <pre>
          <code>{AUTOWIRED_CODE}</code>
        </pre>
        <p>
          បើគ្មានវាទេ Spring រក constructor ដែលគ្មាន argument ហើយបរាជ័យជាមួយ{' '}
          <code>No default constructor found</code>។
        </p>

        <h2>9. Auto-configuration</h2>
        <p>
          Auto-configuration គឺជារបៀបដែលការបន្ថែម dependency បង្កើតបាន beans
          ដែលដំណើរការ ដោយអ្នកមិនចាំបាច់កំណត់អ្វីទេ។ បន្ថែម{' '}
          <code>spring-boot-starter-data-jpa</code> និង H2 ហើយអ្នកទទួលបាន connection pool,{' '}
          <code>DataSource</code> និង <code>EntityManagerFactory</code>។
          ទាំងនេះគឺជា configuration classes ធម្មតាដែលមានលក្ខខណ្ឌនៅលើពួកវា។
        </p>
        <h3>របៀបដែលវាដំណើរការ</h3>
        <ol>
          <li>
            <code>@EnableAutoConfiguration</code> អានឯកសារឈ្មោះ{' '}
            <code>META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports</code>{' '}
            ពីគ្រប់ jar នៅលើ classpath។ នៅទូទាំង modules របស់ Boot 4.1.2 ឯកសារទាំងនេះរាយ
            classes ច្រើនជាង 300។
          </li>
          <li>Boot វាយតម្លៃលក្ខខណ្ឌលើ class នីមួយៗដែលបានរាយ។</li>
          <li>
            Classes ដែលលក្ខខណ្ឌត្រូវ នឹងបន្ថែម beans។ ពួកវាត្រូវបានវាយតម្លៃបន្ទាប់ពី beans
            របស់អ្នកត្រូវបានចុះឈ្មោះ ដូច្នេះលក្ខខណ្ឌអាចមើលឃើញអ្វីដែលអ្នកបានកំណត់។
          </li>
        </ol>
        <pre>
          <code>{IMPORTS_FILE}</code>
        </pre>
        <p>
          ក្នុងទម្រង់សាមញ្ញ auto-configuration class មានរូបរាងដូចនេះ។
          វាអនុវត្តតែពេល class មួយនៅលើ classpath លើកលែងតែ property បិទវា ហើយ bean
          របស់វាដកខ្លួនចេញបើអ្នកបានកំណត់មួយផ្ទាល់ខ្លួន៖
        </p>
        <pre>
          <code>{AUTOCONFIG_SHAPE}</code>
        </pre>
        <p>
          ដើម្បីសរសេរផ្ទាល់ខ្លួន សូមមើល{' '}
          <Link to="/docs/spring-boot-core-features">មុខងារស្នូល</Link>។
        </p>
        <h3>លក្ខខណ្ឌ</h3>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Annotation</th>
                <th>ត្រូវពេល</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>@ConditionalOnClass</code></td>
                <td>Class មួយនៅលើ classpath។ នេះជារបៀបដែល dependency បើកមុខងារមួយ។</td>
              </tr>
              <tr>
                <td><code>@ConditionalOnMissingClass</code></td>
                <td>Class មួយមិននៅលើ classpath។</td>
              </tr>
              <tr>
                <td><code>@ConditionalOnBean</code></td>
                <td>មាន bean នៃប្រភេទមួយ។</td>
              </tr>
              <tr>
                <td><code>@ConditionalOnMissingBean</code></td>
                <td>គ្មាន bean នៃប្រភេទមួយ។ នេះជារបៀបដែល Boot ដកខ្លួនចេញសម្រាប់ bean របស់អ្នក។</td>
              </tr>
              <tr>
                <td><code>@ConditionalOnSingleCandidate</code></td>
                <td>មាន bean តែមួយគត់នៃប្រភេទមួយ ឬមួយត្រូវបានសម្គាល់ថា primary។</td>
              </tr>
              <tr>
                <td><code>@ConditionalOnProperty</code></td>
                <td>Property មួយមានតម្លៃដែលបានកំណត់។</td>
              </tr>
              <tr>
                <td><code>@ConditionalOnBooleanProperty</code></td>
                <td>Property មួយជា true ឬ false។</td>
              </tr>
              <tr>
                <td><code>@ConditionalOnResource</code></td>
                <td>ឯកសារមួយនៅលើ classpath។</td>
              </tr>
              <tr>
                <td><code>@ConditionalOnWebApplication</code></td>
                <td>
                  Application គឺជា web application។{' '}
                  <code>@ConditionalOnNotWebApplication</code> គឺផ្ទុយពីនេះ។
                </td>
              </tr>
              <tr>
                <td><code>@ConditionalOnThreading</code></td>
                <td>កំពុងប្រើ platform threads ឬ virtual threads។</td>
              </tr>
              <tr>
                <td><code>@ConditionalOnJava</code></td>
                <td>Version របស់ Java នៅក្នុងចន្លោះមួយ។</td>
              </tr>
              <tr>
                <td><code>@ConditionalOnCloudPlatform</code></td>
                <td>Application ដំណើរការលើ platform ជាក់លាក់មួយ ដូចជា Kubernetes។</td>
              </tr>
            </tbody>
          </table>
        </div>
        <h3>ការផ្លាស់ប្តូរអ្វីដែលវាធ្វើ</h3>
        <p>សាកល្បងតាមលំដាប់នេះ ព្រោះនីមួយៗចូលជ្រៅជាងមុន៖</p>
        <ol>
          <li>
            <strong>កំណត់ property។</strong> Beans ដែល auto-configure ភាគច្រើនអានការកំណត់ពី
            properties ដូចជា <code>spring.datasource.url</code>។
          </li>
          <li>
            <strong>កំណត់ bean ផ្ទាល់ខ្លួន។</strong> បើមាន bean <code>DataSource</code>{' '}
            ផ្ទាល់ខ្លួន bean ដែល auto-configure នឹងមិនត្រូវបានបង្កើតទេ។
          </li>
          <li><strong>ដកចេញ auto-configuration class។</strong> មើលខាងក្រោម។</li>
        </ol>
        <h3>មើលអ្វីដែលបានសម្រេច៖ --debug</h3>
        <p>
          ចាប់ផ្តើមជាមួយ debug switch ហើយ Boot កត់ត្រារបាយការណ៍នៃការសម្រេចចិត្តទាំងអស់។
          Property <code>debug=true</code> ធ្វើដូចគ្នា៖
        </p>
        <pre>
          <code>{DEBUG_COMMANDS}</code>
        </pre>
        <p>
          នេះជាដកស្រង់ពីរបាយការណ៍របស់គំរូ។ ធាតុ Exclusions លេចឡើងព្រោះការដំណើរការនេះក៏បានកំណត់
          property សម្រាប់ exclude ដែលបង្ហាញខាងក្រោមដែរ; បើមិនដូច្នោះទេ ផ្នែកនោះបង្ហាញ{' '}
          <code>None</code>។
        </p>
        <pre>
          <code>{DEBUG_REPORT}</code>
        </pre>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>ផ្នែក</th>
                <th>អ្វីដែលវាប្រាប់អ្នក</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Positive matches</td>
                <td>អ្វីដែលត្រូវបានអនុវត្ត និងលក្ខខណ្ឌណាដែលអនុញ្ញាត។</td>
              </tr>
              <tr>
                <td>Negative matches</td>
                <td>អ្វីដែលត្រូវបានរំលង និងលក្ខខណ្ឌពិតប្រាកដដែលបរាជ័យ។ មើលទីនេះពេលមុខងារមួយបាត់។</td>
              </tr>
              <tr>
                <td>Exclusions</td>
                <td>អ្វីដែលអ្នកបានដកចេញដោយចេតនា។</td>
              </tr>
              <tr>
                <td>Unconditional classes</td>
                <td>Auto-configuration ដែលគ្មានលក្ខខណ្ឌកម្រិត class។</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          លើ application ដែលកំពុងដំណើរការ endpoint <code>conditions</code> របស់ Actuator
          ត្រឡប់ព័ត៌មានដូចគ្នា។ មើល <Link to="/docs/spring-boot-production">Production</Link>។
        </p>
        <h3>ការដកចេញ auto-configuration</h3>
        <pre>
          <code>{EXCLUDE_JAVA}</code>
        </pre>
        <pre>
          <code>{EXCLUDE_PROPERTY}</code>
        </pre>
        <p>
          ប្រើ <code>excludeName</code> ជាមួយឈ្មោះ class ពេញ បើ class នោះមិននៅលើ compile
          classpath របស់អ្នក។ Property សមនឹងការដកចេញដែលអនុវត្តតែ environment មួយ។
          អន្ទាក់បី ដែលបានឃើញក្នុងការដំណើរការពិត៖
        </p>
        <ul>
          <li>
            <strong>ឈ្មោះចាស់បរាជ័យដោយស្ងាត់។</strong> Boot 4 បានផ្លាស់ classes
            ទាំងនេះទៅ packages តាមបច្ចេកវិទ្យា ដូចជា{' '}
            <code>org.springframework.boot.jdbc.autoconfigure</code>។ ការកំណត់{' '}
            <code>spring.autoconfigure.exclude</code> ទៅឈ្មោះ 3.x{' '}
            <code>org.springframework.boot.autoconfigure.jdbc.DataSourceAutoConfiguration</code>{' '}
            មិនបង្កកំហុស ហើយមិនដកអ្វីចេញទេ។ សូមពិនិត្យផ្នែក Exclusions នៃរបាយការណ៍។{' '}
            <Ext href={`${DOCS}/appendix/auto-configuration-classes/index.html`}>
              Appendix របស់ auto-configuration classes
            </Ext>{' '}
            មានឈ្មោះបច្ចុប្បន្ន។
          </li>
          <li>
            <strong>អាចដកចេញបានតែ auto-configuration classes ប៉ុណ្ណោះ។</strong>{' '}
            ការដាក់ឈ្មោះ class ផ្សេងបញ្ឈប់ការចាប់ផ្តើមជាមួយ{' '}
            <code>The following classes could not be excluded because they are not auto-configuration classes</code>។
          </li>
          <li>
            <strong>មុខងារផ្សេងអាចពឹងផ្អែកលើអ្វីដែលអ្នកដកចេញ។</strong> ការដក{' '}
            <code>DataSourceAutoConfiguration</code> ចេញពីគំរូ មានន័យថា JPA
            ក៏មិនត្រូវបានកំណត់ដែរ ហើយការចាប់ផ្តើមបរាជ័យលើ <code>BookRepository</code>{' '}
            ដែលបាត់ ដែលនៅឆ្ងាយពីមូលហេតុពិត។
          </li>
        </ul>

        <h2>10. Endpoint ដំបូងរបស់អ្នក</h2>
        <p>បន្ថែម class នេះនៅក្បែរ main class៖</p>
        <pre>
          <code>{HELLO_CONTROLLER}</code>
        </pre>
        <ul>
          <li>
            <strong><code>@RestController</code></strong> ធ្វើឱ្យនេះក្លាយជា bean
            ហើយនិយាយថាតម្លៃត្រឡប់គឺ response body។
          </li>
          <li>
            <strong><code>@GetMapping</code></strong> បញ្ជូន{' '}
            <code>GET /hello</code> ទៅ method នេះ។
          </li>
          <li>
            <strong><code>@RequestParam</code></strong> អាន query parameter{' '}
            <code>name</code> ហើយប្រើ <code>World</code> បើវាមិនមាន។ ឈ្មោះ parameter របស់ method
            ផ្តល់ឈ្មោះ query parameter ដែលនេះជាមូលហេតុមួយដែល build compile ជាមួយ{' '}
            <code>-parameters</code>។
          </li>
        </ul>
        <p>
          ចាប់ផ្តើម application ដោយ <code>./mvnw spring-boot:run</code> ឬវេចខ្ចប់វា
          ហើយដំណើរការ jar ដូចបង្ហាញនៅទីនេះ៖
        </p>
        <pre>
          <code>{STARTUP_LOG}</code>
        </pre>
        <p>
          អាន log ពីខាងលើពេលមានបញ្ហា។ បន្ទាត់ទាំងនេះបង្ហាញ versions របស់ Boot និង Java,
          profile សកម្ម, port និងពេលវេលាចាប់ផ្តើម។ បន្ទាប់មកហៅវាពី terminal ទីពីរ៖
        </p>
        <pre>
          <code>{HELLO_OUTPUT}</code>
        </pre>
        <p>
          ចុច <code>Ctrl+C</code> ក្នុង terminal ទីមួយដើម្បីបញ្ឈប់ application។ Path ដែលគ្មាន
          handler ត្រឡប់ error response លំនាំដើមរបស់ Boot ជា JSON ឬ HTML
          អាស្រ័យលើអ្វីដែល client ទទួលយក៖
        </p>
        <pre>
          <code>{NOT_FOUND_OUTPUT}</code>
        </pre>
        <p>
          ទំព័រ Whitelabel គឺជាទំព័រកំហុសធម្មតាសម្រាប់ browsers មិនមែនជាសញ្ញានៃការដំឡើងខូចទេ។
          ទំព័រ <Link to="/docs/spring-boot-web">Web</Link> បង្កើត REST API
          ពេញលេញ ហើយជំនួសតម្លៃលំនាំដើមនេះដោយកំហុសដែលមានរចនាសម្ព័ន្ធ។
        </p>

        <h2>11. វិធីបីក្នុងការដំណើរការ</h2>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>វិធី</th>
                <th>ប្រើសម្រាប់</th>
                <th>កំណត់សម្គាល់</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Build plugin</td>
                <td>Terminal អំឡុងពេលអភិវឌ្ឍ</td>
                <td>Compile មុន បន្ទាប់មកដំណើរការពី class files ក្នុង process ដាច់ដោយឡែក។</td>
              </tr>
              <tr>
                <td>IDE</td>
                <td>ការអភិវឌ្ឍ និង debug ប្រចាំថ្ងៃ</td>
                <td>ដំណើរការ main class ដូចកម្មវិធី Java ធម្មតា។ Breakpoints មិនត្រូវការរៀបចំទេ។</td>
              </tr>
              <tr>
                <td><code>java -jar</code></td>
                <td>Production និងការពិនិត្យលទ្ធផលដែលបានវេចខ្ចប់</td>
                <td>DevTools ត្រូវបានបិទដោយស្វ័យប្រវត្តិ។</td>
              </tr>
            </tbody>
          </table>
        </div>
        <h3>Build plugin</h3>
        <pre>
          <code>{RUN_MAVEN}</code>
        </pre>
        <pre>
          <code>{RUN_GRADLE}</code>
        </pre>
        <p>
          Maven plugin ចាប់ផ្តើម application ក្នុង process ដាច់ដោយឡែក ដូច្នេះជម្រើស{' '}
          <code>-D</code> លើ command line របស់ Maven មិនទៅដល់ application របស់អ្នកទេ; សូមប្រើ{' '}
          <code>spring-boot.run.jvmArguments</code>។ Goal នេះក៏ compile តេស្តរបស់អ្នកមុនចាប់ផ្តើមដែរ
          ដូច្នេះតេស្តដែល compile មិនជាប់នឹងរារាំង application មិនឱ្យដំណើរការ។
        </p>
        <h3>IDE</h3>
        <p>
          Import project បើក main class ហើយដំណើរការវា។ បើអ្នកចាប់ផ្តើមវាពីរដង អ្នកនឹងទទួលកំហុស
          &ldquo;Port 8080 was already in use&rdquo;; សូមបញ្ឈប់ការដំណើរការទីមួយ
          ឬប្រើប៊ូតុង restart របស់ IDE។
        </p>
        <h3>Jar ដែលបានវេចខ្ចប់</h3>
        <pre>
          <code>{RUN_JAR}</code>
        </pre>
        <p>
          <code>./mvnw package</code> បង្កើតឯកសារពីរ។ សម្រាប់ project ដែលមានតែ web ពួកវាមានទំហំប្រហែល
          20 MB សម្រាប់ jar ដែលដំណើរការបាន និងប្រហែល 3 KB សម្រាប់ឯកសារ{' '}
          <code>.jar.original</code> ដែលមានតែ classes របស់អ្នកប៉ុណ្ណោះ។ សម្រាប់គំរូដែលមាន JPA
          jar មានទំហំប្រហែល 56 MB។ បញ្ឈប់ process ដោយ <code>Ctrl+C</code> ឬ{' '}
          <code>kill</code> ធម្មតា។ មើល{' '}
          <Link to="/docs/spring-boot-packaging">ការវេចខ្ចប់ និងការ Deploy</Link>{' '}
          សម្រាប់អ្វីដែលនៅក្នុង jar និងរបៀបដំណើរការវាក្នុង production។
        </p>

        <h2>12. Developer tools</h2>
        <p>
          <code>spring-boot-devtools</code> បង្រួមវដ្តកែ និងតេស្ត ដោយ restart application
          ពេល classes ដែលបាន compile ផ្លាស់ប្តូរ និងដោយបិទ caches ដែលអាចលាក់ការកែរបស់អ្នក។
        </p>
        <pre>
          <code>{DEVTOOLS_MAVEN}</code>
        </pre>
        <pre>
          <code>{DEVTOOLS_GRADLE}</code>
        </pre>
        <h3>ការ restart ស្វ័យប្រវត្តិ</h3>
        <p>
          DevTools ប្រើ classloaders ពីរ។ Jars ដែលមិនផ្លាស់ប្តូរចូលទៅក្នុង base classloader។
          Classes របស់អ្នកចូលទៅក្នុង restart classloader ដែលត្រូវបានបោះចោល
          ហើយបង្កើតឡើងវិញរាល់ពេល restart។ នេះជាមូលហេតុដែល restart លឿនជាងការចាប់ផ្តើមពីដំបូងច្រើន។
          ក្នុងការដំណើរការពិតនៃ project តូចនេះ ការចាប់ផ្តើមដំបូងចំណាយ 0.968 វិនាទី ហើយ restart
          ចំណាយ 0.121 វិនាទី៖
        </p>
        <pre>
          <code>{DEVTOOLS_LOG}</code>
        </pre>
        <p>
          កត្តាបង្កគឺការផ្លាស់ប្តូរលើ classpath មិនមែនឯកសារប្រភពដែលបានរក្សាទុកទេ
          ដូច្នេះឯកសារត្រូវតែ compile។ Eclipse compile ពេលរក្សាទុក។ ក្នុង IntelliJ IDEA សូមប្រើ
          Build Project។ លើ command line ដំណើរការ <code>./mvnw compile</code> ឬ{' '}
          <code>./gradlew build</code> ក្នុង terminal ទីពីរ។ ឈ្មោះ thread{' '}
          <code>restartedMain</code> ក្នុង log បញ្ជាក់ថា DevTools សកម្ម។ ការផ្លាស់ប្តូរនៅក្រោម{' '}
          <code>static</code>, <code>public</code>, <code>resources</code>,{' '}
          <code>templates</code> និង <code>META-INF/resources</code> មិនបង្ក restart ទេ។
        </p>
        <pre>
          <code>{DEVTOOLS_TUNING}</code>
        </pre>
        <p>
          តម្លៃលំនាំដើមគឺ poll interval 1 វិនាទី និង quiet period 400 មីលីវិនាទី។ ការកំណត់{' '}
          <code>spring.devtools.restart.enabled</code> ទៅ false ក្នុងឯកសារ properties
          បញ្ឈប់ file watcher ប៉ុន្តែនៅតែបង្កើត restart classloader។ ដើម្បីបិទ classloader ដែរ
          សូមចាប់ផ្តើមជាមួយ <code>-Dspring.devtools.restart.enabled=false</code>។
        </p>
        <h3>តម្លៃ properties លំនាំដើម</h3>
        <p>
          DevTools អនុវត្តការកំណត់ខាងក្រោម ដើម្បីឱ្យអ្វីដែលអ្នកឃើញអំឡុងពេលអភិវឌ្ឍទាន់សម័យ
          ហើយកំហុសមានព័ត៌មានលម្អិត។ កំណត់{' '}
          <code>spring.devtools.add-properties=false</code> ដើម្បីបិទពួកវា។
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Property</th>
                <th>តម្លៃ</th>
              </tr>
            </thead>
            <tbody>
              <tr><td><code>management.tracing.sampling.probability</code></td><td>1.0</td></tr>
              <tr><td><code>server.servlet.jsp.init-parameters.development</code></td><td>true</td></tr>
              <tr><td><code>server.servlet.session.persistent</code></td><td>true</td></tr>
              <tr><td><code>spring.docker.compose.readiness.wait</code></td><td>only-if-started</td></tr>
              <tr><td><code>spring.freemarker.cache</code></td><td>false</td></tr>
              <tr><td><code>spring.graphql.graphiql.enabled</code></td><td>true</td></tr>
              <tr><td><code>spring.groovy.template.cache</code></td><td>false</td></tr>
              <tr><td><code>spring.h2.console.enabled</code></td><td>true</td></tr>
              <tr><td><code>spring.mustache.servlet.cache</code></td><td>false</td></tr>
              <tr><td><code>spring.mvc.log-resolved-exception</code></td><td>true</td></tr>
              <tr><td><code>spring.reactor.netty.shutdown-quiet-period</code></td><td>0s</td></tr>
              <tr><td><code>spring.template.provider.cache</code></td><td>false</td></tr>
              <tr><td><code>spring.thymeleaf.cache</code></td><td>false</td></tr>
              <tr><td><code>spring.web.error.include-binding-errors</code></td><td>always</td></tr>
              <tr><td><code>spring.web.error.include-message</code></td><td>always</td></tr>
              <tr><td><code>spring.web.error.include-stacktrace</code></td><td>always</td></tr>
              <tr><td><code>spring.web.resources.cache.period</code></td><td>0</td></tr>
              <tr><td><code>spring.web.resources.chain.cache</code></td><td>false</td></tr>
            </tbody>
          </table>
        </div>
        <p>
          តារាងនេះពន្យល់រឿងគួរឱ្យភ្ញាក់ផ្អើលមួយ៖ application មានឥរិយាបថខុសគ្នារវាងការអភិវឌ្ឍ និង
          production។ ក្រោម <code>java -jar</code> DevTools លែងនៅទីនោះដើម្បីកំណត់តម្លៃទាំងនេះ
          ដូច្នេះ error responses បាត់ stack traces ហើយ H2 console ត្រឡប់ទៅស្ថានភាពបិទធម្មតាវិញ។
        </p>
        <h3>ក្នុង production</h3>
        <p>
          DevTools បិទខ្លួនឯងពេល application ចាប់ផ្តើមពី <code>java -jar</code> ឬ
          classloader ពិសេស ហើយ build plugins ទុកវាចោលពី jar ដែលបាន repackage តាមលំនាំដើម។
          ការរាយបញ្ជី jar ដែលបានវេចខ្ចប់បានបញ្ជាក់ថាគ្មានឯកសារ DevTools នៅខាងក្នុងទេ
          ដូច្នេះអ្នកមិនចាំបាច់ដក dependency នេះចេញមុន build សម្រាប់ production ទេ។
        </p>
        <h3>LiveReload</h3>
        <p>
          DevTools មាន LiveReload server ដែលប្រាប់ browser extension ឱ្យ refresh
          ពេល resource ផ្លាស់ប្តូរ។ វាត្រូវបាន deprecated តាំងពី Spring Boot 4.1.0
          ដោយគ្មានអ្វីជំនួស ហើយវាបិទតាមលំនាំដើម៖{' '}
          <code>spring.devtools.livereload.enabled</code> ជា false។
          កុំបង្កើតលំហូរការងារថ្មីលើវា។
        </p>
        <h3>ការកំណត់សកល</h3>
        <p>
          ការកំណត់សម្រាប់គ្រប់ project លើម៉ាស៊ីនរបស់អ្នកចូលទៅក្នុង{' '}
          <code>$HOME/.config/spring-boot/spring-boot-devtools.properties</code> ឬកំណែ{' '}
          <code>.yaml</code> ឬ <code>.yml</code>។ ឯកសារទាំងនេះមានអាទិភាពខ្ពស់បំផុតក្នុងចំណោម
          property sources ទាំងអស់ពេល DevTools សកម្ម ហើយពួកវាមិនគាំទ្រ profiles ទេ។
        </p>
        <h3>Applications ពីចម្ងាយ</h3>
        <p>
          DevTools ក៏អាចបញ្ជូនការផ្លាស់ប្តូរ class ទៅ application ដែលដំណើរការនៅកន្លែងផ្សេងបានដែរ។
          នេះជាហានិភ័យសុវត្ថិភាព ព្រោះ client ពីចម្ងាយអាចផ្លាស់ប្តូរកូដដែលកំពុងដំណើរការ។
          បើកវាតែលើបណ្តាញដែលទុកចិត្ត ឬតាម SSL ហើយ{' '}
          <strong>កុំបើកវាលើ production deployment ឡើយ</strong>។ វាតម្រូវឱ្យដាក់ DevTools
          ក្នុង jar កំណត់ <code>spring.devtools.remote.secret</code> ទៅតម្លៃរឹងមាំ
          និងដំណើរការ <code>RemoteSpringApplication</code> ពី IDE របស់អ្នក ដោយមាន URL
          ពីចម្ងាយជា argument។ វាមិនគាំទ្រ WebFlux ទេ។
        </p>
        <pre>
          <code>{DEVTOOLS_REMOTE}</code>
        </pre>
        <h3>ពេល restart បង្កបញ្ហា</h3>
        <p>
          Classloaders ទាំងពីរពេលខ្លះបង្កកំហុស classloading ជាញឹកញាប់បំផុតក្នុង projects
          ដែលមាន modules ច្រើន។ ជាដំបូង បិទ restart។ បើបញ្ហាបាត់ សូមរាយ jars
          ដែលរងផលប៉ះពាល់ក្នុង <code>META-INF/spring-devtools.properties</code>{' '}
          ជាមួយ keys ដែលចាប់ផ្តើមដោយ <code>restart.include.</code> ឬ{' '}
          <code>restart.exclude.</code>។ Restart ក៏មិនដំណើរការជាមួយ AspectJ weaving ដែរ
          ហើយកូដដែល deserialize ដោយ <code>ObjectInputStream</code> អាចបរាជ័យ។
        </p>

        <h2>13. បញ្ជី commands</h2>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>កិច្ចការ</th>
                <th>Maven</th>
                <th>Gradle</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>ដំណើរការពីកូដប្រភព</td>
                <td><code>./mvnw spring-boot:run</code></td>
                <td><code>./gradlew bootRun</code></td>
              </tr>
              <tr>
                <td>Compile</td>
                <td><code>./mvnw compile</code></td>
                <td><code>./gradlew classes</code></td>
              </tr>
              <tr>
                <td>ដំណើរការតេស្ត</td>
                <td><code>./mvnw test</code></td>
                <td><code>./gradlew test</code></td>
              </tr>
              <tr>
                <td>ដំណើរការ test class មួយ</td>
                <td><code>./mvnw test -Dtest=BookApiTests</code></td>
                <td><code>./gradlew test --tests BookApiTests</code></td>
              </tr>
              <tr>
                <td>Build jar ដែលដំណើរការបាន</td>
                <td><code>./mvnw package</code></td>
                <td><code>./gradlew bootJar</code></td>
              </tr>
              <tr>
                <td>Build និងដំណើរការការពិនិត្យទាំងអស់</td>
                <td><code>./mvnw verify</code></td>
                <td><code>./gradlew build</code></td>
              </tr>
              <tr>
                <td>Build ដោយរំលងតេស្ត</td>
                <td><code>./mvnw package -DskipTests</code></td>
                <td><code>./gradlew bootJar</code></td>
              </tr>
              <tr>
                <td>លុបលទ្ធផល build</td>
                <td><code>./mvnw clean</code></td>
                <td><code>./gradlew clean</code></td>
              </tr>
              <tr>
                <td>បង្ហាញមែកធាង dependencies</td>
                <td><code>./mvnw dependency:tree</code></td>
                <td><code>./gradlew dependencies</code></td>
              </tr>
              <tr>
                <td>Build container image</td>
                <td><code>./mvnw spring-boot:build-image</code></td>
                <td><code>./gradlew bootBuildImage</code></td>
              </tr>
              <tr>
                <td>រាយ goals ឬ tasks របស់ plugin</td>
                <td><code>./mvnw spring-boot:help</code></td>
                <td><code>./gradlew tasks</code></td>
              </tr>
              <tr>
                <td>បង្ហាញ version របស់ build tool</td>
                <td><code>./mvnw -v</code></td>
                <td><code>./gradlew --version</code></td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2>14. ការដោះស្រាយបញ្ហា</h2>
        <p>
          អត្ថបទដិតនីមួយៗខាងក្រោមគឺជាអត្ថបទកំហុសពិត។ បរាជ័យអំឡុងពេលចាប់ផ្តើមលេចឡើងក្រោម{' '}
          <code>APPLICATION FAILED TO START</code> បន្តដោយការពិពណ៌នា និងសកម្មភាពដែលបានណែនាំ។
          សូមអានផ្នែកទាំងនោះមុន stack trace។
        </p>
        <h3>កំហុស build និងឧបករណ៍</h3>
        <ol>
          <li>
            <strong>The operation couldn&rsquo;t be completed. Unable to locate a Java Runtime.</strong>{' '}
            macOS រក JDK មិនឃើញ។ ដំឡើងមួយ ឬពិនិត្យថា <code>JAVA_HOME</code>{' '}
            ចង្អុលទៅថត JDK។
          </li>
          <li>
            <strong>Fatal error compiling: error: release version 99 not supported</strong>{' '}
            <code>java.version</code> របស់ project ថ្មីជាង JDK ដែលដំណើរការ build។ ដំឡើង
            JDK នោះ ឬបន្ថយ property នេះ។
          </li>
          <li>
            <strong>permission denied: ./mvnw</strong> Script បានបាត់ executable flag
            ដែលអាចកើតឡើងជាមួយឯកសារ zip ឬ checkout លើ Windows។ ដំណើរការ{' '}
            <code>chmod +x mvnw</code> ហើយ commit ការផ្លាស់ប្តូរ។
          </li>
          <li>
            <strong>No plugin found for prefix &apos;spring-boot&apos;</strong>{' '}
            អ្នកមិននៅក្នុងថតដែលមាន <code>pom.xml</code> ទេ ដូច្នេះ Maven មើលមិនឃើញ plugin។
          </li>
          <li>
            <strong>&apos;dependencies.dependency.version&apos; for org.apache.commons:commons-text:jar is missing.</strong>{' '}
            Boot មិនគ្រប់គ្រង library នោះទេ ឬឈ្មោះ artifact មានកំហុសអក្ខរាវិរុទ្ធ។
            សារដូចគ្នានេះបានលេចឡើងសម្រាប់ឈ្មោះសរសេរខុស{' '}
            <code>spring-boot-starter-webmcv</code>។ កែឈ្មោះ ឬបន្ថែម element{' '}
            <code>version</code>។
          </li>
          <li>
            <strong>package org.springframework.boot.autoconfigure.jdbc does not exist</strong>{' '}
            កូដប្រើ package ពី Boot 3.x។ មើល{' '}
            <Link to="/docs/spring-boot-upgrading">ការ Upgrade និងការដោះស្រាយបញ្ហា</Link>។
          </li>
          <li>
            <strong>no main manifest attribute, in target/hello-0.0.1-SNAPSHOT.jar</strong>{' '}
            Plugin របស់ Boot បាត់ ឬ goal <code>repackage</code> មិនបានដំណើរការ
            ដូច្នេះនេះជា jar ធម្មតា។ ទំហំឯកសារបង្ហាញវា៖ ប្រហែល 3 KB ធៀបនឹងប្រហែល 20 MB។
            បន្ថែម <code>spring-boot-maven-plugin</code> ហើយ build ឡើងវិញ។
          </li>
        </ol>
        <h3>កំហុសពេលចាប់ផ្តើម</h3>
        <ol>
          <li>
            <strong>Web server failed to start. Port 8080 was already in use.</strong>{' '}
            Process ផ្សេងកំពុងកាន់ port នេះ ជាញឹកញាប់គឺការដំណើរការមុនរបស់ application អ្នក។
            រកវាដោយ <code>lsof -i :8080</code> លើ macOS និង Linux ឬ{' '}
            <code>netstat -ano | findstr :8080</code> លើ Windows។ បញ្ឈប់វា ឬចាប់ផ្តើមជាមួយ{' '}
            <code>--server.port=9000</code>។
          </li>
          <li>
            <strong>Failed to configure a DataSource: &apos;url&apos; attribute is not specified and no embedded datasource could be configured.</strong>{' '}
            មាន starter JPA ឬ JDBC តែគ្មាន database។ បន្ថែម H2 សម្រាប់ការអភិវឌ្ឍ ឬកំណត់{' '}
            <code>spring.datasource.url</code>។ បើការកំណត់ទាំងនោះនៅក្នុង profile សូមបើកវា។
          </li>
          <li>
            <strong>Parameter 0 of constructor in com.example.bookstore.BookController required a bean of type &apos;com.example.bookstore.BookRepository&apos; that could not be found.</strong>{' '}
            ពិនិត្យថា class នៅក្រោម root package ថាវាមាន stereotype annotation ឬជា
            repository interface ហើយថា auto-configuration របស់វាមិនត្រូវបានដកចេញ។
          </li>
          <li>
            <strong>required a single bean, but 2 were found</strong> មើល{' '}
            <code>@Primary</code> និង <code>@Qualifier</code> ក្នុងផ្នែកទី 8។
          </li>
          <li>
            <strong>Your ApplicationContext is unlikely to start due to a @ComponentScan of the default package.</strong>{' '}
            បន្ថែមបន្ទាត់ <code>package</code> ទៅ main class។
          </li>
        </ol>
        <h3>បញ្ហាពេលដំណើរការ និងតេស្ត</h3>
        <ol>
          <li>
            <strong>404 ពី endpoint ដែលអ្នកបានសរសេរ ដោយគ្មានកំហុសក្នុង log។</strong>{' '}
            Controller នៅក្រៅ root package ដូច្នេះវាមិនដែលត្រូវបាន scan ទេ។ សូមផ្លាស់ទីវា។
          </li>
          <li>
            <strong>Unable to find a @SpringBootConfiguration by searching packages upwards from the test.</strong>{' '}
            Test class មិននៅក្រោម package របស់ main class ទេ។ ផ្តល់ root package
            ដូចគ្នាឱ្យវា។ មើល <Link to="/docs/spring-boot-testing">ការធ្វើតេស្ត</Link>។
          </li>
          <li>
            <strong>DevTools មិន restart។</strong> ការផ្លាស់ប្តូរមិនទាន់បាន compile ឬ
            application កំពុងដំណើរការពី <code>java -jar</code>។ រក thread{' '}
            <code>restartedMain</code> ក្នុង log។
          </li>
        </ol>

        <h2>បញ្ជីពិនិត្យ</h2>
        <ul>
          <li><code>java -version</code> បង្ហាញយ៉ាងហោចស្មើនឹង <code>java.version</code> របស់ project។</li>
          <li>ឯកសារ wrapper ត្រូវបាន commit ហើយអ្នកដំណើរការ <code>./mvnw</code> ឬ <code>./gradlew</code>។</li>
          <li>Main class នៅក្នុង root package ដោយមាន <code>@SpringBootApplication</code> តែមួយ។</li>
          <li>Dependencies ដែលត្រូវបានគ្រប់គ្រងគ្មាន element <code>version</code> ទេ។</li>
          <li>ការសរសេរជំនួស version នីមួយៗមានហេតុផល ហើយត្រូវដកចេញនៅការ upgrade Boot លើកក្រោយ។</li>
          <li>Classes ប្រើ constructor injection ជាមួយ fields <code>final</code>។</li>
          <li>Configuration classes ប្រើ <code>proxyBeanMethods = false</code>។</li>
          <li>Auto-configuration classes ដែលបានដកចេញ លេចឡើងក្រោម Exclusions ក្នុងរបាយការណ៍ <code>--debug</code>។</li>
          <li>Application ក៏ដំណើរការពី <code>java -jar</code> ដែរ មិនមែនតែពី IDE ទេ។</li>
          <li>Remote DevTools មិនត្រូវបានបើកក្នុង application ណាដែលបាន deploy ទេ។</li>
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
