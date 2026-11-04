import { Link } from 'react-router-dom'
import type { Doc } from '../types'
import { Ext, SPRING_BOOT_VERSION } from './shared'

const MAIN_CLASS = `package com.example.bookstore;

import org.springframework.boot.Banner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.metrics.buffering.BufferingApplicationStartup;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;
import org.springframework.web.service.registry.ImportHttpServices;

@SpringBootApplication
@ConfigurationPropertiesScan
@ImportHttpServices(group = "catalog", types = CatalogClient.class)
public class BookstoreApplication {

    public static void main(String[] args) {
        SpringApplication application = new SpringApplication(BookstoreApplication.class);
        application.setBannerMode(Banner.Mode.OFF);
        application.setApplicationStartup(new BufferingApplicationStartup(2048));
        application.addListeners(new StartupEventLogger());
        application.run(args);
    }

}`

const BANNER_TXT = `\${AnsiColor.GREEN}Bookstore\${application.formatted-version}\${AnsiColor.DEFAULT} on Spring Boot\${spring-boot.formatted-version}`

const BANNER_OUTPUT = `$ java -jar target/bookstore-0.0.1-SNAPSHOT.jar --spring.main.banner-mode=console
Bookstore (v0.0.1-SNAPSHOT) on Spring Boot (v4.1.2)`

const RUNNERS = `package com.example.bookstore;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.annotation.Order;

@Configuration(proxyBeanMethods = false)
class StartupTasks {

    private static final Logger log = LoggerFactory.getLogger(StartupTasks.class);

    @Bean
    @Order(1)
    ApplicationRunner seedCheck(BookRepository books) {
        return (ApplicationArguments args) -> log.info("seedCheck: {} books, options {}, other args {}",
                books.count(), args.getOptionNames(), args.getNonOptionArgs());
    }

    @Bean
    @Order(2)
    CommandLineRunner announce() {
        return (String... args) -> log.info("announce: raw args {}", String.join(" ", args));
    }
}`

const RUNNER_OUTPUT = `$ java -jar target/bookstore-0.0.1-SNAPSHOT.jar --server.port=8080 --spring.profiles.active=dev \\
    --seed=small importfile.csv --bookstore.sweep-delay=1s

seedCheck: 0 books, options [seed, bookstore.sweep-delay, server.port, spring.profiles.active], other args [importfile.csv]
announce: raw args --server.port=8080 --spring.profiles.active=dev --seed=small importfile.csv --bookstore.sweep-delay=1s`

const EVENT_LOGGER = `package com.example.bookstore;

import org.springframework.boot.availability.AvailabilityChangeEvent;
import org.springframework.boot.context.event.SpringApplicationEvent;
import org.springframework.boot.web.server.context.WebServerInitializedEvent;
import org.springframework.context.ApplicationEvent;
import org.springframework.context.ApplicationListener;
import org.springframework.context.event.ContextRefreshedEvent;

// Registered with addListeners because the first events fire before any bean exists.
class StartupEventLogger implements ApplicationListener<ApplicationEvent> {

    @Override
    public void onApplicationEvent(ApplicationEvent event) {
        if (event instanceof AvailabilityChangeEvent<?> change) {
            System.out.println("EVENT AvailabilityChangeEvent " + change.getState());
        }
        else if (event instanceof SpringApplicationEvent
                || event instanceof WebServerInitializedEvent
                || event instanceof ContextRefreshedEvent) {
            System.out.println("EVENT " + event.getClass().getSimpleName());
        }
    }
}`

const EVENT_OUTPUT = `EVENT ApplicationStartingEvent
EVENT ApplicationEnvironmentPreparedEvent
Bookstore (v0.0.1-SNAPSHOT) on Spring Boot (v4.1.2)
EVENT ApplicationContextInitializedEvent
  Starting BookstoreApplication v0.0.1-SNAPSHOT using Java 25.0.5
EVENT ApplicationPreparedEvent
  Tomcat started on port 8080 (http) with context path '/'
EVENT ServletWebServerInitializedEvent
EVENT ContextRefreshedEvent
  Started BookstoreApplication in 4.007 seconds (process running for 4.7)
EVENT ApplicationStartedEvent
EVENT AvailabilityChangeEvent CORRECT
  seedCheck: 0 books, ...
  announce: raw args ...
EVENT ApplicationReadyEvent
EVENT AvailabilityChangeEvent ACCEPTING_TRAFFIC
    (the application serves requests until it receives SIGTERM)
EVENT AvailabilityChangeEvent REFUSING_TRAFFIC
  Commencing graceful shutdown. Waiting for active requests to complete`

const READINESS_EXPORTER = `package com.example.bookstore;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;

import org.springframework.boot.availability.AvailabilityChangeEvent;
import org.springframework.boot.availability.ReadinessState;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;

@Component
public class ReadinessFileExporter {

    private final Path marker = Path.of(System.getProperty("java.io.tmpdir"), "bookstore-ready");

    @EventListener
    public void onStateChange(AvailabilityChangeEvent<ReadinessState> event) throws IOException {
        switch (event.getState()) {
            case ACCEPTING_TRAFFIC -> Files.writeString(marker, "ready");
            case REFUSING_TRAFFIC -> Files.deleteIfExists(marker);
        }
    }
}`

const AVAILABILITY_PUBLISH = `package com.example.bookstore;

import org.springframework.boot.availability.ApplicationAvailability;
import org.springframework.boot.availability.AvailabilityChangeEvent;
import org.springframework.boot.availability.LivenessState;
import org.springframework.boot.availability.ReadinessState;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Component;

@Component
public class StockFeedChecker {

    private final ApplicationEventPublisher publisher;

    private final ApplicationAvailability availability;

    public StockFeedChecker(ApplicationEventPublisher publisher, ApplicationAvailability availability) {
        this.publisher = publisher;
        this.availability = availability;
    }

    public void onUnrecoverableError(Exception cause) {
        AvailabilityChangeEvent.publish(this.publisher, cause, LivenessState.BROKEN);
    }

    public void onTemporaryOverload() {
        AvailabilityChangeEvent.publish(this.publisher, this, ReadinessState.REFUSING_TRAFFIC);
    }

    public boolean isServingTraffic() {
        return this.availability.getReadinessState() == ReadinessState.ACCEPTING_TRAFFIC;
    }
}`

const EXIT_DEMO = `package com.example.bookstore;

import org.springframework.boot.ExitCodeGenerator;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.WebApplicationType;
import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration(proxyBeanMethods = false)
public class ExitDemo {

    @Bean
    ExitCodeGenerator importResult() {
        return () -> 42;
    }

    public static void main(String[] args) {
        System.exit(SpringApplication.exit(new SpringApplicationBuilder(ExitDemo.class)
                .web(WebApplicationType.NONE)
                .run(args)));
    }
}`

const FAILURE_ANALYZER = `package com.example.bookstore;

import org.springframework.boot.diagnostics.AbstractFailureAnalyzer;
import org.springframework.boot.diagnostics.FailureAnalysis;

class CatalogUrlFailureAnalyzer extends AbstractFailureAnalyzer<CatalogUrlMissingException> {

    @Override
    protected FailureAnalysis analyze(Throwable rootFailure, CatalogUrlMissingException cause) {
        return new FailureAnalysis(
                "The bookstore needs the address of the catalog service, and none was configured.",
                "Set the bookstore.catalog-url property or the BOOKSTORE_CATALOG_URL environment variable.",
                cause);
    }
}`

const FAILURE_FACTORIES = `# src/main/resources/META-INF/spring.factories
org.springframework.boot.diagnostics.FailureAnalyzer=com.example.bookstore.CatalogUrlFailureAnalyzer`

const FAILURE_OUTPUT = `***************************
APPLICATION FAILED TO START
***************************

Description:

The bookstore needs the address of the catalog service, and none was configured.

Action:

Set the bookstore.catalog-url property or the BOOKSTORE_CATALOG_URL environment variable.`

const LOG_LINE = `2026-11-04T17:31:14.369+07:00  INFO 15764 --- [bookstore] [           main] o.s.boot.tomcat.TomcatWebServer          : Tomcat started on port 8080 (http) with context path '/'`

const LOG_LEVELS = `# application.properties
logging.level.root=warn
logging.level.com.example.bookstore=debug

# Spring Boot's predefined groups
logging.level.web=debug
logging.level.sql=debug

# Your own group
logging.group.bookstore=com.example.bookstore,org.hibernate.SQL
logging.level.bookstore=debug`

const DEBUG_REPORT = `$ java -jar target/bookstore-0.0.1-SNAPSHOT.jar --debug

CONDITIONS EVALUATION REPORT

Positive matches:
-----------------

   AopAutoConfiguration matched:
      - @ConditionalOnBooleanProperty (spring.aop.auto=true) matched (OnPropertyCondition)

Negative matches:
-----------------

   AopAutoConfiguration.AspectJAutoProxyingConfiguration.JdkDynamicAutoProxyConfiguration:
      Did not match:`

const LOG_FILE_PROPS = `logging.file.name=logs/bookstore.log
logging.logback.rollingpolicy.max-file-size=50MB
logging.logback.rollingpolicy.max-history=14
logging.logback.rollingpolicy.total-size-cap=1GB`

const LOG_PATTERN_OUTPUT = `$ java -jar target/bookstore-0.0.1-SNAPSHOT.jar '--logging.pattern.console=%d{HH:mm:ss} %-5level %logger{20} - %msg%n'
17:41:20 INFO  c.e.b.BookController - Book created: Dune

$ java -jar target/bookstore-0.0.1-SNAPSHOT.jar '--logging.pattern.level=user:%X{requestSource} %5p'
2026-11-04T17:41:34.944+07:00 user:api  INFO 34382 --- [bookstore] [io-19204-exec-2] com.example.bookstore.BookController     : Book created: Dune`

const LOG_FIELDS_CODE = `private static final Logger log = LoggerFactory.getLogger(BookController.class);

// inside create(...)
Book saved = books.save(new Book(body.title(), body.author()));
MDC.put("requestSource", "api");
try {
    log.atInfo().addKeyValue("bookId", saved.getId()).log("Book created: {}", saved.getTitle());
}
finally {
    MDC.remove("requestSource");
}`

const STRUCTURED_OUTPUT = `# --logging.structured.format.console=ecs
{"@timestamp":"2026-11-04T10:32:04.770855Z","log":{"level":"INFO","logger":"com.example.bookstore.BookController"},"process":{"pid":16550,"thread":{"name":"http-nio-19202-exec-2"}},"service":{"name":"bookstore","version":"0.0.1-SNAPSHOT","node":{}},"message":"Book created: Dune","requestSource":"api","bookId":1,"ecs":{"version":"8.11"}}

# --logging.structured.format.console=gelf
{"version":"1.1","short_message":"Book created: Dune","timestamp":1793788333.232,"level":6,"_level_name":"INFO","_process_pid":16593,"_process_thread_name":"http-nio-19202-exec-2","host":"bookstore","_service_version":"0.0.1-SNAPSHOT","_log_logger":"com.example.bookstore.BookController","_requestSource":"api","_bookId":1}

# --logging.structured.format.console=logstash
{"@timestamp":"2026-11-04T17:32:19.503277+07:00","@version":"1","message":"Book created: Dune","logger_name":"com.example.bookstore.BookController","thread_name":"http-nio-19202-exec-2","level":"INFO","level_value":20000,"requestSource":"api","bookId":1}`

const STRUCTURED_CUSTOM = `logging.structured.format.console=ecs
logging.structured.ecs.service.name=bookstore-api
logging.structured.ecs.service.version=1.4.0
logging.structured.ecs.service.environment=production
logging.structured.json.exclude=log.logger,process
logging.structured.json.rename.log.level=severity
logging.structured.json.add.team=books`

const STRUCTURED_CUSTOM_OUTPUT = `{"@timestamp":"2026-11-04T10:32:25.901410Z","log":{"severity":"INFO"},"service":{"name":"bookstore-api","version":"1.4.0","environment":"production","node":{}},"message":"Book created: Dune","requestSource":"api","bookId":1,"ecs":{"version":"8.11"},"team":"books"}`

const CUSTOM_FORMAT = `package com.example.bookstore;

import ch.qos.logback.classic.spi.ILoggingEvent;

import org.springframework.boot.logging.structured.StructuredLogFormatter;

class CustomLogFormat implements StructuredLogFormatter<ILoggingEvent> {

    @Override
    public String format(ILoggingEvent event) {
        return "time=" + event.getInstant() + " level=" + event.getLevel()
                + " message=" + event.getFormattedMessage() + "\\n";
    }
}`

const CUSTOM_FORMAT_OUTPUT = `$ java -jar target/bookstore-0.0.1-SNAPSHOT.jar \\
    --logging.structured.format.console=com.example.bookstore.CustomLogFormat
time=2026-11-04T10:32:32.811733Z level=INFO message=Book created: Dune`

const LOGBACK_SPRING = `<?xml version="1.0" encoding="UTF-8"?>
<configuration>
    <include resource="org/springframework/boot/logging/logback/defaults.xml"/>
    <include resource="org/springframework/boot/logging/logback/console-appender.xml"/>

    <springProperty scope="context" name="appName" source="spring.application.name" defaultValue="app"/>

    <springProfile name="!prod">
        <logger name="com.example.bookstore" level="DEBUG"/>
    </springProfile>

    <springProfile name="prod">
        <logger name="com.example.bookstore" level="WARN"/>
    </springProfile>

    <root level="INFO">
        <appender-ref ref="CONSOLE"/>
    </root>
</configuration>`

const LOG4J2_POM = `<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter</artifactId>
    <exclusions>
        <exclusion>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-logging</artifactId>
        </exclusion>
    </exclusions>
</dependency>
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-log4j2</artifactId>
</dependency>`

const LOG4J2_GRADLE = `dependencies {
    implementation "org.springframework.boot:spring-boot-starter-log4j2"
    modules {
        module("org.springframework.boot:spring-boot-starter-logging") {
            replacedBy("org.springframework.boot:spring-boot-starter-log4j2", "Use Log4j2 instead of Logback")
        }
    }
}`

const LOG4J2_OUTPUT = `$ unzip -l target/bookstore-0.0.1-SNAPSHOT.jar | grep -E 'lib/(logback|log4j)'
BOOT-INF/lib/log4j-api-2.25.5.jar
BOOT-INF/lib/log4j-core-2.25.5.jar
BOOT-INF/lib/log4j-jul-2.25.5.jar
BOOT-INF/lib/log4j-slf4j2-impl-2.25.5.jar`

const JSON_SAMPLE = `public record Sample(String zebraName, String appleName, Instant createdAt, String missing, List<String> tags) {
}

@GetMapping("/json/sample")
public Sample sample() {
    return new Sample("Z", "A", Instant.parse("2026-11-04T10:15:30Z"), null, List.of());
}`

const JSON_OUTPUTS = `$ curl -s localhost:8080/json/sample
{"zebraName":"Z","appleName":"A","createdAt":"2026-11-04T10:15:30Z","missing":null,"tags":[]}

$ curl -s localhost:8080/settings
{"pageSize":20,"supportEmail":"help@example.com"}

$ curl -s localhost:8080/books/99
{"instance":"/books/99","status":404,"title":"Not Found"}`

const JACKSON_PROPS_OUTPUT = `# --spring.jackson.default-property-inclusion=non_empty
# --spring.jackson.property-naming-strategy=SNAKE_CASE
# --spring.jackson.datatype.datetime.write-dates-as-timestamps=true
{"zebra_name":"Z","apple_name":"A","created_at":1793787330.000000000}

# --spring.jackson.serialization.indent_output=true
{
  "zebraName" : "Z",
  "appleName" : "A",
  "createdAt" : "2026-11-04T10:15:30Z",
  "missing" : null,
  "tags" : [ ]
}

# --spring.jackson.use-jackson2-defaults=true   (GET /books/99)
{"title":"Not Found","status":404,"instance":"/books/99"}`

const JSON_CUSTOMIZER = `package com.example.bookstore;

import tools.jackson.databind.DeserializationFeature;

import org.springframework.boot.jackson.autoconfigure.JsonMapperBuilderCustomizer;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration(proxyBeanMethods = false)
class JsonConfiguration {

    @Bean
    JsonMapperBuilderCustomizer strictUnknownProperties() {
        return (builder) -> builder.enable(DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES);
    }
}`

const JSON_CUSTOMIZER_OUTPUT = `$ curl -s -X POST localhost:8080/books -H 'Content-Type: application/json' \\
    -d '{"title":"Dune","author":"FH","extra":1}'
{"detail":"Failed to read request","instance":"/books","status":400,"title":"Bad Request"}`

const JACKSON_COMPONENT = `package com.example.bookstore;

import java.math.BigDecimal;

import tools.jackson.core.JsonGenerator;
import tools.jackson.core.JsonParser;
import tools.jackson.databind.DeserializationContext;
import tools.jackson.databind.SerializationContext;
import tools.jackson.databind.ValueDeserializer;
import tools.jackson.databind.ValueSerializer;

import org.springframework.boot.jackson.JacksonComponent;

// Writes a Price as the single string "12.50 USD" and reads it back.
@JacksonComponent
public class PriceJackson {

    public static class Serializer extends ValueSerializer<Price> {

        @Override
        public void serialize(Price value, JsonGenerator gen, SerializationContext context) {
            gen.writeString(value.amount().toPlainString() + " " + value.currency());
        }
    }

    public static class Deserializer extends ValueDeserializer<Price> {

        @Override
        public Price deserialize(JsonParser parser, DeserializationContext context) {
            String[] parts = parser.getString().split(" ");
            return new Price(new BigDecimal(parts[0]), parts[1]);
        }
    }
}`

const JACKSON_COMPONENT_OUTPUT = `$ curl -s localhost:8080/json/price
"12.50 USD"

$ curl -s -X POST localhost:8080/json/price -H 'Content-Type: application/json' -d '"7.25 USD"'
7.25`

const JACKSON_MIXIN = `package com.example.bookstore;

import com.fasterxml.jackson.annotation.JsonIgnore;

import org.springframework.boot.jackson.JacksonMixin;

@JacksonMixin(SupplierRecord.class)
abstract class SupplierRecordMixin {

    @JsonIgnore
    abstract String getInternalCode();
}`

const JACKSON_MIXIN_OUTPUT = `$ curl -s localhost:8080/json/supplier
{"name":"Acme Books"}`

const JSON_MANUAL = `// Jackson 3 throws the unchecked JacksonException, so no try/catch is needed here.
return this.jsonMapper.writeValueAsString(new Price(new BigDecimal("3.00"), "KHR"));`

const JACKSON2_DEPENDENCY = `<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-jackson2</artifactId>
</dependency>`

const JSON_ENGINES_OUTPUT = `# All of Jackson 3, Jackson 2, Gson and JSON-B on the classpath: every bean exists
{"jackson2":true,"jackson3":true,"jsonb":true,"gson":true}

# --spring.http.converters.preferred-json-mapper=jackson2
GET /json/sample  {"zebraName":"Z","appleName":"A","createdAt":"2026-11-04T10:15:30Z","missing":null}
GET /books/99     {"title":"Not Found","status":404,"instance":"/books/99"}
POST /books       {"id":1,"title":"Dune","author":"Frank Herbert"}

# --spring.http.converters.preferred-json-mapper=gson
GET /json/sample  {"status":500,"detail":"Failed to write request","instance":"/json/sample"}
GET /books/99     {"status":404,"instance":"/books/99"}
POST /books       {"id":1,"title":"Dune","author":"Frank Herbert"}

# --spring.http.converters.preferred-json-mapper=jsonb
GET /json/sample  {"appleName":"A","createdAt":"2026-11-04T10:15:30Z","zebraName":"Z"}
GET /books/99     {"instance":"/books/99","status":404,"title":"Not Found"}
POST /books       {"author":"Frank Herbert","id":1,"title":"Dune"}`

const ASYNC_CONFIG = `package com.example.bookstore;

import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.annotation.EnableAsync;
import org.springframework.scheduling.annotation.EnableScheduling;

@Configuration(proxyBeanMethods = false)
@EnableAsync
@EnableScheduling
class TaskConfiguration {
}`

const ASYNC_SERVICE = `package com.example.bookstore;

import java.util.concurrent.CompletableFuture;

import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Service
public class ReportService {

    @Async
    public CompletableFuture<String> buildReport() {
        return CompletableFuture.completedFuture(Thread.currentThread().toString());
    }

    // The call below bypasses the proxy, so @Async on the target has no effect.
    public CompletableFuture<String> buildReportViaThis() {
        return buildReport();
    }
}`

const ASYNC_OUTPUT = `$ curl -s localhost:8080/tasks/threads
{"async":"Thread[#58,task-1,5,main]",
 "namedExecutor":"email-1",
 "request":"Thread[#46,http-nio-19201-exec-2,5,main]",
 "selfInvoked":"Thread[#46,http-nio-19201-exec-2,5,main]"}`

const TASK_POOL_PROPS = `spring.task.execution.pool.core-size=8
spring.task.execution.pool.max-size=16
spring.task.execution.pool.queue-capacity=100
spring.task.execution.pool.keep-alive=10s
spring.task.execution.thread-name-prefix=task-
spring.task.execution.shutdown.await-termination=true
spring.task.execution.shutdown.await-termination-period=20s`

const OWN_EXECUTOR = `package com.example.bookstore;

import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.boot.task.ThreadPoolTaskExecutorBuilder;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.concurrent.ThreadPoolTaskExecutor;

@Configuration(proxyBeanMethods = false)
class ExecutorConfiguration {

    // defaultCandidate = false keeps the auto-configured applicationTaskExecutor in place.
    @Bean(defaultCandidate = false)
    @Qualifier("emailExecutor")
    ThreadPoolTaskExecutor emailExecutor(ThreadPoolTaskExecutorBuilder builder) {
        return builder.threadNamePrefix("email-").corePoolSize(2).maxPoolSize(2).queueCapacity(500).build();
    }
}`

const OWN_EXECUTOR_USE = `@Service
public class EmailService {

    @Async("emailExecutor")
    public CompletableFuture<String> send() {
        return CompletableFuture.completedFuture(Thread.currentThread().getName());
    }
}`

const SCHEDULED = `package com.example.bookstore;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
public class StaleCartSweeper {

    private static final Logger log = LoggerFactory.getLogger(StaleCartSweeper.class);

    @Scheduled(fixedDelayString = "\${bookstore.sweep-delay:30s}", initialDelayString = "2s")
    public void sweep() {
        log.info("Sweeping stale carts");
    }

    @Scheduled(cron = "0 0 3 * * *", zone = "Asia/Phnom_Penh")
    public void nightlyReport() {
        log.info("Building the nightly report");
    }
}`

const SCHEDULED_OUTPUT = `2026-11-04T17:34:09.228+07:00  INFO 19681 --- [bookstore] [   scheduling-1] com.example.bookstore.StaleCartSweeper   : Sweeping stale carts`

const VIRTUAL_OUTPUT = `$ java -jar target/bookstore-0.0.1-SNAPSHOT.jar --spring.threads.virtual.enabled=true
$ curl -s localhost:8080/tasks/threads
{"async":"VirtualThread[#56,task-1]/runnable@ForkJoinPool-1-worker-3",
 "namedExecutor":"email-1",
 "request":"VirtualThread[#55,tomcat-handler-1]/runnable@ForkJoinPool-1-worker-2",
 "selfInvoked":"VirtualThread[#55,tomcat-handler-1]/runnable@ForkJoinPool-1-worker-3"}`

const ASPECT = `package com.example.bookstore;

import org.aspectj.lang.ProceedingJoinPoint;
import org.aspectj.lang.annotation.Around;
import org.aspectj.lang.annotation.Aspect;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import org.springframework.stereotype.Component;

@Aspect
@Component
public class TimingAspect {

    private static final Logger log = LoggerFactory.getLogger(TimingAspect.class);

    @Around("within(com.example.bookstore..*) && @within(org.springframework.web.bind.annotation.RestController)")
    public Object time(ProceedingJoinPoint call) throws Throwable {
        long start = System.nanoTime();
        try {
            return call.proceed();
        }
        finally {
            log.info("{} took {} ms", call.getSignature().toShortString(), (System.nanoTime() - start) / 1_000_000);
        }
    }
}`

const ASPECT_POM = `<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-aspectj</artifactId>
</dependency>`

const ASPECT_OUTPUT = `com.example.bookstore.TimingAspect       : TaskController.threads() took 3 ms
com.example.bookstore.TimingAspect       : BookController.create(..) took 24 ms`

const MESSAGES_FILES = `# src/main/resources/messages.properties
greeting=Hello, {0}!
book.title.required=A title is required

# src/main/resources/messages_km.properties
greeting=សួស្តី {0}!
book.title.required=ត្រូវការចំណងជើង`

const GREETING_CONTROLLER = `package com.example.bookstore;

import java.util.Locale;

import org.springframework.context.MessageSource;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class GreetingController {

    private final MessageSource messages;

    public GreetingController(MessageSource messages) {
        this.messages = messages;
    }

    // Spring MVC resolves the Locale parameter from the Accept-Language header.
    @GetMapping("/greeting")
    public String greeting(@RequestParam(defaultValue = "reader") String name, Locale locale) {
        return this.messages.getMessage("greeting", new Object[] { name }, locale);
    }
}`

const GREETING_OUTPUT = `$ curl -s 'localhost:8080/greeting?name=Dara'
Hello, Dara!

$ curl -s -H 'Accept-Language: km' 'localhost:8080/greeting?name=Dara'
សួស្តី Dara!

$ curl -s -H 'Accept-Language: fr' 'localhost:8080/greeting?name=Dara'
Hello, Dara!`

const FALLBACK_OUTPUT = `# Server started with -Duser.language=km, client asks for French
$ curl -s -H 'Accept-Language: fr' 'localhost:8080/greeting?name=Dara'
សួស្តី Dara!

# Same server with --spring.messages.fallback-to-system-locale=false
$ curl -s -H 'Accept-Language: fr' 'localhost:8080/greeting?name=Dara'
Hello, Dara!`

const VALIDATION_MESSAGE = `public record NewBook(
        @NotBlank(message = "{book.title.required}") @Size(max = 200) String title,
        @NotBlank String author) {
}`

const KEYTOOL = `keytool -genkeypair -alias bookstore -keyalg RSA -keysize 2048 -validity 3650 \\
    -dname "CN=localhost" -ext "SAN=dns:localhost,ip:127.0.0.1" \\
    -keystore bookstore.p12 -storetype PKCS12 -storepass changeit`

const SSL_JKS = `spring.ssl.bundle.jks.web.key.alias=bookstore
spring.ssl.bundle.jks.web.keystore.location=file:/etc/bookstore/bookstore.p12
spring.ssl.bundle.jks.web.keystore.password=changeit
spring.ssl.bundle.jks.web.keystore.type=PKCS12
server.ssl.bundle=web`

const SSL_JKS_OUTPUT = `Tomcat started on port 8443 (https) with context path '/'

$ curl -sk https://localhost:8443/settings
{"pageSize":20,"supportEmail":"help@example.com"}

$ curl -s -o /dev/null -w '%{http_code}\\n' http://localhost:8443/settings
400`

const SSL_PEM = `spring.ssl.bundle.pem.web.reload-on-update=true
spring.ssl.bundle.pem.web.keystore.certificate=file:/etc/bookstore/application.crt
spring.ssl.bundle.pem.web.keystore.private-key=file:/etc/bookstore/application.key
spring.ssl.bundle.watch.file.quiet-period=2s
server.ssl.bundle=web`

const SSL_RELOAD_OUTPUT = `before:
subject=CN=first.example

(application.crt and application.key replaced on disk)

after 2s:
subject=CN=second.example

[-bundle-watcher] o.a.t.util.net.NioEndpoint.certificate : Connector [https-jsse-nio-19203], TLS virtual host [_default_], ...
[-bundle-watcher] com.example.bookstore.SslBundleProbe   : Bundle 'web' was reloaded`

const SSL_PROBE = `package com.example.bookstore;

import java.security.NoSuchAlgorithmException;

import javax.net.ssl.SSLContext;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.boot.ssl.SslBundle;
import org.springframework.boot.ssl.SslBundles;
import org.springframework.stereotype.Component;

@Component
@ConditionalOnProperty("server.ssl.bundle")
class SslBundleProbe {

    private static final Logger log = LoggerFactory.getLogger(SslBundleProbe.class);

    SslBundleProbe(SslBundles sslBundles) throws NoSuchAlgorithmException {
        SslBundle bundle = sslBundles.getBundle("web");
        SSLContext context = bundle.createSslContext();
        log.info("Bundle 'web': protocol {}, context {}", bundle.getProtocol(), context.getProtocol());
        sslBundles.addBundleUpdateHandler("web", (updated) -> log.info("Bundle 'web' was reloaded"));
    }
}`

const STARTER_LAYOUT = `acme-spring-boot/                   the auto-configuration and the library's API
  src/main/java/com/acme/greeting/GreetingService.java
  src/main/java/com/acme/greeting/autoconfigure/GreetingAutoConfiguration.java
  src/main/java/com/acme/greeting/autoconfigure/GreetingProperties.java
  src/main/resources/META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports
acme-spring-boot-starter/           an empty jar: only a pom.xml with dependencies
sample-app/                         an application that uses the starter`

const AUTO_CONFIG = `package com.acme.greeting.autoconfigure;

import com.acme.greeting.GreetingService;

import org.springframework.boot.autoconfigure.AutoConfiguration;
import org.springframework.boot.autoconfigure.condition.ConditionalOnBooleanProperty;
import org.springframework.boot.autoconfigure.condition.ConditionalOnClass;
import org.springframework.boot.autoconfigure.condition.ConditionalOnMissingBean;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Bean;

@AutoConfiguration
@ConditionalOnClass(GreetingService.class)
@ConditionalOnBooleanProperty(name = "acme.greeting.enabled", matchIfMissing = true)
@EnableConfigurationProperties(GreetingProperties.class)
public final class GreetingAutoConfiguration {

    @Bean
    @ConditionalOnMissingBean
    GreetingService greetingService(GreetingProperties properties) {
        return new GreetingService(properties.getPrefix());
    }
}`

const AUTO_CONFIG_PROPS = `package com.acme.greeting.autoconfigure;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties("acme.greeting")
public class GreetingProperties {

    /**
     * Whether to create the greeting service.
     */
    private boolean enabled = true;

    /**
     * Word placed before the name.
     */
    private String prefix = "Hello";

    public boolean isEnabled() {
        return this.enabled;
    }

    public void setEnabled(boolean enabled) {
        this.enabled = enabled;
    }

    public String getPrefix() {
        return this.prefix;
    }

    public void setPrefix(String prefix) {
        this.prefix = prefix;
    }
}`

const AUTO_CONFIG_IMPORTS = `# META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports
com.acme.greeting.autoconfigure.GreetingAutoConfiguration`

const AUTO_CONFIG_POM = `<dependencies>
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-autoconfigure</artifactId>
    </dependency>
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-test</artifactId>
        <scope>test</scope>
    </dependency>
</dependencies>
<build>
    <plugins>
        <plugin>
            <groupId>org.apache.maven.plugins</groupId>
            <artifactId>maven-compiler-plugin</artifactId>
            <configuration>
                <annotationProcessorPaths>
                    <path>
                        <groupId>org.springframework.boot</groupId>
                        <artifactId>spring-boot-autoconfigure-processor</artifactId>
                    </path>
                    <path>
                        <groupId>org.springframework.boot</groupId>
                        <artifactId>spring-boot-configuration-processor</artifactId>
                    </path>
                </annotationProcessorPaths>
            </configuration>
        </plugin>
    </plugins>
</build>`

const STARTER_POM = `<dependencies>
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter</artifactId>
    </dependency>
    <dependency>
        <groupId>com.acme</groupId>
        <artifactId>acme-spring-boot</artifactId>
        <version>1.0.0</version>
    </dependency>
</dependencies>`

const AUTO_CONFIG_TEST = `package com.acme.greeting.autoconfigure;

import com.acme.greeting.GreetingService;
import org.junit.jupiter.api.Test;

import org.springframework.boot.autoconfigure.AutoConfigurations;
import org.springframework.boot.test.context.FilteredClassLoader;
import org.springframework.boot.test.context.runner.ApplicationContextRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import static org.assertj.core.api.Assertions.assertThat;

class GreetingAutoConfigurationTests {

    private final ApplicationContextRunner runner = new ApplicationContextRunner()
            .withConfiguration(AutoConfigurations.of(GreetingAutoConfiguration.class));

    @Test
    void createsTheServiceByDefault() {
        this.runner.run((context) -> {
            assertThat(context).hasSingleBean(GreetingService.class);
            assertThat(context.getBean(GreetingService.class).greet("Dara")).isEqualTo("Hello, Dara!");
        });
    }

    @Test
    void usesTheConfiguredPrefix() {
        this.runner.withPropertyValues("acme.greeting.prefix=Welcome")
                .run((context) -> assertThat(context.getBean(GreetingService.class).greet("Dara"))
                        .isEqualTo("Welcome, Dara!"));
    }

    @Test
    void backsOffWhenTheUserDefinesABean() {
        this.runner.withUserConfiguration(UserConfiguration.class).run((context) -> {
            assertThat(context).hasSingleBean(GreetingService.class);
            assertThat(context).hasBean("myGreetingService");
        });
    }

    @Test
    void canBeSwitchedOff() {
        this.runner.withPropertyValues("acme.greeting.enabled=false")
                .run((context) -> assertThat(context).doesNotHaveBean(GreetingService.class));
    }

    @Test
    void backsOffWhenTheLibraryIsMissing() {
        this.runner.withClassLoader(new FilteredClassLoader(GreetingService.class))
                .run((context) -> assertThat(context).doesNotHaveBean(GreetingService.class));
    }

    @Configuration(proxyBeanMethods = false)
    static class UserConfiguration {

        @Bean
        GreetingService myGreetingService() {
            return new GreetingService("Hi");
        }
    }
}`

const STARTER_OUTPUT = `$ java -jar sample-app/target/sample-app-1.0.0.jar --spring.main.banner-mode=off
Hello, Dara!

$ java -jar sample-app/target/sample-app-1.0.0.jar --spring.main.banner-mode=off --acme.greeting.prefix=Welcome
Welcome, Dara!

$ java -jar sample-app/target/sample-app-1.0.0.jar --spring.main.banner-mode=off --debug

   GreetingAutoConfiguration matched:
      - @ConditionalOnClass found required class 'com.acme.greeting.GreetingService' (OnClassCondition)
      - @ConditionalOnBooleanProperty (acme.greeting.enabled=true) matched (OnPropertyCondition)

   GreetingAutoConfiguration#greetingService matched:
      - @ConditionalOnMissingBean (types: com.acme.greeting.GreetingService; SearchStrategy: all) did not find any beans (OnBeanCondition)`

const DOCS = 'https://docs.spring.io/spring-boot'

const references = [
  { href: `${DOCS}/reference/features/spring-application.html`, en: 'SpringApplication', km: 'SpringApplication' },
  { href: `${DOCS}/reference/features/logging.html`, en: 'Logging', km: 'Logging' },
  { href: `${DOCS}/how-to/logging.html`, en: 'How-to: logging', km: 'How-to៖ logging' },
  { href: `${DOCS}/reference/features/json.html`, en: 'JSON', km: 'JSON' },
  { href: `${DOCS}/how-to/spring-mvc.html`, en: 'How-to: Spring MVC and the JsonMapper', km: 'How-to៖ Spring MVC និង JsonMapper' },
  { href: `${DOCS}/reference/features/task-execution-and-scheduling.html`, en: 'Task execution and scheduling', km: 'Task execution និង scheduling' },
  { href: `${DOCS}/reference/features/aop.html`, en: 'Aspect-oriented programming', km: 'Aspect-oriented programming' },
  { href: `${DOCS}/reference/features/internationalization.html`, en: 'Internationalization', km: 'Internationalization' },
  { href: `${DOCS}/reference/features/ssl.html`, en: 'SSL', km: 'SSL' },
  { href: `${DOCS}/reference/features/developing-auto-configuration.html`, en: 'Creating your own auto-configuration', km: 'ការបង្កើត auto-configuration ផ្ទាល់ខ្លួន' },
  { href: `${DOCS}/reference/features/kotlin.html`, en: 'Kotlin support', km: 'ការគាំទ្រ Kotlin' },
  { href: `${DOCS}/appendix/application-properties/index.html`, en: 'Common application properties', km: 'Application properties ទូទៅ' },
  { href: 'https://github.com/FasterXML/jackson/blob/main/jackson3/MIGRATING_TO_JACKSON_3.md', en: 'Migrating to Jackson 3', km: 'ការប្តូរទៅ Jackson 3' },
  { href: 'https://docs.spring.io/spring-framework/reference/core/aop.html', en: 'Spring Framework: AOP', km: 'Spring Framework៖ AOP' },
  { href: 'https://docs.spring.io/spring-framework/reference/integration/scheduling.html', en: 'Spring Framework: task execution and scheduling', km: 'Spring Framework៖ task execution និង scheduling' },
  { href: 'https://docs.oracle.com/en/java/javase/25/core/virtual-threads.html', en: 'Java: virtual threads', km: 'Java៖ virtual threads' },
  { href: 'https://logback.qos.ch/manual/configuration.html', en: 'Logback configuration', km: 'ការកំណត់ Logback' },
]

export const coreFeaturesDoc: Doc = {
  id: 'doc-spring-boot-core-features',
  slug: 'spring-boot-core-features',
  title: {
    en: 'Core Features',
    km: 'មុខងារស្នូល',
  },
  categoryId: 'spring-boot',
  body: {
    en: (
      <>
        <p className="doc__lede">
          This page covers the services almost every Spring Boot application
          uses besides its web layer: how <code>SpringApplication</code> starts
          and stops the program, logging, JSON, background tasks and schedules,
          aspects, translated messages and SSL certificates. It ends with how to
          package your own auto-configuration as a starter. Examples build on
          the <code>bookstore</code> application from the{' '}
          <Link to="/docs/spring-boot-getting-started">Getting Started</Link>{' '}
          page, on Spring Boot {SPRING_BOOT_VERSION} and Java 25, and every
          output shown came from running that code.
        </p>

        <div className="doc__note">
          <code>@Async</code>, <code>@Transactional</code>,{' '}
          <code>@Cacheable</code> and your own aspects all work the same way:
          Spring wraps the bean in a proxy, and the extra behaviour runs only
          when a call passes through that proxy. A method that calls another
          method on <code>this</code> skips the proxy, so the annotation does
          nothing and no error appears. Section 4 shows this happening. When an
          annotation seems to be ignored, check this first.
        </div>

        <h2>1. SpringApplication</h2>
        <p>
          <code>SpringApplication</code> is the class that boots your program:
          it prepares the <code>Environment</code>, creates the{' '}
          <code>ApplicationContext</code> (the container that holds your beans),
          starts the web server and calls your startup code. The one-line{' '}
          <code>SpringApplication.run(BookstoreApplication.class, args)</code>{' '}
          is enough for most applications. Create an instance when you need to
          change something before it runs:
        </p>
        <pre>
          <code>{MAIN_CLASS}</code>
        </pre>
        <p>
          Most of these settings are also properties under{' '}
          <code>spring.main.*</code>, and a property wins over the setter. The
          code above turns the banner off, yet passing{' '}
          <code>--spring.main.banner-mode=console</code> brought it back when we
          ran it. Prefer properties, because they can change per environment
          without a rebuild.
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Property</th>
                <th>Default</th>
                <th>What it does</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>spring.main.banner-mode</code></td>
                <td><code>console</code>, or <code>off</code> with structured logging</td>
                <td>Print the banner to the console, to the log, or not at all.</td>
              </tr>
              <tr>
                <td><code>spring.main.lazy-initialization</code></td>
                <td><code>false</code></td>
                <td>Create beans when first needed instead of at startup.</td>
              </tr>
              <tr>
                <td><code>spring.main.log-startup-info</code></td>
                <td><code>true</code></td>
                <td>Log the startup details and the active profiles.</td>
              </tr>
              <tr>
                <td><code>spring.main.web-application-type</code></td>
                <td>Detected from the classpath</td>
                <td>Force <code>servlet</code>, <code>reactive</code> or <code>none</code>.</td>
              </tr>
              <tr>
                <td><code>spring.main.keep-alive</code></td>
                <td><code>false</code></td>
                <td>Keep the JVM running even if every thread is a daemon thread.</td>
              </tr>
              <tr>
                <td><code>spring.main.register-shutdown-hook</code></td>
                <td><code>true</code></td>
                <td>Close the context when the JVM receives a shutdown signal.</td>
              </tr>
              <tr>
                <td><code>spring.main.allow-bean-definition-overriding</code></td>
                <td><code>false</code></td>
                <td>Let a later bean replace an earlier one with the same name.</td>
              </tr>
              <tr>
                <td><code>spring.main.allow-circular-references</code></td>
                <td><code>false</code></td>
                <td>Permit beans that depend on each other in a cycle.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          <code>SpringApplicationBuilder</code> is the fluent alternative. Use
          it when you prefer chained calls or need a parent and child context;
          the exit-code example later in this section uses it.
        </p>

        <h3>Banner</h3>
        <p>
          Put a <code>banner.txt</code> file in{' '}
          <code>src/main/resources</code> to replace the Spring logo, or point{' '}
          <code>spring.banner.location</code> at another file. It can use any{' '}
          <code>Environment</code> key plus{' '}
          <code>{'${application.version}'}</code>,{' '}
          <code>{'${application.formatted-version}'}</code>,{' '}
          <code>{'${application.title}'}</code>,{' '}
          <code>{'${spring-boot.version}'}</code>,{' '}
          <code>{'${spring-boot.formatted-version}'}</code> and colour codes such
          as <code>{'${AnsiColor.GREEN}'}</code>.
        </p>
        <pre>
          <code>{BANNER_TXT}</code>
        </pre>
        <pre>
          <code>{BANNER_OUTPUT}</code>
        </pre>
        <p>
          The <code>formatted-version</code> values include a leading space and
          brackets, so do not add a space before them. The{' '}
          <code>application.*</code> values come from the jar manifest and stay
          empty unless you start from a packaged jar with{' '}
          <code>java -jar</code> or the Boot launcher.
        </p>

        <h3>Lazy initialization</h3>
        <p>
          With <code>spring.main.lazy-initialization=true</code>, beans are
          created on first use. Startup can be shorter, but a broken bean no
          longer stops the application from starting; it fails on the first
          request that needs it, possibly in production, and that first request
          is also slower. Memory problems appear later too. Use it in
          development if it helps, and leave it off in production. To exempt
          one bean, annotate it with <code>@Lazy(false)</code>. On our machine
          the difference for this small application was smaller than the
          variation between runs, so measure your own application before
          relying on it.
        </p>

        <h3>Web application type</h3>
        <p>
          Boot chooses the context from the classpath: Spring MVC present means
          a servlet application; otherwise WebFlux present means a reactive one;
          otherwise no web server starts. If you have both, as when a Spring MVC
          application uses <code>WebClient</code>, Spring MVC wins. Set{' '}
          <code>spring.main.web-application-type=none</code> for command-line
          jobs that have web libraries on the classpath.
        </p>

        <h3>Arguments and startup tasks</h3>
        <p>
          To run code once the application has started, define a bean of type{' '}
          <code>ApplicationRunner</code> or <code>CommandLineRunner</code>. They
          differ only in how they receive arguments:{' '}
          <code>CommandLineRunner</code> gets the raw strings, and{' '}
          <code>ApplicationRunner</code> gets a parsed{' '}
          <code>ApplicationArguments</code> that separates{' '}
          <code>--name=value</code> options from everything else. Use{' '}
          <code>@Order</code> when the sequence matters. You can also inject{' '}
          <code>ApplicationArguments</code> into any bean.
        </p>
        <pre>
          <code>{RUNNERS}</code>
        </pre>
        <pre>
          <code>{RUNNER_OUTPUT}</code>
        </pre>
        <p>
          Use a runner rather than <code>@PostConstruct</code> for startup work.
          At <code>@PostConstruct</code> time other beans may not be ready, and
          the readiness state cannot tell a platform that the application is
          still working. An exception thrown by a runner stops the application,
          which is usually what you want for a failed migration or check.
        </p>
        <p>
          <strong>The port is already open while runners execute.</strong> In
          our run, requests sent as soon as Tomcat started were answered before{' '}
          <code>seedCheck</code> ran. Readiness only becomes{' '}
          <code>ACCEPTING_TRAFFIC</code> after the runners finish, so a load
          balancer that checks the{' '}
          <Link to="/docs/spring-boot-production">readiness probe</Link> behaves
          correctly, but a client that only checks the port does not wait.
        </p>

        <h3>Application events</h3>
        <p>
          <code>SpringApplication</code> publishes events as it runs. Some fire
          before the context exists, so a listener declared as a bean misses
          them. Register early listeners with <code>addListeners</code> as in
          the main class above, or list them in{' '}
          <code>META-INF/spring.factories</code> under the key{' '}
          <code>org.springframework.context.ApplicationListener</code>.
        </p>
        <pre>
          <code>{EVENT_LOGGER}</code>
        </pre>
        <p>This is the real order, with log lines shortened and indented:</p>
        <pre>
          <code>{EVENT_OUTPUT}</code>
        </pre>
        <p>
          <code>ApplicationFailedEvent</code> replaces the rest of the sequence
          if startup throws an exception. Listeners run on the thread that
          publishes the event, so keep them short; long work belongs in a runner
          or an <code>@Async</code> method.
        </p>

        <h3>Availability states</h3>
        <p>
          Boot tracks two states that platforms such as Kubernetes care about.{' '}
          <strong>Liveness</strong> says whether the application can keep
          working; <code>BROKEN</code> means it should be restarted.{' '}
          <strong>Readiness</strong> says whether it should receive traffic;{' '}
          <code>REFUSING_TRAFFIC</code> means send requests elsewhere for now.
          Do not base liveness on external systems: if a shared database goes
          down and every instance reports itself as broken, the platform
          restarts them all and makes the outage worse. The{' '}
          <Link to="/docs/spring-boot-production">Production</Link> page covers
          the health endpoints that expose these states.
        </p>
        <p>React to a change by listening for the event:</p>
        <pre>
          <code>{READINESS_EXPORTER}</code>
        </pre>
        <p>Change the state or read it from your own code:</p>
        <pre>
          <code>{AVAILABILITY_PUBLISH}</code>
        </pre>

        <h3>Exit codes</h3>
        <p>
          Boot registers a JVM shutdown hook that closes the context, so{' '}
          <code>@PreDestroy</code> methods run on a normal exit. For a batch job
          that must report success or failure to its scheduler, define an{' '}
          <code>ExitCodeGenerator</code> and pass the result of{' '}
          <code>SpringApplication.exit</code> to <code>System.exit</code>. An
          exception can also implement <code>ExitCodeGenerator</code>. If there
          are several generators, the first non-zero code is used.
        </p>
        <pre>
          <code>{EXIT_DEMO}</code>
        </pre>
        <p>
          Running this class printed <code>exit code: 42</code> from the shell.
          A server stopped with <code>kill</code> exits with 143 (128 + SIGTERM)
          even after a clean graceful shutdown, so do not treat 143 as a crash.
        </p>

        <h3>Startup tracking</h3>
        <p>
          <code>BufferingApplicationStartup</code>, set in the main class above,
          records each startup step in memory with its duration. With it in
          place, exposing the <code>startup</code> Actuator endpoint (
          <code>management.endpoints.web.exposure.include=startup</code>) returns
          the steps as JSON from <code>POST /actuator/startup</code>, which is
          how you find the slow beans. The alternative,{' '}
          <code>FlightRecorderApplicationStartup</code>, sends the same steps to
          Java Flight Recorder so you can compare them with JVM events.
        </p>

        <h3>Failure analyzers</h3>
        <p>
          When startup fails, a <code>FailureAnalyzer</code> turns the exception
          into a short description and a suggested action. Boot includes many.
          If the port is taken, the real message on {SPRING_BOOT_VERSION} is{' '}
          <code>Web server failed to start. Port 8080 was already in use.</code>{' '}
          You can add your own for errors specific to your application. Extend{' '}
          <code>AbstractFailureAnalyzer</code> with the exception type, then
          register the class in <code>spring.factories</code>, because analyzers
          are needed even when the context failed to start:
        </p>
        <pre>
          <code>{FAILURE_ANALYZER}</code>
        </pre>
        <pre>
          <code>{FAILURE_FACTORIES}</code>
        </pre>
        <pre>
          <code>{FAILURE_OUTPUT}</code>
        </pre>
        <p>
          If no analyzer handles the exception, start with{' '}
          <code>--debug</code> to print the full conditions report.
        </p>

        <h3>Admin MBean</h3>
        <p>
          <code>spring.application.admin.enabled=true</code> registers{' '}
          <code>SpringApplicationAdminMXBean</code> on the platform MBean server
          under the name{' '}
          <code>org.springframework.boot:type=Admin,name=SpringApplication</code>,
          so a process supervisor can ask whether the application is ready or
          tell it to shut down over JMX. It is off by default. A test on the
          sample application confirmed the MBean is registered when the property
          is set.
        </p>

        <h2>2. Logging</h2>
        <p>
          Boot logs through Commons Logging internally and configures whichever
          logging system it finds. The starters bring Logback, plus bridges so
          that libraries using Java Util Logging, Log4j or SLF4J all end up in
          the same output. In your code, use the SLF4J API (
          <code>LoggerFactory.getLogger</code>). You do not need to add any
          logging dependency.
        </p>

        <h3>Reading a log line</h3>
        <pre>
          <code>{LOG_LINE}</code>
        </pre>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Field</th>
                <th>Example</th>
                <th>Notes</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Date and time</td>
                <td><code>2026-11-04T17:31:14.369+07:00</code></td>
                <td>Millisecond precision, sortable. Change with <code>logging.pattern.dateformat</code>.</td>
              </tr>
              <tr>
                <td>Level</td>
                <td><code>INFO</code></td>
                <td><code>ERROR</code>, <code>WARN</code>, <code>INFO</code>, <code>DEBUG</code> or <code>TRACE</code>. Logback has no <code>FATAL</code>; it maps to <code>ERROR</code>.</td>
              </tr>
              <tr>
                <td>Process ID</td>
                <td><code>15764</code></td>
                <td>Useful when several instances write to one place.</td>
              </tr>
              <tr>
                <td>Separator</td>
                <td><code>---</code></td>
                <td>Marks the start of the descriptive fields.</td>
              </tr>
              <tr>
                <td>Application name</td>
                <td><code>[bookstore]</code></td>
                <td>Shown when <code>spring.application.name</code> is set. Hide with <code>logging.include-application-name=false</code>.</td>
              </tr>
              <tr>
                <td>Application group</td>
                <td><code>[shop]</code> (not in this line)</td>
                <td>Shown when <code>spring.application.group</code> is set. Hide with <code>logging.include-application-group=false</code>.</td>
              </tr>
              <tr>
                <td>Thread</td>
                <td><code>[           main]</code></td>
                <td>May be truncated on the console.</td>
              </tr>
              <tr>
                <td>Correlation ID</td>
                <td>Not in this line</td>
                <td>Appears when tracing is enabled; see <Link to="/docs/spring-boot-production">Production</Link>.</td>
              </tr>
              <tr>
                <td>Logger</td>
                <td><code>o.s.boot.tomcat.TomcatWebServer</code></td>
                <td>Usually the source class, with the package abbreviated.</td>
              </tr>
              <tr>
                <td>Message</td>
                <td><code>Tomcat started on port ...</code></td>
                <td>The text after the colon.</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h3>Levels and groups</h3>
        <p>
          The default level is <code>INFO</code>. Set a level per logger with{' '}
          <code>{'logging.level.<logger>=<level>'}</code>, where the level is{' '}
          <code>TRACE</code>, <code>DEBUG</code>, <code>INFO</code>,{' '}
          <code>WARN</code>, <code>ERROR</code>, <code>FATAL</code> or{' '}
          <code>OFF</code>. A group is a name for several loggers. Boot defines{' '}
          <code>web</code> (Spring MVC and HTTP) and <code>sql</code> (
          <code>JdbcTemplate</code> and Hibernate SQL), and you can define more
          with <code>logging.group.*</code>.
        </p>
        <pre>
          <code>{LOG_LEVELS}</code>
        </pre>
        <p>
          <strong>Environment variables cannot target a mixed-case logger.</strong>{' '}
          Relaxed binding lowercases the name, so{' '}
          <code>LOGGING_LEVEL_ORG_SPRINGFRAMEWORK_WEB=debug</code> works for a
          package, but <code>LOGGING_LEVEL_ORG_HIBERNATE_SQL=debug</code> sets{' '}
          <code>org.hibernate.sql</code>, which is not the logger{' '}
          <code>org.hibernate.SQL</code>. We ran it and got no SQL lines at all.
          Use <code>logging.level.sql</code> or{' '}
          <code>SPRING_APPLICATION_JSON</code> instead.
        </p>
        <p>
          <code>--debug</code> (or <code>debug=true</code>) raises a selection of
          core loggers to <code>DEBUG</code> and prints the conditions report,
          which tells you why each auto-configuration did or did not apply. It
          does not set your own classes to <code>DEBUG</code>.{' '}
          <code>--trace</code> does the same at <code>TRACE</code> for a wider
          set of loggers and produces far more output.
        </p>
        <pre>
          <code>{DEBUG_REPORT}</code>
        </pre>

        <h3>Console output</h3>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Property</th>
                <th>Default</th>
                <th>Use</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>logging.pattern.console</code></td>
                <td>Boot&apos;s pattern</td>
                <td>Replace the whole line format.</td>
              </tr>
              <tr>
                <td><code>logging.pattern.level</code></td>
                <td><code>%5p</code></td>
                <td>Add content, such as an MDC value, next to the level while keeping the rest of the format.</td>
              </tr>
              <tr>
                <td><code>logging.pattern.dateformat</code></td>
                <td><code>yyyy-MM-dd&apos;T&apos;HH:mm:ss.SSSXXX</code></td>
                <td>Change the timestamp.</td>
              </tr>
              <tr>
                <td><code>logging.threshold.console</code></td>
                <td><code>TRACE</code></td>
                <td>Drop console messages below a level while the file keeps them.</td>
              </tr>
              <tr>
                <td><code>logging.console.enabled</code></td>
                <td>Enabled</td>
                <td>Set <code>false</code> to turn console logging off.</td>
              </tr>
              <tr>
                <td><code>spring.output.ansi.enabled</code></td>
                <td><code>detect</code></td>
                <td>Force colours with <code>always</code>, or remove them with <code>never</code>.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <pre>
          <code>{LOG_PATTERN_OUTPUT}</code>
        </pre>

        <h3>Files and rotation</h3>
        <p>
          By default Boot writes only to the console, which is the right choice
          in containers, where the platform collects standard output. To write a
          file as well, set one of these. If you set both,{' '}
          <code>logging.file.path</code> is ignored.
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Property</th>
                <th>Example</th>
                <th>Result</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>logging.file.name</code></td>
                <td><code>logs/bookstore.log</code></td>
                <td>Writes exactly that file, relative to the working directory unless absolute. Missing directories are created.</td>
              </tr>
              <tr>
                <td><code>logging.file.path</code></td>
                <td><code>mylog</code></td>
                <td>Writes <code>spring.log</code> in that directory.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <pre>
          <code>{LOG_FILE_PROPS}</code>
        </pre>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Logback rotation property</th>
                <th>Default</th>
                <th>Meaning</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>logging.logback.rollingpolicy.max-file-size</code></td>
                <td><code>10MB</code></td>
                <td>Archive the file when it reaches this size.</td>
              </tr>
              <tr>
                <td><code>logging.logback.rollingpolicy.max-history</code></td>
                <td><code>7</code></td>
                <td>Number of archive files to keep.</td>
              </tr>
              <tr>
                <td><code>logging.logback.rollingpolicy.total-size-cap</code></td>
                <td><code>0B</code></td>
                <td>Delete old archives above this total. Zero means no cap, so set one on small disks.</td>
              </tr>
              <tr>
                <td><code>logging.logback.rollingpolicy.clean-history-on-start</code></td>
                <td><code>false</code></td>
                <td>Clean up archives when the application starts.</td>
              </tr>
              <tr>
                <td><code>logging.logback.rollingpolicy.file-name-pattern</code></td>
                <td><code>{'${LOG_FILE}.%d{yyyy-MM-dd}.%i.gz'}</code></td>
                <td>Archive file names.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          Log4j2 has matching properties under{' '}
          <code>logging.log4j2.rollingpolicy.*</code>, plus{' '}
          <code>strategy</code>, <code>cron</code>, <code>time-interval</code>{' '}
          and <code>time-modulate</code>. To print logs to the file only, either
          set <code>logging.console.enabled=false</code> or use a custom
          configuration that includes <code>file-appender.xml</code> and not{' '}
          <code>console-appender.xml</code>.
        </p>

        <h3>Structured logging</h3>
        <p>
          Structured logging writes each event as one JSON object, so a log
          system can search by field rather than parse text. Use it when logs go
          to Elasticsearch, Graylog, Loki or a similar system. Set{' '}
          <code>logging.structured.format.console</code> or{' '}
          <code>logging.structured.format.file</code> to <code>ecs</code>,{' '}
          <code>gelf</code> or <code>logstash</code>. Fields in the MDC (a
          per-thread map that is attached to log events) and values added with
          the SLF4J fluent API are included automatically:
        </p>
        <pre>
          <code>{LOG_FIELDS_CODE}</code>
        </pre>
        <pre>
          <code>{STRUCTURED_OUTPUT}</code>
        </pre>
        <p>
          <code>requestSource</code> came from the MDC and <code>bookId</code>{' '}
          from <code>addKeyValue</code>. Always remove what you put in the MDC:
          request threads are reused, and a leftover value appears on later,
          unrelated requests. Choose the format your log system expects, and use{' '}
          <code>ecs</code> if you have no preference.
        </p>
        <p>
          Change the output with properties. <code>exclude</code> and{' '}
          <code>include</code> filter paths, <code>rename</code> renames members
          and <code>add</code> adds fixed ones:
        </p>
        <pre>
          <code>{STRUCTURED_CUSTOM}</code>
        </pre>
        <pre>
          <code>{STRUCTURED_CUSTOM_OUTPUT}</code>
        </pre>
        <p>
          Stack traces can be expensive to store. Tune them with{' '}
          <code>logging.structured.json.stacktrace.root</code>,{' '}
          <code>max-length</code>, <code>max-throwable-depth</code>,{' '}
          <code>include-common-frames</code> and <code>include-hashes</code>{' '}
          under the same prefix. For a completely different format, implement{' '}
          <code>StructuredLogFormatter</code> and set the format property to its
          full class name. The output does not have to be JSON:
        </p>
        <pre>
          <code>{CUSTOM_FORMAT}</code>
        </pre>
        <pre>
          <code>{CUSTOM_FORMAT_OUTPUT}</code>
        </pre>

        <h3>Custom configuration files</h3>
        <p>
          Properties cover most needs. For several appenders or per-logger
          routing, add a configuration file at the root of the classpath, or
          point <code>logging.config</code> at one.
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Logging system</th>
                <th>Files, in order of preference</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Logback</td>
                <td><code>logback-spring.xml</code>, <code>logback-spring.groovy</code>, <code>logback.xml</code>, <code>logback.groovy</code></td>
              </tr>
              <tr>
                <td>Log4j2</td>
                <td><code>log4j2-spring.xml</code>, <code>log4j2.xml</code></td>
              </tr>
              <tr>
                <td>Java Util Logging</td>
                <td><code>logging.properties</code>; avoid it with executable jars because of classloading problems</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          Use the <code>-spring</code> name. A plain <code>logback.xml</code>{' '}
          loads too early for Boot to control it, and Boot&apos;s extensions do not
          work inside it. Those extensions are <code>springProfile</code>, which
          includes a section only for certain profiles, and{' '}
          <code>springProperty</code>, which reads a value from the{' '}
          <code>Environment</code>:
        </p>
        <pre>
          <code>{LOGBACK_SPRING}</code>
        </pre>
        <p>
          With no active profile, our <code>com.example.bookstore</code> logger
          ran at <code>DEBUG</code> and logged <code>Book created: Dune</code>.
          With <code>--spring.profiles.active=prod</code>, the same request
          logged nothing from that package. A custom file replaces Boot&apos;s
          defaults, so keep the two <code>include</code> lines; they bring back
          Boot&apos;s pattern and console appender. If you also want structured
          logging, include <code>structured-console-appender.xml</code> instead
          of <code>console-appender.xml</code>.
        </p>
        <p>
          Because logging starts before the context, a{' '}
          <code>@PropertySource</code> cannot affect it. Only system properties
          can choose or disable the logging system, for example{' '}
          <code>-Dorg.springframework.boot.logging.LoggingSystem=none</code>.
        </p>

        <h3>Switching to Log4j2</h3>
        <p>
          Exclude the logging starter and add the Log4j2 one. Use it only if you
          have a reason, such as an existing Log4j2 configuration; Logback is the
          default and works well.
        </p>
        <pre>
          <code>{LOG4J2_POM}</code>
        </pre>
        <p>With Gradle, use a module replacement:</p>
        <pre>
          <code>{LOG4J2_GRADLE}</code>
        </pre>
        <pre>
          <code>{LOG4J2_OUTPUT}</code>
        </pre>
        <p>
          The application started with a very similar line format, with logger
          names abbreviated a little differently, and structured logging worked
          too. The <code>logback-spring.xml</code> extensions have equivalents,{' '}
          <code>SpringProfile</code> and <code>{'${spring:...}'}</code> lookups,
          in <code>log4j2-spring.xml</code>. Do not add{' '}
          <code>log4j-spring-boot</code> to the build; Boot&apos;s own support
          replaces it. A class implementing{' '}
          <code>{'StructuredLogFormatter<ILoggingEvent>'}</code> is tied to
          Logback; Log4j2 needs <code>{'StructuredLogFormatter<LogEvent>'}</code>.
        </p>

        <h2>3. JSON</h2>
        <p>
          Spring Boot 4 uses Jackson 3 by default. It arrives with{' '}
          <code>spring-boot-starter-webmvc</code>, or on its own through{' '}
          <code>spring-boot-starter-jackson</code>, and Boot creates a{' '}
          <code>JsonMapper</code> bean. This is the area where older tutorials
          fail most often, because the names changed:
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Item</th>
                <th>Jackson 2</th>
                <th>Jackson 3</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Packages</td>
                <td><code>com.fasterxml.jackson.databind</code>, <code>com.fasterxml.jackson.core</code></td>
                <td><code>tools.jackson.databind</code>, <code>tools.jackson.core</code></td>
              </tr>
              <tr>
                <td>Annotations</td>
                <td><code>com.fasterxml.jackson.annotation</code></td>
                <td>The same package, unchanged</td>
              </tr>
              <tr>
                <td>Main class</td>
                <td><code>ObjectMapper</code></td>
                <td><code>JsonMapper</code></td>
              </tr>
              <tr>
                <td>Custom serializer base</td>
                <td><code>JsonSerializer</code></td>
                <td><code>ValueSerializer</code></td>
              </tr>
              <tr>
                <td>Exceptions</td>
                <td>Checked <code>JsonProcessingException</code></td>
                <td>Unchecked <code>JacksonException</code></td>
              </tr>
              <tr>
                <td>Boot annotations</td>
                <td><code>@JsonComponent</code>, <code>@JsonMixin</code></td>
                <td><code>@JacksonComponent</code>, <code>@JacksonMixin</code></td>
              </tr>
              <tr>
                <td>Boot customizer</td>
                <td><code>Jackson2ObjectMapperBuilderCustomizer</code></td>
                <td><code>JsonMapperBuilderCustomizer</code></td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>Inject and call the mapper like any bean:</p>
        <pre>
          <code>{JSON_MANUAL}</code>
        </pre>

        <h3>Default output</h3>
        <pre>
          <code>{JSON_SAMPLE}</code>
        </pre>
        <pre>
          <code>{JSON_OUTPUTS}</code>
        </pre>
        <p>
          Three defaults are visible here. Dates are ISO-8601 strings (
          <code>WRITE_DATES_AS_TIMESTAMPS</code> is off). Null values are
          included. Properties that are constructor parameters come first, in
          declared order, and all others are sorted alphabetically (
          <code>SORT_CREATOR_PROPERTIES_FIRST</code> and{' '}
          <code>SORT_PROPERTIES_ALPHABETICALLY</code> are on), which is why a{' '}
          <code>ProblemDetail</code> starts with <code>detail</code>. That
          sorting differs from Jackson 2, so a client or test that compares JSON
          text will notice when you upgrade; compare parsed values instead.
        </p>

        <h3>Configuring with properties</h3>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Property</th>
                <th>Values</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>spring.jackson.default-property-inclusion</code></td>
                <td><code>always</code>, <code>non_null</code>, <code>non_absent</code>, <code>non_default</code>, <code>non_empty</code></td>
              </tr>
              <tr>
                <td><code>spring.jackson.property-naming-strategy</code></td>
                <td>A strategy name such as <code>SNAKE_CASE</code></td>
              </tr>
              <tr>
                <td><code>{'spring.jackson.serialization.<feature>'}</code></td>
                <td><code>SerializationFeature</code> constants, <code>true</code> or <code>false</code></td>
              </tr>
              <tr>
                <td><code>{'spring.jackson.deserialization.<feature>'}</code></td>
                <td><code>DeserializationFeature</code> constants</td>
              </tr>
              <tr>
                <td><code>{'spring.jackson.mapper.<feature>'}</code></td>
                <td><code>MapperFeature</code> constants</td>
              </tr>
              <tr>
                <td><code>{'spring.jackson.datatype.datetime.<feature>'}</code></td>
                <td><code>DateTimeFeature</code> constants</td>
              </tr>
              <tr>
                <td><code>{'spring.jackson.datatype.enum.<feature>'}</code></td>
                <td><code>EnumFeature</code> constants</td>
              </tr>
              <tr>
                <td><code>{'spring.jackson.json.read.<feature>'}</code>, <code>{'spring.jackson.json.write.<feature>'}</code></td>
                <td><code>JsonReadFeature</code> and <code>JsonWriteFeature</code> constants</td>
              </tr>
              <tr>
                <td><code>spring.jackson.date-format</code>, <code>spring.jackson.time-zone</code>, <code>spring.jackson.locale</code></td>
                <td>Pattern, zone and locale. <code>date-format</code> did not change our <code>Instant</code> when set to <code>yyyy-MM-dd</code>; to change <code>java.time</code> output use the <code>datetime</code> features.</td>
              </tr>
              <tr>
                <td><code>spring.jackson.use-jackson2-defaults</code></td>
                <td><code>true</code> uses settings close to those Boot used with Jackson 2</td>
              </tr>
              <tr>
                <td><code>spring.jackson.find-and-add-modules</code></td>
                <td>Default <code>true</code>; finds modules through <code>ServiceLoader</code></td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>Real outputs from <code>/json/sample</code> and <code>/books/99</code>:</p>
        <pre>
          <code>{JACKSON_PROPS_OUTPUT}</code>
        </pre>
        <p>
          <code>use-jackson2-defaults</code> is useful during a migration,
          because it restores the old property order. Plan to remove it and
          accept the new defaults.
        </p>

        <h3>Customizing in code</h3>
        <p>
          When no property exists, define a{' '}
          <code>JsonMapperBuilderCustomizer</code>. It adds to Boot&apos;s
          configuration rather than replacing it, and it applies to every mapper
          built from the auto-configured builder. Beans of type{' '}
          <code>JacksonModule</code> are registered the same way.
        </p>
        <pre>
          <code>{JSON_CUSTOMIZER}</code>
        </pre>
        <pre>
          <code>{JSON_CUSTOMIZER_OUTPUT}</code>
        </pre>
        <p>
          Avoid defining your own <code>JsonMapper</code> or{' '}
          <code>JsonMapper.Builder</code> bean unless you want full control:
          doing so switches off all of Boot&apos;s Jackson configuration, including
          every <code>spring.jackson.*</code> property. If you do replace it, mark
          the bean <code>@Primary</code>.
        </p>

        <h3>Custom serializers and mixins</h3>
        <p>
          <code>@JacksonComponent</code> registers a{' '}
          <code>ValueSerializer</code>, <code>ValueDeserializer</code> or{' '}
          <code>KeyDeserializer</code> as a bean, on the class itself or on
          nested classes. It is a <code>@Component</code>, so normal component
          scanning applies and you can inject other beans.{' '}
          <code>ObjectValueSerializer</code> and{' '}
          <code>ObjectValueDeserializer</code> are optional base classes for
          values written as JSON objects.
        </p>
        <pre>
          <code>{JACKSON_COMPONENT}</code>
        </pre>
        <pre>
          <code>{JACKSON_COMPONENT_OUTPUT}</code>
        </pre>
        <p>
          A mixin adds Jackson annotations to a class you cannot edit, such as
          one from a library. Boot finds <code>@JacksonMixin</code> classes in
          your application&apos;s packages. Here <code>SupplierRecord</code> has{' '}
          <code>getName</code> and <code>getInternalCode</code>, and the mixin
          hides the second:
        </p>
        <pre>
          <code>{JACKSON_MIXIN}</code>
        </pre>
        <pre>
          <code>{JACKSON_MIXIN_OUTPUT}</code>
        </pre>

        <h3>Jackson 2, Gson, JSON-B and Kotlin Serialization</h3>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Library</th>
                <th>Dependency</th>
                <th>Bean</th>
                <th>Configure with</th>
                <th>Use it when</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Jackson 2 (deprecated)</td>
                <td><code>spring-boot-jackson2</code></td>
                <td><code>ObjectMapper</code></td>
                <td><code>spring.jackson2.*</code>, <code>Jackson2ObjectMapperBuilderCustomizer</code></td>
                <td>Only as a temporary bridge while migrating; it will be removed in a later 4.x release.</td>
              </tr>
              <tr>
                <td>Gson</td>
                <td><code>spring-boot-starter-gson</code></td>
                <td><code>Gson</code></td>
                <td><code>spring.gson.*</code>, <code>GsonBuilderCustomizer</code></td>
                <td>An existing code base depends on it.</td>
              </tr>
              <tr>
                <td>JSON-B</td>
                <td><code>spring-boot-starter-jsonb</code></td>
                <td><code>Jsonb</code></td>
                <td>The Jakarta JSON-B API</td>
                <td>You must follow the Jakarta standard. Eclipse Yasson is the preferred implementation.</td>
              </tr>
              <tr>
                <td>Kotlin Serialization</td>
                <td><code>spring-boot-starter-kotlinx-serialization-json</code></td>
                <td><code>Json</code></td>
                <td><code>spring.kotlinx.serialization.json.*</code></td>
                <td>A Kotlin project that uses <code>@Serializable</code> classes. Not executed for this page.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          Adding one of these does not switch the web layer to it. Jackson 3
          remains the mapper for HTTP until you set{' '}
          <code>spring.http.converters.preferred-json-mapper</code> for Spring MVC
          and blocking clients, or{' '}
          <code>spring.http.codecs.preferred-json-mapper</code> for WebFlux and
          reactive clients. We added <code>spring-boot-jackson2</code> and the Gson
          and JSON-B starters together, then tried each value on Spring MVC:
        </p>
        <pre>
          <code>{JACKSON2_DEPENDENCY}</code>
        </pre>
        <pre>
          <code>{JSON_ENGINES_OUTPUT}</code>
        </pre>
        <p>
          Read these carefully before switching. Gson could not write{' '}
          <code>java.time.Instant</code> without an adapter, so the endpoint
          returned a 500, and it dropped <code>title</code> from the{' '}
          <code>ProblemDetail</code>. JSON-B omitted the null field and sorted
          everything. The same object produces different JSON under each library,
          which breaks clients. Stay on Jackson 3 unless you have a reason not to.
        </p>

        <h2>4. Task execution and scheduling</h2>
        <p>
          Boot auto-configures an <code>AsyncTaskExecutor</code> bean named{' '}
          <code>applicationTaskExecutor</code> for background work, and a
          scheduler for repeating jobs. Neither does anything for your own code
          until you turn on the matching Spring feature:
        </p>
        <pre>
          <code>{ASYNC_CONFIG}</code>
        </pre>

        <h3>Running work in the background with @Async</h3>
        <p>
          An <code>@Async</code> method returns to the caller immediately and
          runs on a pool thread. Return <code>CompletableFuture</code> so the
          caller can get the result or the failure. A <code>void</code> method
          has no way to report an exception to its caller; by default the
          exception is only logged.
        </p>
        <pre>
          <code>{ASYNC_SERVICE}</code>
        </pre>
        <p>
          A controller called each method and reported which thread did the
          work:
        </p>
        <pre>
          <code>{ASYNC_OUTPUT}</code>
        </pre>
        <p>
          <code>async</code> ran on the pool thread <code>task-1</code>.{' '}
          <code>selfInvoked</code> ran on the request thread, because{' '}
          <code>buildReportViaThis</code> calls <code>buildReport</code> on{' '}
          <code>this</code> and so skips the proxy. There is no warning. To fix
          it, move the <code>@Async</code> method into a different bean and
          inject that bean. Two related limits: the method must be callable
          through the proxy, so do not make it <code>private</code> or{' '}
          <code>final</code>; and work on another thread does not join the
          caller&apos;s <code>@Transactional</code> transaction.
        </p>

        <h3>Pool settings</h3>
        <pre>
          <code>{TASK_POOL_PROPS}</code>
        </pre>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Property</th>
                <th>Default</th>
                <th>Notes</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>spring.task.execution.pool.core-size</code></td>
                <td><code>8</code></td>
                <td>Threads kept for normal load. Idle core threads time out by default (<code>allow-core-thread-timeout</code> is <code>true</code>).</td>
              </tr>
              <tr>
                <td><code>spring.task.execution.pool.queue-capacity</code></td>
                <td>Unbounded</td>
                <td>Tasks wait here when all core threads are busy.</td>
              </tr>
              <tr>
                <td><code>spring.task.execution.pool.max-size</code></td>
                <td>Unlimited</td>
                <td>Extra threads start only when the queue is full, so this is ignored while the queue is unbounded.</td>
              </tr>
              <tr>
                <td><code>spring.task.execution.pool.keep-alive</code></td>
                <td><code>60s</code></td>
                <td>How long an idle thread lives.</td>
              </tr>
              <tr>
                <td><code>spring.task.execution.thread-name-prefix</code></td>
                <td><code>task-</code></td>
                <td>Appears in logs and thread dumps.</td>
              </tr>
              <tr>
                <td><code>spring.task.execution.shutdown.await-termination</code></td>
                <td><code>false</code></td>
                <td>Wait for running tasks at shutdown, up to <code>await-termination-period</code>. Off by default, so tasks can be cut off.</td>
              </tr>
              <tr>
                <td><code>spring.task.execution.mode</code></td>
                <td><code>auto</code></td>
                <td><code>force</code> creates the executor even when you have defined your own <code>Executor</code> bean.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          <strong>The default queue is a real risk under load.</strong> With an
          unbounded queue, the pool never grows past 8 threads and tasks pile up
          in memory until the heap runs out. If tasks can arrive faster than they
          finish, set <code>queue-capacity</code> and <code>max-size</code>. Once
          both are full, new tasks are rejected with an exception, so decide what
          the caller should do then.
        </p>

        <h3>A separate executor for one kind of work</h3>
        <p>
          Use a separate pool when one slow kind of task must not hold up others,
          such as email delivery. A plain <code>Executor</code> bean would make
          the auto-configured one back off, which affects Spring MVC async
          requests and more. Declare the bean with{' '}
          <code>defaultCandidate = false</code> so that both exist, and use the{' '}
          <code>ThreadPoolTaskExecutorBuilder</code> that Boot provides so your
          pool starts from the same settings.
        </p>
        <pre>
          <code>{OWN_EXECUTOR}</code>
        </pre>
        <pre>
          <code>{OWN_EXECUTOR_USE}</code>
        </pre>
        <p>
          The output in the previous section shows <code>namedExecutor</code>{' '}
          running on <code>email-1</code>. If you want to replace the shared
          executor instead, define a bean named{' '}
          <code>applicationTaskExecutor</code>; Spring MVC, WebFlux and Spring for
          GraphQL look for that name. Boot also provides{' '}
          <code>SimpleAsyncTaskExecutorBuilder</code>,{' '}
          <code>ThreadPoolTaskSchedulerBuilder</code> and{' '}
          <code>SimpleAsyncTaskSchedulerBuilder</code>.
        </p>

        <h3>Repeating jobs with @Scheduled</h3>
        <pre>
          <code>{SCHEDULED}</code>
        </pre>
        <pre>
          <code>{SCHEDULED_OUTPUT}</code>
        </pre>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Attribute</th>
                <th>Meaning</th>
                <th>Choose it when</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>fixedDelay</code>, <code>fixedDelayString</code></td>
                <td>Waits this long after the previous run ends.</td>
                <td>Runs must never overlap or crowd each other. This is the safest default.</td>
              </tr>
              <tr>
                <td><code>fixedRate</code>, <code>fixedRateString</code></td>
                <td>Starts at this interval, measured from the previous start.</td>
                <td>You need a steady rate and each run is much shorter than the interval.</td>
              </tr>
              <tr>
                <td><code>cron</code>, <code>zone</code></td>
                <td>Six fields: second, minute, hour, day, month, weekday.</td>
                <td>The job belongs at a clock time. Set <code>zone</code>, or it follows the server&apos;s time zone.</td>
              </tr>
              <tr>
                <td><code>initialDelay</code>, <code>initialDelayString</code></td>
                <td>Waits before the first run.</td>
                <td>The job should not start during startup.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          The <code>String</code> forms accept placeholders and values such as{' '}
          <code>30s</code>, so the schedule can come from configuration.
        </p>
        <p>
          <strong>
            The scheduler has one thread by default
          </strong>{' '}
          (<code>spring.task.scheduling.pool.size=1</code>). A slow job delays
          every other job in the application. Raise the size if jobs can overlap,
          or have long jobs hand their work to an <code>@Async</code> method.
          Thread names use <code>spring.task.scheduling.thread-name-prefix</code>,
          default <code>scheduling-</code>.
        </p>
        <p>
          <strong>Every instance runs every job.</strong> With three copies of the
          application, the nightly report runs three times. Spring has no built-in
          coordination between instances. Use an external lock, a platform job such
          as a Kubernetes CronJob, or{' '}
          <Link to="/docs/spring-boot-integration">Quartz</Link> with a shared
          database.
        </p>

        <h3>Virtual threads</h3>
        <p>
          A virtual thread is a lightweight thread managed by the JVM. It releases
          its carrier thread while it waits on I/O, so a blocking call costs very
          little. Set <code>spring.threads.virtual.enabled=true</code> on Java 21
          or later; Boot strongly recommends Java 24 or later, which removed most
          of the cases where a virtual thread blocks its carrier. Tomcat, the
          auto-configured executor and the scheduler then use virtual threads:
        </p>
        <pre>
          <code>{VIRTUAL_OUTPUT}</code>
        </pre>
        <p>
          The pool you built yourself, <code>email-1</code>, stayed on a platform
          thread, because <code>ThreadPoolTaskExecutorBuilder</code> always builds a
          real pool. Use <code>SimpleAsyncTaskExecutorBuilder</code> if you want
          your own executor to follow the setting. Pool properties such as{' '}
          <code>pool.max-size</code> and <code>server.tomcat.threads.max</code> stop
          having any effect, so nothing limits concurrency any more. Protect
          scarce resources yourself: the connection pool still has a fixed size, and{' '}
          <code>spring.task.execution.simple.concurrency-limit</code> caps tasks.
        </p>
        <p>
          <strong>Virtual threads are daemon threads, and that can end your
          program.</strong> We started the sample with no web server:
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Arguments</th>
                <th>Result</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>--spring.main.web-application-type=none</code></td>
                <td>Keeps running, because the platform scheduler thread holds the JVM open.</td>
              </tr>
              <tr>
                <td>Same, plus <code>--spring.threads.virtual.enabled=true</code></td>
                <td>Exits at once with code 0, and no scheduled job ever runs.</td>
              </tr>
              <tr>
                <td>Same, plus <code>--spring.main.keep-alive=true</code></td>
                <td>Keeps running, and the scheduled job runs.</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2>5. Aspect-oriented programming</h2>
        <p>
          An aspect is code that runs around many methods without those methods
          mentioning it, such as timing, auditing or permission checks. Add{' '}
          <code>spring-boot-starter-aspectj</code>; it brings the AspectJ
          annotations and weaver library, and Boot turns on proxy support, so{' '}
          <code>@EnableAspectJAutoProxy</code> is not needed. In Spring Boot 4 this
          starter replaces <code>spring-boot-starter-aop</code>.
        </p>
        <pre>
          <code>{ASPECT_POM}</code>
        </pre>
        <pre>
          <code>{ASPECT}</code>
        </pre>
        <pre>
          <code>{ASPECT_OUTPUT}</code>
        </pre>
        <p>
          The string in <code>@Around</code> is a pointcut, which selects the
          methods to wrap. Here it selects methods in{' '}
          <code>@RestController</code> classes under the application&apos;s package.
          Keep pointcuts narrow: a broad one adds overhead to many calls and can
          wrap beans you did not intend. Always call <code>proceed()</code> in an{' '}
          <code>@Around</code> advice, or the real method never runs.
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Property</th>
                <th>Default</th>
                <th>Meaning</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>spring.aop.auto</code></td>
                <td><code>true</code></td>
                <td>Enable proxy support for aspects.</td>
              </tr>
              <tr>
                <td><code>spring.aop.proxy-target-class</code></td>
                <td><code>true</code></td>
                <td>Create subclass (CGLIB) proxies. Set <code>false</code> to use JDK interface proxies.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          Aspects applied this way have the same limits as <code>@Async</code>. They
          apply only to Spring beans, not to objects you create with{' '}
          <code>new</code>. They miss calls on <code>this</code>. Subclass proxies
          cannot override <code>final</code> methods or extend <code>final</code>{' '}
          classes. Before writing an aspect, check whether a{' '}
          <Link to="/docs/spring-boot-web">filter or interceptor</Link> fits: for
          anything about HTTP requests, those are simpler and they see the whole
          request. Compile-time or load-time weaving removes these limits, but
          needs extra build or JVM setup and is rarely worth it.
        </p>

        <h2>6. Internationalization</h2>
        <p>
          Boot creates a <code>MessageSource</code> bean, which looks up text by key
          and language, as soon as it finds <code>messages.properties</code> at the
          root of the classpath. The file without a language suffix is required. If
          you only provide <code>messages_km.properties</code>, no{' '}
          <code>MessageSource</code> is auto-configured.
        </p>
        <pre>
          <code>{MESSAGES_FILES}</code>
        </pre>
        <pre>
          <code>{GREETING_CONTROLLER}</code>
        </pre>
        <pre>
          <code>{GREETING_OUTPUT}</code>
        </pre>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Property</th>
                <th>Default</th>
                <th>Meaning</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>spring.messages.basename</code></td>
                <td><code>messages</code></td>
                <td>Comma-separated bundle names, such as <code>messages,config.i18n.errors</code>.</td>
              </tr>
              <tr>
                <td><code>spring.messages.encoding</code></td>
                <td><code>UTF-8</code></td>
                <td>Khmer text can be written directly in the file.</td>
              </tr>
              <tr>
                <td><code>spring.messages.fallback-to-system-locale</code></td>
                <td><code>true</code></td>
                <td>What to try when a language has no file.</td>
              </tr>
              <tr>
                <td><code>spring.messages.cache-duration</code></td>
                <td>Cached forever</td>
                <td>Set a duration to reload files during development.</td>
              </tr>
              <tr>
                <td><code>spring.messages.use-code-as-default-message</code></td>
                <td><code>false</code></td>
                <td>Return the key rather than throw when a message is missing.</td>
              </tr>
              <tr>
                <td><code>spring.messages.common-messages</code></td>
                <td>None</td>
                <td>Property files with messages shared by every language.</td>
              </tr>
              <tr>
                <td><code>spring.web.locale-resolver</code></td>
                <td><code>accept-header</code></td>
                <td>Use the <code>Accept-Language</code> header, or <code>fixed</code> to always use <code>spring.web.locale</code>.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          <strong>Set <code>spring.messages.fallback-to-system-locale=false</code> on
          servers.</strong> With the default, a language you have no file for falls
          back to the language of the machine, not to your default file, so the same
          request gets different text depending on the server:
        </p>
        <pre>
          <code>{FALLBACK_OUTPUT}</code>
        </pre>
        <p>
          Validation messages use the same files. Put the key in braces, and Boot
          connects the validator to the <code>MessageSource</code>. A test confirmed
          that with the <code>km</code> locale, a blank title produces{' '}
          <code>ត្រូវការចំណងជើង</code>:
        </p>
        <pre>
          <code>{VALIDATION_MESSAGE}</code>
        </pre>

        <h2>7. SSL bundles</h2>
        <p>
          An SSL bundle is a named set of certificates and keys that you define once
          in properties and then refer to by name. The web server,{' '}
          <Link to="/docs/spring-boot-integration">HTTP clients</Link>, database
          drivers and message brokers can all use the same definition, so you no
          longer configure trust material separately for each. A key store holds your
          own certificate and private key, which a server presents. A trust store
          holds the certificates you trust, which a client uses to check a server.
        </p>

        <h3>Java KeyStore bundles</h3>
        <p>
          Use the <code>spring.ssl.bundle.jks</code> prefix for JKS or PKCS12 files.
          Create a self-signed key store for development with <code>keytool</code>,
          which comes with the JDK:
        </p>
        <pre>
          <code>{KEYTOOL}</code>
        </pre>
        <pre>
          <code>{SSL_JKS}</code>
        </pre>
        <pre>
          <code>{SSL_JKS_OUTPUT}</code>
        </pre>
        <p>
          The application now accepts only HTTPS on that port; plain HTTP got a 400.
          Do not leave a real password in a properties file. Supply it from an
          environment variable or a secret store, as the{' '}
          <Link to="/docs/spring-boot-configuration">Configuration</Link> page
          describes. A client that only needs to trust a server sets{' '}
          <code>{'spring.ssl.bundle.jks.<name>.truststore.location'}</code> and{' '}
          <code>{'spring.ssl.bundle.jks.<name>.truststore.password'}</code> instead.
          Bundle names are always lowercased when set through environment variables.
        </p>

        <h3>PEM bundles and reloading</h3>
        <p>
          Use the <code>spring.ssl.bundle.pem</code> prefix for PEM certificate and
          key files, the format that Let&apos;s Encrypt and most tools produce. Keys
          should be in PKCS#8 format, starting with{' '}
          <code>-----BEGIN PRIVATE KEY-----</code>. Values can be a location, a{' '}
          <code>base64:</code> value, or the PEM text itself.
        </p>
        <p>
          With <code>reload-on-update=true</code>, a file watcher replaces the
          certificate when the files change, with no restart. It waits for a quiet
          period after the last change so it does not read half-written files; the
          default is <code>10s</code>, and the example shortens it for the test. The
          locations must be <code>file:</code> paths.
        </p>
        <pre>
          <code>{SSL_PEM}</code>
        </pre>
        <p>We replaced both files while the server ran and asked it for its certificate:</p>
        <pre>
          <code>{SSL_RELOAD_OUTPUT}</code>
        </pre>
        <p>
          Reloading works only where the consumer supports it. The documentation names
          the Tomcat and Netty web servers. Certificates that Certbot renews work the
          same way, because the watcher follows the symbolic links in{' '}
          <code>/etc/letsencrypt/live</code>. Boot does not request or renew
          certificates itself.
        </p>

        <h3>Using a bundle in your own code</h3>
        <p>
          Inject <code>SslBundles</code> and fetch a bundle by name.{' '}
          <code>createSslContext()</code> gives a ready <code>SSLContext</code>,{' '}
          <code>getStores()</code> and <code>getManagers()</code> give the lower-level
          objects, and <code>addBundleUpdateHandler</code> tells you when it reloads.
        </p>
        <pre>
          <code>{SSL_PROBE}</code>
        </pre>
        <p>
          A wrong name fails at startup with{' '}
          <code>NoSuchSslBundleException: SSL bundle name &apos;nosuch&apos; cannot be found</code>.
          Applying a bundle to a server has more options on the{' '}
          <Link to="/docs/spring-boot-web">Web</Link> page.
        </p>

        <h2>8. Writing your own auto-configuration and starter</h2>
        <p>
          Write one when several applications in your organisation need the same
          beans set up the same way, such as a shared client for an internal service.
          Inside a single application, ordinary <code>@Configuration</code> is simpler.
          The example below is a small multi-module project that we built and ran.
        </p>
        <pre>
          <code>{STARTER_LAYOUT}</code>
        </pre>

        <h3>The auto-configuration class</h3>
        <pre>
          <code>{AUTO_CONFIG}</code>
        </pre>
        <pre>
          <code>{AUTO_CONFIG_PROPS}</code>
        </pre>
        <p>
          Boot does not find this class by scanning. List it in the imports file, one
          class per line; <code>#</code> starts a comment:
        </p>
        <pre>
          <code>{AUTO_CONFIG_IMPORTS}</code>
        </pre>
        <p>Rules that keep an auto-configuration well behaved:</p>
        <ul>
          <li>
            Load it only through the imports file. Keep it in its own package so that
            no application&apos;s component scan picks it up, and do not put{' '}
            <code>@ComponentScan</code> on it. Use <code>@Import</code> to bring in
            other classes.
          </li>
          <li>
            Put <code>@ConditionalOnMissingBean</code> on each bean, so an application
            can replace it by defining its own.
          </li>
          <li>
            Return the most specific type from each <code>@Bean</code> method, because
            bean conditions can only see the type in the method signature.
          </li>
          <li>
            To control order against other auto-configurations, use the{' '}
            <code>before</code> and <code>after</code> attributes of{' '}
            <code>@AutoConfiguration</code>, or <code>@AutoConfigureOrder</code>. Order
            affects when beans are defined, not when they are created.
          </li>
          <li>
            If you move a class, add an{' '}
            <code>META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.replacements</code>{' '}
            file that maps the old name to the new one.
          </li>
        </ul>

        <h3>Condition annotations</h3>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Annotation</th>
                <th>Applies when</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>@ConditionalOnClass</code>, <code>@ConditionalOnMissingClass</code></td>
                <td>A class is or is not on the classpath. On a <code>@Bean</code> method whose return type may be missing, move the condition to a nested <code>@Configuration</code> class.</td>
              </tr>
              <tr>
                <td><code>@ConditionalOnBean</code>, <code>@ConditionalOnMissingBean</code></td>
                <td>A bean exists or does not. Use these only on auto-configuration classes, which load after user beans; elsewhere the result depends on load order.</td>
              </tr>
              <tr>
                <td><code>@ConditionalOnProperty</code>, <code>@ConditionalOnBooleanProperty</code></td>
                <td>A property has a value. <code>matchIfMissing</code> decides what happens when it is absent.</td>
              </tr>
              <tr>
                <td><code>@ConditionalOnResource</code></td>
                <td>A file or classpath resource exists.</td>
              </tr>
              <tr>
                <td><code>@ConditionalOnWebApplication</code>, <code>@ConditionalOnNotWebApplication</code></td>
                <td>The application is or is not a web application.</td>
              </tr>
              <tr>
                <td><code>@ConditionalOnWarDeployment</code>, <code>@ConditionalOnNotWarDeployment</code></td>
                <td>The application is or is not a WAR deployed to a servlet container.</td>
              </tr>
              <tr>
                <td><code>@ConditionalOnThreading</code></td>
                <td>Virtual or platform threads are in use.</td>
              </tr>
              <tr>
                <td><code>@ConditionalOnExpression</code></td>
                <td>A SpEL expression is true. Referring to a bean here creates it very early, so avoid that.</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h3>Testing with ApplicationContextRunner</h3>
        <p>
          <code>ApplicationContextRunner</code> starts a small context for each test, so
          you can check every combination of user beans, properties and classpath
          without a full application. Use <code>WebApplicationContextRunner</code> or{' '}
          <code>ReactiveWebApplicationContextRunner</code> for web-only configurations.
          All five tests below pass:
        </p>
        <pre>
          <code>{AUTO_CONFIG_TEST}</code>
        </pre>

        <h3>Building the modules</h3>
        <p>
          The autoconfigure module runs two annotation processors.{' '}
          <code>spring-boot-autoconfigure-processor</code> writes{' '}
          <code>META-INF/spring-autoconfigure-metadata.properties</code>, which lets Boot
          skip non-matching classes early and start faster.{' '}
          <code>spring-boot-configuration-processor</code> writes{' '}
          <code>META-INF/spring-configuration-metadata.json</code>, which gives IDEs
          completion and the descriptions from your field Javadoc. Both files were in our
          built jar. With Gradle, declare them in the <code>annotationProcessor</code>{' '}
          configuration.
        </p>
        <pre>
          <code>{AUTO_CONFIG_POM}</code>
        </pre>
        <p>
          The starter is an empty jar. Its <code>pom.xml</code> only lists dependencies,
          and it must reach <code>spring-boot-starter</code> directly or through another
          starter:
        </p>
        <pre>
          <code>{STARTER_POM}</code>
        </pre>
        <p>An application adds the starter, injects <code>GreetingService</code> and runs:</p>
        <pre>
          <code>{STARTER_OUTPUT}</code>
        </pre>
        <p>
          Merge the two modules into one if the library has no optional features; the
          split helps when some users want the auto-configuration with different
          dependencies.
        </p>

        <h3>Naming rules</h3>
        <ul>
          <li>
            Do not start your artifact names with <code>spring-boot</code>, even under
            your own group ID. Use <code>acme-spring-boot</code> and{' '}
            <code>acme-spring-boot-starter</code>, and{' '}
            <code>acme-spring-boot-starter-test</code> for a test starter.
          </li>
          <li>
            Use a property prefix you own, such as <code>acme</code>. Never add keys
            under <code>server</code>, <code>management</code> or <code>spring</code>,
            which Boot may change.
          </li>
          <li>
            In field Javadoc, write plain text. Do not begin with &ldquo;The&rdquo; or
            &ldquo;A&rdquo;, begin booleans with &ldquo;Whether&rdquo; or
            &ldquo;Enable&rdquo;, and use <code>Duration</code> rather than a{' '}
            <code>long</code> for times.
          </li>
        </ul>

        <h2>9. Kotlin support</h2>
        <p>
          Boot works with Kotlin through the support in Spring Framework, Spring Data and
          Reactor. Kotlin was not executed for this page; this summary follows the{' '}
          <Ext href={`${DOCS}/reference/features/kotlin.html`}>official Kotlin chapter</Ext>.
          The easiest start is a Kotlin project from{' '}
          <Ext href="https://start.spring.io/">start.spring.io</Ext>, which sets up
          everything below.
        </p>
        <ul>
          <li>
            <strong>Requirements:</strong> Kotlin 2.2 or later, with{' '}
            <code>kotlin-stdlib</code> and <code>kotlin-reflect</code> on the classpath.
            Boot manages the Kotlin version: set <code>kotlin.version</code> with Maven,
            while Gradle follows the Kotlin plugin.
          </li>
          <li>
            <strong>Compiler flag:</strong> the documentation recommends{' '}
            <code>-Xannotation-default-target=param-property</code> to avoid annotation
            target warnings.
          </li>
          <li>
            <strong>Open classes:</strong> Kotlin classes are final by default, and proxies
            cannot subclass them. The <code>kotlin-spring</code> compiler plugin opens
            Spring-annotated classes for you.
          </li>
          <li>
            <strong>JSON:</strong> the Jackson Kotlin module is needed and is registered
            automatically when present.
          </li>
          <li>
            <strong>Starting:</strong> <code>{'runApplication<MyApplication>(*args)'}</code>{' '}
            replaces <code>SpringApplication.run</code>.
          </li>
          <li>
            <strong>Configuration:</strong> <code>@ConfigurationProperties</code> binds data
            classes with <code>val</code> properties. Value classes have limited support.
          </li>
          <li>
            <strong>Null safety:</strong> Spring projects publish JSpecify annotations, and
            Kotlin treats them strictly, so nullability mistakes appear at compile time.
          </li>
          <li>
            <strong>Testing:</strong> MockK is recommended over Mockito, and SpringMockK
            provides <code>@MockkBean</code> and <code>@SpykBean</code>.
          </li>
        </ul>

        <h2>10. Troubleshooting</h2>
        <ol>
          <li>
            <strong>An <code>@Async</code>, <code>@Transactional</code> or aspect annotation
            has no effect, and there is no error.</strong> The call came from the same class,
            or the method is <code>private</code> or <code>final</code>. Move the method to
            another bean and inject it.
          </li>
          <li>
            <strong><code>LOGGING_LEVEL_ORG_HIBERNATE_SQL=debug</code> changes nothing.</strong>{' '}
            Environment variables are lowercased and logger names are case-sensitive. Use{' '}
            <code>logging.level.sql=debug</code>.
          </li>
          <li>
            <strong>
              <code>{'no applicable action for [springProperty], current ElementPath is [[configuration][springProperty]]'}</code>
            </strong>{' '}
            Boot&apos;s Logback extensions are in a <code>logback.xml</code>, or Logback&apos;s
            configuration scanning is on. Rename the file to <code>logback-spring.xml</code>{' '}
            and turn scanning off.
          </li>
          <li>
            <strong>Logging lines stop after adding a custom Logback file.</strong> The file
            replaces Boot&apos;s defaults. Include <code>defaults.xml</code> and{' '}
            <code>console-appender.xml</code> and reference the <code>CONSOLE</code> appender.
          </li>
          <li>
            <strong><code>package com.fasterxml.jackson.databind does not exist</code>.</strong>{' '}
            That is a Jackson 2 import. Change it to <code>tools.jackson.databind</code>. Keep{' '}
            <code>com.fasterxml.jackson.annotation</code> as it is.
          </li>
          <li>
            <strong>The JSON field order changed after upgrading.</strong> Jackson 3 sorts
            properties alphabetically. Compare parsed JSON in tests. During a migration,{' '}
            <code>spring.jackson.use-jackson2-defaults=true</code> restores the old order.
          </li>
          <li>
            <strong><code>Failed to write request</code> with a 500 after switching to Gson.</strong>{' '}
            Gson needs a type adapter for <code>java.time</code> values. Add one through{' '}
            <code>GsonBuilderCustomizer</code>, or stay on Jackson.
          </li>
          <li>
            <strong>Scheduled jobs start late or bunch together.</strong> The scheduler has one
            thread. Raise <code>spring.task.scheduling.pool.size</code>.
          </li>
          <li>
            <strong>The application exits immediately with code 0.</strong> With no web server,
            nothing but daemon threads remained, which is what virtual threads are. Set{' '}
            <code>spring.main.keep-alive=true</code>.
          </li>
          <li>
            <strong>Memory grows steadily while background tasks run.</strong> The default task
            queue is unbounded. Set <code>spring.task.execution.pool.queue-capacity</code> and{' '}
            <code>spring.task.execution.pool.max-size</code>.
          </li>
          <li>
            <strong>A request in an unexpected language gets the server&apos;s language.</strong>{' '}
            Set <code>spring.messages.fallback-to-system-locale=false</code>.
          </li>
          <li>
            <strong><code>NoSuchSslBundleException: SSL bundle name &apos;nosuch&apos; cannot be found</code>.</strong>{' '}
            The name in <code>server.ssl.bundle</code> does not match any{' '}
            <code>{'spring.ssl.bundle.<type>.<name>'}</code>. Check spelling, and remember that
            environment variables lowercase the name.
          </li>
          <li>
            <strong>A bean from your starter is missing:{' '}
            <code>required a bean of type &apos;com.acme.greeting.GreetingService&apos; that could not be found</code>.</strong>{' '}
            Start with <code>--debug</code> and look for your class in the report. If it is
            absent, check the imports file path and name. If it is under negative matches, the
            report says which condition failed.
          </li>
        </ol>

        <h2>Checklist</h2>
        <ul>
          <li>Startup work is in an <code>ApplicationRunner</code>, not in <code>@PostConstruct</code>.</li>
          <li>Liveness does not depend on external systems.</li>
          <li><code>spring.application.name</code> is set, so it appears in logs.</li>
          <li>Containers log to the console; if you use files, <code>total-size-cap</code> is set.</li>
          <li>Logs going to a log system use a structured format.</li>
          <li>Values placed in the MDC are removed in a <code>finally</code> block.</li>
          <li>Custom Logback configuration is named <code>logback-spring.xml</code>.</li>
          <li>Code imports <code>tools.jackson</code>, and customization uses <code>JsonMapperBuilderCustomizer</code> rather than a replacement mapper.</li>
          <li><code>@Async</code> methods are called from another bean and return <code>CompletableFuture</code>.</li>
          <li>The task queue is bounded if tasks can outpace the pool, and shutdown waits for running tasks if they matter.</li>
          <li>The scheduler pool fits the number of jobs, and jobs that must run once have a lock or an external trigger.</li>
          <li>With virtual threads, scarce resources are limited and <code>spring.main.keep-alive</code> is set for applications with no web server.</li>
          <li><code>spring.messages.fallback-to-system-locale=false</code> is set on servers.</li>
          <li>Certificates live in SSL bundles, passwords come from outside the repository, and expiring certificates reload.</li>
          <li>Your auto-configuration is listed in the imports file, backs off with <code>@ConditionalOnMissingBean</code>, and is tested with <code>ApplicationContextRunner</code>.</li>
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
          ទំព័រនេះនិយាយអំពីសេវាកម្មដែល application Spring Boot ស្ទើរតែទាំងអស់ប្រើ ក្រៅពីស្រទាប់ web៖
          របៀបដែល <code>SpringApplication</code> ចាប់ផ្តើម និងបញ្ឈប់កម្មវិធី, logging, JSON,
          កិច្ចការនៅផ្ទៃក្រោយ និងកាលវិភាគ, aspects, សារដែលបានបកប្រែ និងវិញ្ញាបនបត្រ SSL។
          នៅចុងបញ្ចប់ វាបង្ហាញពីរបៀបវេចខ្ចប់ auto-configuration ផ្ទាល់ខ្លួនជា starter។
          ឧទាហរណ៍ទាំងអស់បន្តពី application <code>bookstore</code> នៃទំព័រ{' '}
          <Link to="/docs/spring-boot-getting-started">ចាប់ផ្តើមជាមួយ Spring Boot</Link>{' '}
          ដោយប្រើ Spring Boot {SPRING_BOOT_VERSION} និង Java 25 ហើយលទ្ធផលគ្រប់យ៉ាងដែលបង្ហាញ
          បានមកពីការដំណើរការកូដនោះពិតប្រាកដ។
        </p>

        <div className="doc__note">
          <code>@Async</code>, <code>@Transactional</code>,{' '}
          <code>@Cacheable</code> និង aspects របស់អ្នក ធ្វើការតាមរបៀបដូចគ្នា៖ Spring រុំ bean ក្នុង proxy
          ហើយឥរិយាបថបន្ថែមដំណើរការតែពេលការហៅឆ្លងកាត់ proxy នោះប៉ុណ្ណោះ។ Method ដែលហៅ method ផ្សេងទៀតតាម{' '}
          <code>this</code> រំលង proxy ដូច្នេះ annotation មិនធ្វើអ្វីទាំងអស់ ហើយក៏គ្មានកំហុសបង្ហាញដែរ។
          ផ្នែកទី 4 បង្ហាញរឿងនេះពិតៗ។ ពេល annotation ហាក់ដូចជាត្រូវបានមិនអើពើ សូមពិនិត្យរឿងនេះមុនគេ។
        </div>

        <h2>1. SpringApplication</h2>
        <p>
          <code>SpringApplication</code> គឺជា class ដែលចាប់ផ្តើមកម្មវិធីរបស់អ្នក៖ វារៀបចំ{' '}
          <code>Environment</code> បង្កើត <code>ApplicationContext</code> (container ដែលផ្ទុក beans របស់អ្នក)
          ចាប់ផ្តើម web server ហើយហៅកូដចាប់ផ្តើមរបស់អ្នក។ បន្ទាត់តែមួយ{' '}
          <code>SpringApplication.run(BookstoreApplication.class, args)</code>{' '}
          គឺគ្រប់គ្រាន់សម្រាប់ applications ភាគច្រើន។ បង្កើត instance មួយពេលអ្នកត្រូវផ្លាស់ប្តូរអ្វីមួយមុនវាដំណើរការ៖
        </p>
        <pre>
          <code>{MAIN_CLASS}</code>
        </pre>
        <p>
          ការកំណត់ទាំងនេះភាគច្រើនក៏មានជា properties នៅក្រោម <code>spring.main.*</code> ដែរ ហើយ property
          ឈ្នះលើ setter។ កូដខាងលើបិទ banner ប៉ុន្តែការបញ្ជូន{' '}
          <code>--spring.main.banner-mode=console</code> បានធ្វើឱ្យវាត្រឡប់មកវិញពេលយើងដំណើរការ។
          គួរប្រើ properties ព្រោះវាអាចផ្លាស់ប្តូរតាម environment ដោយមិនចាំបាច់ build ឡើងវិញ។
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Property</th>
                <th>លំនាំដើម</th>
                <th>វាធ្វើអ្វី</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>spring.main.banner-mode</code></td>
                <td><code>console</code> ឬ <code>off</code> ពេលប្រើ structured logging</td>
                <td>បោះពុម្ព banner ទៅ console ទៅ log ឬមិនបោះពុម្ពសោះ។</td>
              </tr>
              <tr>
                <td><code>spring.main.lazy-initialization</code></td>
                <td><code>false</code></td>
                <td>បង្កើត beans ពេលត្រូវការលើកដំបូង ជំនួសឱ្យពេលចាប់ផ្តើម។</td>
              </tr>
              <tr>
                <td><code>spring.main.log-startup-info</code></td>
                <td><code>true</code></td>
                <td>Log ព័ត៌មានពេលចាប់ផ្តើម និង profiles ដែលសកម្ម។</td>
              </tr>
              <tr>
                <td><code>spring.main.web-application-type</code></td>
                <td>រកឃើញពី classpath</td>
                <td>បង្ខំឱ្យប្រើ <code>servlet</code>, <code>reactive</code> ឬ <code>none</code>។</td>
              </tr>
              <tr>
                <td><code>spring.main.keep-alive</code></td>
                <td><code>false</code></td>
                <td>រក្សា JVM ឱ្យដំណើរការ ទោះបី thread ទាំងអស់ជា daemon thread ក៏ដោយ។</td>
              </tr>
              <tr>
                <td><code>spring.main.register-shutdown-hook</code></td>
                <td><code>true</code></td>
                <td>បិទ context ពេល JVM ទទួលសញ្ញា shutdown។</td>
              </tr>
              <tr>
                <td><code>spring.main.allow-bean-definition-overriding</code></td>
                <td><code>false</code></td>
                <td>អនុញ្ញាតឱ្យ bean ក្រោយជំនួស bean មុនដែលមានឈ្មោះដូចគ្នា។</td>
              </tr>
              <tr>
                <td><code>spring.main.allow-circular-references</code></td>
                <td><code>false</code></td>
                <td>អនុញ្ញាតឱ្យ beans ពឹងផ្អែកគ្នាទៅវិញទៅមកជារង្វង់។</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          <code>SpringApplicationBuilder</code> គឺជាជម្រើសដែលសរសេរជាខ្សែ។ ប្រើវាពេលអ្នកចូលចិត្តហៅ methods
          បន្តគ្នា ឬត្រូវការ context មេ និង context កូន។ ឧទាហរណ៍ exit code នៅពេលក្រោយក្នុងផ្នែកនេះប្រើវា។
        </p>

        <h3>Banner</h3>
        <p>
          ដាក់ឯកសារ <code>banner.txt</code> ក្នុង <code>src/main/resources</code> ដើម្បីជំនួសរូបសញ្ញា Spring
          ឬចង្អុល <code>spring.banner.location</code> ទៅឯកសារផ្សេង។ វាអាចប្រើ key ណាមួយពី{' '}
          <code>Environment</code> បូកនឹង <code>{'${application.version}'}</code>,{' '}
          <code>{'${application.formatted-version}'}</code>,{' '}
          <code>{'${application.title}'}</code>,{' '}
          <code>{'${spring-boot.version}'}</code>,{' '}
          <code>{'${spring-boot.formatted-version}'}</code> និងកូដពណ៌ដូចជា{' '}
          <code>{'${AnsiColor.GREEN}'}</code>។
        </p>
        <pre>
          <code>{BANNER_TXT}</code>
        </pre>
        <pre>
          <code>{BANNER_OUTPUT}</code>
        </pre>
        <p>
          តម្លៃ <code>formatted-version</code> មានចន្លោះនៅខាងមុខ និងវង់ក្រចករួចហើយ ដូច្នេះកុំបន្ថែមចន្លោះពីមុខវា។
          តម្លៃ <code>application.*</code> មកពី manifest របស់ jar ហើយនៅទទេ លុះត្រាតែអ្នកចាប់ផ្តើមពី jar
          ដែលបានវេចខ្ចប់ដោយ <code>java -jar</code> ឬ launcher របស់ Boot។
        </p>

        <h3>Lazy initialization</h3>
        <p>
          ជាមួយ <code>spring.main.lazy-initialization=true</code> beans ត្រូវបានបង្កើតនៅពេលប្រើលើកដំបូង។
          ការចាប់ផ្តើមអាចខ្លីជាង ប៉ុន្តែ bean ដែលខូចលែងរារាំង application មិនឱ្យចាប់ផ្តើមទៀតហើយ
          វាបរាជ័យនៅ request ដំបូងដែលត្រូវការវា ដែលអាចកើតនៅក្នុង production ហើយ request ដំបូងនោះក៏យឺតជាងដែរ។
          បញ្ហា memory ក៏បង្ហាញខ្លួនយឺតជាងមុនដែរ។ ប្រើវាក្នុង development បើវាជួយ ហើយទុកវាឱ្យបិទក្នុង production។
          ដើម្បីលើកលែង bean មួយ សូមដាក់ annotation <code>@Lazy(false)</code> លើវា។ នៅលើម៉ាស៊ីនរបស់យើង
          ភាពខុសគ្នាសម្រាប់ application តូចនេះ តូចជាងភាពប្រែប្រួលរវាងការដំណើរការនីមួយៗ ដូច្នេះសូមវាស់
          application របស់អ្នកមុននឹងពឹងលើវា។
        </p>

        <h3>ប្រភេទ web application</h3>
        <p>
          Boot ជ្រើស context ពី classpath៖ បើមាន Spring MVC គឺជា servlet application។ បើគ្មាន ហើយមាន WebFlux
          គឺជា reactive application។ បើគ្មានទាំងពីរ web server មិនចាប់ផ្តើមទេ។ បើមានទាំងពីរ ដូចជាពេល application
          Spring MVC ប្រើ <code>WebClient</code> នោះ Spring MVC ឈ្នះ។ កំណត់{' '}
          <code>spring.main.web-application-type=none</code> សម្រាប់កិច្ចការ command-line ដែលមាន libraries web
          នៅលើ classpath។
        </p>

        <h3>Arguments និងកិច្ចការពេលចាប់ផ្តើម</h3>
        <p>
          ដើម្បីដំណើរការកូដបន្ទាប់ពី application បានចាប់ផ្តើម សូមកំណត់ bean ប្រភេទ{' '}
          <code>ApplicationRunner</code> ឬ <code>CommandLineRunner</code>។ ពួកវាខុសគ្នាតែរបៀបទទួល arguments
          ប៉ុណ្ណោះ៖ <code>CommandLineRunner</code> ទទួល strings ដើម ហើយ <code>ApplicationRunner</code> ទទួល{' '}
          <code>ApplicationArguments</code> ដែលបានញែករួច ដោយបំបែក options <code>--name=value</code>{' '}
          ចេញពីអ្វីផ្សេងទៀត។ ប្រើ <code>@Order</code> ពេលលំដាប់សំខាន់។ អ្នកក៏អាច inject{' '}
          <code>ApplicationArguments</code> ទៅក្នុង bean ណាមួយបានដែរ។
        </p>
        <pre>
          <code>{RUNNERS}</code>
        </pre>
        <pre>
          <code>{RUNNER_OUTPUT}</code>
        </pre>
        <p>
          ប្រើ runner ជំនួស <code>@PostConstruct</code> សម្រាប់កិច្ចការពេលចាប់ផ្តើម។ នៅពេល{' '}
          <code>@PostConstruct</code> beans ផ្សេងទៀតប្រហែលមិនទាន់រួចរាល់ ហើយ readiness state
          មិនអាចប្រាប់ platform ថា application នៅកំពុងធ្វើការបានទេ។ Exception ដែល runner បោះចេញ បញ្ឈប់ application
          ដែលជាធម្មតាជាអ្វីដែលអ្នកចង់បាន នៅពេល migration ឬការត្រួតពិនិត្យបរាជ័យ។
        </p>
        <p>
          <strong>Port បើករួចហើយ ខណៈ runners កំពុងដំណើរការ។</strong> ក្នុងការដំណើរការរបស់យើង requests
          ដែលផ្ញើភ្លាមៗពេល Tomcat ចាប់ផ្តើម បានទទួលចម្លើយមុនពេល <code>seedCheck</code> ដំណើរការ។ Readiness
          ក្លាយជា <code>ACCEPTING_TRAFFIC</code> តែបន្ទាប់ពី runners ចប់ប៉ុណ្ណោះ ដូច្នេះ load balancer ដែលពិនិត្យ{' '}
          <Link to="/docs/spring-boot-production">readiness probe</Link> ធ្វើការត្រឹមត្រូវ ប៉ុន្តែ client
          ដែលពិនិត្យតែ port មិនរង់ចាំទេ។
        </p>

        <h3>Application events</h3>
        <p>
          <code>SpringApplication</code> បោះផ្សាយ events ពេលវាដំណើរការ។ ខ្លះកើតឡើងមុនពេល context មាន ដូច្នេះ
          listener ដែលប្រកាសជា bean ខកខានពួកវា។ ចុះឈ្មោះ listeners ដំបូងៗដោយ <code>addListeners</code>{' '}
          ដូចក្នុង main class ខាងលើ ឬរាយពួកវាក្នុង <code>META-INF/spring.factories</code> ក្រោម key{' '}
          <code>org.springframework.context.ApplicationListener</code>។
        </p>
        <pre>
          <code>{EVENT_LOGGER}</code>
        </pre>
        <p>នេះជាលំដាប់ពិតប្រាកដ ដោយបន្ទាត់ log ត្រូវបានកាត់ឱ្យខ្លី និងចូលបន្ទាត់៖</p>
        <pre>
          <code>{EVENT_OUTPUT}</code>
        </pre>
        <p>
          <code>ApplicationFailedEvent</code> ជំនួសផ្នែកដែលនៅសល់នៃលំដាប់ បើការចាប់ផ្តើមបោះ exception។ Listeners
          ដំណើរការលើ thread ដែលបោះផ្សាយ event ដូច្នេះត្រូវរក្សាវាឱ្យខ្លី។ កិច្ចការវែងគួរនៅក្នុង runner ឬ method{' '}
          <code>@Async</code>។
        </p>

        <h3>Availability states</h3>
        <p>
          Boot តាមដានស្ថានភាពពីរ ដែល platforms ដូចជា Kubernetes យកចិត្តទុកដាក់។{' '}
          <strong>Liveness</strong> និយាយថា application នៅអាចបន្តធ្វើការបានឬទេ។ <code>BROKEN</code>{' '}
          មានន័យថាគួរ restart វា។ <strong>Readiness</strong> និយាយថាវាគួរទទួល traffic ឬទេ។{' '}
          <code>REFUSING_TRAFFIC</code> មានន័យថាសូមផ្ញើ requests ទៅកន្លែងផ្សេងសិន។ កុំយក liveness
          ទៅផ្អែកលើប្រព័ន្ធខាងក្រៅ៖ បើ database រួមគ្នាធ្លាក់ ហើយ instance ទាំងអស់រាយការណ៍ថាខូច platform
          នឹង restart ពួកវាទាំងអស់ ហើយធ្វើឱ្យការរំខានកាន់តែធ្ងន់ធ្ងរ។ ទំព័រ{' '}
          <Link to="/docs/spring-boot-production">Production</Link> និយាយអំពី health endpoints ដែលបង្ហាញស្ថានភាពទាំងនេះ។
        </p>
        <p>ឆ្លើយតបនឹងការផ្លាស់ប្តូរដោយស្តាប់ event៖</p>
        <pre>
          <code>{READINESS_EXPORTER}</code>
        </pre>
        <p>ផ្លាស់ប្តូរស្ថានភាព ឬអានវាពីកូដរបស់អ្នក៖</p>
        <pre>
          <code>{AVAILABILITY_PUBLISH}</code>
        </pre>

        <h3>Exit codes</h3>
        <p>
          Boot ចុះឈ្មោះ shutdown hook របស់ JVM ដែលបិទ context ដូច្នេះ methods <code>@PreDestroy</code>{' '}
          ដំណើរការពេលចេញធម្មតា។ សម្រាប់ batch job ដែលត្រូវរាយការណ៍ភាពជោគជ័យ ឬបរាជ័យទៅ scheduler
          របស់វា សូមកំណត់ <code>ExitCodeGenerator</code> ហើយបញ្ជូនលទ្ធផលនៃ{' '}
          <code>SpringApplication.exit</code> ទៅ <code>System.exit</code>។ Exception ក៏អាច implement{' '}
          <code>ExitCodeGenerator</code> បានដែរ។ បើមាន generators ច្រើន កូដដំបូងដែលមិនមែនសូន្យត្រូវបានប្រើ។
        </p>
        <pre>
          <code>{EXIT_DEMO}</code>
        </pre>
        <p>
          ការដំណើរការ class នេះបានបោះពុម្ព <code>exit code: 42</code> ពី shell។ Server ដែលត្រូវបានបញ្ឈប់ដោយ{' '}
          <code>kill</code> ចេញដោយកូដ 143 (128 + SIGTERM) ទោះបីបន្ទាប់ពី graceful shutdown ស្អាតល្អក៏ដោយ
          ដូច្នេះកុំចាត់ទុក 143 ជាការគាំង។
        </p>

        <h3>ការតាមដានការចាប់ផ្តើម</h3>
        <p>
          <code>BufferingApplicationStartup</code> ដែលកំណត់ក្នុង main class ខាងលើ កត់ត្រាជំហាននីមួយៗនៃការចាប់ផ្តើម
          ក្នុង memory ជាមួយរយៈពេលរបស់វា។ ពេលមានវា ការបង្ហាញ Actuator endpoint <code>startup</code> (
          <code>management.endpoints.web.exposure.include=startup</code>) ផ្តល់ជំហានទាំងនោះជា JSON ពី{' '}
          <code>POST /actuator/startup</code> ដែលជារបៀបរក beans យឺត។ ជម្រើសមួយទៀត{' '}
          <code>FlightRecorderApplicationStartup</code> ផ្ញើជំហានដូចគ្នាទៅ Java Flight Recorder
          ដើម្បីឱ្យអ្នកអាចប្រៀបធៀបវាជាមួយ events របស់ JVM។
        </p>

        <h3>Failure analyzers</h3>
        <p>
          ពេលការចាប់ផ្តើមបរាជ័យ <code>FailureAnalyzer</code> បំប្លែង exception ទៅជាការពិពណ៌នាខ្លី
          និងសកម្មភាពដែលណែនាំ។ Boot មានវាជាច្រើនរួចហើយ។ បើ port ត្រូវបានប្រើ សារពិតប្រាកដនៅលើ{' '}
          {SPRING_BOOT_VERSION} គឺ{' '}
          <code>Web server failed to start. Port 8080 was already in use.</code>{' '}
          អ្នកអាចបន្ថែមរបស់អ្នកសម្រាប់កំហុសជាក់លាក់នៃ application។ Extend{' '}
          <code>AbstractFailureAnalyzer</code> ជាមួយប្រភេទ exception រួចចុះឈ្មោះ class ក្នុង{' '}
          <code>spring.factories</code> ព្រោះ analyzers ត្រូវការទោះបី context ចាប់ផ្តើមបរាជ័យក៏ដោយ៖
        </p>
        <pre>
          <code>{FAILURE_ANALYZER}</code>
        </pre>
        <pre>
          <code>{FAILURE_FACTORIES}</code>
        </pre>
        <pre>
          <code>{FAILURE_OUTPUT}</code>
        </pre>
        <p>
          បើគ្មាន analyzer ណាដោះស្រាយ exception ទេ សូមចាប់ផ្តើមជាមួយ <code>--debug</code>{' '}
          ដើម្បីបោះពុម្ពរបាយការណ៍លក្ខខណ្ឌពេញលេញ។
        </p>

        <h3>Admin MBean</h3>
        <p>
          <code>spring.application.admin.enabled=true</code> ចុះឈ្មោះ{' '}
          <code>SpringApplicationAdminMXBean</code> នៅលើ platform MBean server ក្រោមឈ្មោះ{' '}
          <code>org.springframework.boot:type=Admin,name=SpringApplication</code>{' '}
          ដើម្បីឱ្យ process supervisor អាចសួរថា application រួចរាល់ឬនៅ ឬប្រាប់វាឱ្យ shutdown តាម JMX។
          វាបិទតាមលំនាំដើម។ តេស្តមួយលើ application គំរូបានបញ្ជាក់ថា MBean ត្រូវបានចុះឈ្មោះ ពេលកំណត់ property នេះ។
        </p>

        <h2>2. Logging</h2>
        <p>
          Boot ខាងក្នុងសរសេរ log តាម Commons Logging ហើយកំណត់ប្រព័ន្ធ logging ណាដែលវារកឃើញ។ Starters
          នាំមកនូវ Logback បូកនឹង bridges ដើម្បីឱ្យ libraries ដែលប្រើ Java Util Logging, Log4j ឬ SLF4J
          ទាំងអស់ចេញមកលទ្ធផលតែមួយ។ ក្នុងកូដរបស់អ្នក សូមប្រើ SLF4J API (
          <code>LoggerFactory.getLogger</code>)។ អ្នកមិនចាំបាច់បន្ថែម dependency logging ណាមួយទេ។
        </p>

        <h3>ការអានបន្ទាត់ log</h3>
        <pre>
          <code>{LOG_LINE}</code>
        </pre>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Field</th>
                <th>ឧទាហរណ៍</th>
                <th>កំណត់សម្គាល់</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>កាលបរិច្ឆេទ និងម៉ោង</td>
                <td><code>2026-11-04T17:31:14.369+07:00</code></td>
                <td>ច្បាស់ដល់មីលីវិនាទី និងតម្រៀបបាន។ ផ្លាស់ប្តូរដោយ <code>logging.pattern.dateformat</code>។</td>
              </tr>
              <tr>
                <td>Level</td>
                <td><code>INFO</code></td>
                <td><code>ERROR</code>, <code>WARN</code>, <code>INFO</code>, <code>DEBUG</code> ឬ <code>TRACE</code>។ Logback គ្មាន <code>FATAL</code> ទេ វាត្រូវបានបម្លែងទៅ <code>ERROR</code>។</td>
              </tr>
              <tr>
                <td>Process ID</td>
                <td><code>15764</code></td>
                <td>មានប្រយោជន៍ពេល instances ច្រើនសរសេរទៅកន្លែងតែមួយ។</td>
              </tr>
              <tr>
                <td>សញ្ញាបំបែក</td>
                <td><code>---</code></td>
                <td>សម្គាល់ការចាប់ផ្តើមនៃ fields ពិពណ៌នា។</td>
              </tr>
              <tr>
                <td>ឈ្មោះ application</td>
                <td><code>[bookstore]</code></td>
                <td>បង្ហាញពេលកំណត់ <code>spring.application.name</code>។ លាក់ដោយ <code>logging.include-application-name=false</code>។</td>
              </tr>
              <tr>
                <td>ក្រុម application</td>
                <td><code>[shop]</code> (មិនមានក្នុងបន្ទាត់នេះ)</td>
                <td>បង្ហាញពេលកំណត់ <code>spring.application.group</code>។ លាក់ដោយ <code>logging.include-application-group=false</code>។</td>
              </tr>
              <tr>
                <td>Thread</td>
                <td><code>[           main]</code></td>
                <td>អាចត្រូវបានកាត់ខ្លីនៅលើ console។</td>
              </tr>
              <tr>
                <td>Correlation ID</td>
                <td>មិនមានក្នុងបន្ទាត់នេះ</td>
                <td>បង្ហាញពេលបើក tracing។ មើល <Link to="/docs/spring-boot-production">Production</Link>។</td>
              </tr>
              <tr>
                <td>Logger</td>
                <td><code>o.s.boot.tomcat.TomcatWebServer</code></td>
                <td>ជាធម្មតាជា class ប្រភព ដោយ package ត្រូវបានសរសេរកាត់។</td>
              </tr>
              <tr>
                <td>សារ</td>
                <td><code>Tomcat started on port ...</code></td>
                <td>អក្សរនៅក្រោយសញ្ញាចុចពីរ។</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h3>Levels និងក្រុម</h3>
        <p>
          Level លំនាំដើមគឺ <code>INFO</code>។ កំណត់ level សម្រាប់ logger នីមួយៗដោយ{' '}
          <code>{'logging.level.<logger>=<level>'}</code> ដែល level គឺ{' '}
          <code>TRACE</code>, <code>DEBUG</code>, <code>INFO</code>,{' '}
          <code>WARN</code>, <code>ERROR</code>, <code>FATAL</code> ឬ <code>OFF</code>។ ក្រុមគឺជាឈ្មោះមួយសម្រាប់
          loggers ច្រើន។ Boot កំណត់ <code>web</code> (Spring MVC និង HTTP) និង <code>sql</code> (
          <code>JdbcTemplate</code> និង Hibernate SQL) ហើយអ្នកអាចកំណត់បន្ថែមដោយ <code>logging.group.*</code>។
        </p>
        <pre>
          <code>{LOG_LEVELS}</code>
        </pre>
        <p>
          <strong>អថេរ environment មិនអាចកំណត់ logger ដែលមានអក្សរធំតូចលាយគ្នាបានទេ។</strong>{' '}
          Relaxed binding បម្លែងឈ្មោះទៅជាអក្សរតូច ដូច្នេះ{' '}
          <code>LOGGING_LEVEL_ORG_SPRINGFRAMEWORK_WEB=debug</code> ដំណើរការសម្រាប់ package ប៉ុន្តែ{' '}
          <code>LOGGING_LEVEL_ORG_HIBERNATE_SQL=debug</code> កំណត់ <code>org.hibernate.sql</code>{' '}
          ដែលមិនមែនជា logger <code>org.hibernate.SQL</code> ទេ។ យើងបានដំណើរការវា ហើយមិនបានបន្ទាត់ SQL សោះ។
          សូមប្រើ <code>logging.level.sql</code> ឬ <code>SPRING_APPLICATION_JSON</code> ជំនួសវិញ។
        </p>
        <p>
          <code>--debug</code> (ឬ <code>debug=true</code>) តម្លើង core loggers មួយចំនួនទៅ <code>DEBUG</code>{' '}
          ហើយបោះពុម្ពរបាយការណ៍លក្ខខណ្ឌ ដែលប្រាប់មូលហេតុដែល auto-configuration នីមួយៗត្រូវបានអនុវត្ត ឬមិនបានអនុវត្ត។
          វាមិនកំណត់ classes របស់អ្នកទៅ <code>DEBUG</code> ទេ។ <code>--trace</code> ធ្វើដូចគ្នានៅ{' '}
          <code>TRACE</code> សម្រាប់ loggers ច្រើនជាង ហើយបង្កើតលទ្ធផលច្រើនជាងឆ្ងាយ។
        </p>
        <pre>
          <code>{DEBUG_REPORT}</code>
        </pre>

        <h3>លទ្ធផលលើ console</h3>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Property</th>
                <th>លំនាំដើម</th>
                <th>ការប្រើ</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>logging.pattern.console</code></td>
                <td>Pattern របស់ Boot</td>
                <td>ជំនួសទម្រង់បន្ទាត់ទាំងមូល។</td>
              </tr>
              <tr>
                <td><code>logging.pattern.level</code></td>
                <td><code>%5p</code></td>
                <td>បន្ថែមខ្លឹមសារ ដូចជាតម្លៃ MDC នៅក្បែរ level ដោយរក្សាទម្រង់ដែលនៅសល់។</td>
              </tr>
              <tr>
                <td><code>logging.pattern.dateformat</code></td>
                <td><code>yyyy-MM-dd&apos;T&apos;HH:mm:ss.SSSXXX</code></td>
                <td>ផ្លាស់ប្តូរ timestamp។</td>
              </tr>
              <tr>
                <td><code>logging.threshold.console</code></td>
                <td><code>TRACE</code></td>
                <td>ទម្លាក់សារ console ដែលទាបជាង level មួយ ខណៈឯកសារនៅរក្សាវា។</td>
              </tr>
              <tr>
                <td><code>logging.console.enabled</code></td>
                <td>បើក</td>
                <td>កំណត់ <code>false</code> ដើម្បីបិទ logging លើ console។</td>
              </tr>
              <tr>
                <td><code>spring.output.ansi.enabled</code></td>
                <td><code>detect</code></td>
                <td>បង្ខំពណ៌ដោយ <code>always</code> ឬដកវាចេញដោយ <code>never</code>។</td>
              </tr>
            </tbody>
          </table>
        </div>
        <pre>
          <code>{LOG_PATTERN_OUTPUT}</code>
        </pre>

        <h3>ឯកសារ និងការបង្វិល</h3>
        <p>
          តាមលំនាំដើម Boot សរសេរតែទៅ console ដែលជាជម្រើសត្រឹមត្រូវក្នុង containers ដែល platform ប្រមូល
          standard output។ ដើម្បីសរសេរទៅឯកសារផងដែរ សូមកំណត់មួយក្នុងចំណោមទាំងនេះ។ បើកំណត់ទាំងពីរ{' '}
          <code>logging.file.path</code> ត្រូវបានមិនអើពើ។
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Property</th>
                <th>ឧទាហរណ៍</th>
                <th>លទ្ធផល</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>logging.file.name</code></td>
                <td><code>logs/bookstore.log</code></td>
                <td>សរសេរឯកសារនោះពិតៗ ដោយគិតពីថតការងារ លើកលែងតែជាផ្លូវពេញ។ ថតដែលខ្វះត្រូវបានបង្កើត។</td>
              </tr>
              <tr>
                <td><code>logging.file.path</code></td>
                <td><code>mylog</code></td>
                <td>សរសេរ <code>spring.log</code> ក្នុងថតនោះ។</td>
              </tr>
            </tbody>
          </table>
        </div>
        <pre>
          <code>{LOG_FILE_PROPS}</code>
        </pre>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Property សម្រាប់បង្វិល Logback</th>
                <th>លំនាំដើម</th>
                <th>អត្ថន័យ</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>logging.logback.rollingpolicy.max-file-size</code></td>
                <td><code>10MB</code></td>
                <td>ទុកឯកសារជា archive ពេលវាដល់ទំហំនេះ។</td>
              </tr>
              <tr>
                <td><code>logging.logback.rollingpolicy.max-history</code></td>
                <td><code>7</code></td>
                <td>ចំនួនឯកសារ archive ដែលត្រូវរក្សាទុក។</td>
              </tr>
              <tr>
                <td><code>logging.logback.rollingpolicy.total-size-cap</code></td>
                <td><code>0B</code></td>
                <td>លុប archives ចាស់ៗដែលលើសទំហំសរុបនេះ។ សូន្យមានន័យថាគ្មានកំណត់ ដូច្នេះគួរកំណត់នៅលើ disk តូច។</td>
              </tr>
              <tr>
                <td><code>logging.logback.rollingpolicy.clean-history-on-start</code></td>
                <td><code>false</code></td>
                <td>សម្អាត archives ពេល application ចាប់ផ្តើម។</td>
              </tr>
              <tr>
                <td><code>logging.logback.rollingpolicy.file-name-pattern</code></td>
                <td><code>{'${LOG_FILE}.%d{yyyy-MM-dd}.%i.gz'}</code></td>
                <td>ឈ្មោះឯកសារ archive។</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          Log4j2 មាន properties ស្របគ្នានៅក្រោម <code>logging.log4j2.rollingpolicy.*</code> បូកនឹង{' '}
          <code>strategy</code>, <code>cron</code>, <code>time-interval</code> និង <code>time-modulate</code>។
          ដើម្បីបោះពុម្ព logs ទៅឯកសារតែប៉ុណ្ណោះ សូមកំណត់ <code>logging.console.enabled=false</code>{' '}
          ឬប្រើការកំណត់ផ្ទាល់ខ្លួនដែល include <code>file-appender.xml</code> ហើយមិន include{' '}
          <code>console-appender.xml</code>។
        </p>

        <h3>Structured logging</h3>
        <p>
          Structured logging សរសេរ event នីមួយៗជា JSON object មួយ ដើម្បីឱ្យប្រព័ន្ធ log អាចស្វែងរកតាម field
          ជំនួសឱ្យការញែកអក្សរ។ ប្រើវាពេល logs ទៅកាន់ Elasticsearch, Graylog, Loki ឬប្រព័ន្ធស្រដៀងគ្នា។ កំណត់{' '}
          <code>logging.structured.format.console</code> ឬ <code>logging.structured.format.file</code> ទៅ{' '}
          <code>ecs</code>, <code>gelf</code> ឬ <code>logstash</code>។ Fields ក្នុង MDC (map តាម thread នីមួយៗ
          ដែលភ្ជាប់ជាមួយ log events) និងតម្លៃដែលបន្ថែមដោយ SLF4J fluent API ត្រូវបានដាក់បញ្ចូលដោយស្វ័យប្រវត្តិ៖
        </p>
        <pre>
          <code>{LOG_FIELDS_CODE}</code>
        </pre>
        <pre>
          <code>{STRUCTURED_OUTPUT}</code>
        </pre>
        <p>
          <code>requestSource</code> មកពី MDC ហើយ <code>bookId</code> មកពី <code>addKeyValue</code>។
          ត្រូវដកអ្វីដែលអ្នកដាក់ក្នុង MDC ចេញជានិច្ច៖ threads របស់ request ត្រូវបានប្រើឡើងវិញ ហើយតម្លៃដែលនៅសល់
          នឹងបង្ហាញនៅលើ requests ក្រោយៗដែលមិនពាក់ព័ន្ធ។ ជ្រើសទម្រង់ដែលប្រព័ន្ធ log របស់អ្នករំពឹងទុក ហើយប្រើ{' '}
          <code>ecs</code> បើអ្នកមិនមានជម្រើសពិសេស។
        </p>
        <p>
          ផ្លាស់ប្តូរលទ្ធផលដោយ properties។ <code>exclude</code> និង <code>include</code> ត្រងផ្លូវ,{' '}
          <code>rename</code> ប្តូរឈ្មោះ members ហើយ <code>add</code> បន្ថែម members ថេរ៖
        </p>
        <pre>
          <code>{STRUCTURED_CUSTOM}</code>
        </pre>
        <pre>
          <code>{STRUCTURED_CUSTOM_OUTPUT}</code>
        </pre>
        <p>
          Stack traces អាចថ្លៃក្នុងការរក្សាទុក។ កែតម្រូវវាដោយ{' '}
          <code>logging.structured.json.stacktrace.root</code>, <code>max-length</code>,{' '}
          <code>max-throwable-depth</code>, <code>include-common-frames</code> និង{' '}
          <code>include-hashes</code> នៅក្រោម prefix ដូចគ្នា។ សម្រាប់ទម្រង់ខុសគ្នាទាំងស្រុង សូម implement{' '}
          <code>StructuredLogFormatter</code> ហើយកំណត់ property ទម្រង់ទៅឈ្មោះ class ពេញរបស់វា។
          លទ្ធផលមិនចាំបាច់ជា JSON ទេ៖
        </p>
        <pre>
          <code>{CUSTOM_FORMAT}</code>
        </pre>
        <pre>
          <code>{CUSTOM_FORMAT_OUTPUT}</code>
        </pre>

        <h3>ឯកសារការកំណត់ផ្ទាល់ខ្លួន</h3>
        <p>
          Properties គ្របដណ្តប់តម្រូវការភាគច្រើន។ សម្រាប់ appenders ច្រើន ឬការបញ្ជូនតាម logger នីមួយៗ
          សូមបន្ថែមឯកសារការកំណត់នៅ root នៃ classpath ឬចង្អុល <code>logging.config</code> ទៅវា។
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>ប្រព័ន្ធ logging</th>
                <th>ឯកសារ តាមលំដាប់ដែលគួរប្រើ</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Logback</td>
                <td><code>logback-spring.xml</code>, <code>logback-spring.groovy</code>, <code>logback.xml</code>, <code>logback.groovy</code></td>
              </tr>
              <tr>
                <td>Log4j2</td>
                <td><code>log4j2-spring.xml</code>, <code>log4j2.xml</code></td>
              </tr>
              <tr>
                <td>Java Util Logging</td>
                <td><code>logging.properties</code>; ជៀសវាងវាជាមួយ executable jars ដោយសារបញ្ហា classloading</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          ប្រើឈ្មោះ <code>-spring</code>។ <code>logback.xml</code> ធម្មតាផ្ទុកលឿនពេកសម្រាប់ Boot ក្នុងការគ្រប់គ្រងវា
          ហើយ extensions របស់ Boot មិនដំណើរការក្នុងវាទេ។ Extensions ទាំងនោះគឺ <code>springProfile</code>{' '}
          ដែលដាក់បញ្ចូលផ្នែកមួយសម្រាប់តែ profiles ជាក់លាក់ និង <code>springProperty</code> ដែលអានតម្លៃពី{' '}
          <code>Environment</code>៖
        </p>
        <pre>
          <code>{LOGBACK_SPRING}</code>
        </pre>
        <p>
          ពេលគ្មាន profile សកម្ម logger <code>com.example.bookstore</code> របស់យើងដំណើរការនៅ{' '}
          <code>DEBUG</code> ហើយបាន log <code>Book created: Dune</code>។ ជាមួយ{' '}
          <code>--spring.profiles.active=prod</code> request ដដែលមិនបាន log អ្វីសោះពី package នោះ។
          ឯកសារផ្ទាល់ខ្លួនជំនួសលំនាំដើមរបស់ Boot ដូច្នេះត្រូវរក្សាបន្ទាត់ <code>include</code> ទាំងពីរ
          ដែលនាំ pattern និង console appender របស់ Boot មកវិញ។ បើអ្នកចង់បាន structured logging ផងដែរ សូម include{' '}
          <code>structured-console-appender.xml</code> ជំនួស <code>console-appender.xml</code>។
        </p>
        <p>
          ដោយសារ logging ចាប់ផ្តើមមុន context <code>@PropertySource</code> មិនអាចប៉ះពាល់វាបានទេ។ មានតែ
          system properties ទេដែលអាចជ្រើស ឬបិទប្រព័ន្ធ logging ឧទាហរណ៍{' '}
          <code>-Dorg.springframework.boot.logging.LoggingSystem=none</code>។
        </p>

        <h3>ការប្តូរទៅ Log4j2</h3>
        <p>
          Exclude starter logging ហើយបន្ថែម starter Log4j2។ ប្រើវាតែពេលអ្នកមានមូលហេតុ ដូចជាមានការកំណត់
          Log4j2 រួចហើយ។ Logback គឺជាលំនាំដើម ហើយធ្វើការបានល្អ។
        </p>
        <pre>
          <code>{LOG4J2_POM}</code>
        </pre>
        <p>ជាមួយ Gradle សូមប្រើការជំនួស module៖</p>
        <pre>
          <code>{LOG4J2_GRADLE}</code>
        </pre>
        <pre>
          <code>{LOG4J2_OUTPUT}</code>
        </pre>
        <p>
          Application បានចាប់ផ្តើមជាមួយទម្រង់បន្ទាត់ស្រដៀងគ្នាខ្លាំង ដោយឈ្មោះ logger ត្រូវបានសរសេរកាត់ខុសបន្តិច
          ហើយ structured logging ក៏ដំណើរការដែរ។ Extensions នៃ <code>logback-spring.xml</code> មានសមមូល
          គឺ <code>SpringProfile</code> និង lookups <code>{'${spring:...}'}</code> ក្នុង{' '}
          <code>log4j2-spring.xml</code>។ កុំបន្ថែម <code>log4j-spring-boot</code> ទៅក្នុង build
          ព្រោះការគាំទ្រផ្ទាល់របស់ Boot ជំនួសវា។ Class ដែល implement{' '}
          <code>{'StructuredLogFormatter<ILoggingEvent>'}</code> ជាប់នឹង Logback ចំណែក Log4j2 ត្រូវការ{' '}
          <code>{'StructuredLogFormatter<LogEvent>'}</code>។
        </p>

        <h2>3. JSON</h2>
        <p>
          Spring Boot 4 ប្រើ Jackson 3 តាមលំនាំដើម។ វាមកជាមួយ <code>spring-boot-starter-webmvc</code>{' '}
          ឬដាច់ដោយឡែកតាម <code>spring-boot-starter-jackson</code> ហើយ Boot បង្កើត bean{' '}
          <code>JsonMapper</code>។ នេះជាផ្នែកដែលមេរៀនចាស់ៗបរាជ័យញឹកញាប់បំផុត ព្រោះឈ្មោះបានផ្លាស់ប្តូរ៖
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>ធាតុ</th>
                <th>Jackson 2</th>
                <th>Jackson 3</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Packages</td>
                <td><code>com.fasterxml.jackson.databind</code>, <code>com.fasterxml.jackson.core</code></td>
                <td><code>tools.jackson.databind</code>, <code>tools.jackson.core</code></td>
              </tr>
              <tr>
                <td>Annotations</td>
                <td><code>com.fasterxml.jackson.annotation</code></td>
                <td>Package ដដែល មិនផ្លាស់ប្តូរ</td>
              </tr>
              <tr>
                <td>Class ចម្បង</td>
                <td><code>ObjectMapper</code></td>
                <td><code>JsonMapper</code></td>
              </tr>
              <tr>
                <td>Class មូលដ្ឋានសម្រាប់ serializer ផ្ទាល់ខ្លួន</td>
                <td><code>JsonSerializer</code></td>
                <td><code>ValueSerializer</code></td>
              </tr>
              <tr>
                <td>Exceptions</td>
                <td><code>JsonProcessingException</code> ប្រភេទ checked</td>
                <td><code>JacksonException</code> ប្រភេទ unchecked</td>
              </tr>
              <tr>
                <td>Annotations របស់ Boot</td>
                <td><code>@JsonComponent</code>, <code>@JsonMixin</code></td>
                <td><code>@JacksonComponent</code>, <code>@JacksonMixin</code></td>
              </tr>
              <tr>
                <td>Customizer របស់ Boot</td>
                <td><code>Jackson2ObjectMapperBuilderCustomizer</code></td>
                <td><code>JsonMapperBuilderCustomizer</code></td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>Inject និងហៅ mapper ដូច bean ធម្មតា៖</p>
        <pre>
          <code>{JSON_MANUAL}</code>
        </pre>

        <h3>លទ្ធផលលំនាំដើម</h3>
        <pre>
          <code>{JSON_SAMPLE}</code>
        </pre>
        <pre>
          <code>{JSON_OUTPUTS}</code>
        </pre>
        <p>
          លំនាំដើមបីយ៉ាងឃើញនៅទីនេះ។ កាលបរិច្ឆេទជា strings ទម្រង់ ISO-8601 (
          <code>WRITE_DATES_AS_TIMESTAMPS</code> បិទ)។ តម្លៃ null ត្រូវបានដាក់បញ្ចូល។ Properties ដែលជា parameters
          របស់ constructor មកមុនគេ តាមលំដាប់ដែលបានប្រកាស ហើយផ្សេងទៀតទាំងអស់តម្រៀបតាមអក្ខរក្រម (
          <code>SORT_CREATOR_PROPERTIES_FIRST</code> និង{' '}
          <code>SORT_PROPERTIES_ALPHABETICALLY</code> បើក) ដែលជាមូលហេតុដែល <code>ProblemDetail</code>{' '}
          ចាប់ផ្តើមដោយ <code>detail</code>។ ការតម្រៀបនេះខុសពី Jackson 2 ដូច្នេះ client ឬតេស្តដែលប្រៀបធៀបអក្សរ
          JSON នឹងកត់សម្គាល់ពេលអ្នក upgrade។ សូមប្រៀបធៀបតម្លៃដែលបានញែករួចជំនួសវិញ។
        </p>

        <h3>ការកំណត់ដោយ properties</h3>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Property</th>
                <th>តម្លៃ</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>spring.jackson.default-property-inclusion</code></td>
                <td><code>always</code>, <code>non_null</code>, <code>non_absent</code>, <code>non_default</code>, <code>non_empty</code></td>
              </tr>
              <tr>
                <td><code>spring.jackson.property-naming-strategy</code></td>
                <td>ឈ្មោះ strategy ដូចជា <code>SNAKE_CASE</code></td>
              </tr>
              <tr>
                <td><code>{'spring.jackson.serialization.<feature>'}</code></td>
                <td>ថេរ <code>SerializationFeature</code>, <code>true</code> ឬ <code>false</code></td>
              </tr>
              <tr>
                <td><code>{'spring.jackson.deserialization.<feature>'}</code></td>
                <td>ថេរ <code>DeserializationFeature</code></td>
              </tr>
              <tr>
                <td><code>{'spring.jackson.mapper.<feature>'}</code></td>
                <td>ថេរ <code>MapperFeature</code></td>
              </tr>
              <tr>
                <td><code>{'spring.jackson.datatype.datetime.<feature>'}</code></td>
                <td>ថេរ <code>DateTimeFeature</code></td>
              </tr>
              <tr>
                <td><code>{'spring.jackson.datatype.enum.<feature>'}</code></td>
                <td>ថេរ <code>EnumFeature</code></td>
              </tr>
              <tr>
                <td><code>{'spring.jackson.json.read.<feature>'}</code>, <code>{'spring.jackson.json.write.<feature>'}</code></td>
                <td>ថេរ <code>JsonReadFeature</code> និង <code>JsonWriteFeature</code></td>
              </tr>
              <tr>
                <td><code>spring.jackson.date-format</code>, <code>spring.jackson.time-zone</code>, <code>spring.jackson.locale</code></td>
                <td>Pattern, zone និង locale។ <code>date-format</code> មិនបានផ្លាស់ប្តូរ <code>Instant</code> របស់យើងទេ ពេលកំណត់ជា <code>yyyy-MM-dd</code>។ ដើម្បីផ្លាស់ប្តូរលទ្ធផល <code>java.time</code> សូមប្រើ features <code>datetime</code>។</td>
              </tr>
              <tr>
                <td><code>spring.jackson.use-jackson2-defaults</code></td>
                <td><code>true</code> ប្រើការកំណត់ជិតនឹងអ្វីដែល Boot ធ្លាប់ប្រើជាមួយ Jackson 2</td>
              </tr>
              <tr>
                <td><code>spring.jackson.find-and-add-modules</code></td>
                <td>លំនាំដើម <code>true</code>; រក modules តាម <code>ServiceLoader</code></td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>លទ្ធផលពិតពី <code>/json/sample</code> និង <code>/books/99</code>៖</p>
        <pre>
          <code>{JACKSON_PROPS_OUTPUT}</code>
        </pre>
        <p>
          <code>use-jackson2-defaults</code> មានប្រយោជន៍អំឡុងពេល migration ព្រោះវាស្តារលំដាប់ property ចាស់។
          សូមគ្រោងដកវាចេញ ហើយទទួលយកលំនាំដើមថ្មី។
        </p>

        <h3>ការកែតម្រូវក្នុងកូដ</h3>
        <p>
          ពេលគ្មាន property សូមកំណត់ <code>JsonMapperBuilderCustomizer</code>។ វាបន្ថែមលើការកំណត់របស់ Boot
          ជំនួសឱ្យការជំនួសវា ហើយវាអនុវត្តចំពោះគ្រប់ mapper ដែលបង្កើតពី builder ដែល auto-configured។ Beans ប្រភេទ{' '}
          <code>JacksonModule</code> ត្រូវបានចុះឈ្មោះតាមរបៀបដូចគ្នា។
        </p>
        <pre>
          <code>{JSON_CUSTOMIZER}</code>
        </pre>
        <pre>
          <code>{JSON_CUSTOMIZER_OUTPUT}</code>
        </pre>
        <p>
          ជៀសវាងការកំណត់ bean <code>JsonMapper</code> ឬ <code>JsonMapper.Builder</code> ផ្ទាល់ខ្លួន
          លុះត្រាតែអ្នកចង់គ្រប់គ្រងទាំងស្រុង៖ ការធ្វើបែបនេះបិទការកំណត់ Jackson ទាំងអស់របស់ Boot រួមទាំងគ្រប់ property{' '}
          <code>spring.jackson.*</code>។ បើអ្នកជំនួសវា សូមសម្គាល់ bean ដោយ <code>@Primary</code>។
        </p>

        <h3>Serializers ផ្ទាល់ខ្លួន និង mixins</h3>
        <p>
          <code>@JacksonComponent</code> ចុះឈ្មោះ <code>ValueSerializer</code>,{' '}
          <code>ValueDeserializer</code> ឬ <code>KeyDeserializer</code> ជា bean នៅលើ class ផ្ទាល់ ឬនៅលើ nested
          classes។ វាគឺជា <code>@Component</code> ដូច្នេះ component scanning ធម្មតាអនុវត្ត ហើយអ្នកអាច inject
          beans ផ្សេងទៀតបាន។ <code>ObjectValueSerializer</code> និង <code>ObjectValueDeserializer</code>{' '}
          ជា classes មូលដ្ឋានជាជម្រើស សម្រាប់តម្លៃដែលសរសេរជា JSON objects។
        </p>
        <pre>
          <code>{JACKSON_COMPONENT}</code>
        </pre>
        <pre>
          <code>{JACKSON_COMPONENT_OUTPUT}</code>
        </pre>
        <p>
          Mixin បន្ថែម annotations របស់ Jackson ទៅ class ដែលអ្នកមិនអាចកែបាន ដូចជា class ពី library។ Boot រក classes{' '}
          <code>@JacksonMixin</code> ក្នុង packages របស់ application អ្នក។ នៅទីនេះ <code>SupplierRecord</code> មាន{' '}
          <code>getName</code> និង <code>getInternalCode</code> ហើយ mixin លាក់មួយទីពីរ៖
        </p>
        <pre>
          <code>{JACKSON_MIXIN}</code>
        </pre>
        <pre>
          <code>{JACKSON_MIXIN_OUTPUT}</code>
        </pre>

        <h3>Jackson 2, Gson, JSON-B និង Kotlin Serialization</h3>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Library</th>
                <th>Dependency</th>
                <th>Bean</th>
                <th>កំណត់ដោយ</th>
                <th>ប្រើវាពេល</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Jackson 2 (deprecated)</td>
                <td><code>spring-boot-jackson2</code></td>
                <td><code>ObjectMapper</code></td>
                <td><code>spring.jackson2.*</code>, <code>Jackson2ObjectMapperBuilderCustomizer</code></td>
                <td>តែជាស្ពានបណ្តោះអាសន្នពេល migrate ប៉ុណ្ណោះ។ វានឹងត្រូវដកចេញក្នុង release 4.x នៅពេលក្រោយ។</td>
              </tr>
              <tr>
                <td>Gson</td>
                <td><code>spring-boot-starter-gson</code></td>
                <td><code>Gson</code></td>
                <td><code>spring.gson.*</code>, <code>GsonBuilderCustomizer</code></td>
                <td>កូដដែលមានស្រាប់ពឹងផ្អែកលើវា។</td>
              </tr>
              <tr>
                <td>JSON-B</td>
                <td><code>spring-boot-starter-jsonb</code></td>
                <td><code>Jsonb</code></td>
                <td>Jakarta JSON-B API</td>
                <td>អ្នកត្រូវតែធ្វើតាមស្តង់ដារ Jakarta។ Eclipse Yasson ជា implementation ដែលគួរប្រើ។</td>
              </tr>
              <tr>
                <td>Kotlin Serialization</td>
                <td><code>spring-boot-starter-kotlinx-serialization-json</code></td>
                <td><code>Json</code></td>
                <td><code>spring.kotlinx.serialization.json.*</code></td>
                <td>Project Kotlin ដែលប្រើ classes <code>@Serializable</code>។ មិនបានដំណើរការសម្រាប់ទំព័រនេះទេ។</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          ការបន្ថែមមួយក្នុងចំណោមទាំងនេះ មិនប្តូរស្រទាប់ web ទៅវាទេ។ Jackson 3 នៅតែជា mapper សម្រាប់ HTTP
          រហូតដល់អ្នកកំណត់ <code>spring.http.converters.preferred-json-mapper</code> សម្រាប់ Spring MVC និង
          blocking clients ឬ <code>spring.http.codecs.preferred-json-mapper</code> សម្រាប់ WebFlux និង reactive
          clients។ យើងបានបន្ថែម <code>spring-boot-jackson2</code> និង starters Gson និង JSON-B ជាមួយគ្នា
          រួចសាកតម្លៃនីមួយៗលើ Spring MVC៖
        </p>
        <pre>
          <code>{JACKSON2_DEPENDENCY}</code>
        </pre>
        <pre>
          <code>{JSON_ENGINES_OUTPUT}</code>
        </pre>
        <p>
          សូមអានលទ្ធផលទាំងនេះដោយប្រុងប្រយ័ត្នមុននឹងប្តូរ។ Gson មិនអាចសរសេរ <code>java.time.Instant</code>{' '}
          ដោយគ្មាន adapter ទេ ដូច្នេះ endpoint បានត្រឡប់ 500 ហើយវាបានទម្លាក់ <code>title</code> ពី{' '}
          <code>ProblemDetail</code>។ JSON-B បានលុបចោល field null ហើយតម្រៀបអ្វីៗទាំងអស់។ Object ដូចគ្នាបង្កើត JSON
          ខុសគ្នាក្រោម library នីមួយៗ ដែលធ្វើឱ្យ clients ខូច។ សូមនៅជាមួយ Jackson 3 លុះត្រាតែអ្នកមានមូលហេតុផ្ទុយ។
        </p>

        <h2>4. Task execution និង scheduling</h2>
        <p>
          Boot auto-configure bean <code>AsyncTaskExecutor</code> ឈ្មោះ <code>applicationTaskExecutor</code>{' '}
          សម្រាប់កិច្ចការនៅផ្ទៃក្រោយ និង scheduler សម្រាប់កិច្ចការដដែលៗ។ គ្មានមួយណាធ្វើអ្វីសម្រាប់កូដរបស់អ្នកទេ
          រហូតដល់អ្នកបើកមុខងារ Spring ដែលត្រូវគ្នា៖
        </p>
        <pre>
          <code>{ASYNC_CONFIG}</code>
        </pre>

        <h3>ដំណើរការកិច្ចការនៅផ្ទៃក្រោយដោយ @Async</h3>
        <p>
          Method <code>@Async</code> ត្រឡប់ទៅអ្នកហៅភ្លាមៗ ហើយដំណើរការលើ thread នៃ pool។ ត្រឡប់{' '}
          <code>CompletableFuture</code> ដើម្បីឱ្យអ្នកហៅអាចទទួលលទ្ធផល ឬការបរាជ័យ។ Method <code>void</code>{' '}
          គ្មានវិធីរាយការណ៍ exception ទៅអ្នកហៅទេ។ តាមលំនាំដើម exception ត្រូវបានតែ log ប៉ុណ្ណោះ។
        </p>
        <pre>
          <code>{ASYNC_SERVICE}</code>
        </pre>
        <p>Controller មួយបានហៅ method នីមួយៗ ហើយរាយការណ៍ថា thread ណាបានធ្វើការងារ៖</p>
        <pre>
          <code>{ASYNC_OUTPUT}</code>
        </pre>
        <p>
          <code>async</code> ដំណើរការលើ thread នៃ pool <code>task-1</code>។ <code>selfInvoked</code>{' '}
          ដំណើរការលើ thread របស់ request ព្រោះ <code>buildReportViaThis</code> ហៅ <code>buildReport</code>{' '}
          តាម <code>this</code> ហើយដូច្នេះរំលង proxy។ គ្មានការព្រមានទេ។ ដើម្បីជួសជុល សូមផ្លាស់ method{' '}
          <code>@Async</code> ទៅ bean ផ្សេង ហើយ inject bean នោះ។ ដែនកំណត់ពាក់ព័ន្ធពីរ៖ method ត្រូវតែហៅបានតាម proxy
          ដូច្នេះកុំធ្វើឱ្យវាជា <code>private</code> ឬ <code>final</code> ហើយកិច្ចការលើ thread ផ្សេង មិនចូលរួមក្នុង
          transaction <code>@Transactional</code> របស់អ្នកហៅទេ។
        </p>

        <h3>ការកំណត់ pool</h3>
        <pre>
          <code>{TASK_POOL_PROPS}</code>
        </pre>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Property</th>
                <th>លំនាំដើម</th>
                <th>កំណត់សម្គាល់</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>spring.task.execution.pool.core-size</code></td>
                <td><code>8</code></td>
                <td>Threads ដែលរក្សាទុកសម្រាប់បន្ទុកធម្មតា។ Core threads ទំនេរផុតពេលតាមលំនាំដើម (<code>allow-core-thread-timeout</code> គឺ <code>true</code>)។</td>
              </tr>
              <tr>
                <td><code>spring.task.execution.pool.queue-capacity</code></td>
                <td>គ្មានកំណត់</td>
                <td>កិច្ចការរង់ចាំនៅទីនេះ ពេល core threads ទាំងអស់រវល់។</td>
              </tr>
              <tr>
                <td><code>spring.task.execution.pool.max-size</code></td>
                <td>គ្មានកំណត់</td>
                <td>Threads បន្ថែមចាប់ផ្តើមតែពេល queue ពេញ ដូច្នេះវាត្រូវបានមិនអើពើ ខណៈ queue គ្មានកំណត់។</td>
              </tr>
              <tr>
                <td><code>spring.task.execution.pool.keep-alive</code></td>
                <td><code>60s</code></td>
                <td>រយៈពេលដែល thread ទំនេរនៅរស់។</td>
              </tr>
              <tr>
                <td><code>spring.task.execution.thread-name-prefix</code></td>
                <td><code>task-</code></td>
                <td>បង្ហាញក្នុង logs និង thread dumps។</td>
              </tr>
              <tr>
                <td><code>spring.task.execution.shutdown.await-termination</code></td>
                <td><code>false</code></td>
                <td>រង់ចាំកិច្ចការដែលកំពុងដំណើរការពេល shutdown រហូតដល់ <code>await-termination-period</code>។ បិទតាមលំនាំដើម ដូច្នេះកិច្ចការអាចត្រូវកាត់ផ្តាច់។</td>
              </tr>
              <tr>
                <td><code>spring.task.execution.mode</code></td>
                <td><code>auto</code></td>
                <td><code>force</code> បង្កើត executor ទោះបីអ្នកបានកំណត់ bean <code>Executor</code> ផ្ទាល់ខ្លួនក៏ដោយ។</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          <strong>Queue លំនាំដើមជាហានិភ័យពិតប្រាកដពេលបន្ទុកខ្ពស់។</strong> ជាមួយ queue គ្មានកំណត់ pool
          មិនលូតលាស់លើស 8 threads ទេ ហើយកិច្ចការគរក្នុង memory រហូតដល់ heap អស់។ បើកិច្ចការអាចមកលឿនជាងវាចប់
          សូមកំណត់ <code>queue-capacity</code> និង <code>max-size</code>។ ពេលទាំងពីរពេញ កិច្ចការថ្មីត្រូវបានបដិសេធដោយ
          exception ដូច្នេះត្រូវសម្រេចថាអ្នកហៅគួរធ្វើអ្វីនៅពេលនោះ។
        </p>

        <h3>Executor ដាច់ដោយឡែកសម្រាប់ការងារមួយប្រភេទ</h3>
        <p>
          ប្រើ pool ដាច់ដោយឡែក ពេលកិច្ចការយឺតមួយប្រភេទមិនត្រូវរារាំងកិច្ចការផ្សេងទៀត ដូចជាការផ្ញើ email។ Bean{' '}
          <code>Executor</code> ធម្មតានឹងធ្វើឱ្យ executor auto-configured ដកខ្លួនចេញ ដែលប៉ះពាល់ async requests របស់
          Spring MVC និងផ្សេងៗទៀត។ សូមប្រកាស bean ជាមួយ <code>defaultCandidate = false</code>{' '}
          ដើម្បីឱ្យមានទាំងពីរ ហើយប្រើ <code>ThreadPoolTaskExecutorBuilder</code> ដែល Boot ផ្តល់ឱ្យ
          ដើម្បីឱ្យ pool របស់អ្នកចាប់ផ្តើមពីការកំណត់ដូចគ្នា។
        </p>
        <pre>
          <code>{OWN_EXECUTOR}</code>
        </pre>
        <pre>
          <code>{OWN_EXECUTOR_USE}</code>
        </pre>
        <p>
          លទ្ធផលក្នុងផ្នែកមុនបង្ហាញ <code>namedExecutor</code> ដំណើរការលើ <code>email-1</code>។
          បើអ្នកចង់ជំនួស executor រួមវិញ សូមកំណត់ bean ឈ្មោះ <code>applicationTaskExecutor</code> ព្រោះ Spring MVC,
          WebFlux និង Spring for GraphQL រកឈ្មោះនោះ។ Boot ក៏ផ្តល់{' '}
          <code>SimpleAsyncTaskExecutorBuilder</code>, <code>ThreadPoolTaskSchedulerBuilder</code> និង{' '}
          <code>SimpleAsyncTaskSchedulerBuilder</code> ផងដែរ។
        </p>

        <h3>កិច្ចការដដែលៗដោយ @Scheduled</h3>
        <pre>
          <code>{SCHEDULED}</code>
        </pre>
        <pre>
          <code>{SCHEDULED_OUTPUT}</code>
        </pre>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Attribute</th>
                <th>អត្ថន័យ</th>
                <th>ជ្រើសវាពេល</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>fixedDelay</code>, <code>fixedDelayString</code></td>
                <td>រង់ចាំរយៈពេលនេះ បន្ទាប់ពីការដំណើរការមុនចប់។</td>
                <td>ការដំណើរការមិនត្រូវត្រួតគ្នា ឬជិតគ្នាពេក។ នេះជាលំនាំដើមដែលមានសុវត្ថិភាពបំផុត។</td>
              </tr>
              <tr>
                <td><code>fixedRate</code>, <code>fixedRateString</code></td>
                <td>ចាប់ផ្តើមតាមចន្លោះពេលនេះ គិតពីការចាប់ផ្តើមមុន។</td>
                <td>អ្នកត្រូវការល្បឿនថេរ ហើយការដំណើរការនីមួយៗខ្លីជាងចន្លោះពេលច្រើន។</td>
              </tr>
              <tr>
                <td><code>cron</code>, <code>zone</code></td>
                <td>ប្រាំមួយ fields៖ វិនាទី នាទី ម៉ោង ថ្ងៃ ខែ ថ្ងៃក្នុងសប្តាហ៍។</td>
                <td>កិច្ចការត្រូវរត់នៅម៉ោងជាក់លាក់។ កំណត់ <code>zone</code> បើមិនដូច្នោះទេវាតាម time zone របស់ server។</td>
              </tr>
              <tr>
                <td><code>initialDelay</code>, <code>initialDelayString</code></td>
                <td>រង់ចាំមុនការដំណើរការដំបូង។</td>
                <td>កិច្ចការមិនគួរចាប់ផ្តើមអំឡុងពេល application កំពុងចាប់ផ្តើម។</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          ទម្រង់ <code>String</code> ទទួល placeholders និងតម្លៃដូចជា <code>30s</code>{' '}
          ដូច្នេះកាលវិភាគអាចមកពីការកំណត់បាន។
        </p>
        <p>
          <strong>Scheduler មាន thread តែមួយតាមលំនាំដើម</strong>{' '}
          (<code>spring.task.scheduling.pool.size=1</code>)។ កិច្ចការយឺតមួយពន្យារកិច្ចការផ្សេងទៀតទាំងអស់ក្នុង application។
          តម្លើងទំហំ បើកិច្ចការអាចត្រួតគ្នា ឬឱ្យកិច្ចការវែងបញ្ជូនការងារទៅ method <code>@Async</code>។ ឈ្មោះ thread
          ប្រើ <code>spring.task.scheduling.thread-name-prefix</code> លំនាំដើម <code>scheduling-</code>។
        </p>
        <p>
          <strong>Instance នីមួយៗដំណើរការគ្រប់កិច្ចការ។</strong> ជាមួយ application បីច្បាប់ របាយការណ៍ពេលយប់ដំណើរការបីដង។
          Spring គ្មានការសម្របសម្រួលស្រាប់រវាង instances ទេ។ សូមប្រើ lock ខាងក្រៅ កិច្ចការរបស់ platform ដូចជា
          Kubernetes CronJob ឬ <Link to="/docs/spring-boot-integration">Quartz</Link> ជាមួយ database រួម។
        </p>

        <h3>Virtual threads</h3>
        <p>
          Virtual thread គឺជា thread ស្រាលដែល JVM គ្រប់គ្រង។ វាបញ្ចេញ carrier thread របស់វា ខណៈរង់ចាំ I/O ដូច្នេះការហៅ
          blocking ចំណាយតិចតួចណាស់។ កំណត់ <code>spring.threads.virtual.enabled=true</code> នៅលើ Java 21
          ឬថ្មីជាងនេះ។ Boot ណែនាំយ៉ាងមុតមាំឱ្យប្រើ Java 24 ឬថ្មីជាងនេះ ដែលបានដកករណីភាគច្រើនដែល virtual thread
          រារាំង carrier របស់វា។ បន្ទាប់មក Tomcat, executor auto-configured និង scheduler ប្រើ virtual threads៖
        </p>
        <pre>
          <code>{VIRTUAL_OUTPUT}</code>
        </pre>
        <p>
          Pool ដែលអ្នកបង្កើតខ្លួនឯង <code>email-1</code> នៅតែលើ platform thread ព្រោះ{' '}
          <code>ThreadPoolTaskExecutorBuilder</code> តែងតែបង្កើត pool ពិត។ ប្រើ{' '}
          <code>SimpleAsyncTaskExecutorBuilder</code> បើអ្នកចង់ឱ្យ executor របស់អ្នកធ្វើតាមការកំណត់នេះ។ Properties
          របស់ pool ដូចជា <code>pool.max-size</code> និង <code>server.tomcat.threads.max</code> លែងមានឥទ្ធិពល
          ដូច្នេះគ្មានអ្វីកំណត់ភាពស្របគ្នាទៀតទេ។ សូមការពារធនធានកម្រដោយខ្លួនឯង៖ connection pool នៅតែមានទំហំថេរ ហើយ{' '}
          <code>spring.task.execution.simple.concurrency-limit</code> កំណត់ចំនួនកិច្ចការ។
        </p>
        <p>
          <strong>Virtual threads ជា daemon threads ហើយវាអាចបញ្ចប់កម្មវិធីរបស់អ្នក។</strong>{' '}
          យើងបានចាប់ផ្តើមគំរូដោយគ្មាន web server៖
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Arguments</th>
                <th>លទ្ធផល</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>--spring.main.web-application-type=none</code></td>
                <td>បន្តដំណើរការ ព្រោះ scheduler thread ប្រភេទ platform រក្សា JVM ឱ្យនៅបើក។</td>
              </tr>
              <tr>
                <td>ដូចគ្នា បូកនឹង <code>--spring.threads.virtual.enabled=true</code></td>
                <td>ចេញភ្លាមៗដោយកូដ 0 ហើយគ្មាន scheduled job ណាដំណើរការទេ។</td>
              </tr>
              <tr>
                <td>ដូចគ្នា បូកនឹង <code>--spring.main.keep-alive=true</code></td>
                <td>បន្តដំណើរការ ហើយ scheduled job ដំណើរការ។</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2>5. Aspect-oriented programming</h2>
        <p>
          Aspect គឺជាកូដដែលដំណើរការជុំវិញ methods ជាច្រើន ដោយ methods ទាំងនោះមិនបាច់និយាយពីវា ដូចជាការវាស់ពេល
          audit ឬការពិនិត្យសិទ្ធិ។ បន្ថែម <code>spring-boot-starter-aspectj</code> ដែលនាំមកនូវ annotations និង
          weaver library របស់ AspectJ ហើយ Boot បើកការគាំទ្រ proxy ដូច្នេះមិនត្រូវការ{' '}
          <code>@EnableAspectJAutoProxy</code> ទេ។ ក្នុង Spring Boot 4 starter នេះជំនួស{' '}
          <code>spring-boot-starter-aop</code>។
        </p>
        <pre>
          <code>{ASPECT_POM}</code>
        </pre>
        <pre>
          <code>{ASPECT}</code>
        </pre>
        <pre>
          <code>{ASPECT_OUTPUT}</code>
        </pre>
        <p>
          String ក្នុង <code>@Around</code> គឺជា pointcut ដែលជ្រើស methods ត្រូវរុំ។ នៅទីនេះវាជ្រើស methods ក្នុង classes{' '}
          <code>@RestController</code> នៅក្រោម package របស់ application។ រក្សា pointcuts ឱ្យតូចចង្អៀត៖ pointcut ធំទូលាយ
          បន្ថែមបន្ទុកលើការហៅជាច្រើន ហើយអាចរុំ beans ដែលអ្នកមិនបានចង់។ ត្រូវហៅ <code>proceed()</code> ជានិច្ចក្នុង
          advice <code>@Around</code> បើមិនដូច្នោះទេ method ពិតមិនដំណើរការទេ។
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Property</th>
                <th>លំនាំដើម</th>
                <th>អត្ថន័យ</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>spring.aop.auto</code></td>
                <td><code>true</code></td>
                <td>បើកការគាំទ្រ proxy សម្រាប់ aspects។</td>
              </tr>
              <tr>
                <td><code>spring.aop.proxy-target-class</code></td>
                <td><code>true</code></td>
                <td>បង្កើត proxies ប្រភេទ subclass (CGLIB)។ កំណត់ <code>false</code> ដើម្បីប្រើ JDK interface proxies។</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          Aspects ដែលអនុវត្តតាមរបៀបនេះមានដែនកំណត់ដូច <code>@Async</code>។ វាអនុវត្តតែចំពោះ Spring beans
          មិនមែន objects ដែលអ្នកបង្កើតដោយ <code>new</code> ទេ។ វាខកខានការហៅតាម <code>this</code>។ Proxies ប្រភេទ subclass
          មិនអាច override methods <code>final</code> ឬ extend classes <code>final</code> បានទេ។ មុននឹងសរសេរ aspect
          សូមពិនិត្យថាតើ <Link to="/docs/spring-boot-web">filter ឬ interceptor</Link> សមឬទេ៖ សម្រាប់អ្វីដែលទាក់ទងនឹង
          HTTP requests ពួកវាសាមញ្ញជាង ហើយឃើញ request ទាំងមូល។ Weaving ពេល compile ឬពេល load ដកដែនកំណត់ទាំងនេះ
          ប៉ុន្តែត្រូវការការរៀបចំ build ឬ JVM បន្ថែម ហើយកម្រនឹងសមនឹងការខិតខំ។
        </p>

        <h2>6. Internationalization</h2>
        <p>
          Boot បង្កើត bean <code>MessageSource</code> ដែលរកអក្សរតាម key និងភាសា ភ្លាមៗពេលវារកឃើញ{' '}
          <code>messages.properties</code> នៅ root នៃ classpath។ ឯកសារដែលគ្មានបច្ច័យភាសាគឺចាំបាច់។
          បើអ្នកផ្តល់តែ <code>messages_km.properties</code> នោះគ្មាន <code>MessageSource</code>{' '}
          ត្រូវបាន auto-configure ទេ។
        </p>
        <pre>
          <code>{MESSAGES_FILES}</code>
        </pre>
        <pre>
          <code>{GREETING_CONTROLLER}</code>
        </pre>
        <pre>
          <code>{GREETING_OUTPUT}</code>
        </pre>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Property</th>
                <th>លំនាំដើម</th>
                <th>អត្ថន័យ</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>spring.messages.basename</code></td>
                <td><code>messages</code></td>
                <td>ឈ្មោះ bundles បំបែកដោយក្បៀស ដូចជា <code>messages,config.i18n.errors</code>។</td>
              </tr>
              <tr>
                <td><code>spring.messages.encoding</code></td>
                <td><code>UTF-8</code></td>
                <td>អក្សរខ្មែរអាចសរសេរដោយផ្ទាល់ក្នុងឯកសារ។</td>
              </tr>
              <tr>
                <td><code>spring.messages.fallback-to-system-locale</code></td>
                <td><code>true</code></td>
                <td>អ្វីដែលត្រូវសាក ពេលភាសាមួយគ្មានឯកសារ។</td>
              </tr>
              <tr>
                <td><code>spring.messages.cache-duration</code></td>
                <td>Cache ជារៀងរហូត</td>
                <td>កំណត់រយៈពេល ដើម្បីផ្ទុកឯកសារឡើងវិញអំឡុងពេល development។</td>
              </tr>
              <tr>
                <td><code>spring.messages.use-code-as-default-message</code></td>
                <td><code>false</code></td>
                <td>ត្រឡប់ key ជំនួសឱ្យការបោះ exception ពេលខ្វះសារ។</td>
              </tr>
              <tr>
                <td><code>spring.messages.common-messages</code></td>
                <td>គ្មាន</td>
                <td>ឯកសារ properties ដែលមានសាររួមសម្រាប់គ្រប់ភាសា។</td>
              </tr>
              <tr>
                <td><code>spring.web.locale-resolver</code></td>
                <td><code>accept-header</code></td>
                <td>ប្រើ header <code>Accept-Language</code> ឬ <code>fixed</code> ដើម្បីប្រើ <code>spring.web.locale</code> ជានិច្ច។</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          <strong>កំណត់ <code>spring.messages.fallback-to-system-locale=false</code> នៅលើ servers។</strong>{' '}
          តាមលំនាំដើម ភាសាដែលអ្នកគ្មានឯកសារ នឹងត្រឡប់ទៅភាសារបស់ម៉ាស៊ីន មិនមែនឯកសារលំនាំដើមរបស់អ្នកទេ ដូច្នេះ
          request ដូចគ្នាទទួលបានអក្សរខុសគ្នាអាស្រ័យលើ server៖
        </p>
        <pre>
          <code>{FALLBACK_OUTPUT}</code>
        </pre>
        <p>
          សារ validation ប្រើឯកសារដូចគ្នា។ ដាក់ key ក្នុងវង់ក្រចកអង្កាញ់ ហើយ Boot ភ្ជាប់ validator ទៅ{' '}
          <code>MessageSource</code>។ តេស្តមួយបានបញ្ជាក់ថា ជាមួយ locale <code>km</code> ចំណងជើងទទេបង្កើត{' '}
          <code>ត្រូវការចំណងជើង</code>៖
        </p>
        <pre>
          <code>{VALIDATION_MESSAGE}</code>
        </pre>

        <h2>7. SSL bundles</h2>
        <p>
          SSL bundle គឺជាសំណុំវិញ្ញាបនបត្រ និង keys ដែលមានឈ្មោះ ដែលអ្នកកំណត់ម្តងក្នុង properties ហើយយោងតាមឈ្មោះ។ Web
          server, <Link to="/docs/spring-boot-integration">HTTP clients</Link>, database drivers និង message
          brokers អាចប្រើការកំណត់តែមួយ ដូច្នេះអ្នកលែងកំណត់ trust material ដាច់ដោយឡែកសម្រាប់នីមួយៗ។ Key store
          ផ្ទុកវិញ្ញាបនបត្រ និង private key របស់អ្នក ដែល server បង្ហាញ។ Trust store ផ្ទុកវិញ្ញាបនបត្រដែលអ្នកទុកចិត្ត
          ដែល client ប្រើដើម្បីពិនិត្យ server។
        </p>

        <h3>Bundles ប្រភេទ Java KeyStore</h3>
        <p>
          ប្រើ prefix <code>spring.ssl.bundle.jks</code> សម្រាប់ឯកសារ JKS ឬ PKCS12។ បង្កើត key store
          self-signed សម្រាប់ development ដោយ <code>keytool</code> ដែលមកជាមួយ JDK៖
        </p>
        <pre>
          <code>{KEYTOOL}</code>
        </pre>
        <pre>
          <code>{SSL_JKS}</code>
        </pre>
        <pre>
          <code>{SSL_JKS_OUTPUT}</code>
        </pre>
        <p>
          ឥឡូវ application ទទួលតែ HTTPS នៅលើ port នោះ។ HTTP ធម្មតាបានទទួល 400។ កុំទុកពាក្យសម្ងាត់ពិតក្នុងឯកសារ
          properties។ ផ្តល់វាពីអថេរ environment ឬឃ្លាំងសម្ងាត់ ដូចដែលទំព័រ{' '}
          <Link to="/docs/spring-boot-configuration">ការកំណត់រចនាសម្ព័ន្ធ</Link> ពិពណ៌នា។ Client
          ដែលត្រូវការតែទុកចិត្ត server កំណត់ <code>{'spring.ssl.bundle.jks.<name>.truststore.location'}</code> និង{' '}
          <code>{'spring.ssl.bundle.jks.<name>.truststore.password'}</code> ជំនួសវិញ។ ឈ្មោះ bundles
          តែងតែទៅជាអក្សរតូច ពេលកំណត់តាមអថេរ environment។
        </p>

        <h3>Bundles ប្រភេទ PEM និងការផ្ទុកឡើងវិញ</h3>
        <p>
          ប្រើ prefix <code>spring.ssl.bundle.pem</code> សម្រាប់ឯកសារវិញ្ញាបនបត្រ និង key ទម្រង់ PEM ដែលជាទម្រង់ដែល
          Let&apos;s Encrypt និងឧបករណ៍ភាគច្រើនបង្កើត។ Keys គួរនៅក្នុងទម្រង់ PKCS#8 ចាប់ផ្តើមដោយ{' '}
          <code>-----BEGIN PRIVATE KEY-----</code>។ តម្លៃអាចជាទីតាំង តម្លៃ <code>base64:</code> ឬអក្សរ PEM ផ្ទាល់។
        </p>
        <p>
          ជាមួយ <code>reload-on-update=true</code> file watcher ជំនួសវិញ្ញាបនបត្រពេលឯកសារផ្លាស់ប្តូរ ដោយមិនចាំបាច់ restart។
          វារង់ចាំរយៈពេលស្ងាត់មួយបន្ទាប់ពីការផ្លាស់ប្តូរចុងក្រោយ ដើម្បីកុំឱ្យអានឯកសារដែលសរសេរបានពាក់កណ្តាល។ លំនាំដើមគឺ{' '}
          <code>10s</code> ហើយឧទាហរណ៍កាត់វាឱ្យខ្លីសម្រាប់តេស្ត។ ទីតាំងត្រូវតែជាផ្លូវ <code>file:</code>។
        </p>
        <pre>
          <code>{SSL_PEM}</code>
        </pre>
        <p>យើងបានជំនួសឯកសារទាំងពីរ ខណៈ server កំពុងដំណើរការ ហើយសួររកវិញ្ញាបនបត្ររបស់វា៖</p>
        <pre>
          <code>{SSL_RELOAD_OUTPUT}</code>
        </pre>
        <p>
          ការផ្ទុកឡើងវិញដំណើរការតែកន្លែងដែលអ្នកប្រើគាំទ្រវា។ ឯកសារផ្លូវការដាក់ឈ្មោះ web servers Tomcat និង Netty។
          វិញ្ញាបនបត្រដែល Certbot បន្តធ្វើការតាមរបៀបដូចគ្នា ព្រោះ watcher ដើរតាម symbolic links ក្នុង{' '}
          <code>/etc/letsencrypt/live</code>។ Boot មិនស្នើសុំ ឬបន្តវិញ្ញាបនបត្រដោយខ្លួនវាទេ។
        </p>

        <h3>ការប្រើ bundle ក្នុងកូដរបស់អ្នក</h3>
        <p>
          Inject <code>SslBundles</code> ហើយយក bundle តាមឈ្មោះ។ <code>createSslContext()</code> ផ្តល់{' '}
          <code>SSLContext</code> ដែលរួចរាល់, <code>getStores()</code> និង <code>getManagers()</code> ផ្តល់
          objects កម្រិតទាបជាង ហើយ <code>addBundleUpdateHandler</code> ប្រាប់អ្នកពេលវាផ្ទុកឡើងវិញ។
        </p>
        <pre>
          <code>{SSL_PROBE}</code>
        </pre>
        <p>
          ឈ្មោះខុសបរាជ័យពេលចាប់ផ្តើមដោយ{' '}
          <code>NoSuchSslBundleException: SSL bundle name &apos;nosuch&apos; cannot be found</code>។
          ការអនុវត្ត bundle ទៅ server មានជម្រើសបន្ថែមនៅទំព័រ <Link to="/docs/spring-boot-web">Web</Link>។
        </p>

        <h2>8. ការសរសេរ auto-configuration និង starter ផ្ទាល់ខ្លួន</h2>
        <p>
          សរសេរវាពេល applications ជាច្រើនក្នុងស្ថាប័នរបស់អ្នក ត្រូវការ beans រៀបចំតាមរបៀបដូចគ្នា ដូចជា client រួមសម្រាប់សេវាខាងក្នុង។
          ក្នុង application តែមួយ <code>@Configuration</code> ធម្មតាសាមញ្ញជាង។ ឧទាហរណ៍ខាងក្រោមគឺជា project
          ច្រើន modules តូចមួយ ដែលយើងបាន build និងដំណើរការ។
        </p>
        <pre>
          <code>{STARTER_LAYOUT}</code>
        </pre>

        <h3>Class auto-configuration</h3>
        <pre>
          <code>{AUTO_CONFIG}</code>
        </pre>
        <pre>
          <code>{AUTO_CONFIG_PROPS}</code>
        </pre>
        <p>
          Boot មិនរក class នេះដោយ scanning ទេ។ រាយវាក្នុងឯកសារ imports មួយ class ក្នុងមួយបន្ទាត់។ <code>#</code>{' '}
          ចាប់ផ្តើម comment៖
        </p>
        <pre>
          <code>{AUTO_CONFIG_IMPORTS}</code>
        </pre>
        <p>ច្បាប់ដែលធ្វើឱ្យ auto-configuration មានឥរិយាបថល្អ៖</p>
        <ul>
          <li>
            ផ្ទុកវាតែតាមឯកសារ imports ប៉ុណ្ណោះ។ រក្សាវាក្នុង package ផ្ទាល់ខ្លួន ដើម្បីកុំឱ្យ component scan របស់ application
            ណាយកវា ហើយកុំដាក់ <code>@ComponentScan</code> លើវា។ ប្រើ <code>@Import</code> ដើម្បីនាំ classes ផ្សេងទៀតចូល។
          </li>
          <li>
            ដាក់ <code>@ConditionalOnMissingBean</code> លើ bean នីមួយៗ ដើម្បីឱ្យ application អាចជំនួសវាដោយកំណត់ផ្ទាល់ខ្លួន។
          </li>
          <li>
            ត្រឡប់ប្រភេទជាក់លាក់បំផុតពី method <code>@Bean</code> នីមួយៗ ព្រោះលក្ខខណ្ឌ bean អាចឃើញតែប្រភេទក្នុង
            method signature។
          </li>
          <li>
            ដើម្បីគ្រប់គ្រងលំដាប់ធៀបនឹង auto-configurations ផ្សេងទៀត សូមប្រើ attributes <code>before</code> និង{' '}
            <code>after</code> របស់ <code>@AutoConfiguration</code> ឬ <code>@AutoConfigureOrder</code>។ លំដាប់ប៉ះពាល់ពេល
            beans ត្រូវបានកំណត់ មិនមែនពេលវាត្រូវបានបង្កើតទេ។
          </li>
          <li>
            បើអ្នកផ្លាស់ទី class សូមបន្ថែមឯកសារ{' '}
            <code>META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.replacements</code>{' '}
            ដែលភ្ជាប់ឈ្មោះចាស់ទៅឈ្មោះថ្មី។
          </li>
        </ul>

        <h3>Condition annotations</h3>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Annotation</th>
                <th>អនុវត្តពេល</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>@ConditionalOnClass</code>, <code>@ConditionalOnMissingClass</code></td>
                <td>Class មួយមាន ឬគ្មាននៅលើ classpath។ នៅលើ method <code>@Bean</code> ដែលប្រភេទត្រឡប់អាចខ្វះ សូមផ្លាស់លក្ខខណ្ឌទៅ class <code>@Configuration</code> ក្នុង។</td>
              </tr>
              <tr>
                <td><code>@ConditionalOnBean</code>, <code>@ConditionalOnMissingBean</code></td>
                <td>Bean មួយមាន ឬគ្មាន។ ប្រើតែលើ classes auto-configuration ដែលផ្ទុកក្រោយ beans របស់អ្នកប្រើ។ កន្លែងផ្សេង លទ្ធផលអាស្រ័យលើលំដាប់ផ្ទុក។</td>
              </tr>
              <tr>
                <td><code>@ConditionalOnProperty</code>, <code>@ConditionalOnBooleanProperty</code></td>
                <td>Property មួយមានតម្លៃ។ <code>matchIfMissing</code> សម្រេចអ្វីដែលកើតឡើងពេលវាគ្មាន។</td>
              </tr>
              <tr>
                <td><code>@ConditionalOnResource</code></td>
                <td>ឯកសារ ឬ resource លើ classpath មាន។</td>
              </tr>
              <tr>
                <td><code>@ConditionalOnWebApplication</code>, <code>@ConditionalOnNotWebApplication</code></td>
                <td>Application ជា ឬមិនមែនជា web application។</td>
              </tr>
              <tr>
                <td><code>@ConditionalOnWarDeployment</code>, <code>@ConditionalOnNotWarDeployment</code></td>
                <td>Application ជា ឬមិនមែនជា WAR ដែល deploy ទៅ servlet container។</td>
              </tr>
              <tr>
                <td><code>@ConditionalOnThreading</code></td>
                <td>កំពុងប្រើ virtual threads ឬ platform threads។</td>
              </tr>
              <tr>
                <td><code>@ConditionalOnExpression</code></td>
                <td>កន្សោម SpEL ពិត។ ការយោងទៅ bean នៅទីនេះបង្កើតវាលឿនពេក ដូច្នេះត្រូវជៀសវាង។</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h3>ការតេស្តដោយ ApplicationContextRunner</h3>
        <p>
          <code>ApplicationContextRunner</code> ចាប់ផ្តើម context តូចមួយសម្រាប់តេស្តនីមួយៗ ដូច្នេះអ្នកអាចពិនិត្យគ្រប់បន្សំនៃ
          beans របស់អ្នកប្រើ properties និង classpath ដោយមិនត្រូវការ application ពេញលេញ។ ប្រើ{' '}
          <code>WebApplicationContextRunner</code> ឬ <code>ReactiveWebApplicationContextRunner</code>{' '}
          សម្រាប់ការកំណត់ដែលសម្រាប់តែ web។ តេស្តទាំងប្រាំខាងក្រោមជាប់ទាំងអស់៖
        </p>
        <pre>
          <code>{AUTO_CONFIG_TEST}</code>
        </pre>

        <h3>ការ build modules</h3>
        <p>
          Module autoconfigure ដំណើរការ annotation processors ពីរ។{' '}
          <code>spring-boot-autoconfigure-processor</code> សរសេរ{' '}
          <code>META-INF/spring-autoconfigure-metadata.properties</code> ដែលអនុញ្ញាតឱ្យ Boot រំលង classes
          ដែលមិនត្រូវលក្ខខណ្ឌឱ្យបានឆាប់ ហើយចាប់ផ្តើមលឿនជាង។ <code>spring-boot-configuration-processor</code> សរសេរ{' '}
          <code>META-INF/spring-configuration-metadata.json</code> ដែលផ្តល់ការបំពេញស្វ័យប្រវត្តិដល់ IDEs
          និងការពិពណ៌នាពី Javadoc នៃ fields របស់អ្នក។ ឯកសារទាំងពីរមាននៅក្នុង jar ដែលយើងបាន build។ ជាមួយ Gradle
          សូមប្រកាសវាក្នុងការកំណត់ <code>annotationProcessor</code>។
        </p>
        <pre>
          <code>{AUTO_CONFIG_POM}</code>
        </pre>
        <p>
          Starter គឺជា jar ទទេ។ <code>pom.xml</code> របស់វារាយតែ dependencies ហើយវាត្រូវតែទៅដល់{' '}
          <code>spring-boot-starter</code> ដោយផ្ទាល់ ឬតាម starter ផ្សេង៖
        </p>
        <pre>
          <code>{STARTER_POM}</code>
        </pre>
        <p>Application មួយបន្ថែម starter, inject <code>GreetingService</code> ហើយដំណើរការ៖</p>
        <pre>
          <code>{STARTER_OUTPUT}</code>
        </pre>
        <p>
          បញ្ចូល modules ទាំងពីរជាមួយគ្នា បើ library គ្មានមុខងារជាជម្រើស។ ការបំបែកមានប្រយោជន៍ពេលអ្នកប្រើខ្លះចង់បាន
          auto-configuration ជាមួយ dependencies ខុសគ្នា។
        </p>

        <h3>ច្បាប់ដាក់ឈ្មោះ</h3>
        <ul>
          <li>
            កុំចាប់ផ្តើមឈ្មោះ artifact ដោយ <code>spring-boot</code> ទោះបីនៅក្រោម group ID របស់អ្នកក៏ដោយ។ ប្រើ{' '}
            <code>acme-spring-boot</code> និង <code>acme-spring-boot-starter</code> ព្រមទាំង{' '}
            <code>acme-spring-boot-starter-test</code> សម្រាប់ starter តេស្ត។
          </li>
          <li>
            ប្រើ prefix property ដែលជារបស់អ្នក ដូចជា <code>acme</code>។ កុំបន្ថែម keys ក្រោម <code>server</code>,{' '}
            <code>management</code> ឬ <code>spring</code> ដែល Boot អាចផ្លាស់ប្តូរ។
          </li>
          <li>
            ក្នុង Javadoc នៃ field សូមសរសេរអក្សរធម្មតា។ កុំចាប់ផ្តើមដោយ &ldquo;The&rdquo; ឬ &ldquo;A&rdquo;
            ចាប់ផ្តើម booleans ដោយ &ldquo;Whether&rdquo; ឬ &ldquo;Enable&rdquo; ហើយប្រើ <code>Duration</code>{' '}
            ជំនួស <code>long</code> សម្រាប់ពេលវេលា។
          </li>
        </ul>

        <h2>9. ការគាំទ្រ Kotlin</h2>
        <p>
          Boot ធ្វើការជាមួយ Kotlin តាមការគាំទ្រក្នុង Spring Framework, Spring Data និង Reactor។ Kotlin
          មិនបានដំណើរការសម្រាប់ទំព័រនេះទេ។ សេចក្តីសង្ខេបនេះធ្វើតាម{' '}
          <Ext href={`${DOCS}/reference/features/kotlin.html`}>ជំពូក Kotlin ផ្លូវការ</Ext>។ ការចាប់ផ្តើមងាយបំផុតគឺ
          project Kotlin ពី <Ext href="https://start.spring.io/">start.spring.io</Ext> ដែលរៀបចំអ្វីៗខាងក្រោមទាំងអស់។
        </p>
        <ul>
          <li>
            <strong>តម្រូវការ៖</strong> Kotlin 2.2 ឬថ្មីជាងនេះ ជាមួយ <code>kotlin-stdlib</code> និង{' '}
            <code>kotlin-reflect</code> នៅលើ classpath។ Boot គ្រប់គ្រង version Kotlin៖ កំណត់{' '}
            <code>kotlin.version</code> ជាមួយ Maven ចំណែក Gradle ធ្វើតាម plugin Kotlin។
          </li>
          <li>
            <strong>Compiler flag៖</strong> ឯកសារផ្លូវការណែនាំ{' '}
            <code>-Xannotation-default-target=param-property</code> ដើម្បីជៀសវាងការព្រមានអំពី annotation target។
          </li>
          <li>
            <strong>Classes បើក៖</strong> Classes Kotlin ជា final តាមលំនាំដើម ហើយ proxies មិនអាច subclass វាបានទេ។
            Compiler plugin <code>kotlin-spring</code> បើក classes ដែលមាន annotation របស់ Spring ជូនអ្នក។
          </li>
          <li>
            <strong>JSON៖</strong> ត្រូវការ Jackson Kotlin module ហើយវាត្រូវបានចុះឈ្មោះដោយស្វ័យប្រវត្តិពេលមាន។
          </li>
          <li>
            <strong>ការចាប់ផ្តើម៖</strong> <code>{'runApplication<MyApplication>(*args)'}</code>{' '}
            ជំនួស <code>SpringApplication.run</code>។
          </li>
          <li>
            <strong>ការកំណត់៖</strong> <code>@ConfigurationProperties</code> bind data classes ដែលមាន properties{' '}
            <code>val</code>។ Value classes មានការគាំទ្រមានកម្រិត។
          </li>
          <li>
            <strong>Null safety៖</strong> Spring projects បោះផ្សាយ annotations JSpecify ហើយ Kotlin
            ចាត់ទុកវាយ៉ាងតឹងរ៉ឹង ដូច្នេះកំហុស nullability បង្ហាញពេល compile។
          </li>
          <li>
            <strong>ការតេស្ត៖</strong> MockK ត្រូវបានណែនាំជាង Mockito ហើយ SpringMockK ផ្តល់{' '}
            <code>@MockkBean</code> និង <code>@SpykBean</code>។
          </li>
        </ul>

        <h2>10. ការដោះស្រាយបញ្ហា</h2>
        <ol>
          <li>
            <strong>Annotation <code>@Async</code>, <code>@Transactional</code> ឬ aspect គ្មានឥទ្ធិពល ហើយគ្មានកំហុស។</strong>{' '}
            ការហៅមកពី class ដដែល ឬ method ជា <code>private</code> ឬ <code>final</code>។ ផ្លាស់ method ទៅ bean ផ្សេង ហើយ inject វា។
          </li>
          <li>
            <strong><code>LOGGING_LEVEL_ORG_HIBERNATE_SQL=debug</code> មិនផ្លាស់ប្តូរអ្វីទេ។</strong>{' '}
            អថេរ environment ត្រូវបានបម្លែងទៅអក្សរតូច ហើយឈ្មោះ logger ប្រកាន់អក្សរធំតូច។ ប្រើ{' '}
            <code>logging.level.sql=debug</code>។
          </li>
          <li>
            <strong>
              <code>{'no applicable action for [springProperty], current ElementPath is [[configuration][springProperty]]'}</code>
            </strong>{' '}
            Extensions Logback របស់ Boot នៅក្នុង <code>logback.xml</code> ឬ configuration scanning របស់ Logback បើក។
            ប្តូរឈ្មោះឯកសារទៅ <code>logback-spring.xml</code> ហើយបិទ scanning។
          </li>
          <li>
            <strong>បន្ទាត់ logging ឈប់បង្ហាញ បន្ទាប់ពីបន្ថែមឯកសារ Logback ផ្ទាល់ខ្លួន។</strong> ឯកសារនោះជំនួសលំនាំដើមរបស់ Boot។
            Include <code>defaults.xml</code> និង <code>console-appender.xml</code> ហើយយោងទៅ appender{' '}
            <code>CONSOLE</code>។
          </li>
          <li>
            <strong><code>package com.fasterxml.jackson.databind does not exist</code>។</strong>{' '}
            នោះជា import របស់ Jackson 2។ ប្តូរវាទៅ <code>tools.jackson.databind</code>។ រក្សា{' '}
            <code>com.fasterxml.jackson.annotation</code> ដដែល។
          </li>
          <li>
            <strong>លំដាប់ field JSON បានផ្លាស់ប្តូរបន្ទាប់ពី upgrade។</strong> Jackson 3 តម្រៀប properties តាមអក្ខរក្រម។
            ប្រៀបធៀប JSON ដែលបានញែករួចក្នុងតេស្ត។ អំឡុងពេល migration{' '}
            <code>spring.jackson.use-jackson2-defaults=true</code> ស្តារលំដាប់ចាស់។
          </li>
          <li>
            <strong><code>Failed to write request</code> ជាមួយ 500 បន្ទាប់ពីប្តូរទៅ Gson។</strong>{' '}
            Gson ត្រូវការ type adapter សម្រាប់តម្លៃ <code>java.time</code>។ បន្ថែមវាតាម{' '}
            <code>GsonBuilderCustomizer</code> ឬនៅជាមួយ Jackson។
          </li>
          <li>
            <strong>Scheduled jobs ចាប់ផ្តើមយឺត ឬគរគ្នា។</strong> Scheduler មាន thread តែមួយ។ តម្លើង{' '}
            <code>spring.task.scheduling.pool.size</code>។
          </li>
          <li>
            <strong>Application ចេញភ្លាមៗដោយកូដ 0។</strong> ពេលគ្មាន web server នៅសល់តែ daemon threads
            ដែលជាលក្ខណៈរបស់ virtual threads។ កំណត់ <code>spring.main.keep-alive=true</code>។
          </li>
          <li>
            <strong>Memory កើនឡើងឥតឈប់ ខណៈកិច្ចការផ្ទៃក្រោយដំណើរការ។</strong> Task queue លំនាំដើមគ្មានកំណត់។ កំណត់{' '}
            <code>spring.task.execution.pool.queue-capacity</code> និង{' '}
            <code>spring.task.execution.pool.max-size</code>។
          </li>
          <li>
            <strong>Request ជាភាសាដែលមិនរំពឹងទុក ទទួលបានភាសារបស់ server។</strong>{' '}
            កំណត់ <code>spring.messages.fallback-to-system-locale=false</code>។
          </li>
          <li>
            <strong><code>NoSuchSslBundleException: SSL bundle name &apos;nosuch&apos; cannot be found</code>។</strong>{' '}
            ឈ្មោះក្នុង <code>server.ssl.bundle</code> មិនត្រូវនឹង{' '}
            <code>{'spring.ssl.bundle.<type>.<name>'}</code> ណាមួយទេ។ ពិនិត្យអក្ខរាវិរុទ្ធ ហើយចងចាំថាអថេរ environment
            បម្លែងឈ្មោះទៅអក្សរតូច។
          </li>
          <li>
            <strong>Bean ពី starter របស់អ្នកខ្វះ៖{' '}
            <code>required a bean of type &apos;com.acme.greeting.GreetingService&apos; that could not be found</code>។</strong>{' '}
            ចាប់ផ្តើមជាមួយ <code>--debug</code> ហើយរក class របស់អ្នកក្នុងរបាយការណ៍។ បើវាគ្មាន សូមពិនិត្យផ្លូវ
            និងឈ្មោះឯកសារ imports។ បើវានៅក្រោម negative matches របាយការណ៍ប្រាប់ថាលក្ខខណ្ឌណាបរាជ័យ។
          </li>
        </ol>

        <h2>បញ្ជីពិនិត្យ</h2>
        <ul>
          <li>កិច្ចការពេលចាប់ផ្តើមនៅក្នុង <code>ApplicationRunner</code> មិនមែនក្នុង <code>@PostConstruct</code> ទេ។</li>
          <li>Liveness មិនពឹងផ្អែកលើប្រព័ន្ធខាងក្រៅទេ។</li>
          <li><code>spring.application.name</code> ត្រូវបានកំណត់ ដូច្នេះវាបង្ហាញក្នុង logs។</li>
          <li>Containers log ទៅ console។ បើអ្នកប្រើឯកសារ <code>total-size-cap</code> ត្រូវបានកំណត់។</li>
          <li>Logs ដែលទៅប្រព័ន្ធ log ប្រើទម្រង់ structured។</li>
          <li>តម្លៃដែលដាក់ក្នុង MDC ត្រូវបានដកចេញក្នុង block <code>finally</code>។</li>
          <li>ការកំណត់ Logback ផ្ទាល់ខ្លួនមានឈ្មោះ <code>logback-spring.xml</code>។</li>
          <li>កូដ import <code>tools.jackson</code> ហើយការកែតម្រូវប្រើ <code>JsonMapperBuilderCustomizer</code> ជំនួសឱ្យ mapper ជំនួស។</li>
          <li>Methods <code>@Async</code> ត្រូវបានហៅពី bean ផ្សេង ហើយត្រឡប់ <code>CompletableFuture</code>។</li>
          <li>Task queue មានកំណត់ បើកិច្ចការអាចលឿនជាង pool ហើយ shutdown រង់ចាំកិច្ចការដែលកំពុងដំណើរការ បើវាសំខាន់។</li>
          <li>Scheduler pool សមនឹងចំនួនកិច្ចការ ហើយកិច្ចការដែលត្រូវរត់តែម្តងមាន lock ឬការបង្កពីខាងក្រៅ។</li>
          <li>ជាមួយ virtual threads ធនធានកម្រមានដែនកំណត់ ហើយ <code>spring.main.keep-alive</code> ត្រូវបានកំណត់សម្រាប់ applications គ្មាន web server។</li>
          <li><code>spring.messages.fallback-to-system-locale=false</code> ត្រូវបានកំណត់នៅលើ servers។</li>
          <li>វិញ្ញាបនបត្រនៅក្នុង SSL bundles ពាក្យសម្ងាត់មកពីក្រៅ repository ហើយវិញ្ញាបនបត្រដែលជិតផុតកំណត់ផ្ទុកឡើងវិញបាន។</li>
          <li>Auto-configuration របស់អ្នកត្រូវបានរាយក្នុងឯកសារ imports ដកខ្លួនចេញដោយ <code>@ConditionalOnMissingBean</code> ហើយត្រូវបានតេស្តដោយ <code>ApplicationContextRunner</code>។</li>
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
