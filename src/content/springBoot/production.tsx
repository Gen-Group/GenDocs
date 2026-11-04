import { Link } from 'react-router-dom'
import type { Doc } from '../types'
import { Ext } from './shared'

const ACTUATOR_MAVEN = `<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-actuator</artifactId>
</dependency>`

const ACTUATOR_GRADLE = `dependencies {
    implementation 'org.springframework.boot:spring-boot-starter-actuator'
}`

const FIRST_CHECK = `$ curl -s localhost:8080/actuator/health
{"groups":["liveness","readiness"],"status":"UP"}

$ curl -s localhost:8080/actuator/health/liveness
{"status":"UP"}

$ curl -s -o /dev/null -w 'env endpoint: %{http_code}\\n' localhost:8080/actuator/env
env endpoint: 404`

const DEMO_DEPENDENCIES = `<!-- Added to the bookstore sample for this page -->
<dependency>
    <groupId>io.micrometer</groupId>
    <artifactId>micrometer-registry-prometheus</artifactId>
    <scope>runtime</scope>
</dependency>
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-opentelemetry</artifactId>
</dependency>
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-aspectj</artifactId>
</dependency>
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-security</artifactId>
</dependency>`

const DEMO_PROPERTIES = `# Added to application.properties for this page.
# This exposes everything so that each section can show its endpoint.
# Do not copy it to production; section 21 has a baseline you can use.
management.endpoints.web.exposure.include=*
management.endpoint.health.show-details=always
management.endpoint.health.probes.add-additional-paths=true
management.endpoint.shutdown.access=unrestricted
management.info.env.enabled=true
management.info.java.enabled=true
management.info.os.enabled=true
management.info.process.enabled=true
info.app.description=Sample bookstore API
info.app.owner=platform-team
management.metrics.tags.application=\${spring.application.name}
management.metrics.distribution.percentiles-histogram.http.server.requests=true
management.tracing.sampling.probability=1.0
management.observations.annotations.enabled=true
spring.security.user.name=ops
spring.security.user.password=ops-secret
spring.security.user.roles=OPS`

const ACCESS_PROPERTIES = `# Turn on an endpoint that is off by default
management.endpoint.shutdown.access=unrestricted

# Or opt in: switch everything off, then allow only what you need
management.endpoints.access.default=none
management.endpoint.health.access=read-only
management.endpoint.loggers.access=read-only

# A ceiling for the whole application; it overrides the settings above
management.endpoints.access.max-permitted=read-only`

const EXPOSURE_PROPERTIES = `management.endpoints.web.exposure.include=health,info,prometheus
management.endpoints.web.exposure.exclude=info`

const EXPOSURE_YAML = `management:
  endpoints:
    web:
      exposure:
        include: "*"
        exclude: "env,beans"`

const ACTUATOR_SECURITY = `package com.example.bookstore;

import org.springframework.boot.actuate.info.InfoEndpoint;
import org.springframework.boot.health.actuate.endpoint.HealthEndpoint;
import org.springframework.boot.security.autoconfigure.actuate.web.servlet.EndpointRequest;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.annotation.Order;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;

import static org.springframework.security.config.Customizer.withDefaults;

@Configuration(proxyBeanMethods = false)
public class ActuatorSecurityConfig {

    @Bean
    @Order(1)
    public SecurityFilterChain actuatorChain(HttpSecurity http) {
        http.securityMatcher(EndpointRequest.toAnyEndpoint());
        http.authorizeHttpRequests((requests) -> requests
                .requestMatchers(EndpointRequest.to(HealthEndpoint.class, InfoEndpoint.class)).permitAll()
                .anyRequest().hasRole("OPS"));
        http.httpBasic(withDefaults());
        http.csrf((csrf) -> csrf.disable());
        return http.build();
    }

    @Bean
    @Order(2)
    public SecurityFilterChain applicationChain(HttpSecurity http) {
        http.authorizeHttpRequests((requests) -> requests.anyRequest().permitAll());
        http.csrf((csrf) -> csrf.disable());
        return http.build();
    }
}`

const SANITIZE_PROPERTIES = `# Show real values only to authenticated users who have the OPS role
management.endpoint.env.show-values=when-authorized
management.endpoint.env.roles=OPS`

const SANITIZE_OUTPUT = `# Default, show-values=never: even a harmless value is masked
$ curl -s -u ops:ops-secret localhost:8080/actuator/env/info.app.owner
{"activeProfiles":[],"defaultProfiles":["default"],
 "property":{"source":"Config resource 'class path resource [application.properties]' via location 'optional:classpath:/'",
 "value":"******"}, ...}

# show-values=always plus the SanitizingFunction above
spring.security.user.password: ******
info.app.owner: platform-team`

const SANITIZING_CONFIG = `package com.example.bookstore;

import org.springframework.boot.actuate.endpoint.SanitizingFunction;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration(proxyBeanMethods = false)
public class SanitizingConfig {

    @Bean
    public SanitizingFunction hideCredentials() {
        return SanitizingFunction.sanitizeValue().ifLikelyCredential();
    }
}`

const MANAGEMENT_PROPERTIES = `management.server.port=8081
management.server.address=127.0.0.1
management.endpoints.web.base-path=/manage
management.endpoints.web.path-mapping.health=status`

const HEALTH_ALWAYS = `$ curl -s localhost:8080/actuator/health
{
  "components": {
    "catalog": {
      "details": {
        "error": "java.net.ConnectException: Connection refused (connect failed)",
        "url": "http://localhost:9000"
      },
      "status": "DOWN"
    },
    "db": {
      "details": { "database": "H2", "validationQuery": "isValid()" },
      "status": "UP"
    },
    "diskSpace": {
      "details": {
        "total": 494384795648,
        "free": 53854617600,
        "threshold": 10485760,
        "path": "...",
        "exists": true
      },
      "status": "UP"
    },
    "livenessState": { "status": "UP" },
    "ping": { "status": "UP" },
    "readinessState": { "status": "UP" },
    "ssl": {
      "details": { "expiringChains": [], "invalidChains": [], "validChains": [] },
      "status": "UP"
    }
  },
  "groups": ["liveness", "readiness"],
  "status": "DOWN"
}
HTTP status: 503`

const HEALTH_COMPONENTS = `# show-details=never with show-components=always
$ curl -s localhost:8080/actuator/health
{"components":{"catalog":{"status":"DOWN"},"db":{"status":"UP"},"diskSpace":{"status":"UP"},
 "livenessState":{"status":"UP"},"ping":{"status":"UP"},"readinessState":{"status":"UP"},
 "ssl":{"status":"UP"}},"groups":["liveness","readiness"],"status":"DOWN"}`

const CATALOG_HEALTH = `package com.example.bookstore;

import java.io.IOException;
import java.net.InetSocketAddress;
import java.net.Socket;
import java.net.URI;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.health.contributor.Health;
import org.springframework.boot.health.contributor.HealthIndicator;
import org.springframework.stereotype.Component;

@Component
public class CatalogHealthIndicator implements HealthIndicator {

    private static final int TIMEOUT_MILLIS = 500;

    private final URI catalogUrl;

    public CatalogHealthIndicator(@Value("\${spring.http.serviceclient.catalog.base-url}") URI catalogUrl) {
        this.catalogUrl = catalogUrl;
    }

    @Override
    public Health health() {
        try (Socket socket = new Socket()) {
            socket.connect(new InetSocketAddress(catalogUrl.getHost(), catalogUrl.getPort()), TIMEOUT_MILLIS);
            return Health.up().withDetail("url", catalogUrl.toString()).build();
        }
        catch (IOException ex) {
            return Health.down(ex).withDetail("url", catalogUrl.toString()).build();
        }
    }
}`

const CATALOG_OUTPUT = `# Nothing is listening on the catalog port
$ curl -s -w '\\nstatus=%{http_code}\\n' localhost:8080/actuator/health/catalog
{"details":{"error":"java.net.ConnectException: Connection refused (connect failed)","url":"http://localhost:9000"},"status":"DOWN"}
status=503

# After starting a listener on that port
$ curl -s -w '\\nstatus=%{http_code}\\n' localhost:8080/actuator/health/catalog
{"details":{"url":"http://localhost:9000"},"status":"UP"}
status=200`

const STATUS_PROPERTIES = `# Severity order for a custom FATAL status, most severe first
management.endpoint.health.status.order=fatal,down,out-of-service,unknown,up

# A custom mapping replaces the defaults, so restate the ones you keep
management.endpoint.health.status.http-mapping.down=503
management.endpoint.health.status.http-mapping.fatal=503
management.endpoint.health.status.http-mapping.out-of-service=503`

const GROUP_PROPERTIES = `management.endpoint.health.show-details=when-authorized
management.endpoint.health.roles=OPS
management.endpoint.health.group.readiness.include=readinessState,db
management.endpoint.health.group.deps.include=db,catalog
management.endpoint.health.group.deps.show-details=always`

const GROUP_OUTPUT = `# Anonymous: no details
$ curl -s localhost:8080/actuator/health
{"groups":["deps","liveness","readiness"],"status":"DOWN"}

# Anonymous: the readiness group is UP because it does not include catalog
$ curl -s -w '\\nstatus=%{http_code}\\n' localhost:8080/actuator/health/readiness
{"status":"UP"}
status=200

# A user with the OPS role sees what the group contains
$ curl -s -u ops:ops-secret localhost:8080/actuator/health/readiness
{"components":{"db":{"details":{"database":"H2","validationQuery":"isValid()"},"status":"UP"},
 "readinessState":{"status":"UP"}},"status":"UP"}

# This group overrides show-details for everyone
$ curl -s -w '\\nstatus=%{http_code}\\n' localhost:8080/actuator/health/deps
{"components":{"catalog":{"details":{"error":"java.net.ConnectException: Connection refused (connect failed)",
 "url":"http://localhost:9000"},"status":"DOWN"},
 "db":{"details":{"database":"H2","validationQuery":"isValid()"},"status":"UP"}},"status":"DOWN"}
status=503`

const MAINTENANCE_CONTROLLER = `package com.example.bookstore;

import org.springframework.boot.availability.AvailabilityChangeEvent;
import org.springframework.boot.availability.ReadinessState;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class MaintenanceController {

    private final ApplicationEventPublisher events;

    public MaintenanceController(ApplicationEventPublisher events) {
        this.events = events;
    }

    @PostMapping("/maintenance/on")
    public ResponseEntity<Void> on() {
        AvailabilityChangeEvent.publish(events, this, ReadinessState.REFUSING_TRAFFIC);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/maintenance/off")
    public ResponseEntity<Void> off() {
        AvailabilityChangeEvent.publish(events, this, ReadinessState.ACCEPTING_TRAFFIC);
        return ResponseEntity.noContent().build();
    }
}`

const MAINTENANCE_OUTPUT = `$ curl -s -o /dev/null -w 'on=%{http_code}\\n' -X POST localhost:8080/maintenance/on
on=204

$ curl -s -w '\\nstatus=%{http_code}\\n' localhost:8080/actuator/health/readiness
{"status":"OUT_OF_SERVICE"}
status=503

$ curl -s -w '\\nstatus=%{http_code}\\n' localhost:8080/actuator/health/liveness
{"status":"UP"}
status=200

$ curl -s -o /dev/null -w 'off=%{http_code}\\n' -X POST localhost:8080/maintenance/off
off=204

$ curl -s -w '\\nstatus=%{http_code}\\n' localhost:8080/actuator/health/readiness
{"status":"UP"}
status=200`

const PROBE_YAML = `livenessProbe:
  httpGet:
    path: /actuator/health/liveness
    port: 8080
  periodSeconds: 10
  failureThreshold: 3
readinessProbe:
  httpGet:
    path: /actuator/health/readiness
    port: 8080
  periodSeconds: 5
  failureThreshold: 3
startupProbe:
  httpGet:
    path: /actuator/health/liveness
    port: 8080
  periodSeconds: 5
  failureThreshold: 30`

const INFO_OUTPUT = `$ curl -s localhost:8080/actuator/info
{
  "app": { "description": "Sample bookstore API", "owner": "platform-team" },
  "git": { "branch": "main", "commit": { "id": "c34eda3", "time": "2026-11-04T10:31:19Z" } },
  "build": {
    "artifact": "bookstore",
    "name": "bookstore",
    "time": "1980-02-01T00:00:00Z",
    "version": "0.0.1-SNAPSHOT",
    "group": "com.example"
  },
  "java": {
    "jvm": { "name": "OpenJDK 64-Bit Server VM", "vendor": "Amazon.com Inc.", "version": "25.0.5+10-LTS" },
    "runtime": { "name": "OpenJDK Runtime Environment", "version": "25.0.5+10-LTS" },
    "vendor": { "name": "Amazon.com Inc.", "version": "Corretto-25.0.5.0.10" },
    "version": "25.0.5"
  },
  "os": { "arch": "aarch64", "name": "Mac OS X", "version": "27.2" },
  "process": {
    "cpus": 8,
    "locale": "en-KH",
    "memory": { "heap": { "committed": 176160768, "init": 268435456, "max": 4294967296, "used": 95595208 }, ... },
    "pid": 12556,
    "timezone": "Asia/Phnom_Penh",
    "uptime": "PT10.267701S",
    "virtualThreads": { "mounted": 0, "parallelism": 8, "poolSize": 0, "queued": 0 },
    ...
  },
  "catalog": { "books": 0 }
}`

const BUILD_INFO_POM = `<build>
    <plugins>
        <plugin>
            <groupId>io.github.git-commit-id</groupId>
            <artifactId>git-commit-id-maven-plugin</artifactId>
        </plugin>
        <plugin>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-maven-plugin</artifactId>
            <executions>
                <execution>
                    <goals>
                        <goal>build-info</goal>
                    </goals>
                </execution>
            </executions>
        </plugin>
    </plugins>
</build>`

const BUILD_INFO_GRADLE = `springBoot {
    buildInfo()
}

plugins {
    id "com.gorylenko.gradle-git-properties" version "2.4.1"
}`

const INFO_CONTRIBUTOR = `package com.example.bookstore;

import java.util.Map;

import org.springframework.boot.actuate.info.Info;
import org.springframework.boot.actuate.info.InfoContributor;
import org.springframework.stereotype.Component;

@Component
public class BookstoreInfoContributor implements InfoContributor {

    private final BookRepository books;

    public BookstoreInfoContributor(BookRepository books) {
        this.books = books;
    }

    @Override
    public void contribute(Info.Builder builder) {
        builder.withDetail("catalog", Map.of("books", books.count()));
    }
}`

const SBOM_POM = `<plugin>
    <groupId>org.cyclonedx</groupId>
    <artifactId>cyclonedx-maven-plugin</artifactId>
</plugin>`

const SBOM_OUTPUT = `# Without the plugin
$ curl -s -u ops:ops-secret localhost:8080/actuator/sbom
{"ids":[]}

# With the plugin
$ curl -s -u ops:ops-secret localhost:8080/actuator/sbom
{"ids":["application"]}`

const METRICS_LIST = `$ curl -s -u ops:ops-secret localhost:8080/actuator/metrics
{"names":["application.ready.time","application.started.time","bookstore.books.added",
 "bookstore.books.bound","bookstore.books.lookup","bookstore.books.stored","bookstore.import",
 "bookstore.import.active","disk.free","disk.total", ... "system.load.average.1m"]}`

const METRICS_DRILL = `$ curl -s -u ops:ops-secret localhost:8080/actuator/metrics/http.server.requests
{"availableTags":[
   {"tag":"exception","values":["none"]},
   {"tag":"method","values":["POST","GET"]},
   {"tag":"application","values":["bookstore"]},
   {"tag":"error","values":["none"]},
   {"tag":"uri","values":["/books/{id}","/lookup/{id}","/import","/books","/actuator/health","UNKNOWN", ...]},
   {"tag":"outcome","values":["CLIENT_ERROR","SUCCESS","SERVER_ERROR"]},
   {"tag":"status","values":["503","404","200","401","204"]}],
 "baseUnit":"seconds",
 "measurements":[
   {"statistic":"COUNT","value":39.0},
   {"statistic":"TOTAL_TIME","value":1.448872669},
   {"statistic":"MAX","value":0.265969292}],
 "name":"http.server.requests"}

# Narrow it with tags. The braces must be URL-encoded, so let curl do it.
$ curl -s -u ops:ops-secret -G localhost:8080/actuator/metrics/http.server.requests \\
    --data-urlencode 'tag=uri:/books/{id}' --data-urlencode 'tag=status:200'
{"availableTags":[{"tag":"exception","values":["none"]},{"tag":"method","values":["GET"]},
 {"tag":"application","values":["bookstore"]},{"tag":"error","values":["none"]},
 {"tag":"outcome","values":["SUCCESS"]}],
 "baseUnit":"seconds",
 "measurements":[{"statistic":"COUNT","value":2.0},{"statistic":"TOTAL_TIME","value":0.019777041},
 {"statistic":"MAX","value":0.016218583}],"name":"http.server.requests"}`

const BOOK_METRICS = `package com.example.bookstore;

import java.util.function.Supplier;

import io.micrometer.core.instrument.Counter;
import io.micrometer.core.instrument.Gauge;
import io.micrometer.core.instrument.MeterRegistry;
import io.micrometer.core.instrument.Timer;

import org.springframework.stereotype.Component;

@Component
public class BookMetrics {

    private final Counter added;
    private final Timer lookup;

    public BookMetrics(MeterRegistry registry, BookRepository books) {
        this.added = Counter.builder("bookstore.books.added")
                .description("Books added through the API")
                .tag("source", "api")
                .register(registry);
        this.lookup = Timer.builder("bookstore.books.lookup")
                .description("Time spent looking up one book")
                .register(registry);
        Gauge.builder("bookstore.books.stored", books, BookRepository::count)
                .description("Books currently stored")
                .register(registry);
    }

    public void bookAdded() {
        added.increment();
    }

    public <T> T timeLookup(Supplier<T> lookupCall) {
        return lookup.record(lookupCall);
    }
}`

const OPS_CONTROLLER = `package com.example.bookstore;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class OpsController {

    private final BookService service;
    private final BookMetrics metrics;
    private final BookRepository books;

    public OpsController(BookService service, BookMetrics metrics, BookRepository books) {
        this.service = service;
        this.metrics = metrics;
        this.books = books;
    }

    @PostMapping("/import")
    public Book importBook(@RequestParam String title, @RequestParam String author) {
        return service.importBook(title, author);
    }

    @GetMapping("/lookup/{id}")
    public Book lookup(@PathVariable Long id) {
        return metrics.timeLookup(() -> books.findById(id).orElseThrow());
    }
}`

const CUSTOM_METRIC_OUTPUT = `$ curl -s -u ops:ops-secret localhost:8080/actuator/metrics/bookstore.books.added
{"availableTags":[{"tag":"application","values":["bookstore"]},{"tag":"source","values":["api"]}],
 "description":"Books added through the API",
 "measurements":[{"statistic":"COUNT","value":1.0}],"name":"bookstore.books.added"}

$ curl -s -u ops:ops-secret localhost:8080/actuator/metrics/bookstore.books.lookup
{"availableTags":[{"tag":"application","values":["bookstore"]}],"baseUnit":"seconds",
 "description":"Time spent looking up one book",
 "measurements":[{"statistic":"COUNT","value":2.0},{"statistic":"TOTAL_TIME","value":0.014254125},
 {"statistic":"MAX","value":0.013280333}],"name":"bookstore.books.lookup"}`

const METRICS_CONFIG = `package com.example.bookstore;

import io.micrometer.core.instrument.Gauge;
import io.micrometer.core.instrument.binder.MeterBinder;
import io.micrometer.core.instrument.config.MeterFilter;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration(proxyBeanMethods = false)
public class MetricsConfig {

    // Registers the meter once the repository bean is ready
    @Bean
    public MeterBinder bookCountMetric(BookRepository books) {
        return (registry) -> Gauge.builder("bookstore.books.bound", books, BookRepository::count)
                .description("Books currently stored")
                .register(registry);
    }

    // Removes meters you do not want to pay for
    @Bean
    public MeterFilter dropTomcatSessionMeters() {
        return MeterFilter.denyNameStartsWith("tomcat.sessions");
    }
}`

const METER_PROPERTIES = `# Tags added to every meter
management.metrics.tags.application=\${spring.application.name}
management.metrics.tags.region=ap-southeast-1

# Drop every meter whose name starts with a prefix
management.metrics.enable.jvm.gc.concurrent=false

# Histogram buckets so that Prometheus can compute percentiles across instances
management.metrics.distribution.percentiles-histogram.http.server.requests=true

# Or explicit service-level boundaries
management.metrics.distribution.slo.http.server.requests=100ms,500ms`

const PROMETHEUS_MAVEN = `<dependency>
    <groupId>io.micrometer</groupId>
    <artifactId>micrometer-registry-prometheus</artifactId>
    <scope>runtime</scope>
</dependency>`

const PROMETHEUS_GRADLE = `runtimeOnly 'io.micrometer:micrometer-registry-prometheus'`

const PROMETHEUS_OUTPUT = `$ curl -s -u ops:ops-secret localhost:8080/actuator/prometheus | grep bookstore_books
# HELP bookstore_books_added_total Books added through the API
# TYPE bookstore_books_added_total counter
bookstore_books_added_total{application="bookstore",source="api"} 1.0
# HELP bookstore_books_stored Books currently stored
# TYPE bookstore_books_stored gauge
bookstore_books_stored{application="bookstore"} 1.0

# A timer becomes _count, _sum and _max
bookstore_books_lookup_seconds_count{application="bookstore"} 2
bookstore_books_lookup_seconds_sum{application="bookstore"} 0.014254125
bookstore_books_lookup_seconds_max{application="bookstore"} 0.013280333

# The histogram setting adds buckets
http_server_requests_seconds_bucket{application="bookstore",error="none",exception="none",method="GET",outcome="SUCCESS",status="200",uri="/lookup/{id}",le="0.001"} 0`

const PROMETHEUS_SCRAPE = `scrape_configs:
  - job_name: "bookstore"
    metrics_path: "/actuator/prometheus"
    static_configs:
      - targets: ["bookstore:8081"]`

const PROMETHEUS_COLLISION = `The meter (MeterId{name='probe.gauge.total', tags=[tag(application=bookstore)]}) registration
has failed: A meter with the same Prometheus name (probe_gauge) is already registered.
Registering this meter with a different Micrometer name that maps to the same Prometheus name
would fail with an exception on scrape. Note that subsequent logs will be logged at debug level.`

const COVER_SERVICE = `package com.example.bookstore;

import io.micrometer.core.annotation.Counted;
import io.micrometer.core.annotation.Timed;
import io.micrometer.observation.Observation;
import io.micrometer.observation.ObservationRegistry;

import org.springframework.stereotype.Service;

@Service
public class CoverService {

    private final ObservationRegistry observations;

    public CoverService(ObservationRegistry observations) {
        this.observations = observations;
    }

    public String render(String title) {
        return Observation.createNotStarted("bookstore.cover.render", this.observations)
                .lowCardinalityKeyValue("format", "png")
                .highCardinalityKeyValue("title", title)
                .observe(() -> "cover of " + title);
    }

    @Timed("bookstore.cover.resize")
    @Counted("bookstore.cover.resizes")
    public String resize(String title) {
        return "resized " + title;
    }
}`

const BOOK_SERVICE = `package com.example.bookstore;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import io.micrometer.observation.annotation.Observed;

import org.springframework.stereotype.Service;

@Service
public class BookService {

    private static final Logger log = LoggerFactory.getLogger(BookService.class);

    private final BookRepository books;
    private final BookMetrics metrics;

    public BookService(BookRepository books, BookMetrics metrics) {
        this.books = books;
        this.metrics = metrics;
    }

    @Observed(name = "bookstore.import", contextualName = "import-book",
            lowCardinalityKeyValues = { "source", "api" })
    public Book importBook(String title, String author) {
        log.info("Importing '{}'", title);
        log.debug("Author is '{}'", author);
        Book saved = books.save(new Book(title, author));
        metrics.bookAdded();
        return saved;
    }
}`

const OBSERVED_OUTPUT = `# One observation produces a timer...
$ curl -s -u ops:ops-secret localhost:8080/actuator/metrics/bookstore.import
{"availableTags":[{"tag":"method","values":["importBook"]},{"tag":"application","values":["bookstore"]},
 {"tag":"source","values":["api"]},{"tag":"error","values":["none"]},
 {"tag":"class","values":["com.example.bookstore.BookService"]}],"baseUnit":"seconds",
 "measurements":[{"statistic":"COUNT","value":2.0},{"statistic":"TOTAL_TIME","value":0.034588958},
 {"statistic":"MAX","value":0.033406708}],"name":"bookstore.import"}

# ...and the high-cardinality title stays out of the metric tags
$ curl -s -u ops:ops-secret localhost:8080/actuator/metrics/bookstore.cover.render
{"availableTags":[{"tag":"application","values":["bookstore"]},{"tag":"format","values":["png"]},
 {"tag":"error","values":["none"]}],"baseUnit":"seconds",
 "measurements":[{"statistic":"COUNT","value":1.0},{"statistic":"TOTAL_TIME","value":1.32542E-4},
 {"statistic":"MAX","value":1.32542E-4}],"name":"bookstore.cover.render"}`

const OTEL_MAVEN = `<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-opentelemetry</artifactId>
</dependency>`

const OTEL_PROPERTIES = `# Where to send spans (OTLP over HTTP is the default transport)
management.opentelemetry.tracing.export.otlp.endpoint=http://otel-collector:4318/v1/traces

# The share of new traces to keep; the default is 0.1
management.tracing.sampling.probability=0.1

# Attributes attached to everything this application reports
management.opentelemetry.resource-attributes.deployment.environment=prod

# Metrics: send them to the collector too, or switch the OTLP registry off
management.otlp.metrics.export.url=http://otel-collector:4318/v1/metrics
# management.otlp.metrics.export.enabled=false`

const OTEL_COLLECTOR_OUTPUT = `# Requests received by a stub OTLP receiver that accepted everything
/v1/traces application/x-protobuf 64278 bytes
/v1/traces application/x-protobuf 248947 bytes
/v1/traces application/x-protobuf 33710 bytes

# Span names and attributes found in those payloads
http post /import
import-book
http get /remote-books
bookstore.cover.render
security filterchain before
security filterchain after
secured request
deployment.environment
prod`

const CORRELATION_OUTPUT = `# Default format: [traceId-spanId] after the thread name
2026-11-04T17:28:52.954+07:00  INFO 12556 --- [bookstore] [io-19500-exec-8] [0c57d5d50dce0be13dab48ebffbb290c-da9652eb01e85a87] com.example.bookstore.BookService        : Importing 'Dune'

# Lines logged outside a trace keep the column, filled with spaces
2026-11-04T17:29:04.617+07:00  INFO 12556 --- [bookstore] [tomcat-shutdown] [                                                 ] o.s.boot.tomcat.GracefulShutdown         : Graceful shutdown complete`

const CORRELATION_CUSTOM = `logging.pattern.correlation=[\${spring.application.name:},%X{traceId:-},%X{spanId:-}]
logging.include-application-name=false`

const CORRELATION_CUSTOM_OUTPUT = `2026-11-04T17:40:18.784+07:00  INFO 31824 --- [io-19520-exec-2] [bookstore,43c100a94e8e674b6bf191a91aeb869d,7d520bd2d020b6fb] com.example.bookstore.BookService        : Importing 'Dune'`

const PROPAGATION_OUTPUT = `# The caller sends a W3C traceparent header
$ curl -s -H 'traceparent: 00-0af7651916cd43dd8448eb211c80319c-b7ad6b7169203331-01' \\
    -X POST 'localhost:8080/import?title=Emma&author=Jane%20Austen'

# This application's log line continues the caller's trace
2026-11-04T17:39:28.510+07:00  INFO 30552 --- [bookstore] [io-19520-exec-2] [0af7651916cd43dd8448eb211c80319c-4b83e3189f163025] com.example.bookstore.BookService        : Importing 'Emma'

# The sample's HTTP Service Client (CatalogClient) passes the trace on.
# What a stub catalog service received:
/books traceparent= 00-e207bb651028fc47b3fed93c06207fc7-13e899036aaae7ea-03 b3= None
/books traceparent= 00-0af7651916cd43dd8448eb211c80319c-9b19251b3fe9879d-01 b3= None`

const OTLP_WARNING = `INFO  i.m.c.instrument.push.PushMeterRegistry : Publishing metrics for OtlpMeterRegistry every 1m to http://localhost:4318/v1/metrics with resource attributes {service.name=bookstore}
WARN  i.m.registry.otlp.OtlpMeterRegistry    : Failed to publish metrics to OTLP receiver (context: url=http://localhost:4318/v1/metrics, resource-attributes={service.name=bookstore})`

const LOGGERS_OUTPUT = `# Inherited level: there is no configuredLevel
$ curl -s -u ops:ops-secret localhost:8080/actuator/loggers/com.example.bookstore
{"effectiveLevel":"INFO"}

$ curl -s -u ops:ops-secret localhost:8080/actuator/loggers/ROOT
{"configuredLevel":"INFO","effectiveLevel":"INFO"}

# Change it. The response is 204 with no body.
$ curl -s -u ops:ops-secret -o /dev/null -w 'set=%{http_code}\\n' -X POST \\
    localhost:8080/actuator/loggers/com.example.bookstore \\
    -H 'Content-Type: application/json' -d '{"configuredLevel":"DEBUG"}'
set=204

$ curl -s -u ops:ops-secret localhost:8080/actuator/loggers/com.example.bookstore
{"configuredLevel":"DEBUG","effectiveLevel":"DEBUG"}

# Reset it by sending null
$ curl -s -u ops:ops-secret -o /dev/null -w 'reset=%{http_code}\\n' -X POST \\
    localhost:8080/actuator/loggers/com.example.bookstore \\
    -H 'Content-Type: application/json' -d '{"configuredLevel":null}'
reset=204

$ curl -s -u ops:ops-secret localhost:8080/actuator/loggers/com.example.bookstore
{"effectiveLevel":"INFO"}`

const LOGGERS_EFFECT = `2026-11-04T17:28:54.590+07:00  INFO 12556 --- [bookstore] [io-19500-exec-8] [b6688b28faf1673508a3ae9db4df90cd-44febe93a154d4c6] com.example.bookstore.BookService        : Importing 'Persuasion'
2026-11-04T17:28:54.590+07:00 DEBUG 12556 --- [bookstore] [io-19500-exec-8] [b6688b28faf1673508a3ae9db4df90cd-44febe93a154d4c6] com.example.bookstore.BookService        : Author is 'Jane Austen'`

const OBSERVABILITY_CONFIG = `package com.example.bookstore;

import org.springframework.boot.actuate.audit.AuditEventRepository;
import org.springframework.boot.actuate.audit.InMemoryAuditEventRepository;
import org.springframework.boot.actuate.web.exchanges.HttpExchangeRepository;
import org.springframework.boot.actuate.web.exchanges.InMemoryHttpExchangeRepository;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration(proxyBeanMethods = false)
public class ObservabilityConfig {

    @Bean
    public HttpExchangeRepository httpExchangeRepository() {
        return new InMemoryHttpExchangeRepository();
    }

    @Bean
    public AuditEventRepository auditEventRepository() {
        return new InMemoryAuditEventRepository();
    }
}`

const EXCHANGES_OUTPUT = `$ curl -s -u ops:ops-secret localhost:8080/actuator/httpexchanges
{"exchanges":[{
  "timestamp": "2026-11-04T10:28:54.771499Z",
  "request": {
    "headers": { "Host": ["localhost:8080"], "User-Agent": ["curl/8.7.1"], "Accept": ["*/*"] },
    "method": "GET",
    "uri": "http://localhost:8080/actuator/loggers/com.example.bookstore"
  },
  "response": {
    "headers": {
      "Content-Disposition": ["inline;filename=f.txt"],
      "Content-Type": ["application/vnd.spring-boot.actuator.v3+json"]
    },
    "status": 200
  },
  "timeTaken": "PT0.000802S"
}, ...]}`

const AUDIT_OUTPUT = `$ curl -s -u ops:wrong -o /dev/null -w 'wrongpw=%{http_code}\\n' localhost:8080/actuator/env
wrongpw=401

$ curl -s -u ops:ops-secret 'localhost:8080/actuator/auditevents?type=AUTHENTICATION_FAILURE'
{"events":[{"data":{"type":"org.springframework.security.authentication.BadCredentialsException",
 "message":"Bad credentials","details":{"remoteAddress":"0:0:0:0:0:0:0:1"}},
 "principal":"ops","timestamp":"2026-11-04T10:28:54.966121Z","type":"AUTHENTICATION_FAILURE"}]}

# Your own business event
$ curl -s -u ops:ops-secret 'localhost:8080/actuator/auditevents?principal=alice'
{"events":[{"data":{"bookId":7},"principal":"alice","timestamp":"2026-11-04T10:39:29.658513Z","type":"BOOK_DELETED"}]}`

const AUDIT_PUBLISHER = `package com.example.bookstore;

import java.util.Map;

import org.springframework.boot.actuate.audit.listener.AuditApplicationEvent;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Component;

@Component
public class BookAudit {

    private final ApplicationEventPublisher events;

    public BookAudit(ApplicationEventPublisher events) {
        this.events = events;
    }

    public void bookDeleted(String user, long bookId) {
        events.publishEvent(new AuditApplicationEvent(user, "BOOK_DELETED", Map.of("bookId", bookId)));
    }
}`

const STARTUP_MAIN = `package com.example.bookstore;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.ApplicationPidFileWriter;
import org.springframework.boot.context.metrics.buffering.BufferingApplicationStartup;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;
import org.springframework.boot.web.server.context.WebServerPortFileWriter;
import org.springframework.web.service.registry.ImportHttpServices;

@SpringBootApplication
@ConfigurationPropertiesScan
@ImportHttpServices(group = "catalog", types = CatalogClient.class)
public class BookstoreApplication {

    public static void main(String[] args) {
        SpringApplication app = new SpringApplication(BookstoreApplication.class);
        // Keep startup steps in memory for GET /actuator/startup
        app.setApplicationStartup(new BufferingApplicationStartup(2048));
        // Write application.pid and application.port (see the process monitoring section)
        app.addListeners(new ApplicationPidFileWriter(), new WebServerPortFileWriter());
        app.run(args);
    }

}`

const STARTUP_OUTPUT = `$ curl -s -u ops:ops-secret localhost:8080/actuator/startup
# Top-level keys: springBootVersion, timeline. 605 events. The slowest one:
{
 "duration": "PT5.4514S",
 "endTime": "2026-11-04T10:28:49.663195Z",
 "startTime": "2026-11-04T10:28:44.211795Z",
 "startupStep": { "id": 4, "name": "spring.context.refresh", "tags": [] }
}

# POST returns the same data and empties the buffer
$ curl -s -u ops:ops-secret -o /dev/null -w 'startup-post=%{http_code}\\n' -X POST localhost:8080/actuator/startup
startup-post=200

# A later GET now has 0 events`

const DIAGNOSTICS_OUTPUT = `# Heap dump: enable it first with management.endpoint.heapdump.access=unrestricted
$ curl -s -u ops:ops-secret -o heap.hprof -w 'heapdump=%{http_code} bytes=%{size_download} type=%{content_type}\\n' \\
    localhost:8080/actuator/heapdump
heapdump=200 bytes=75121235 type=application/octet-stream

# Log file: needs logging.file.name or logging.file.path, and supports Range
$ curl -s -u ops:ops-secret -H 'Range: bytes=0-60' -w '\\nrange=%{http_code}\\n' localhost:8080/actuator/logfile
2026-11-04T17:35:19.336+07:00  INFO 22379 --- [bookstore] [ma
range=206`

const JMX_PROPERTIES = `spring.jmx.enabled=true
spring.application.admin.enabled=true
management.endpoints.jmx.exposure.include=health,info,loggers`

const JMX_OUTPUT = `org.springframework.boot:type=Admin,name=SpringApplication
org.springframework.boot:type=Endpoint,name=Health
org.springframework.boot:type=Endpoint,name=Info
org.springframework.boot:type=Endpoint,name=Loggers`

const SHUTDOWN_OUTPUT = `$ curl -s -u ops:ops-secret -X POST localhost:8080/actuator/shutdown
{"message":"Shutting down, bye..."}

# In the log: graceful shutdown, then the JPA factory and the pool close. Exit code 0.
INFO ... o.s.boot.tomcat.GracefulShutdown         : Graceful shutdown complete
INFO ... j.LocalContainerEntityManagerFactoryBean : Closing JPA EntityManagerFactory for persistence unit 'default'
INFO ... com.zaxxer.hikari.HikariDataSource       : HikariPool-1 - Shutdown completed.`

const PROCESS_OUTPUT = `$ ls custom.pid application.port
application.port
custom.pid

$ cat custom.pid
22379

# custom.pid came from --spring.pid.file=custom.pid and is removed when the process exits`

const BOOK_STATS_ENDPOINT = `package com.example.bookstore;

import java.util.Map;

import org.springframework.boot.actuate.endpoint.annotation.Endpoint;
import org.springframework.boot.actuate.endpoint.annotation.ReadOperation;
import org.springframework.boot.actuate.endpoint.annotation.Selector;
import org.springframework.stereotype.Component;

@Component
@Endpoint(id = "bookstats")
public class BookStatsEndpoint {

    private final BookRepository books;

    public BookStatsEndpoint(BookRepository books) {
        this.books = books;
    }

    @ReadOperation
    public Map<String, Long> total() {
        return Map.of("total", books.count());
    }

    @ReadOperation
    public Map<String, Object> byAuthor(@Selector String author) {
        return Map.of("author", author, "total", books.findByAuthorIgnoreCase(author).size());
    }
}`

const BOOK_STATS_OUTPUT = `$ curl -s -u ops:ops-secret localhost:8080/actuator/bookstats
{"total":3}

$ curl -s -u ops:ops-secret localhost:8080/actuator/bookstats/Jane%20Austen
{"author":"Jane Austen","total":2}`

const PROD_BASELINE = `# application-prod.properties
management.server.port=8081
management.endpoints.web.exposure.include=health,info,prometheus
management.endpoint.health.show-details=when-authorized
management.endpoint.health.roles=OPS
management.endpoint.health.probes.add-additional-paths=true
management.info.env.enabled=true
management.metrics.tags.application=\${spring.application.name}
management.tracing.sampling.probability=0.1
management.opentelemetry.tracing.export.otlp.endpoint=http://otel-collector:4318/v1/traces
management.otlp.metrics.export.enabled=false
management.observations.enable.spring.security=false`

const DOCS = 'https://docs.spring.io/spring-boot'

const references = [
  { href: `${DOCS}/reference/actuator/enabling.html`, en: 'Enabling production-ready features', km: 'ការបើកមុខងារសម្រាប់ production' },
  { href: `${DOCS}/reference/actuator/endpoints.html`, en: 'Endpoints, health and Kubernetes probes', km: 'Endpoints, health និង Kubernetes probes' },
  { href: `${DOCS}/reference/actuator/monitoring.html`, en: 'Monitoring and management over HTTP', km: 'ការត្រួតពិនិត្យ និងគ្រប់គ្រងតាម HTTP' },
  { href: `${DOCS}/reference/actuator/jmx.html`, en: 'Monitoring and management over JMX', km: 'ការត្រួតពិនិត្យ និងគ្រប់គ្រងតាម JMX' },
  { href: `${DOCS}/reference/actuator/observability.html`, en: 'Observability', km: 'Observability' },
  { href: `${DOCS}/reference/actuator/loggers.html`, en: 'Loggers', km: 'Loggers' },
  { href: `${DOCS}/reference/actuator/metrics.html`, en: 'Metrics', km: 'Metrics' },
  { href: `${DOCS}/reference/actuator/tracing.html`, en: 'Tracing', km: 'Tracing' },
  { href: `${DOCS}/reference/actuator/auditing.html`, en: 'Auditing', km: 'Auditing' },
  { href: `${DOCS}/reference/actuator/http-exchanges.html`, en: 'Recording HTTP exchanges', km: 'ការកត់ត្រា HTTP exchanges' },
  { href: `${DOCS}/reference/actuator/process-monitoring.html`, en: 'Process monitoring', km: 'ការត្រួតពិនិត្យ process' },
  { href: `${DOCS}/how-to/actuator.html`, en: 'Actuator how-to guides', km: 'មគ្គុទ្ទេសក៍ How-to របស់ Actuator' },
  { href: `${DOCS}/api/rest/actuator/index.html`, en: 'Actuator REST API', km: 'REST API របស់ Actuator' },
  { href: 'https://docs.micrometer.io/micrometer/reference/', en: 'Micrometer reference', km: 'ឯកសារយោង Micrometer' },
  { href: 'https://docs.micrometer.io/tracing/reference/', en: 'Micrometer Tracing reference', km: 'ឯកសារយោង Micrometer Tracing' },
  { href: 'https://prometheus.io/docs/prometheus/latest/configuration/configuration/', en: 'Prometheus configuration', km: 'ការកំណត់រចនាសម្ព័ន្ធ Prometheus' },
  { href: 'https://opentelemetry.io/docs/specs/otlp/', en: 'OTLP specification', km: 'លក្ខណៈបច្ចេកទេស OTLP' },
]

export const productionDoc: Doc = {
  id: 'doc-spring-boot-production',
  slug: 'spring-boot-production',
  title: {
    en: 'Production: Actuator and Observability',
    km: 'Production: Actuator និង Observability',
  },
  categoryId: 'spring-boot',
  body: {
    en: (
      <>
        <p className="doc__lede">
          A service that works on your laptop still has to answer questions once
          it is live: is it up, is it ready for traffic, how slow is it, why did
          this request fail, and can I turn on debug logging without a restart?
          Spring Boot Actuator answers these over HTTP and JMX, Micrometer records
          metrics, and Micrometer Tracing with OpenTelemetry follows a request
          across services. This page covers all of it using the bookstore sample,
          and every response shown comes from a real run on Spring Boot 4.1.2.
        </p>

        <div className="doc__note">
          An endpoint is reachable only when two separate settings allow it:
          access (does it exist in the application at all) and exposure (is it
          published over HTTP or JMX). By default only <code>health</code> is
          exposed, which is the safe starting point. Add only what something
          actually consumes, because <code>env</code>, <code>heapdump</code> and{' '}
          <code>loggers</code> can leak secrets or change how a live application
          behaves.
        </div>

        <h2>1. Enabling Actuator</h2>
        <p>Add one starter:</p>
        <pre>
          <code>{ACTUATOR_MAVEN}</code>
        </pre>
        <pre>
          <code>{ACTUATOR_GRADLE}</code>
        </pre>
        <p>
          The starter brings in <code>spring-boot-starter-micrometer-metrics</code>{' '}
          as well, so metrics are recorded from the first run. The bookstore sample
          already includes it and exposes <code>health</code>, <code>info</code>{' '}
          and <code>metrics</code>. No code is needed to get this:
        </p>
        <pre>
          <code>{FIRST_CHECK}</code>
        </pre>
        <p>
          The 404 on <code>env</code> is the exposure setting doing its job. The
          endpoint exists but is not published.
        </p>
        <h3>How the examples on this page were run</h3>
        <p>
          The later sections use a copy of the sample with these extra dependencies
          and properties. Nothing was listening on the catalog port
          unless a section says otherwise, which is why the overall health status
          in several outputs is <code>DOWN</code>. Long JSON is formatted for
          reading, and <code>...</code> marks a shortened value.
        </p>
        <pre>
          <code>{DEMO_DEPENDENCIES}</code>
        </pre>
        <pre>
          <code>{DEMO_PROPERTIES}</code>
        </pre>

        <h2>2. The endpoints</h2>
        <p>
          Each endpoint has an ID, and over HTTP it lives at{' '}
          <code>{'/actuator/{id}'}</code>. A <code>GET</code> on{' '}
          <code>/actuator</code> lists the ones that are available. The last column
          shows what the plain sample returned with every endpoint exposed, so you
          can see which ones need something extra.
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>What it does</th>
                <th>Needs</th>
                <th>Sample result</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>health</code></td>
                <td>Application health, used by monitors and load balancers</td>
                <td>Nothing; the only endpoint exposed by default</td>
                <td>200</td>
              </tr>
              <tr>
                <td><code>info</code></td>
                <td>Build, git, runtime and custom information</td>
                <td>Contributors switched on (section 8)</td>
                <td>200</td>
              </tr>
              <tr>
                <td><code>metrics</code></td>
                <td>Lists meters and shows the value of one</td>
                <td>Nothing</td>
                <td>200</td>
              </tr>
              <tr>
                <td><code>prometheus</code></td>
                <td>All metrics in a format Prometheus can scrape</td>
                <td><code>micrometer-registry-prometheus</code></td>
                <td>404</td>
              </tr>
              <tr>
                <td><code>loggers</code></td>
                <td>Reads and changes log levels at runtime</td>
                <td>Nothing</td>
                <td>200</td>
              </tr>
              <tr>
                <td><code>env</code></td>
                <td>Properties and where each came from; values are masked</td>
                <td>Nothing</td>
                <td>200</td>
              </tr>
              <tr>
                <td><code>configprops</code></td>
                <td>All <code>@ConfigurationProperties</code> beans; values are masked</td>
                <td>Nothing</td>
                <td>200</td>
              </tr>
              <tr>
                <td><code>beans</code></td>
                <td>Every bean in the application context</td>
                <td>Nothing</td>
                <td>200</td>
              </tr>
              <tr>
                <td><code>conditions</code></td>
                <td>Why each auto-configuration did or did not apply</td>
                <td>Nothing</td>
                <td>200</td>
              </tr>
              <tr>
                <td><code>mappings</code></td>
                <td>All <code>@RequestMapping</code> paths</td>
                <td>Nothing</td>
                <td>200</td>
              </tr>
              <tr>
                <td><code>scheduledtasks</code></td>
                <td>The scheduled tasks in the application</td>
                <td>Nothing</td>
                <td>200</td>
              </tr>
              <tr>
                <td><code>threaddump</code></td>
                <td>A thread dump of the JVM</td>
                <td>Nothing</td>
                <td>200</td>
              </tr>
              <tr>
                <td><code>sbom</code></td>
                <td>The software bill of materials</td>
                <td>A generated SBOM for useful output (section 8)</td>
                <td>200, empty list</td>
              </tr>
              <tr>
                <td><code>heapdump</code></td>
                <td>Downloads a heap dump file; web applications only</td>
                <td><code>management.endpoint.heapdump.access</code>; off by default</td>
                <td>404</td>
              </tr>
              <tr>
                <td><code>shutdown</code></td>
                <td>Shuts the application down gracefully; jar packaging only</td>
                <td><code>management.endpoint.shutdown.access</code>; off by default</td>
                <td>404</td>
              </tr>
              <tr>
                <td><code>logfile</code></td>
                <td>Serves the log file, with HTTP Range support; web applications only</td>
                <td><code>logging.file.name</code> or <code>logging.file.path</code></td>
                <td>404</td>
              </tr>
              <tr>
                <td><code>httpexchanges</code></td>
                <td>Recent HTTP requests and responses</td>
                <td>An <code>HttpExchangeRepository</code> bean</td>
                <td>404</td>
              </tr>
              <tr>
                <td><code>auditevents</code></td>
                <td>Security and business audit events</td>
                <td>An <code>AuditEventRepository</code> bean</td>
                <td>404</td>
              </tr>
              <tr>
                <td><code>startup</code></td>
                <td>Timed steps recorded during startup</td>
                <td><code>BufferingApplicationStartup</code></td>
                <td>404</td>
              </tr>
              <tr>
                <td><code>caches</code></td>
                <td>The available caches</td>
                <td>A cache manager</td>
                <td>404</td>
              </tr>
              <tr>
                <td><code>flyway</code>, <code>liquibase</code></td>
                <td>Applied database migrations</td>
                <td>Flyway or Liquibase beans</td>
                <td>404</td>
              </tr>
              <tr>
                <td><code>quartz</code></td>
                <td>Quartz scheduler jobs; values are masked</td>
                <td>Quartz</td>
                <td>404</td>
              </tr>
              <tr>
                <td><code>sessions</code></td>
                <td>Reads and deletes user sessions</td>
                <td>Spring Session in a servlet application</td>
                <td>404</td>
              </tr>
              <tr>
                <td><code>integrationgraph</code></td>
                <td>The Spring Integration graph</td>
                <td><code>spring-integration-core</code></td>
                <td>404</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          The reference page lists <code>sbom</code> in its own section and not in
          the main table, but it is available by default. A 404 from any endpoint
          has three possible causes: it is not exposed, its access is{' '}
          <code>none</code>, or its prerequisite is missing. The{' '}
          <Ext href={`${DOCS}/api/rest/actuator/index.html`}>Actuator REST API</Ext>{' '}
          documents the exact request and response format of each one.
        </p>

        <h2>3. Access and exposure</h2>
        <h3>Access: does the endpoint exist?</h3>
        <p>
          <code>{'management.endpoint.<id>.access'}</code> takes one of three
          values: <code>none</code>, <code>read-only</code> or{' '}
          <code>unrestricted</code>. The default is <code>unrestricted</code> for
          everything except <code>shutdown</code> and <code>heapdump</code>, which
          default to <code>none</code>. An endpoint with no access is removed from
          the application context entirely.
        </p>
        <pre>
          <code>{ACCESS_PROPERTIES}</code>
        </pre>
        <p>What those settings did in real runs:</p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Configuration</th>
                <th>Request</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td rowSpan={4}>
                  <code>access.default=none</code> with <code>health</code> and{' '}
                  <code>loggers</code> set to <code>read-only</code>
                </td>
                <td><code>GET loggers</code></td>
                <td>200</td>
              </tr>
              <tr>
                <td><code>POST loggers/ROOT</code></td>
                <td>405; the level did not change</td>
              </tr>
              <tr>
                <td><code>GET env</code></td>
                <td>404</td>
              </tr>
              <tr>
                <td><code>GET metrics</code></td>
                <td>404</td>
              </tr>
              <tr>
                <td rowSpan={3}>
                  <code>access.max-permitted=read-only</code>
                </td>
                <td><code>GET env</code></td>
                <td>200</td>
              </tr>
              <tr>
                <td><code>POST loggers/ROOT</code></td>
                <td>405</td>
              </tr>
              <tr>
                <td><code>POST shutdown</code></td>
                <td>404, even though the properties allowed it</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          For most services, set <code>max-permitted</code> to{' '}
          <code>read-only</code> if nobody should change a running instance through
          Actuator. It removes the need to audit each endpoint.
        </p>
        <h3>Exposure: is it published?</h3>
        <p>
          <code>management.endpoints.web.exposure.include</code> and{' '}
          <code>management.endpoints.web.exposure.exclude</code> control HTTP, and{' '}
          <code>management.endpoints.jmx.exposure.include</code> and{' '}
          <code>management.endpoints.jmx.exposure.exclude</code> control JMX. Both{' '}
          <code>include</code> properties default to <code>health</code>. When a name
          appears in both lists, <code>exclude</code> wins:
        </p>
        <pre>
          <code>{EXPOSURE_PROPERTIES}</code>
        </pre>
        <p>
          With that configuration <code>prometheus</code> returned 200,{' '}
          <code>info</code> and <code>metrics</code> returned 404, and the startup
          log reported <code>Exposing 2 endpoints beneath base path</code>. In YAML,{' '}
          <code>*</code> has a special meaning, so it must be quoted:
        </p>
        <pre>
          <code>{EXPOSURE_YAML}</code>
        </pre>
        <h3>Other endpoint settings</h3>
        <ul>
          <li>
            <strong>Response caching:</strong> read operations with no parameters
            can be cached with <code>{'management.endpoint.<id>.cache.time-to-live'}</code>,
            such as <code>management.endpoint.beans.cache.time-to-live=10s</code>.
            The default is <code>0ms</code>, which means no caching.
          </li>
          <li>
            <strong>Discovery page:</strong>{' '}
            <code>management.endpoints.web.discovery.enabled=false</code> removes
            the <code>/actuator</code> listing.
          </li>
          <li>
            <strong>CORS:</strong> off until you set{' '}
            <code>management.endpoints.web.cors.allowed-origins</code>. Use it only
            if a browser-based dashboard calls these endpoints directly.
          </li>
          <li>
            <strong>JSON:</strong> Actuator uses its own isolated{' '}
            <code>JsonMapper</code>, so <code>spring.jackson.*</code> does not
            change its responses. Set{' '}
            <code>management.endpoints.jackson.isolated-json-mapper=false</code> to
            share the application&rsquo;s mapper.
          </li>
        </ul>

        <h2>4. Securing endpoints</h2>
        <p>
          Exposing an endpoint and protecting it are separate decisions. Without
          Spring Security on the classpath, anything you expose is open to anyone
          who can reach the port. With Spring Security and no{' '}
          <code>SecurityFilterChain</code> of your own, Boot secures every actuator
          endpoint except <code>health</code>. As soon as you define a chain, that
          default steps aside and the rules are yours.
        </p>
        <p>
          This configuration leaves health and info public for monitors, requires
          the <code>OPS</code> role for the rest, and handles the application with
          a second chain. Without the second chain, the rest of the application
          would have no rules at all. See{' '}
          <Link to="/docs/spring-boot-security">Security</Link> for filter chains in
          depth.
        </p>
        <pre>
          <code>{ACTUATOR_SECURITY}</code>
        </pre>
        <p>
          <code>EndpointRequest</code> is the matcher to use here because it follows
          the configured base path and port. A hand-written{' '}
          <code>/actuator/**</code> pattern breaks the moment someone changes{' '}
          <code>base-path</code>. Results from that configuration:
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Endpoint</th>
                <th>Anonymous</th>
                <th>With <code>ops</code> user</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>health/liveness</code></td>
                <td>200</td>
                <td>200</td>
              </tr>
              <tr>
                <td><code>info</code></td>
                <td>200</td>
                <td>200</td>
              </tr>
              <tr>
                <td><code>env</code>, <code>metrics</code>, <code>loggers</code>, <code>beans</code></td>
                <td>401</td>
                <td>200</td>
              </tr>
            </tbody>
          </table>
        </div>
        <h3>CSRF and POST requests</h3>
        <p>
          The reference says that with default security, endpoints needing{' '}
          <code>POST</code> (<code>loggers</code> and <code>shutdown</code>) return
          403 because CSRF protection is on. On 4.1.2 our authenticated{' '}
          <code>POST</code> to <code>/actuator/loggers/ROOT</code> under the default
          chain returned 401, not 403. Either way the write fails. Machine clients
          do not hold a CSRF token, so disable CSRF on the actuator chain only, as
          above, and keep it for browser-facing chains.
        </p>
        <h3>Masked values</h3>
        <p>
          <code>env</code>, <code>configprops</code> and <code>quartz</code> replace
          every value with <code>******</code> by default, because{' '}
          <code>show-values</code> defaults to <code>never</code>. The endpoint still
          shows the name and the source of each property, which is usually what you
          are looking for. To see values, choose <code>when-authorized</code> rather
          than <code>always</code>:
        </p>
        <pre>
          <code>{SANITIZE_PROPERTIES}</code>
        </pre>
        <p>
          With those two properties, a user holding the <code>OPS</code> role read{' '}
          <code>platform-team</code> as the value of <code>info.app.owner</code>.
          Over JMX every user counts as authorized. If you need{' '}
          <code>always</code>, add a <code>SanitizingFunction</code> so that
          credentials stay hidden:
        </p>
        <pre>
          <code>{SANITIZING_CONFIG}</code>
        </pre>
        <pre>
          <code>{SANITIZE_OUTPUT}</code>
        </pre>

        <h2>5. Management port, address and paths</h2>
        <p>
          Running Actuator on its own port lets you block that port at the network
          level, which is simpler and stronger than path-based rules at a load
          balancer. You can also move the base path or rename one endpoint:
        </p>
        <pre>
          <code>{MANAGEMENT_PROPERTIES}</code>
        </pre>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Request</th>
                <th>Status</th>
                <th>Why</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>localhost:8080/books</code></td>
                <td>200</td>
                <td>The application stays on the main port</td>
              </tr>
              <tr>
                <td><code>localhost:8080/actuator/health</code></td>
                <td>404</td>
                <td>Actuator has left the main port</td>
              </tr>
              <tr>
                <td><code>localhost:8080/manage/status</code></td>
                <td>404</td>
                <td>The new path exists only on the management port</td>
              </tr>
              <tr>
                <td><code>127.0.0.1:8081/manage/status</code></td>
                <td>503</td>
                <td>The renamed health endpoint; 503 because catalog is down</td>
              </tr>
              <tr>
                <td><code>127.0.0.1:8081/manage/status/liveness</code></td>
                <td>200</td>
                <td>The groups move with it</td>
              </tr>
              <tr>
                <td><code>127.0.0.1:8081/actuator/health</code></td>
                <td>404</td>
                <td>The old base path is gone</td>
              </tr>
              <tr>
                <td><code>localhost:8080/livez</code></td>
                <td>200</td>
                <td>Additional probe path on the main port (section 7)</td>
              </tr>
              <tr>
                <td><code>127.0.0.1:8081/livez</code></td>
                <td>404</td>
                <td>That path is served only by the main port</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          The process listened on <code>*:8080</code> and{' '}
          <code>127.0.0.1:8081</code>, so the management port was not reachable from
          other machines. A different address works only when the port differs from
          the main one. Related settings:
        </p>
        <ul>
          <li>
            <code>management.server.port=-1</code> turns off HTTP endpoints
            completely. <code>management.endpoints.web.exposure.exclude=*</code> has
            the same effect.
          </li>
          <li>
            Without a management port, <code>base-path</code> is relative to{' '}
            <code>server.servlet.context-path</code>. With one, it is relative to{' '}
            <code>management.server.base-path</code>.
          </li>
          <li>
            <code>management.server.ssl.*</code> gives the management port its own
            TLS settings. <code>management.server.ssl.enabled=false</code> serves
            management over plain HTTP while the application uses HTTPS.
          </li>
          <li>
            Setting <code>base-path</code> to <code>/</code> disables the discovery
            page, to avoid clashing with your own mappings.
          </li>
        </ul>

        <h2>6. Health</h2>
        <p>
          The health endpoint runs every health indicator and combines their results
          into one status. With the defaults you get the status and the group names,
          and nothing else, as section 1 showed. Two properties control how much
          more appears:
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Property</th>
                <th>Controls</th>
                <th>Default</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>management.endpoint.health.show-details</code></td>
                <td>The <code>details</code> of each component</td>
                <td><code>never</code></td>
              </tr>
              <tr>
                <td><code>management.endpoint.health.show-components</code></td>
                <td>The list of components and their status</td>
                <td>Follows <code>show-details</code></td>
              </tr>
              <tr>
                <td><code>management.endpoint.health.roles</code></td>
                <td>Who counts as authorized for <code>when-authorized</code></td>
                <td>Any authenticated user</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          Each of the first two takes <code>never</code>,{' '}
          <code>when-authorized</code> or <code>always</code>. With{' '}
          <code>show-details=always</code>, the sample returns this:
        </p>
        <pre>
          <code>{HEALTH_ALWAYS}</code>
        </pre>
        <p>
          Read that output carefully. One failed dependency turned the whole
          application <code>DOWN</code> and the HTTP status to 503, even though the
          application could still serve <code>/books</code>. Anything that restarts
          or removes an instance based on <code>/actuator/health</code> would react
          to the catalog being unreachable. That is why orchestrators should use the
          probe groups in section 7, not this URL.
        </p>
        <p>
          Details can include hostnames, database versions and exception messages, so
          use <code>when-authorized</code> on anything public. To show which components
          are failing without revealing why, combine{' '}
          <code>show-details=never</code> with <code>show-components=always</code>:
        </p>
        <pre>
          <code>{HEALTH_COMPONENTS}</code>
        </pre>
        <h3>Built-in indicators</h3>
        <p>
          Boot adds an indicator when the technology is on the classpath. Turn one off
          with <code>{'management.health.<key>.enabled=false'}</code>, or turn off all
          of these with <code>management.health.defaults.enabled=false</code>.
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Key</th>
                <th>Indicator</th>
                <th>Checks</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>db</code></td>
                <td><code>DataSourceHealthIndicator</code></td>
                <td>A connection can be obtained, including routing data sources</td>
              </tr>
              <tr>
                <td><code>diskspace</code></td>
                <td><code>DiskSpaceHealthIndicator</code></td>
                <td>Free space stays above <code>management.health.diskspace.threshold</code> (10MB)</td>
              </tr>
              <tr>
                <td><code>ping</code></td>
                <td><code>PingHealthIndicator</code></td>
                <td>Always <code>UP</code></td>
              </tr>
              <tr>
                <td><code>ssl</code></td>
                <td><code>SslHealthIndicator</code></td>
                <td>SSL certificates are valid and not about to expire</td>
              </tr>
              <tr>
                <td><code>redis</code></td>
                <td><code>DataRedisHealthIndicator</code></td>
                <td>Redis is up</td>
              </tr>
              <tr>
                <td><code>mongodb</code></td>
                <td><code>MongoHealthIndicator</code></td>
                <td>MongoDB is up</td>
              </tr>
              <tr>
                <td><code>rabbit</code></td>
                <td><code>RabbitHealthIndicator</code></td>
                <td>RabbitMQ is up</td>
              </tr>
              <tr>
                <td><code>jms</code></td>
                <td><code>JmsHealthIndicator</code></td>
                <td>A JMS broker is up</td>
              </tr>
              <tr>
                <td><code>mail</code></td>
                <td><code>MailHealthIndicator</code></td>
                <td>A mail server is up</td>
              </tr>
              <tr>
                <td><code>elasticsearch</code></td>
                <td><code>ElasticsearchRestClientHealthIndicator</code></td>
                <td>An Elasticsearch cluster is up</td>
              </tr>
              <tr>
                <td><code>cassandra</code></td>
                <td><code>CassandraDriverHealthIndicator</code></td>
                <td>A Cassandra database is up</td>
              </tr>
              <tr>
                <td><code>couchbase</code></td>
                <td><code>CouchbaseHealthIndicator</code></td>
                <td>A Couchbase cluster is up</td>
              </tr>
              <tr>
                <td><code>neo4j</code></td>
                <td><code>Neo4jHealthIndicator</code></td>
                <td>A Neo4j database is up</td>
              </tr>
              <tr>
                <td><code>hazelcast</code></td>
                <td><code>HazelcastHealthIndicator</code></td>
                <td>A Hazelcast server is up</td>
              </tr>
              <tr>
                <td><code>ldap</code></td>
                <td><code>LdapHealthIndicator</code></td>
                <td>An LDAP server is up</td>
              </tr>
              <tr>
                <td><code>livenessstate</code>, <code>readinessstate</code></td>
                <td><code>LivenessStateHealthIndicator</code>, <code>ReadinessStateHealthIndicator</code></td>
                <td>The availability states; controlled by <code>management.endpoint.health.probes.enabled</code></td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          The key in that table turns the indicator on or off, but the name inside a
          group and in the JSON is the contributor name. The sample showed the
          difference: <code>group.g.include=diskSpace</code> started normally, while{' '}
          <code>group.g.include=diskspace</code> stopped the application with the
          error in section 22.
        </p>
        <h3>Writing your own indicator</h3>
        <p>
          Implement <code>HealthIndicator</code> from{' '}
          <code>org.springframework.boot.health.contributor</code>. That package is
          new in Spring Boot 4; older tutorials import{' '}
          <code>org.springframework.boot.actuate.health</code>, which no longer
          compiles. The indicator below checks that the catalog service the sample
          calls can be reached.
        </p>
        <pre>
          <code>{CATALOG_HEALTH}</code>
        </pre>
        <pre>
          <code>{CATALOG_OUTPUT}</code>
        </pre>
        <p>
          The name in the JSON is the bean name without the{' '}
          <code>HealthIndicator</code> suffix, so <code>catalogHealthIndicator</code>{' '}
          becomes <code>catalog</code>. Keep indicators fast: they usually run during
          an HTTP call that has its own timeout, which is why this one gives up after
          500 milliseconds. Boot logs a warning for any indicator slower than{' '}
          <code>management.endpoint.health.logging.slow-indicator-threshold</code>{' '}
          (10 seconds by default). For reactive applications, implement{' '}
          <code>ReactiveHealthIndicator</code> from the same package.
        </p>
        <h3>Statuses and HTTP codes</h3>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Status</th>
                <th>Default HTTP code</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>DOWN</code></td>
                <td>503</td>
              </tr>
              <tr>
                <td><code>OUT_OF_SERVICE</code></td>
                <td>503</td>
              </tr>
              <tr>
                <td><code>UP</code></td>
                <td>200</td>
              </tr>
              <tr>
                <td><code>UNKNOWN</code></td>
                <td>200</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          The worst status across all indicators becomes the overall status, ordered
          by <code>management.endpoint.health.status.order</code> (default{' '}
          <code>DOWN, OUT_OF_SERVICE, UP, UNKNOWN</code>). For a custom status such as{' '}
          <code>FATAL</code>, add it to that order and give it a code. Be aware that a
          custom mapping replaces the defaults, so list the ones you want to keep:
        </p>
        <pre>
          <code>{STATUS_PROPERTIES}</code>
        </pre>
        <p>
          In a run with <code>http-mapping.down=500</code> alone, the health endpoint
          returned 500 instead of 503.
        </p>
        <h3>Health groups</h3>
        <p>
          A group is a named subset of indicators with its own URL under{' '}
          <code>/actuator/health</code>. Groups can override{' '}
          <code>show-details</code>, <code>roles</code>, status order and HTTP mapping.
        </p>
        <pre>
          <code>{GROUP_PROPERTIES}</code>
        </pre>
        <pre>
          <code>{GROUP_OUTPUT}</code>
        </pre>
        <p>
          A group can also use <code>exclude</code>, and name part of a composite
          contributor with a path such as <code>test/primary</code>. To serve a group
          on another path, use{' '}
          <code>{'management.endpoint.health.group.<name>.additional-path'}</code> with
          a value like <code>server:/healthz</code>; the prefix must be{' '}
          <code>server:</code> or <code>management:</code>, and the path must be one
          segment. Unknown members stop startup unless you set{' '}
          <code>management.endpoint.health.validate-group-membership=false</code>,
          which is worth leaving on, since it catches typos.
        </p>

        <h2>7. Liveness, readiness and Kubernetes probes</h2>
        <p>
          These two questions look alike but lead to opposite actions, so getting them
          confused causes outages:
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Probe</th>
                <th>Question</th>
                <th>When it fails</th>
                <th>Default group</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Liveness</td>
                <td>Is this process broken beyond recovery?</td>
                <td>Kubernetes restarts the container</td>
                <td><code>livenessState</code> only</td>
              </tr>
              <tr>
                <td>Readiness</td>
                <td>Can this instance take traffic right now?</td>
                <td>Kubernetes stops routing to it and leaves it running</td>
                <td><code>readinessState</code> only</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          The groups exist by default at <code>/actuator/health/liveness</code> and{' '}
          <code>/actuator/health/readiness</code>, with no Kubernetes needed. Earlier
          output shows why they matter: while the catalog was down and{' '}
          <code>/actuator/health</code> returned 503, liveness and readiness both
          returned 200.
        </p>
        <h3>Rules for external systems</h3>
        <ul>
          <li>
            <strong>Never put an external system in liveness.</strong> If the database
            goes down and liveness depends on it, Kubernetes restarts every instance,
            which turns one failure into a cascade. A restart cannot fix someone
            else&rsquo;s database.
          </li>
          <li>
            <strong>Think before adding one to readiness.</strong> If all instances
            share a dependency and it fails, every instance leaves the load balancer
            at once. Callers then get connection errors, not your error response. A
            dependency used by only one instance, or one the application can work
            without, usually should stay out. Boot adds nothing to these groups by
            default, so this is your decision.
          </li>
        </ul>
        <h3>Changing state from your code</h3>
        <p>
          Publish an <code>AvailabilityChangeEvent</code> to change a state. This
          example takes an instance out of rotation for maintenance while keeping it
          alive.
        </p>
        <pre>
          <code>{MAINTENANCE_CONTROLLER}</code>
        </pre>
        <pre>
          <code>{MAINTENANCE_OUTPUT}</code>
        </pre>
        <p>
          Liveness stayed <code>UP</code> throughout, so Kubernetes would leave the
          process running and send it no traffic. See{' '}
          <Link to="/docs/spring-boot-core-features">Core Features</Link> for reading the
          current state through <code>ApplicationAvailability</code> and listening for
          these events.
        </p>
        <h3>Probe configuration</h3>
        <pre>
          <code>{PROBE_YAML}</code>
        </pre>
        <p>
          The startup probe protects slow starters: Kubernetes holds off on liveness
          checks until it passes, and with these numbers it allows 150 seconds. If you
          use a separate management port, set the probes to that port, but note the
          risk: the probes run on different web infrastructure, so they can pass while
          the main port is failing. To avoid that, set{' '}
          <code>management.endpoint.health.probes.add-additional-paths=true</code>,
          which serves the groups at <code>/livez</code> and <code>/readyz</code> on the
          main port, and point the probes there. The full deployment manifest is in{' '}
          <Link to="/docs/spring-boot-packaging">Packaging and Deployment</Link>.
        </p>
        <h3>State through the application lifecycle</h3>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Phase</th>
                <th>Liveness</th>
                <th>Readiness</th>
                <th>HTTP server</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Starting</td>
                <td><code>BROKEN</code></td>
                <td><code>REFUSING_TRAFFIC</code></td>
                <td>Not started</td>
              </tr>
              <tr>
                <td>Started: context refreshed, runners still working</td>
                <td><code>CORRECT</code></td>
                <td><code>REFUSING_TRAFFIC</code></td>
                <td>Refuses requests</td>
              </tr>
              <tr>
                <td>Ready</td>
                <td><code>CORRECT</code></td>
                <td><code>ACCEPTING_TRAFFIC</code></td>
                <td>Accepts requests</td>
              </tr>
              <tr>
                <td>Graceful shutdown</td>
                <td><code>CORRECT</code></td>
                <td><code>REFUSING_TRAFFIC</code></td>
                <td>Rejects new requests, finishes in-flight ones</td>
              </tr>
              <tr>
                <td>Shutdown complete</td>
                <td>Not applicable</td>
                <td>Not applicable</td>
                <td>Stopped</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2>8. Application information</h2>
        <p>
          The <code>info</code> endpoint answers &ldquo;what exactly is running
          here?&rdquo;, which is the first question in most incidents. It collects data
          from contributors, and several are off by default:
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Exposes</th>
                <th>Default</th>
                <th>Requires</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>build</code></td>
                <td>Artifact, group, name, version, time</td>
                <td>On</td>
                <td><code>META-INF/build-info.properties</code></td>
              </tr>
              <tr>
                <td><code>git</code></td>
                <td>Branch, commit ID and time</td>
                <td>On</td>
                <td><code>git.properties</code></td>
              </tr>
              <tr>
                <td><code>env</code></td>
                <td>Every property under <code>info.*</code></td>
                <td>Off</td>
                <td>Nothing</td>
              </tr>
              <tr>
                <td><code>java</code></td>
                <td>JVM and runtime versions</td>
                <td>Off</td>
                <td>Nothing</td>
              </tr>
              <tr>
                <td><code>os</code></td>
                <td>Operating system name, version, architecture</td>
                <td>Off</td>
                <td>Nothing</td>
              </tr>
              <tr>
                <td><code>process</code></td>
                <td>PID, memory, CPUs, garbage collectors, virtual threads</td>
                <td>Off</td>
                <td>Nothing</td>
              </tr>
              <tr>
                <td><code>ssl</code></td>
                <td>SSL certificate details</td>
                <td>Off</td>
                <td>An SSL bundle</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          Switch each one with <code>{'management.info.<id>.enabled'}</code>.{' '}
          <code>management.info.defaults.enabled=false</code> turns off the ones that
          are on by default. A common surprise: properties under <code>info.*</code>{' '}
          appear only after you set <code>management.info.env.enabled=true</code>.
        </p>
        <pre>
          <code>{INFO_OUTPUT}</code>
        </pre>
        <p>
          The <code>process</code> and <code>os</code> contributors reveal details about
          your environment, and the sample&rsquo;s security chain makes{' '}
          <code>info</code> public. Enable them only where the endpoint is protected.
        </p>
        <h3>Build and git information</h3>
        <p>Both files come from the build:</p>
        <pre>
          <code>{BUILD_INFO_POM}</code>
        </pre>
        <pre>
          <code>{BUILD_INFO_GRADLE}</code>
        </pre>
        <p>
          <code>spring-boot-starter-parent</code> preconfigures the git plugin, so that
          declaration needs no version. By default <code>git</code> shows the branch,
          commit ID and commit time; <code>management.info.git.mode=full</code> shows
          everything in the file. The build fails if the project is not in a git
          repository, so make sure your CI checkout includes <code>.git</code>.
        </p>
        <p>
          Notice <code>{'"time": "1980-02-01T00:00:00Z"'}</code> in the output. That is
          not a bug in your clock. Build info uses{' '}
          <code>project.build.outputTimestamp</code>, and the super POM of Maven 3.10.0,
          which the Initializr&rsquo;s wrapper uses, sets that property to this fixed
          date so that builds are reproducible. The git commit time is the more useful
          value. If you want a real build time anyway, see the{' '}
          <Link to="/docs/spring-boot-packaging">build-info options</Link>, and accept
          that it makes the jar differ on every build.
        </p>
        <h3>Your own information</h3>
        <pre>
          <code>{INFO_CONTRIBUTOR}</code>
        </pre>
        <p>
          That produced the <code>catalog</code> entry in the output above. Keep
          contributors cheap, because a monitor may call <code>info</code> often.
        </p>
        <h3>Software bill of materials</h3>
        <p>
          An SBOM lists every library inside your application, which lets you answer
          &ldquo;are we running the vulnerable version?&rdquo; from a running instance.
          The parent POM preconfigures the CycloneDX plugin; add this to activate it:
        </p>
        <pre>
          <code>{SBOM_POM}</code>
        </pre>
        <pre>
          <code>{SBOM_OUTPUT}</code>
        </pre>
        <p>
          <code>/actuator/sbom/application</code> then returned a CycloneDX 1.6 document
          listing 136 components, with the content type{' '}
          <code>application/vnd.cyclonedx+json</code>. For other formats, set{' '}
          <code>management.endpoint.sbom.application.location</code>, or add more with{' '}
          <code>{'management.endpoint.sbom.additional.<name>.location'}</code>.
        </p>

        <h2>9. Metrics with Micrometer</h2>
        <p>
          Micrometer is to metrics what SLF4J is to logging: you record against one API,
          and a registry ships the numbers to your monitoring system. Boot creates a
          composite <code>MeterRegistry</code> and adds a registry for every{' '}
          <code>{'micrometer-registry-{system}'}</code> dependency it finds. Supported
          systems include Prometheus, OTLP, Datadog, Dynatrace, Elastic, Graphite,
          Influx, New Relic, Stackdriver and StatsD. With none on the classpath, a
          simple in-memory registry feeds the <code>metrics</code> endpoint.
        </p>
        <p>
          A meter has a dotted name and tags, which are key-value pairs you can filter
          and group by. There are a few kinds:
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Type</th>
                <th>Use it for</th>
                <th>Example</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>Counter</code></td>
                <td>Something that only goes up</td>
                <td>Books added, payments failed</td>
              </tr>
              <tr>
                <td><code>Gauge</code></td>
                <td>A current value that moves up and down</td>
                <td>Queue size, books stored</td>
              </tr>
              <tr>
                <td><code>Timer</code></td>
                <td>How long something takes, and how often</td>
                <td>Request or query duration</td>
              </tr>
              <tr>
                <td><code>DistributionSummary</code></td>
                <td>The spread of a value that is not time</td>
                <td>Response size in bytes</td>
              </tr>
              <tr>
                <td><code>LongTaskTimer</code></td>
                <td>Work still running</td>
                <td>A batch import in progress</td>
              </tr>
            </tbody>
          </table>
        </div>
        <h3>Reading metrics</h3>
        <pre>
          <code>{METRICS_LIST}</code>
        </pre>
        <pre>
          <code>{METRICS_DRILL}</code>
        </pre>
        <p>
          Three points about that output. The <code>uri</code> tag holds the template{' '}
          <code>{'/books/{id}'}</code>, not the real path, which keeps the number of
          distinct values small. Requests that matched no handler land in{' '}
          <code>UNKNOWN</code>. And the selector always uses the name from the code, such
          as <code>jvm.memory.used</code>, even when your monitoring system spells it{' '}
          <code>jvm_memory_used</code>.
        </p>
        <h3>What is recorded automatically</h3>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Prefix</th>
                <th>Covers</th>
                <th>Notes</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>http.server.requests</code></td>
                <td>Requests to MVC and WebFlux handlers</td>
                <td>Tags: <code>method</code>, <code>uri</code>, <code>status</code>, <code>outcome</code>, <code>exception</code>, <code>error</code></td>
              </tr>
              <tr>
                <td><code>http.client.requests</code></td>
                <td>Outgoing calls</td>
                <td>Only for clients built from the auto-configured builders; the sample&rsquo;s <code>CatalogClient</code> is included</td>
              </tr>
              <tr>
                <td><code>jvm.*</code></td>
                <td>Memory, garbage collection, threads, classes, compilation</td>
                <td>Virtual thread statistics need <code>io.micrometer:micrometer-java21</code></td>
              </tr>
              <tr>
                <td><code>system.*</code>, <code>process.*</code>, <code>disk.*</code></td>
                <td>CPU, file descriptors, uptime, disk space</td>
                <td>Always present</td>
              </tr>
              <tr>
                <td><code>application.started.time</code>, <code>application.ready.time</code></td>
                <td>Startup duration</td>
                <td>The sample reported 6.223 seconds to ready</td>
              </tr>
              <tr>
                <td><code>hikaricp.*</code>, <code>jdbc.connections.*</code></td>
                <td>The connection pool</td>
                <td>Watch <code>hikaricp.connections.pending</code> when requests slow down</td>
              </tr>
              <tr>
                <td><code>spring.data.repository.invocations</code></td>
                <td>Repository method calls</td>
                <td>Tags: <code>repository</code>, <code>method</code>, <code>state</code>, <code>exception</code></td>
              </tr>
              <tr>
                <td><code>logback.events</code></td>
                <td>Number of log lines by level</td>
                <td>A sudden rise in <code>error</code> makes a good alert</td>
              </tr>
              <tr>
                <td><code>executor.*</code></td>
                <td>Thread pools for tasks and scheduling</td>
                <td>Tagged with the executor name</td>
              </tr>
              <tr>
                <td><code>tomcat.sessions.*</code></td>
                <td>Tomcat sessions</td>
                <td>Other <code>tomcat.*</code> meters need <code>server.tomcat.mbeanregistry.enabled=true</code></td>
              </tr>
              <tr>
                <td><code>spring.security.*</code></td>
                <td>Filter chains, authentication, authorization</td>
                <td>Present when Spring Security is used</td>
              </tr>
              <tr>
                <td><code>cache.*</code></td>
                <td>Cache hits and misses</td>
                <td>Only caches that exist at startup</td>
              </tr>
              <tr>
                <td><code>ssl.chain.expiry</code></td>
                <td>Seconds until a certificate chain expires</td>
                <td>Negative after expiry; a good alert</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          Kafka, RabbitMQ, MongoDB, JMS, Spring Batch, Spring Integration and others add
          their own meters when present. Hibernate meters need{' '}
          <code>org.hibernate.orm:hibernate-micrometer</code> and statistics switched on.
          The reference has the{' '}
          <Ext href={`${DOCS}/reference/actuator/metrics.html`}>full list</Ext>.
        </p>
        <h3>Custom counters, timers and gauges</h3>
        <p>Inject <code>MeterRegistry</code> and build the meters once, in the constructor:</p>
        <pre>
          <code>{BOOK_METRICS}</code>
        </pre>
        <p>A small controller exercises them:</p>
        <pre>
          <code>{OPS_CONTROLLER}</code>
        </pre>
        <pre>
          <code>{CUSTOM_METRIC_OUTPUT}</code>
        </pre>
        <p>
          <strong>Keep tag values to a small, fixed set.</strong> Every distinct
          combination of tag values creates a separate time series that your monitoring
          system stores and bills for. <code>source=api</code> is fine; a tag holding a
          user ID, an email or a raw URL can exhaust memory and inflate your bill. Put
          such values in traces instead (section 11).
        </p>
        <h3>MeterBinder and MeterFilter</h3>
        <p>
          When a meter depends on another bean, the reference recommends a{' '}
          <code>MeterBinder</code> so that the bean is ready when the value is read. A{' '}
          <code>MeterFilter</code> rewrites or removes meters. Always use the injected
          registry; the static methods on <code>Metrics</code> use a global registry that
          Spring does not manage.
        </p>
        <pre>
          <code>{METRICS_CONFIG}</code>
        </pre>
        <p>
          With that filter in place, <code>/actuator/metrics/tomcat.sessions.created</code>{' '}
          returned 404.
        </p>
        <h3>Tags and distribution settings from properties</h3>
        <pre>
          <code>{METER_PROPERTIES}</code>
        </pre>
        <p>
          These settings apply to any meter whose name starts with the given prefix. Prefer{' '}
          <code>percentiles-histogram</code> if you run more than one instance, since
          histogram buckets can be combined across instances. Values from{' '}
          <code>management.metrics.distribution.percentiles</code> are computed inside each
          application and cannot be averaged in any meaningful way. Histograms cost storage,
          so enable them only for the few timers you alert on.
        </p>
        <h3>Annotations</h3>
        <p>
          <code>@Timed</code>, <code>@Counted</code>, <code>@MeterTag</code> and{' '}
          <code>@Observed</code> work when you add <code>spring-boot-starter-aspectj</code>{' '}
          and set <code>management.observations.annotations.enabled=true</code> (the default
          is <code>false</code>). They work through proxies, so a call from inside the same
          class is not measured. Do not annotate controllers or repositories, which are
          already instrumented, or you will get duplicates. Section 11 shows them in use.
        </p>

        <h2>10. Prometheus</h2>
        <p>
          Prometheus pulls metrics by calling your application on a schedule. Add the
          registry and expose the endpoint:
        </p>
        <pre>
          <code>{PROMETHEUS_MAVEN}</code>
        </pre>
        <pre>
          <code>{PROMETHEUS_GRADLE}</code>
        </pre>
        <pre>
          <code>{PROMETHEUS_OUTPUT}</code>
        </pre>
        <p>
          Dots become underscores, counters gain <code>_total</code>, and timers gain{' '}
          <code>_seconds</code>. Asking for OpenMetrics with an <code>Accept</code> header
          returned <code>application/openmetrics-text;version=1.0.0;charset=utf-8</code>,
          which is the format Prometheus exemplars require. Then point Prometheus at the
          endpoint:
        </p>
        <pre>
          <code>{PROMETHEUS_SCRAPE}</code>
        </pre>
        <p>
          If the endpoint requires authentication, as in section 4, add credentials to that
          job. On Kubernetes, Prometheus usually finds targets through service discovery
          rather than a fixed list. For short-lived batch jobs that end before a scrape, add{' '}
          <code>prometheus-metrics-exporter-pushgateway</code> and set{' '}
          <code>management.prometheus.metrics.export.pushgateway.enabled=true</code>.
        </p>
        <h3>A naming trap: reserved suffixes</h3>
        <p>
          While building this page we named a counter{' '}
          <code>bookstore.books.created</code> and a gauge{' '}
          <code>bookstore.books.total</code>. Both showed up correctly in{' '}
          <code>/actuator/metrics</code>, but only one series reached Prometheus, and it was
          the wrong shape: <code>bookstore_books_total</code>, typed as a counter. The gauge
          was gone. We then registered a counter and a gauge for each common suffix. The 14
          meters produced 8 series:
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Micrometer name ends in</th>
                <th>Prometheus result</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>.created</code>, <code>.total</code>, <code>.bucket</code>, <code>.info</code></td>
                <td>The suffix is removed, so all four collapse into a single name; only the first registered survives</td>
              </tr>
              <tr>
                <td><code>.count</code>, <code>.sum</code>, <code>.max</code></td>
                <td>The suffix is kept</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>The application logs this once, at <code>WARN</code>, and later occurrences only at debug level:</p>
        <pre>
          <code>{PROMETHEUS_COLLISION}</code>
        </pre>
        <p>
          So avoid those four endings. Use a name such as <code>bookstore.books.added</code>{' '}
          or <code>bookstore.books.stored</code>, and check <code>/actuator/prometheus</code>,
          not only <code>/actuator/metrics</code>, after adding a meter.
        </p>

        <h2>11. Observations, tracing and OpenTelemetry</h2>
        <p>
          A <strong>trace</strong> follows one request through every service it touches. It
          is made of <strong>spans</strong>, each a timed unit of work. Boot&rsquo;s approach
          is the Micrometer Observation API: you instrument once, and a single observation
          produces both a timer and a span.
        </p>
        <h3>Creating observations</h3>
        <pre>
          <code>{COVER_SERVICE}</code>
        </pre>
        <pre>
          <code>{BOOK_SERVICE}</code>
        </pre>
        <pre>
          <code>{OBSERVED_OUTPUT}</code>
        </pre>
        <p>
          The difference between the two kinds of key-value pair matters.{' '}
          <code>lowCardinalityKeyValue</code> goes on both the metric and the span.{' '}
          <code>highCardinalityKeyValue</code> goes on the span only, which is why{' '}
          <code>title</code> does not appear in the tags above. This is the right place for
          user IDs and other values that would ruin a metric. <code>contextualName</code> sets
          the span name, and <code>import-book</code> appeared in the exported trace.
        </p>
        <h3>Sending traces with OpenTelemetry</h3>
        <pre>
          <code>{OTEL_MAVEN}</code>
        </pre>
        <p>
          This starter brings the OpenTelemetry SDK, the Micrometer Tracing bridge, the OTLP
          span exporter and <code>micrometer-registry-otlp</code>. OTLP is the protocol
          OpenTelemetry collectors and most vendors accept.
        </p>
        <pre>
          <code>{OTEL_PROPERTIES}</code>
        </pre>
        <p>
          With no span endpoint set, spans are created but none are sent. To check export
          without a real backend, we pointed the application at a small stub that accepted
          every request:
        </p>
        <pre>
          <code>{OTEL_COLLECTOR_OUTPUT}</code>
        </pre>
        <p>
          Notice the <code>security filterchain</code> spans. Spring Security adds several to
          every request, which is noise in most trace views.{' '}
          <code>management.observations.enable.spring.security=false</code> removes them: with
          the same requests, those spans went from 16 to 0 while <code>import-book</code>{' '}
          remained. It also removes the <code>spring.security.*</code> metrics: the sample went
          from 97 meter names to 67, so check that none of those 30 is one you rely on.
        </p>
        <p>
          Boot also reads a subset of the standard OpenTelemetry environment variables and
          maps them to these properties, including{' '}
          <code>OTEL_EXPORTER_OTLP_ENDPOINT</code>, <code>OTEL_SERVICE_NAME</code>,{' '}
          <code>OTEL_RESOURCE_ATTRIBUTES</code>, <code>OTEL_TRACES_SAMPLER</code>,{' '}
          <code>OTEL_TRACES_SAMPLER_ARG</code> and <code>OTEL_SDK_DISABLED</code>. With the
          general endpoint variable, Boot appends <code>v1/traces</code> or{' '}
          <code>v1/metrics</code> for you. Other variables are not supported.{' '}
          <code>management.opentelemetry.map-environment-variables=false</code> turns the
          mapping off, and <code>management.opentelemetry.enabled=false</code> disables the
          SDK.
        </p>
        <h3>Trap: the starter also pushes metrics</h3>
        <p>
          Because the starter includes <code>micrometer-registry-otlp</code>, an{' '}
          <code>OtlpMeterRegistry</code> starts even if you only wanted traces. Its URL
          defaults to <code>localhost:4318</code>, so in production you get this:
        </p>
        <pre>
          <code>{OTLP_WARNING}</code>
        </pre>
        <p>
          Set <code>management.otlp.metrics.export.url</code> if you want OTLP metrics, or{' '}
          <code>management.otlp.metrics.export.enabled=false</code> if you do not. With that
          property set to <code>false</code>, the only registry left in the sample was{' '}
          <code>PrometheusMeterRegistry</code>. Prometheus and OTLP can also run side by side.
        </p>
        <h3>Sampling</h3>
        <p>
          By default only 10% of traces are kept
          (<code>management.tracing.sampling.probability=0.1</code>), to protect your backend
          and your bill. Use <code>1.0</code> in development, or you will wonder why most
          requests have no trace. <code>management.opentelemetry.tracing.sampler</code> chooses
          the strategy:
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Sampler</th>
                <th>Behaviour</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>parent-based-trace-id-ratio</code> (default)</td>
                <td>Follows the caller&rsquo;s decision; with no caller, applies the probability</td>
              </tr>
              <tr>
                <td><code>trace-id-ratio</code></td>
                <td>Applies the probability and ignores the caller</td>
              </tr>
              <tr>
                <td><code>always-on</code>, <code>always-off</code></td>
                <td>Keeps every trace, or none</td>
              </tr>
              <tr>
                <td><code>parent-based-always-on</code>, <code>parent-based-always-off</code></td>
                <td>Follows the caller; with no caller, keeps all or none</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          Keep a parent-based sampler, so that all the services in one request make the same
          decision and you do not end up with broken traces. A run with the probability at{' '}
          <code>0</code> sent nothing to the collector, yet log lines still carried trace IDs.
          An ID in a log line therefore does not prove the trace was stored.
        </p>
        <h3>Linking logs to traces</h3>
        <p>
          With tracing active, Boot adds the correlation ID to every log line with no extra
          configuration. This is often the most immediately useful part: take a trace ID from
          an error and search all your logs for it.
        </p>
        <pre>
          <code>{CORRELATION_OUTPUT}</code>
        </pre>
        <p>To change the format, set <code>logging.pattern.correlation</code>:</p>
        <pre>
          <code>{CORRELATION_CUSTOM}</code>
        </pre>
        <pre>
          <code>{CORRELATION_CUSTOM_OUTPUT}</code>
        </pre>
        <p>
          The pattern ends with a space to separate it from the logger name, so keep that
          space. The IDs depend on the current thread, so work handed to{' '}
          <code>@Async</code> methods loses them unless you set{' '}
          <code>spring.task.execution.propagate-context</code> (see the{' '}
          <Ext href={`${DOCS}/reference/actuator/observability.html`}>context propagation</Ext>{' '}
          reference; for reactive code, it covers <code>spring.reactor.context-propagation</code>).
        </p>
        <h3>Passing the trace between services</h3>
        <p>
          Propagation is automatic in both directions if you build clients from the
          auto-configured <code>RestClient.Builder</code>, <code>WebClient.Builder</code> or{' '}
          <code>RestTemplateBuilder</code>. A client you create with <code>new</code> or a
          static factory silently breaks the chain.
        </p>
        <pre>
          <code>{PROPAGATION_OUTPUT}</code>
        </pre>
        <p>
          The trace ID <code>0af76519...</code> arrived from the caller, appeared in this
          application&rsquo;s log, and reached the next service. W3C{' '}
          <code>traceparent</code> is the only format sent by default; <code>b3</code> was not
          sent, but B3 is accepted on incoming requests. Change this with{' '}
          <code>management.tracing.propagation.produce</code> and{' '}
          <code>management.tracing.propagation.consume</code>.
        </p>
        <h3>Other options</h3>
        <ul>
          <li>
            <strong>Zipkin:</strong> <code>spring-boot-starter-zipkin</code> uses Brave and
            reports to <code>management.tracing.export.zipkin.endpoint</code>. Use it only if
            you already run Zipkin; OTLP is the better default for a new system.
          </li>
          <li>
            <strong>Baggage:</strong> values that travel with a trace.{' '}
            <code>management.tracing.baggage.remote-fields</code> sends them to other services,
            and <code>management.tracing.baggage.correlation.fields</code> adds them to log
            lines.
          </li>
          <li>
            <strong>Logs over OTLP:</strong> set{' '}
            <code>management.opentelemetry.logging.export.otlp.endpoint</code>. You must also
            add and install the OpenTelemetry Logback or Log4j2 appender yourself, because Boot
            does not ship it. Writing structured logs to stdout is the simpler route; see{' '}
            <Link to="/docs/spring-boot-core-features">Core Features</Link>.
          </li>
          <li>
            <strong>OpenTelemetry Java agent:</strong> a community-supported alternative that
            uses OTel&rsquo;s own semantic conventions rather than the Spring ones described
            here. Choose one approach, not both.
          </li>
          <li>
            <strong>Tests:</strong> components that report data are not auto-configured in{' '}
            <code>@SpringBootTest</code>, so tests send nothing by default. See{' '}
            <Link to="/docs/spring-boot-testing">Testing</Link>.
          </li>
          <li>
            <strong>Common tags on observations:</strong>{' '}
            <code>management.observations.key-values.region=us-east-1</code> adds a tag to every
            observation, and <code>management.observations.enable.denied.prefix=false</code>{' '}
            stops observations whose names start with a prefix.
          </li>
        </ul>

        <h2>12. Changing log levels at runtime</h2>
        <p>
          The <code>loggers</code> endpoint is the reason many teams keep a write-enabled
          endpoint: you can turn on debug logging for one package during an incident with no
          restart, then turn it off again.
        </p>
        <pre>
          <code>{LOGGERS_OUTPUT}</code>
        </pre>
        <p>
          While the level was <code>DEBUG</code>, the <code>log.debug</code> line in{' '}
          <code>BookService</code> appeared for the first time:
        </p>
        <pre>
          <code>{LOGGERS_EFFECT}</code>
        </pre>
        <p>
          <code>GET /actuator/loggers</code> returned the available{' '}
          <code>levels</code> (<code>OFF</code>, <code>ERROR</code>, <code>WARN</code>,{' '}
          <code>INFO</code>, <code>DEBUG</code>, <code>TRACE</code>), 908{' '}
          <code>loggers</code>, and the log <code>groups</code>. Two limits to remember. The
          change lives in that one process&rsquo;s memory, so with several instances you must
          call each one, and a restart loses it. And always reset afterwards, because debug
          logging can write sensitive data and slow the service down. Level configuration
          itself is covered in{' '}
          <Link to="/docs/spring-boot-core-features">Core Features</Link>.
        </p>

        <h2>13. HTTP exchanges</h2>
        <p>
          The <code>httpexchanges</code> endpoint shows recent requests and responses. It needs
          a repository bean, and this class also supplies the audit repository for the next
          section:
        </p>
        <pre>
          <code>{OBSERVABILITY_CONFIG}</code>
        </pre>
        <pre>
          <code>{EXCHANGES_OUTPUT}</code>
        </pre>
        <p>
          <code>InMemoryHttpExchangeRepository</code> keeps the last 100 exchanges per instance
          and loses them on restart. The reference recommends it for development only, and
          tracing for production. <code>management.httpexchanges.recording.include</code>{' '}
          chooses what is stored (default: <code>time-taken</code>,{' '}
          <code>request-headers</code>, <code>response-headers</code>). The request above was
          sent with a password, and the recorded headers leave out <code>Authorization</code>.
          Think before adding it or cookies to that list, because anyone who can read the
          endpoint can then read them.
        </p>

        <h2>14. Auditing</h2>
        <p>
          With Spring Security and an <code>AuditEventRepository</code> bean, Boot records
          authentication successes and failures and access-denied events. In the sample run, the
          event types seen were <code>AUTHENTICATION_SUCCESS</code>,{' '}
          <code>AUTHENTICATION_FAILURE</code> and <code>AUTHORIZATION_FAILURE</code>. You can
          filter by <code>type</code>, <code>principal</code> and <code>after</code>.
        </p>
        <pre>
          <code>{AUDIT_OUTPUT}</code>
        </pre>
        <p>Publish an <code>AuditApplicationEvent</code> to record your own events:</p>
        <pre>
          <code>{AUDIT_PUBLISHER}</code>
        </pre>
        <p>
          <code>InMemoryAuditEventRepository</code> is for development. An audit trail that
          disappears on restart and exists per instance is not an audit trail, so in production
          implement <code>AuditEventRepository</code> over durable storage. To change which
          security events are published, provide your own{' '}
          <code>AbstractAuthenticationAuditListener</code> and{' '}
          <code>AbstractAuthorizationAuditListener</code>.
        </p>

        <h2>15. Startup data</h2>
        <p>
          When an application takes too long to start, the <code>startup</code> endpoint shows
          where the time went. It needs <code>BufferingApplicationStartup</code>, set before the
          application runs:
        </p>
        <pre>
          <code>{STARTUP_MAIN}</code>
        </pre>
        <pre>
          <code>{STARTUP_OUTPUT}</code>
        </pre>
        <p>
          The number passed to the constructor is the buffer capacity: 2048 was enough here, for
          605 events. <code>GET</code> leaves the data in place, and <code>POST</code> empties
          the buffer, which frees the memory once you have the report. Look for long-running
          steps named <code>spring.beans.instantiate</code>; their tags name the slow bean.
        </p>

        <h2>16. Thread dumps, heap dumps and the log file</h2>
        <p>
          <code>threaddump</code> is the fastest way to see a stuck application: it shows what
          every thread is doing, which often reveals a pool waiting for a database connection.
          The other two work like this:
        </p>
        <pre>
          <code>{DIAGNOSTICS_OUTPUT}</code>
        </pre>
        <p>
          <strong>Treat a heap dump as a secret.</strong> It contains everything in memory,
          including passwords, tokens and customer data. Taking one also pauses the JVM, and this
          small sample already produced 75 MB. Leave it off by default and enable it only for a
          specific investigation, on a protected port.
        </p>

        <h2>17. JMX</h2>
        <p>
          JMX is the JVM&rsquo;s older management protocol, used by tools such as JConsole and
          VisualVM. It is off by default (<code>spring.jmx.enabled=false</code>):
        </p>
        <pre>
          <code>{JMX_PROPERTIES}</code>
        </pre>
        <p>A small JMX client listed these MBeans in that configuration:</p>
        <pre>
          <code>{JMX_OUTPUT}</code>
        </pre>
        <p>
          With JMX left at its default, the same client found no MBeans in that domain, although
          the reference&rsquo;s wording could suggest otherwise. So <code>spring.jmx.enabled</code>{' '}
          controls Spring&rsquo;s MBeans, including the Actuator ones. Other settings:{' '}
          <code>management.endpoints.jmx.exposure.include</code> defaults to <code>health</code>;{' '}
          <code>management.endpoints.jmx.domain</code> changes the domain; and{' '}
          <code>spring.jmx.unique-names=true</code> avoids name clashes when one JVM holds several
          contexts. Remote JMX is hard to secure, so prefer HTTP unless a tool you depend on needs
          JMX.
        </p>

        <h2>18. The shutdown endpoint</h2>
        <p>
          <code>POST /actuator/shutdown</code> stops the application. It is off by default and
          works only with jar packaging. Enable it with{' '}
          <code>management.endpoint.shutdown.access=unrestricted</code> and expose it, and protect
          it, because one unauthenticated request would otherwise take down your service.
        </p>
        <pre>
          <code>{SHUTDOWN_OUTPUT}</code>
        </pre>
        <p>
          Most deployments do not need it: a <code>SIGTERM</code> from systemd or Kubernetes
          triggers the same graceful shutdown. See{' '}
          <Link to="/docs/spring-boot-packaging">Packaging and Deployment</Link>.
        </p>

        <h2>19. Process monitoring</h2>
        <p>
          Old-style process supervisors often want a file holding the PID.{' '}
          <code>ApplicationPidFileWriter</code> and <code>WebServerPortFileWriter</code> write
          them; neither is active by default. The main class in section 15 registers both. The
          default file names are <code>application.pid</code> and <code>application.port</code>,
          in the working directory.
        </p>
        <pre>
          <code>{PROCESS_OUTPUT}</code>
        </pre>
        <p>
          <code>spring.pid.file</code> sets the location, and{' '}
          <code>spring.pid.fail-on-write-error</code> decides whether a failed write stops the
          application. Under Kubernetes or systemd you do not need these files.
        </p>

        <h2>20. Writing your own endpoint</h2>
        <p>
          When your operators need something the built-in endpoints do not offer, write an{' '}
          <code>@Endpoint</code> bean. It gets the same access, exposure and security handling as
          the built-in ones, and works over both HTTP and JMX.
        </p>
        <pre>
          <code>{BOOK_STATS_ENDPOINT}</code>
        </pre>
        <pre>
          <code>{BOOK_STATS_OUTPUT}</code>
        </pre>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Annotation</th>
                <th>HTTP method</th>
                <th>Status with a return value</th>
                <th>Status with none</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>@ReadOperation</code></td>
                <td><code>GET</code></td>
                <td>200</td>
                <td>404</td>
              </tr>
              <tr>
                <td><code>@WriteOperation</code></td>
                <td><code>POST</code></td>
                <td>200</td>
                <td>204</td>
              </tr>
              <tr>
                <td><code>@DeleteOperation</code></td>
                <td><code>DELETE</code></td>
                <td>200</td>
                <td>204</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          <code>@Selector</code> turns a parameter into a path segment. Parameters must be simple
          types, because endpoints do not depend on one technology; a{' '}
          <code>@WriteOperation</code> takes each root JSON property as its own parameter. Parameters
          are required unless marked <code>@Nullable</code>, and a missing one returns 400. Use{' '}
          <code>@WebEndpoint</code> or <code>@JmxEndpoint</code> to limit an endpoint to one
          technology.
        </p>

        <h2>21. A production baseline</h2>
        <p>
          Bringing the page together: this exposes only what monitors consume, on a separate port,
          and turns on traces. Replace the collector address with your own, and pair it with the
          security configuration from section 4.
        </p>
        <pre>
          <code>{PROD_BASELINE}</code>
        </pre>
        <p>A run of this configuration gave:</p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Request</th>
                <th>Anonymous</th>
                <th>With <code>ops</code> user</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Management port: <code>health/liveness</code>, <code>health/readiness</code>, <code>info</code></td>
                <td>200</td>
                <td>200</td>
              </tr>
              <tr>
                <td>Management port: <code>prometheus</code></td>
                <td>401</td>
                <td>200</td>
              </tr>
              <tr>
                <td>Management port: <code>env</code>, <code>metrics</code></td>
                <td>404</td>
                <td>404</td>
              </tr>
              <tr>
                <td>Main port: <code>/actuator/health</code></td>
                <td>404</td>
                <td>Not tested</td>
              </tr>
              <tr>
                <td>Main port: <code>/livez</code>, <code>/readyz</code></td>
                <td>200</td>
                <td>Not tested</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2>22. Troubleshooting</h2>
        <ul>
          <li>
            <strong><code>/actuator/env</code> returns 404:</strong> the endpoint is not exposed.
            Add it to <code>management.endpoints.web.exposure.include</code>. If it is listed, check{' '}
            <code>{'management.endpoint.<id>.access'}</code> and the prerequisites in section 2.
          </li>
          <li>
            <strong><code>/actuator/prometheus</code> returns 404:</strong> you need both{' '}
            <code>micrometer-registry-prometheus</code> and the exposure setting.
          </li>
          <li>
            <strong><code>/actuator/health</code> returns 503 but the application works:</strong> one
            indicator is <code>DOWN</code>. Set <code>show-details</code> or read the groups to find
            which one. Point orchestrators at the liveness and readiness groups.
          </li>
          <li>
            <strong>Every endpoint except health returns 401:</strong> Spring Security is on the
            classpath with its default rules. Authenticate, or define a chain as in section 4.
          </li>
          <li>
            <strong><code>POST /actuator/loggers</code> fails with valid credentials:</strong> CSRF
            protection on the default chain. Disable CSRF on an actuator-only chain.
          </li>
          <li>
            <strong>
              <code>{"Health contributor 'diskspace' defined in 'management.endpoint.health.group.g.include' does not exist"}</code>:
            </strong>{' '}
            groups use contributor names, which are case-sensitive here. Use{' '}
            <code>diskSpace</code>, the name in the JSON.
          </li>
          <li>
            <strong>
              <code>Failed to publish metrics to OTLP receiver (context: url=http://localhost:4318/v1/metrics</code>:
            </strong>{' '}
            <code>spring-boot-starter-opentelemetry</code> enabled the OTLP registry. Set{' '}
            <code>management.otlp.metrics.export.url</code>, or{' '}
            <code>management.otlp.metrics.export.enabled=false</code>.
          </li>
          <li>
            <strong>A meter is in <code>/actuator/metrics</code> but missing from Prometheus:</strong>{' '}
            its name likely ends in <code>.created</code>, <code>.total</code>,{' '}
            <code>.bucket</code> or <code>.info</code> and collided with another. Look for{' '}
            <code>A meter with the same Prometheus name</code> in the log. Rename it.
          </li>
          <li>
            <strong>Tomcat returns <code>HTTP Status 400 – Bad Request</code> for a metric query:</strong>{' '}
            the URL has raw <code>{'{'}</code> and <code>{'}'}</code>, as in{' '}
            <code>{'tag=uri:/books/{id}'}</code>. Encode them; <code>curl -G --data-urlencode</code>{' '}
            does it for you.
          </li>
          <li>
            <strong>Every value in <code>env</code> shows <code>******</code>:</strong> this is the
            default. Use <code>show-values=when-authorized</code> with a role.
          </li>
          <li>
            <strong><code>info</code> is empty or lacks your <code>info.*</code> values:</strong> set{' '}
            <code>management.info.env.enabled=true</code>.
          </li>
          <li>
            <strong>Build time in <code>info</code> shows 1980:</strong> Maven 3.10&rsquo;s fixed{' '}
            <code>project.build.outputTimestamp</code>, as section 8 explains.
          </li>
          <li>
            <strong><code>.git directory is not found!</code> during the build:</strong> the git plugin needs a repository. In CI,
            make sure the checkout includes <code>.git</code>, or leave the plugin out of that build.
          </li>
          <li>
            <strong>Most requests have no trace:</strong> sampling defaults to 10%. Raise{' '}
            <code>management.tracing.sampling.probability</code> in development.
          </li>
          <li>
            <strong><code>@Observed</code> or <code>@Timed</code> records nothing:</strong> add{' '}
            <code>spring-boot-starter-aspectj</code>, set{' '}
            <code>management.observations.annotations.enabled=true</code>, and call the method from
            another bean.
          </li>
          <li>
            <strong>Outgoing calls have no <code>traceparent</code> header:</strong> the client was
            not built from an auto-configured builder.
          </li>
        </ul>

        <h2>Checklist</h2>
        <ul>
          <li>Only the endpoints something consumes are exposed.</li>
          <li><code>env</code>, <code>beans</code>, <code>heapdump</code> and <code>shutdown</code> are not public.</li>
          <li>Actuator is on a separate, network-restricted port, or protected by an <code>EndpointRequest</code> chain.</li>
          <li>Orchestrators use the liveness and readiness groups, not <code>/actuator/health</code>.</li>
          <li>Liveness depends on no external system; each readiness dependency was a deliberate choice.</li>
          <li><code>show-details</code> is <code>when-authorized</code> or <code>never</code> wherever health is reachable publicly.</li>
          <li><code>info</code> reports the build version and git commit.</li>
          <li>Metrics reach your monitoring system, and alerts exist on error rate, latency and pool usage.</li>
          <li>Tag values come from a small fixed set, and no meter name ends in a reserved suffix.</li>
          <li>Traces reach a collector, the sampling rate is deliberate, and logs carry trace IDs.</li>
          <li>The OTLP metrics registry has a URL, or is switched off.</li>
          <li>In-memory exchange and audit repositories are not relied on in production.</li>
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
          Service ដែលដំណើរការល្អលើកុំព្យូទ័ររបស់អ្នក នៅតែត្រូវឆ្លើយសំណួរជាច្រើនពេលវាដំណើរការជាក់ស្តែង៖
          តើវាកំពុងដំណើរការទេ តើវារួចរាល់ទទួល traffic ហើយឬនៅ តើវាយឺតប៉ុណ្ណា ហេតុអ្វី request នេះបរាជ័យ
          ហើយតើខ្ញុំអាចបើក debug logging ដោយមិន restart បានទេ? Spring Boot Actuator ឆ្លើយសំណួរទាំងនេះតាម
          HTTP និង JMX, Micrometer កត់ត្រា metrics ហើយ Micrometer Tracing ជាមួយ OpenTelemetry
          តាមដាន request មួយឆ្លងកាត់ services ផ្សេងៗ។ ទំព័រនេះរៀបរាប់អំពីអ្វីៗទាំងអស់នេះ ដោយប្រើ sample
          bookstore ហើយគ្រប់ response ដែលបង្ហាញ បានមកពីការដំណើរការពិតលើ Spring Boot 4.1.2។
        </p>

        <div className="doc__note">
          Endpoint មួយអាចចូលដំណើរការបាន លុះត្រាតែការកំណត់ពីរដាច់ដោយឡែកពីគ្នាអនុញ្ញាត៖ access
          (តើវាមាននៅក្នុង application ឬទេ) និង exposure (តើវាត្រូវបានផ្សាយតាម HTTP ឬ JMX ឬទេ)។
          តាមលំនាំដើម មានតែ <code>health</code> ប៉ុណ្ណោះដែលត្រូវបាន expose
          ហើយនេះជាចំណុចចាប់ផ្តើមដែលមានសុវត្ថិភាព។ បន្ថែមតែអ្វីដែលមានអ្នកប្រើពិតប្រាកដ ព្រោះ{' '}
          <code>env</code>, <code>heapdump</code> និង <code>loggers</code> អាចលេចធ្លាយ secrets
          ឬផ្លាស់ប្តូរឥរិយាបថរបស់ application ដែលកំពុងដំណើរការ។
        </div>

        <h2>1. ការបើក Actuator</h2>
        <p>បន្ថែម starter មួយ៖</p>
        <pre>
          <code>{ACTUATOR_MAVEN}</code>
        </pre>
        <pre>
          <code>{ACTUATOR_GRADLE}</code>
        </pre>
        <p>
          Starter នេះនាំមកនូវ <code>spring-boot-starter-micrometer-metrics</code>{' '}
          ផងដែរ ដូច្នេះ metrics ត្រូវបានកត់ត្រាតាំងពីការដំណើរការដំបូង។ Sample bookstore មានវារួចហើយ ហើយ expose{' '}
          <code>health</code>, <code>info</code> និង <code>metrics</code>។ មិនចាំបាច់សរសេរកូដទេ
          ដើម្បីទទួលបានលទ្ធផលនេះ៖
        </p>
        <pre>
          <code>{FIRST_CHECK}</code>
        </pre>
        <p>
          404 លើ <code>env</code> គឺជាការកំណត់ exposure កំពុងធ្វើការងាររបស់វា។ Endpoint
          នោះមានពិតមែន ប៉ុន្តែមិនត្រូវបានផ្សាយទេ។
        </p>
        <h3>របៀបដំណើរការឧទាហរណ៍នៅលើទំព័រនេះ</h3>
        <p>
          ផ្នែកបន្ទាប់ៗប្រើច្បាប់ចម្លងនៃ sample ដែលមាន dependencies និង properties បន្ថែមទាំងនេះ
          ។ គ្មានអ្វីកំពុងស្តាប់នៅលើ port របស់ catalog ទេ លុះត្រាតែផ្នែកណាមួយនិយាយផ្សេង
          ហើយនេះជាមូលហេតុដែលស្ថានភាព health សរុបនៅក្នុងលទ្ធផលជាច្រើនគឺ <code>DOWN</code>។ JSON
          វែងៗត្រូវបានរៀបចំឱ្យងាយអាន ហើយ <code>...</code> សម្គាល់តម្លៃដែលបានកាត់ឱ្យខ្លី។
        </p>
        <pre>
          <code>{DEMO_DEPENDENCIES}</code>
        </pre>
        <pre>
          <code>{DEMO_PROPERTIES}</code>
        </pre>

        <h2>2. Endpoints</h2>
        <p>
          Endpoint នីមួយៗមាន ID ហើយតាម HTTP វាស្ថិតនៅត្រង់{' '}
          <code>{'/actuator/{id}'}</code>។ <code>GET</code> លើ <code>/actuator</code>{' '}
          រាយបញ្ជី endpoints ដែលអាចប្រើបាន។ ជួរឈរចុងក្រោយបង្ហាញអ្វីដែល sample ធម្មតាបានឆ្លើយ
          ពេល expose គ្រប់ endpoint ទាំងអស់ ដូច្នេះអ្នកអាចមើលឃើញថា endpoint ណាខ្លះត្រូវការអ្វីបន្ថែម។
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>វាធ្វើអ្វី</th>
                <th>ត្រូវការ</th>
                <th>លទ្ធផលលើ sample</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>health</code></td>
                <td>Health របស់ application ដែល monitors និង load balancers ប្រើ</td>
                <td>គ្មាន; ជា endpoint តែមួយគត់ដែលត្រូវបាន expose តាមលំនាំដើម</td>
                <td>200</td>
              </tr>
              <tr>
                <td><code>info</code></td>
                <td>ព័ត៌មាន build, git, runtime និងព័ត៌មានផ្ទាល់ខ្លួន</td>
                <td>ត្រូវបើក contributors (ផ្នែកទី 8)</td>
                <td>200</td>
              </tr>
              <tr>
                <td><code>metrics</code></td>
                <td>រាយបញ្ជី meters និងបង្ហាញតម្លៃរបស់ meter មួយ</td>
                <td>គ្មាន</td>
                <td>200</td>
              </tr>
              <tr>
                <td><code>prometheus</code></td>
                <td>Metrics ទាំងអស់ក្នុងទម្រង់ដែល Prometheus អាច scrape បាន</td>
                <td><code>micrometer-registry-prometheus</code></td>
                <td>404</td>
              </tr>
              <tr>
                <td><code>loggers</code></td>
                <td>អាន និងផ្លាស់ប្តូរកម្រិត log ពេលកំពុងដំណើរការ</td>
                <td>គ្មាន</td>
                <td>200</td>
              </tr>
              <tr>
                <td><code>env</code></td>
                <td>Properties និងប្រភពរបស់វានីមួយៗ; តម្លៃត្រូវបានបិទបាំង</td>
                <td>គ្មាន</td>
                <td>200</td>
              </tr>
              <tr>
                <td><code>configprops</code></td>
                <td>Beans <code>@ConfigurationProperties</code> ទាំងអស់; តម្លៃត្រូវបានបិទបាំង</td>
                <td>គ្មាន</td>
                <td>200</td>
              </tr>
              <tr>
                <td><code>beans</code></td>
                <td>គ្រប់ bean ទាំងអស់នៅក្នុង application context</td>
                <td>គ្មាន</td>
                <td>200</td>
              </tr>
              <tr>
                <td><code>conditions</code></td>
                <td>មូលហេតុដែល auto-configuration នីមួយៗត្រូវបានអនុវត្ត ឬមិនត្រូវបានអនុវត្ត</td>
                <td>គ្មាន</td>
                <td>200</td>
              </tr>
              <tr>
                <td><code>mappings</code></td>
                <td>Paths <code>@RequestMapping</code> ទាំងអស់</td>
                <td>គ្មាន</td>
                <td>200</td>
              </tr>
              <tr>
                <td><code>scheduledtasks</code></td>
                <td>Scheduled tasks នៅក្នុង application</td>
                <td>គ្មាន</td>
                <td>200</td>
              </tr>
              <tr>
                <td><code>threaddump</code></td>
                <td>Thread dump របស់ JVM</td>
                <td>គ្មាន</td>
                <td>200</td>
              </tr>
              <tr>
                <td><code>sbom</code></td>
                <td>Software bill of materials</td>
                <td>SBOM ដែលបានបង្កើត ទើបមានលទ្ធផលប្រើការបាន (ផ្នែកទី 8)</td>
                <td>200, បញ្ជីទទេ</td>
              </tr>
              <tr>
                <td><code>heapdump</code></td>
                <td>ទាញយកឯកសារ heap dump; សម្រាប់តែ web applications</td>
                <td><code>management.endpoint.heapdump.access</code>; បិទតាមលំនាំដើម</td>
                <td>404</td>
              </tr>
              <tr>
                <td><code>shutdown</code></td>
                <td>បិទ application ដោយ graceful; សម្រាប់តែការវេចខ្ចប់ជា jar</td>
                <td><code>management.endpoint.shutdown.access</code>; បិទតាមលំនាំដើម</td>
                <td>404</td>
              </tr>
              <tr>
                <td><code>logfile</code></td>
                <td>ផ្តល់ឯកសារ log ដោយគាំទ្រ HTTP Range; សម្រាប់តែ web applications</td>
                <td><code>logging.file.name</code> ឬ <code>logging.file.path</code></td>
                <td>404</td>
              </tr>
              <tr>
                <td><code>httpexchanges</code></td>
                <td>HTTP requests និង responses ថ្មីៗ</td>
                <td>Bean <code>HttpExchangeRepository</code></td>
                <td>404</td>
              </tr>
              <tr>
                <td><code>auditevents</code></td>
                <td>Audit events ផ្នែកសុវត្ថិភាព និងអាជីវកម្ម</td>
                <td>Bean <code>AuditEventRepository</code></td>
                <td>404</td>
              </tr>
              <tr>
                <td><code>startup</code></td>
                <td>ជំហានដែលបានវាស់ពេលកំឡុងពេលចាប់ផ្តើម</td>
                <td><code>BufferingApplicationStartup</code></td>
                <td>404</td>
              </tr>
              <tr>
                <td><code>caches</code></td>
                <td>Caches ដែលមាន</td>
                <td>Cache manager</td>
                <td>404</td>
              </tr>
              <tr>
                <td><code>flyway</code>, <code>liquibase</code></td>
                <td>Database migrations ដែលបានអនុវត្ត</td>
                <td>Beans របស់ Flyway ឬ Liquibase</td>
                <td>404</td>
              </tr>
              <tr>
                <td><code>quartz</code></td>
                <td>Jobs របស់ Quartz scheduler; តម្លៃត្រូវបានបិទបាំង</td>
                <td>Quartz</td>
                <td>404</td>
              </tr>
              <tr>
                <td><code>sessions</code></td>
                <td>អាន និងលុប user sessions</td>
                <td>Spring Session ក្នុង servlet application</td>
                <td>404</td>
              </tr>
              <tr>
                <td><code>integrationgraph</code></td>
                <td>ក្រាហ្វ Spring Integration</td>
                <td><code>spring-integration-core</code></td>
                <td>404</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          ទំព័រ reference រាយ <code>sbom</code> នៅក្នុងផ្នែកដាច់ដោយឡែករបស់វា មិនមែនក្នុងតារាងចម្បងទេ
          ប៉ុន្តែវាអាចប្រើបានតាមលំនាំដើម។ 404 ពី endpoint ណាមួយមានមូលហេតុដែលអាចកើតឡើងបីយ៉ាង៖
          វាមិនត្រូវបាន expose, access របស់វាគឺ <code>none</code> ឬលក្ខខណ្ឌតម្រូវរបស់វាខ្វះ។{' '}
          <Ext href={`${DOCS}/api/rest/actuator/index.html`}>Actuator REST API</Ext>{' '}
          ពន្យល់ពីទម្រង់ request និង response ច្បាស់លាស់របស់ endpoint នីមួយៗ។
        </p>

        <h2>3. Access និង exposure</h2>
        <h3>Access៖ តើ endpoint មានឬទេ?</h3>
        <p>
          <code>{'management.endpoint.<id>.access'}</code> ទទួលតម្លៃមួយក្នុងចំណោមបី៖{' '}
          <code>none</code>, <code>read-only</code> ឬ <code>unrestricted</code>។ លំនាំដើមគឺ{' '}
          <code>unrestricted</code> សម្រាប់ទាំងអស់ លើកលែងតែ <code>shutdown</code> និង{' '}
          <code>heapdump</code> ដែលមានលំនាំដើម <code>none</code>។ Endpoint ដែលគ្មាន access
          ត្រូវបានដកចេញពី application context ទាំងស្រុង។
        </p>
        <pre>
          <code>{ACCESS_PROPERTIES}</code>
        </pre>
        <p>អ្វីដែលការកំណត់ទាំងនោះបានធ្វើក្នុងការដំណើរការពិត៖</p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>ការកំណត់</th>
                <th>Request</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td rowSpan={4}>
                  <code>access.default=none</code> ដោយ <code>health</code> និង{' '}
                  <code>loggers</code> កំណត់ជា <code>read-only</code>
                </td>
                <td><code>GET loggers</code></td>
                <td>200</td>
              </tr>
              <tr>
                <td><code>POST loggers/ROOT</code></td>
                <td>405; កម្រិតមិនបានផ្លាស់ប្តូរ</td>
              </tr>
              <tr>
                <td><code>GET env</code></td>
                <td>404</td>
              </tr>
              <tr>
                <td><code>GET metrics</code></td>
                <td>404</td>
              </tr>
              <tr>
                <td rowSpan={3}>
                  <code>access.max-permitted=read-only</code>
                </td>
                <td><code>GET env</code></td>
                <td>200</td>
              </tr>
              <tr>
                <td><code>POST loggers/ROOT</code></td>
                <td>405</td>
              </tr>
              <tr>
                <td><code>POST shutdown</code></td>
                <td>404 ទោះបីជា properties អនុញ្ញាតក៏ដោយ</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          សម្រាប់ services ភាគច្រើន កំណត់ <code>max-permitted</code> ជា{' '}
          <code>read-only</code> បើគ្មាននរណាគួរផ្លាស់ប្តូរ instance ដែលកំពុងដំណើរការតាមរយៈ Actuator ទេ។
          វាធ្វើឱ្យមិនចាំបាច់ត្រួតពិនិត្យ endpoint ម្តងមួយៗ។
        </p>
        <h3>Exposure៖ តើវាត្រូវបានផ្សាយឬទេ?</h3>
        <p>
          <code>management.endpoints.web.exposure.include</code> និង{' '}
          <code>management.endpoints.web.exposure.exclude</code> គ្រប់គ្រង HTTP ចំណែក{' '}
          <code>management.endpoints.jmx.exposure.include</code> និង{' '}
          <code>management.endpoints.jmx.exposure.exclude</code> គ្រប់គ្រង JMX។ Properties{' '}
          <code>include</code> ទាំងពីរមានលំនាំដើម <code>health</code>។ ពេលឈ្មោះមួយមាននៅក្នុងបញ្ជីទាំងពីរ{' '}
          <code>exclude</code> ឈ្នះ៖
        </p>
        <pre>
          <code>{EXPOSURE_PROPERTIES}</code>
        </pre>
        <p>
          ជាមួយការកំណត់នោះ <code>prometheus</code> ឆ្លើយ 200, <code>info</code> និង{' '}
          <code>metrics</code> ឆ្លើយ 404 ហើយ log ពេលចាប់ផ្តើមបានរាយការណ៍{' '}
          <code>Exposing 2 endpoints beneath base path</code>។ នៅក្នុង YAML{' '}
          <code>*</code> មានអត្ថន័យពិសេស ដូច្នេះត្រូវដាក់វាក្នុងសញ្ញាសម្រង់៖
        </p>
        <pre>
          <code>{EXPOSURE_YAML}</code>
        </pre>
        <h3>ការកំណត់ endpoint ផ្សេងទៀត</h3>
        <ul>
          <li>
            <strong>Cache response៖</strong> read operations ដែលគ្មាន parameters អាច cache បានដោយ{' '}
            <code>{'management.endpoint.<id>.cache.time-to-live'}</code> ដូចជា{' '}
            <code>management.endpoint.beans.cache.time-to-live=10s</code>។ លំនាំដើមគឺ{' '}
            <code>0ms</code> ដែលមានន័យថាមិន cache ទេ។
          </li>
          <li>
            <strong>ទំព័រ Discovery៖</strong>{' '}
            <code>management.endpoints.web.discovery.enabled=false</code> ដកបញ្ជី{' '}
            <code>/actuator</code> ចេញ។
          </li>
          <li>
            <strong>CORS៖</strong> បិទរហូតដល់អ្នកកំណត់{' '}
            <code>management.endpoints.web.cors.allowed-origins</code>។ ប្រើវាតែក្នុងករណីដែល dashboard
            នៅក្នុង browser ហៅ endpoints ទាំងនេះដោយផ្ទាល់។
          </li>
          <li>
            <strong>JSON៖</strong> Actuator ប្រើ <code>JsonMapper</code> ដាច់ដោយឡែករបស់វា ដូច្នេះ{' '}
            <code>spring.jackson.*</code> មិនផ្លាស់ប្តូរ responses របស់វាទេ។ កំណត់{' '}
            <code>management.endpoints.jackson.isolated-json-mapper=false</code>{' '}
            ដើម្បីប្រើ mapper រួមជាមួយ application។
          </li>
        </ul>

        <h2>4. ការការពារ endpoints</h2>
        <p>
          ការ expose endpoint និងការការពារវា គឺជាការសម្រេចចិត្តដាច់ដោយឡែកពីគ្នា។ បើគ្មាន Spring Security
          នៅលើ classpath អ្វីក៏ដោយដែលអ្នក expose គឺបើកចំហសម្រាប់អ្នកណាដែលអាចទៅដល់ port នោះ។ បើមាន
          Spring Security ហើយគ្មាន <code>SecurityFilterChain</code> ផ្ទាល់ខ្លួន Boot
          ការពារគ្រប់ actuator endpoint លើកលែងតែ <code>health</code>។ ពេលអ្នកកំណត់ chain មួយ
          លំនាំដើមនោះដកខ្លួនចេញ ហើយច្បាប់ទាំងអស់ជារបស់អ្នក។
        </p>
        <p>
          ការកំណត់នេះទុក health និង info ជាសាធារណៈសម្រាប់ monitors ទាមទារ role <code>OPS</code>{' '}
          សម្រាប់ផ្នែកដែលនៅសល់ ហើយគ្រប់គ្រង application ដោយ chain ទីពីរ។ បើគ្មាន chain ទីពីរ
          ផ្នែកផ្សេងទៀតនៃ application នឹងគ្មានច្បាប់អ្វីទាំងអស់។ មើល{' '}
          <Link to="/docs/spring-boot-security">សុវត្ថិភាព</Link> សម្រាប់ filter chains ឱ្យស៊ីជម្រៅ។
        </p>
        <pre>
          <code>{ACTUATOR_SECURITY}</code>
        </pre>
        <p>
          <code>EndpointRequest</code> គឺជា matcher ដែលគួរប្រើនៅទីនេះ ព្រោះវាដើរតាម base path និង port
          ដែលបានកំណត់។ Pattern <code>/actuator/**</code> ដែលសរសេរដោយដៃ នឹងខូចនៅពេលដែលនរណាម្នាក់ប្តូរ{' '}
          <code>base-path</code>។ លទ្ធផលពីការកំណត់នោះ៖
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Endpoint</th>
                <th>Anonymous</th>
                <th>ជាមួយ user <code>ops</code></th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>health/liveness</code></td>
                <td>200</td>
                <td>200</td>
              </tr>
              <tr>
                <td><code>info</code></td>
                <td>200</td>
                <td>200</td>
              </tr>
              <tr>
                <td><code>env</code>, <code>metrics</code>, <code>loggers</code>, <code>beans</code></td>
                <td>401</td>
                <td>200</td>
              </tr>
            </tbody>
          </table>
        </div>
        <h3>CSRF និង POST requests</h3>
        <p>
          ឯកសារ reference និយាយថា ជាមួយសុវត្ថិភាពលំនាំដើម endpoints ដែលត្រូវការ{' '}
          <code>POST</code> (<code>loggers</code> និង <code>shutdown</code>) ឆ្លើយ 403
          ព្រោះការការពារ CSRF បើក។ នៅលើ 4.1.2 <code>POST</code> ដែលបាន authenticate របស់យើងទៅ{' '}
          <code>/actuator/loggers/ROOT</code> ក្រោម chain លំនាំដើម បានឆ្លើយ 401 មិនមែន 403 ទេ។
          ទោះយ៉ាងណាក៏ដោយ ការសរសេរបរាជ័យដដែល។ Clients ជាម៉ាស៊ីនមិនមាន CSRF token ទេ ដូច្នេះបិទ CSRF
          តែលើ actuator chain ដូចខាងលើ ហើយរក្សាវាសម្រាប់ chains ដែលបម្រើ browser។
        </p>
        <h3>តម្លៃដែលត្រូវបានបិទបាំង</h3>
        <p>
          <code>env</code>, <code>configprops</code> និង <code>quartz</code> ជំនួសគ្រប់តម្លៃដោយ{' '}
          <code>******</code> តាមលំនាំដើម ព្រោះ <code>show-values</code> មានលំនាំដើម{' '}
          <code>never</code>។ Endpoint នៅតែបង្ហាញឈ្មោះ និងប្រភពរបស់ property នីមួយៗ
          ដែលជាធម្មតាគឺជាអ្វីដែលអ្នកកំពុងរក។ ដើម្បីមើលតម្លៃ សូមជ្រើស <code>when-authorized</code>{' '}
          ជាជាង <code>always</code>៖
        </p>
        <pre>
          <code>{SANITIZE_PROPERTIES}</code>
        </pre>
        <p>
          ជាមួយ properties ទាំងពីរនោះ user ដែលមាន role <code>OPS</code> បានអាន{' '}
          <code>platform-team</code> ជាតម្លៃរបស់ <code>info.app.owner</code>។ តាម JMX គ្រប់ user
          ត្រូវបានចាត់ទុកថាមានសិទ្ធិ។ បើអ្នកត្រូវការ <code>always</code> សូមបន្ថែម{' '}
          <code>SanitizingFunction</code> ដើម្បីឱ្យ credentials នៅតែលាក់៖
        </p>
        <pre>
          <code>{SANITIZING_CONFIG}</code>
        </pre>
        <pre>
          <code>{SANITIZE_OUTPUT}</code>
        </pre>

        <h2>5. Management port, address និង paths</h2>
        <p>
          ការដំណើរការ Actuator នៅលើ port ផ្ទាល់ខ្លួន អនុញ្ញាតឱ្យអ្នករារាំង port នោះនៅកម្រិតបណ្តាញ
          ដែលសាមញ្ញ និងរឹងមាំជាងច្បាប់ផ្អែកលើ path នៅ load balancer។ អ្នកក៏អាចផ្លាស់ទី base path
          ឬប្តូរឈ្មោះ endpoint មួយបានដែរ៖
        </p>
        <pre>
          <code>{MANAGEMENT_PROPERTIES}</code>
        </pre>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Request</th>
                <th>Status</th>
                <th>មូលហេតុ</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>localhost:8080/books</code></td>
                <td>200</td>
                <td>Application នៅតែនៅលើ port ចម្បង</td>
              </tr>
              <tr>
                <td><code>localhost:8080/actuator/health</code></td>
                <td>404</td>
                <td>Actuator បានចាកចេញពី port ចម្បង</td>
              </tr>
              <tr>
                <td><code>localhost:8080/manage/status</code></td>
                <td>404</td>
                <td>Path ថ្មីមានតែនៅលើ management port</td>
              </tr>
              <tr>
                <td><code>127.0.0.1:8081/manage/status</code></td>
                <td>503</td>
                <td>Health endpoint ដែលប្តូរឈ្មោះ; 503 ព្រោះ catalog ធ្លាក់</td>
              </tr>
              <tr>
                <td><code>127.0.0.1:8081/manage/status/liveness</code></td>
                <td>200</td>
                <td>Groups ផ្លាស់ទីជាមួយវា</td>
              </tr>
              <tr>
                <td><code>127.0.0.1:8081/actuator/health</code></td>
                <td>404</td>
                <td>Base path ចាស់លែងមាន</td>
              </tr>
              <tr>
                <td><code>localhost:8080/livez</code></td>
                <td>200</td>
                <td>Probe path បន្ថែមនៅលើ port ចម្បង (ផ្នែកទី 7)</td>
              </tr>
              <tr>
                <td><code>127.0.0.1:8081/livez</code></td>
                <td>404</td>
                <td>Path នោះមានតែនៅលើ port ចម្បង</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          Process បានស្តាប់នៅលើ <code>*:8080</code> និង <code>127.0.0.1:8081</code>
          ដូច្នេះម៉ាស៊ីនផ្សេងមិនអាចទៅដល់ management port បានទេ។ Address ផ្សេងអាចប្រើបាន
          លុះត្រាតែ port ខុសពី port ចម្បង។ ការកំណត់ពាក់ព័ន្ធ៖
        </p>
        <ul>
          <li>
            <code>management.server.port=-1</code> បិទ HTTP endpoints ទាំងស្រុង។{' '}
            <code>management.endpoints.web.exposure.exclude=*</code> មានឥទ្ធិពលដូចគ្នា។
          </li>
          <li>
            បើគ្មាន management port, <code>base-path</code> គឺធៀបនឹង{' '}
            <code>server.servlet.context-path</code>។ បើមាន វាធៀបនឹង{' '}
            <code>management.server.base-path</code>។
          </li>
          <li>
            <code>management.server.ssl.*</code> ផ្តល់ការកំណត់ TLS ផ្ទាល់ខ្លួនដល់ management port។{' '}
            <code>management.server.ssl.enabled=false</code> បម្រើ management តាម HTTP ធម្មតា
            ខណៈ application ប្រើ HTTPS។
          </li>
          <li>
            ការកំណត់ <code>base-path</code> ជា <code>/</code> បិទទំព័រ discovery
            ដើម្បីជៀសវាងការប៉ះទង្គិចជាមួយ mappings របស់អ្នក។
          </li>
        </ul>

        <h2>6. Health</h2>
        <p>
          Health endpoint ដំណើរការគ្រប់ health indicator ហើយរួមលទ្ធផលរបស់វាទៅជា status តែមួយ។
          តាមលំនាំដើម អ្នកទទួលបានតែ status និងឈ្មោះ groups ប៉ុណ្ណោះ ដូចដែលផ្នែកទី 1 បានបង្ហាញ។
          Properties ពីរគ្រប់គ្រងថាតើត្រូវបង្ហាញអ្វីបន្ថែមប៉ុណ្ណា៖
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Property</th>
                <th>គ្រប់គ្រង</th>
                <th>លំនាំដើម</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>management.endpoint.health.show-details</code></td>
                <td><code>details</code> របស់ component នីមួយៗ</td>
                <td><code>never</code></td>
              </tr>
              <tr>
                <td><code>management.endpoint.health.show-components</code></td>
                <td>បញ្ជី components និង status របស់វា</td>
                <td>ដើរតាម <code>show-details</code></td>
              </tr>
              <tr>
                <td><code>management.endpoint.health.roles</code></td>
                <td>អ្នកណាត្រូវបានចាត់ទុកថាមានសិទ្ធិសម្រាប់ <code>when-authorized</code></td>
                <td>User ណាក៏ដោយដែលបាន authenticate</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          Property ពីរដំបូងនីមួយៗទទួល <code>never</code>, <code>when-authorized</code> ឬ{' '}
          <code>always</code>។ ជាមួយ <code>show-details=always</code> sample ឆ្លើយដូចនេះ៖
        </p>
        <pre>
          <code>{HEALTH_ALWAYS}</code>
        </pre>
        <p>
          សូមអានលទ្ធផលនោះឱ្យបានល្អិតល្អន់។ Dependency តែមួយដែលបរាជ័យ បានធ្វើឱ្យ application ទាំងមូលក្លាយជា{' '}
          <code>DOWN</code> ហើយ HTTP status ជា 503 ទោះបីជា application នៅតែអាចបម្រើ{' '}
          <code>/books</code> បានក៏ដោយ។ អ្វីក៏ដោយដែល restart ឬដក instance ចេញដោយផ្អែកលើ{' '}
          <code>/actuator/health</code> នឹងប្រតិកម្មនៅពេល catalog មិនអាចទៅដល់បាន។
          នេះជាមូលហេតុដែល orchestrators គួរប្រើ probe groups ក្នុងផ្នែកទី 7 មិនមែន URL នេះទេ។
        </p>
        <p>
          Details អាចមានឈ្មោះ host, version របស់ database និងសារ exception ដូច្នេះត្រូវប្រើ{' '}
          <code>when-authorized</code> លើអ្វីដែលជាសាធារណៈ។ ដើម្បីបង្ហាញថា components
          ណាកំពុងបរាជ័យដោយមិនបង្ហាញមូលហេតុ សូមផ្សំ <code>show-details=never</code> ជាមួយ{' '}
          <code>show-components=always</code>៖
        </p>
        <pre>
          <code>{HEALTH_COMPONENTS}</code>
        </pre>
        <h3>Indicators ដែលមានស្រាប់</h3>
        <p>
          Boot បន្ថែម indicator នៅពេលបច្ចេកវិទ្យានោះមាននៅលើ classpath។ បិទមួយដោយ{' '}
          <code>{'management.health.<key>.enabled=false'}</code> ឬបិទទាំងអស់នេះដោយ{' '}
          <code>management.health.defaults.enabled=false</code>។
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Key</th>
                <th>Indicator</th>
                <th>ពិនិត្យ</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>db</code></td>
                <td><code>DataSourceHealthIndicator</code></td>
                <td>អាចទទួលបាន connection រួមទាំង routing data sources</td>
              </tr>
              <tr>
                <td><code>diskspace</code></td>
                <td><code>DiskSpaceHealthIndicator</code></td>
                <td>ទំហំទំនេរនៅលើសពី <code>management.health.diskspace.threshold</code> (10MB)</td>
              </tr>
              <tr>
                <td><code>ping</code></td>
                <td><code>PingHealthIndicator</code></td>
                <td>តែងតែ <code>UP</code></td>
              </tr>
              <tr>
                <td><code>ssl</code></td>
                <td><code>SslHealthIndicator</code></td>
                <td>វិញ្ញាបនបត្រ SSL នៅមានសុពលភាព ហើយមិនជិតផុតកំណត់</td>
              </tr>
              <tr>
                <td><code>redis</code></td>
                <td><code>DataRedisHealthIndicator</code></td>
                <td>Redis កំពុងដំណើរការ</td>
              </tr>
              <tr>
                <td><code>mongodb</code></td>
                <td><code>MongoHealthIndicator</code></td>
                <td>MongoDB កំពុងដំណើរការ</td>
              </tr>
              <tr>
                <td><code>rabbit</code></td>
                <td><code>RabbitHealthIndicator</code></td>
                <td>RabbitMQ កំពុងដំណើរការ</td>
              </tr>
              <tr>
                <td><code>jms</code></td>
                <td><code>JmsHealthIndicator</code></td>
                <td>JMS broker កំពុងដំណើរការ</td>
              </tr>
              <tr>
                <td><code>mail</code></td>
                <td><code>MailHealthIndicator</code></td>
                <td>Mail server កំពុងដំណើរការ</td>
              </tr>
              <tr>
                <td><code>elasticsearch</code></td>
                <td><code>ElasticsearchRestClientHealthIndicator</code></td>
                <td>Elasticsearch cluster កំពុងដំណើរការ</td>
              </tr>
              <tr>
                <td><code>cassandra</code></td>
                <td><code>CassandraDriverHealthIndicator</code></td>
                <td>Cassandra database កំពុងដំណើរការ</td>
              </tr>
              <tr>
                <td><code>couchbase</code></td>
                <td><code>CouchbaseHealthIndicator</code></td>
                <td>Couchbase cluster កំពុងដំណើរការ</td>
              </tr>
              <tr>
                <td><code>neo4j</code></td>
                <td><code>Neo4jHealthIndicator</code></td>
                <td>Neo4j database កំពុងដំណើរការ</td>
              </tr>
              <tr>
                <td><code>hazelcast</code></td>
                <td><code>HazelcastHealthIndicator</code></td>
                <td>Hazelcast server កំពុងដំណើរការ</td>
              </tr>
              <tr>
                <td><code>ldap</code></td>
                <td><code>LdapHealthIndicator</code></td>
                <td>LDAP server កំពុងដំណើរការ</td>
              </tr>
              <tr>
                <td><code>livenessstate</code>, <code>readinessstate</code></td>
                <td><code>LivenessStateHealthIndicator</code>, <code>ReadinessStateHealthIndicator</code></td>
                <td>Availability states; គ្រប់គ្រងដោយ <code>management.endpoint.health.probes.enabled</code></td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          Key ក្នុងតារាងនោះបើក ឬបិទ indicator ប៉ុន្តែឈ្មោះនៅក្នុង group និងក្នុង JSON គឺជាឈ្មោះ contributor។
          Sample បានបង្ហាញភាពខុសគ្នានេះ៖ <code>group.g.include=diskSpace</code> បានចាប់ផ្តើមធម្មតា ខណៈ{' '}
          <code>group.g.include=diskspace</code> បានបញ្ឈប់ application ជាមួយកំហុសក្នុងផ្នែកទី 22។
        </p>
        <h3>ការសរសេរ indicator ផ្ទាល់ខ្លួន</h3>
        <p>
          Implement <code>HealthIndicator</code> ពី{' '}
          <code>org.springframework.boot.health.contributor</code>។ Package នោះថ្មីនៅក្នុង Spring Boot 4;
          មេរៀនចាស់ៗ import <code>org.springframework.boot.actuate.health</code> ដែលលែង compile ទៀតហើយ។
          Indicator ខាងក្រោមពិនិត្យថាអាចទៅដល់ catalog service ដែល sample ហៅបាន។
        </p>
        <pre>
          <code>{CATALOG_HEALTH}</code>
        </pre>
        <pre>
          <code>{CATALOG_OUTPUT}</code>
        </pre>
        <p>
          ឈ្មោះនៅក្នុង JSON គឺជាឈ្មោះ bean ដោយគ្មាន suffix <code>HealthIndicator</code> ដូច្នេះ{' '}
          <code>catalogHealthIndicator</code> ក្លាយជា <code>catalog</code>។ ត្រូវរក្សា indicators ឱ្យលឿន៖
          ជាធម្មតាវាដំណើរការកំឡុងពេល HTTP call ដែលមាន timeout ផ្ទាល់ខ្លួន
          ហេតុនេះហើយបានជា indicator នេះបោះបង់បន្ទាប់ពី 500 មិល្លីវិនាទី។ Boot កត់ត្រា warning សម្រាប់ indicator
          ណាដែលយឺតជាង <code>management.endpoint.health.logging.slow-indicator-threshold</code>{' '}
          (10 វិនាទីតាមលំនាំដើម)។ សម្រាប់ reactive applications សូម implement{' '}
          <code>ReactiveHealthIndicator</code> ពី package ដដែល។
        </p>
        <h3>Statuses និង HTTP codes</h3>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Status</th>
                <th>HTTP code លំនាំដើម</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>DOWN</code></td>
                <td>503</td>
              </tr>
              <tr>
                <td><code>OUT_OF_SERVICE</code></td>
                <td>503</td>
              </tr>
              <tr>
                <td><code>UP</code></td>
                <td>200</td>
              </tr>
              <tr>
                <td><code>UNKNOWN</code></td>
                <td>200</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          Status អាក្រក់បំផុតក្នុងចំណោម indicators ទាំងអស់ក្លាយជា status សរុប ដោយតម្រៀបតាម{' '}
          <code>management.endpoint.health.status.order</code> (លំនាំដើម{' '}
          <code>DOWN, OUT_OF_SERVICE, UP, UNKNOWN</code>)។ សម្រាប់ status ផ្ទាល់ខ្លួនដូចជា{' '}
          <code>FATAL</code> សូមបន្ថែមវាទៅក្នុងលំដាប់នោះ ហើយផ្តល់ code ឱ្យវា។ សូមប្រយ័ត្នថា mapping
          ផ្ទាល់ខ្លួនជំនួសលំនាំដើម ដូច្នេះត្រូវរាយអ្វីដែលអ្នកចង់រក្សាទុក៖
        </p>
        <pre>
          <code>{STATUS_PROPERTIES}</code>
        </pre>
        <p>
          ក្នុងការដំណើរការមួយដែលមានតែ <code>http-mapping.down=500</code> ប៉ុណ្ណោះ health endpoint
          បានឆ្លើយ 500 ជំនួសឱ្យ 503។
        </p>
        <h3>Health groups</h3>
        <p>
          Group គឺជាក្រុមរងនៃ indicators ដែលមានឈ្មោះ និងមាន URL ផ្ទាល់ខ្លួននៅក្រោម{' '}
          <code>/actuator/health</code>។ Groups អាចសរសេរជំនួស <code>show-details</code>,{' '}
          <code>roles</code>, លំដាប់ status និង HTTP mapping បាន។
        </p>
        <pre>
          <code>{GROUP_PROPERTIES}</code>
        </pre>
        <pre>
          <code>{GROUP_OUTPUT}</code>
        </pre>
        <p>
          Group ក៏អាចប្រើ <code>exclude</code> និងដាក់ឈ្មោះផ្នែកមួយនៃ composite contributor ដោយ path ដូចជា{' '}
          <code>test/primary</code> បានដែរ។ ដើម្បីបម្រើ group នៅលើ path ផ្សេង សូមប្រើ{' '}
          <code>{'management.endpoint.health.group.<name>.additional-path'}</code> ជាមួយតម្លៃដូចជា{' '}
          <code>server:/healthz</code>; prefix ត្រូវតែជា <code>server:</code> ឬ <code>management:</code>{' '}
          ហើយ path ត្រូវមាន segment តែមួយ។ សមាជិកដែលមិនស្គាល់នឹងបញ្ឈប់ការចាប់ផ្តើម លុះត្រាតែអ្នកកំណត់{' '}
          <code>management.endpoint.health.validate-group-membership=false</code>
          ដែលគួរទុកឱ្យបើក ព្រោះវាចាប់កំហុសវាយខុស។
        </p>

        <h2>7. Liveness, readiness និង Kubernetes probes</h2>
        <p>
          សំណួរទាំងពីរនេះមើលទៅស្រដៀងគ្នា ប៉ុន្តែនាំទៅរកសកម្មភាពផ្ទុយគ្នា ដូច្នេះការច្រឡំវាបង្កឱ្យមានការដាច់សេវា៖
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Probe</th>
                <th>សំណួរ</th>
                <th>ពេលវាបរាជ័យ</th>
                <th>Group លំនាំដើម</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Liveness</td>
                <td>តើ process នេះខូចដល់កម្រិតមិនអាចស្ដារឡើងវិញឬទេ?</td>
                <td>Kubernetes restart container</td>
                <td><code>livenessState</code> តែប៉ុណ្ណោះ</td>
              </tr>
              <tr>
                <td>Readiness</td>
                <td>តើ instance នេះអាចទទួល traffic ឥឡូវនេះបានទេ?</td>
                <td>Kubernetes ឈប់បញ្ជូន traffic មកវា ហើយទុកវាឱ្យដំណើរការ</td>
                <td><code>readinessState</code> តែប៉ុណ្ណោះ</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          Groups ទាំងនេះមានតាមលំនាំដើមនៅ <code>/actuator/health/liveness</code> និង{' '}
          <code>/actuator/health/readiness</code> ដោយមិនត្រូវការ Kubernetes ទេ។
          លទ្ធផលមុននេះបង្ហាញពីមូលហេតុដែលវាសំខាន់៖ ខណៈ catalog ធ្លាក់ ហើយ{' '}
          <code>/actuator/health</code> ឆ្លើយ 503, liveness និង readiness ទាំងពីរបានឆ្លើយ 200។
        </p>
        <h3>ច្បាប់សម្រាប់ប្រព័ន្ធខាងក្រៅ</h3>
        <ul>
          <li>
            <strong>កុំដាក់ប្រព័ន្ធខាងក្រៅក្នុង liveness ឱ្យសោះ។</strong> បើ database ធ្លាក់ ហើយ liveness
            ពឹងផ្អែកលើវា Kubernetes នឹង restart គ្រប់ instance
            ដែលប្រែការបរាជ័យតែមួយទៅជាការបរាជ័យជាខ្សែសង្វាក់។ ការ restart មិនអាចជួសជុល database
            របស់អ្នកដទៃបានទេ។
          </li>
          <li>
            <strong>ត្រូវគិតមុននឹងបន្ថែមវាទៅ readiness។</strong> បើគ្រប់ instances ប្រើ dependency រួមគ្នា
            ហើយវាបរាជ័យ គ្រប់ instance នឹងចាកចេញពី load balancer ក្នុងពេលតែមួយ។ ពេលនោះ callers ទទួលបាន
            connection errors មិនមែន error response របស់អ្នកទេ។ Dependency ដែលប្រើដោយ instance តែមួយ
            ឬដែល application អាចធ្វើការបានដោយគ្មានវា ជាធម្មតាគួរទុកនៅខាងក្រៅ។ Boot មិនបន្ថែមអ្វីទៅក្នុង
            groups ទាំងនេះតាមលំនាំដើមទេ ដូច្នេះនេះជាការសម្រេចចិត្តរបស់អ្នក។
          </li>
        </ul>
        <h3>ការផ្លាស់ប្តូរ state ពីកូដរបស់អ្នក</h3>
        <p>
          Publish <code>AvailabilityChangeEvent</code> ដើម្បីផ្លាស់ប្តូរ state។ ឧទាហរណ៍នេះដក instance
          មួយចេញពីការបម្រើសម្រាប់ការថែទាំ ខណៈរក្សាវាឱ្យនៅដំណើរការ។
        </p>
        <pre>
          <code>{MAINTENANCE_CONTROLLER}</code>
        </pre>
        <pre>
          <code>{MAINTENANCE_OUTPUT}</code>
        </pre>
        <p>
          Liveness នៅតែ <code>UP</code> ពេញមួយដំណើរការ ដូច្នេះ Kubernetes នឹងទុក process
          ឱ្យដំណើរការ ហើយមិនបញ្ជូន traffic មកវា។ មើល{' '}
          <Link to="/docs/spring-boot-core-features">មុខងារស្នូល</Link> សម្រាប់ការអាន state បច្ចុប្បន្នតាម{' '}
          <code>ApplicationAvailability</code> និងការស្តាប់ events ទាំងនេះ។
        </p>
        <h3>ការកំណត់ probes</h3>
        <pre>
          <code>{PROBE_YAML}</code>
        </pre>
        <p>
          Startup probe ការពារ applications ដែលចាប់ផ្តើមយឺត៖ Kubernetes មិនទាន់ពិនិត្យ liveness
          រហូតដល់វាជោគជ័យ ហើយជាមួយលេខទាំងនេះ វាអនុញ្ញាត 150 វិនាទី។ បើអ្នកប្រើ management port
          ដាច់ដោយឡែក សូមកំណត់ probes ទៅ port នោះ ប៉ុន្តែត្រូវដឹងពីហានិភ័យ៖ probes
          ដំណើរការលើ web infrastructure ផ្សេង ដូច្នេះវាអាចជោគជ័យ ខណៈ port ចម្បងកំពុងបរាជ័យ។
          ដើម្បីជៀសវាងបញ្ហានេះ សូមកំណត់{' '}
          <code>management.endpoint.health.probes.add-additional-paths=true</code>
          ដែលបម្រើ groups នៅ <code>/livez</code> និង <code>/readyz</code> លើ port ចម្បង
          ហើយចង្អុល probes ទៅទីនោះ។ Manifest ពេញលេញសម្រាប់ deployment មាននៅក្នុង{' '}
          <Link to="/docs/spring-boot-packaging">ការវេចខ្ចប់ និងការ Deploy</Link>។
        </p>
        <h3>State តាមវដ្តជីវិតរបស់ application</h3>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>ដំណាក់កាល</th>
                <th>Liveness</th>
                <th>Readiness</th>
                <th>HTTP server</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>កំពុងចាប់ផ្តើម</td>
                <td><code>BROKEN</code></td>
                <td><code>REFUSING_TRAFFIC</code></td>
                <td>មិនទាន់ចាប់ផ្តើម</td>
              </tr>
              <tr>
                <td>បានចាប់ផ្តើម៖ context បាន refresh, runners នៅកំពុងធ្វើការ</td>
                <td><code>CORRECT</code></td>
                <td><code>REFUSING_TRAFFIC</code></td>
                <td>បដិសេធ requests</td>
              </tr>
              <tr>
                <td>រួចរាល់</td>
                <td><code>CORRECT</code></td>
                <td><code>ACCEPTING_TRAFFIC</code></td>
                <td>ទទួល requests</td>
              </tr>
              <tr>
                <td>Graceful shutdown</td>
                <td><code>CORRECT</code></td>
                <td><code>REFUSING_TRAFFIC</code></td>
                <td>បដិសេធ requests ថ្មី ហើយបញ្ចប់ requests ដែលកំពុងដំណើរការ</td>
              </tr>
              <tr>
                <td>Shutdown បានចប់</td>
                <td>មិនពាក់ព័ន្ធ</td>
                <td>មិនពាក់ព័ន្ធ</td>
                <td>បានឈប់</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2>8. ព័ត៌មាន application</h2>
        <p>
          Endpoint <code>info</code> ឆ្លើយសំណួរ &ldquo;តើអ្វីពិតប្រាកដកំពុងដំណើរការនៅទីនេះ?&rdquo;
          ដែលជាសំណួរដំបូងក្នុងឧប្បត្តិហេតុភាគច្រើន។ វាប្រមូលទិន្នន័យពី contributors ហើយជាច្រើនបិទតាមលំនាំដើម៖
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>បង្ហាញ</th>
                <th>លំនាំដើម</th>
                <th>ត្រូវការ</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>build</code></td>
                <td>Artifact, group, ឈ្មោះ, version, ពេលវេលា</td>
                <td>បើក</td>
                <td><code>META-INF/build-info.properties</code></td>
              </tr>
              <tr>
                <td><code>git</code></td>
                <td>Branch, commit ID និងពេលវេលា</td>
                <td>បើក</td>
                <td><code>git.properties</code></td>
              </tr>
              <tr>
                <td><code>env</code></td>
                <td>គ្រប់ property នៅក្រោម <code>info.*</code></td>
                <td>បិទ</td>
                <td>គ្មាន</td>
              </tr>
              <tr>
                <td><code>java</code></td>
                <td>Versions របស់ JVM និង runtime</td>
                <td>បិទ</td>
                <td>គ្មាន</td>
              </tr>
              <tr>
                <td><code>os</code></td>
                <td>ឈ្មោះ version និង architecture របស់ប្រព័ន្ធប្រតិបត្តិការ</td>
                <td>បិទ</td>
                <td>គ្មាន</td>
              </tr>
              <tr>
                <td><code>process</code></td>
                <td>PID, memory, CPUs, garbage collectors, virtual threads</td>
                <td>បិទ</td>
                <td>គ្មាន</td>
              </tr>
              <tr>
                <td><code>ssl</code></td>
                <td>ព័ត៌មានលម្អិតអំពីវិញ្ញាបនបត្រ SSL</td>
                <td>បិទ</td>
                <td>SSL bundle</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          បើក ឬបិទនីមួយៗដោយ <code>{'management.info.<id>.enabled'}</code>។{' '}
          <code>management.info.defaults.enabled=false</code> បិទអ្វីដែលបើកតាមលំនាំដើម។
          រឿងដែលតែងធ្វើឱ្យភ្ញាក់ផ្អើល៖ properties នៅក្រោម <code>info.*</code>{' '}
          បង្ហាញតែបន្ទាប់ពីអ្នកកំណត់ <code>management.info.env.enabled=true</code> ប៉ុណ្ណោះ។
        </p>
        <pre>
          <code>{INFO_OUTPUT}</code>
        </pre>
        <p>
          Contributors <code>process</code> និង <code>os</code> បង្ហាញព័ត៌មានលម្អិតអំពី environment របស់អ្នក
          ហើយ security chain របស់ sample ធ្វើឱ្យ <code>info</code> ជាសាធារណៈ។
          បើកវាតែនៅកន្លែងដែល endpoint ត្រូវបានការពារប៉ុណ្ណោះ។
        </p>
        <h3>ព័ត៌មាន build និង git</h3>
        <p>ឯកសារទាំងពីរមកពី build៖</p>
        <pre>
          <code>{BUILD_INFO_POM}</code>
        </pre>
        <pre>
          <code>{BUILD_INFO_GRADLE}</code>
        </pre>
        <p>
          <code>spring-boot-starter-parent</code> បានកំណត់ git plugin រួចជាស្រេច ដូច្នេះការប្រកាសនោះមិនត្រូវការ
          version ទេ។ តាមលំនាំដើម <code>git</code> បង្ហាញ branch, commit ID និងពេលវេលា commit;{' '}
          <code>management.info.git.mode=full</code> បង្ហាញអ្វីៗទាំងអស់នៅក្នុងឯកសារ។ Build នឹងបរាជ័យ បើ project
          មិននៅក្នុង git repository ដូច្នេះត្រូវប្រាកដថាការ checkout ក្នុង CI មាន <code>.git</code>។
        </p>
        <p>
          សូមកត់សម្គាល់ <code>{'"time": "1980-02-01T00:00:00Z"'}</code> នៅក្នុងលទ្ធផល។
          នោះមិនមែនជាកំហុសនៃនាឡិការបស់អ្នកទេ។ Build info ប្រើ{' '}
          <code>project.build.outputTimestamp</code> ហើយ super POM របស់ Maven 3.10.0 ដែល wrapper របស់
          Initializr ប្រើ កំណត់ property នោះជាកាលបរិច្ឆេទថេរនេះ ដើម្បីឱ្យ builds អាចបង្កើតឡើងវិញបានដូចដើម។
          ពេលវេលា git commit ជាតម្លៃដែលមានប្រយោជន៍ជាង។ បើអ្នកនៅតែចង់បានពេលវេលា build ពិត សូមមើល{' '}
          <Link to="/docs/spring-boot-packaging">ជម្រើស build-info</Link> ហើយទទួលយកថាវាធ្វើឱ្យ jar
          ខុសគ្នារៀងរាល់ build។
        </p>
        <h3>ព័ត៌មានផ្ទាល់ខ្លួនរបស់អ្នក</h3>
        <pre>
          <code>{INFO_CONTRIBUTOR}</code>
        </pre>
        <p>
          នោះបានបង្កើតធាតុ <code>catalog</code> នៅក្នុងលទ្ធផលខាងលើ។ ត្រូវរក្សា contributors ឱ្យស្រាល
          ព្រោះ monitor អាចហៅ <code>info</code> ញឹកញាប់។
        </p>
        <h3>Software bill of materials</h3>
        <p>
          SBOM រាយគ្រប់ library នៅក្នុង application របស់អ្នក ដែលអនុញ្ញាតឱ្យអ្នកឆ្លើយសំណួរ{' '}
          &ldquo;តើយើងកំពុងដំណើរការ version ដែលមានចំណុចខ្សោយឬទេ?&rdquo; ពី instance ដែលកំពុងដំណើរការ។
          Parent POM បានកំណត់ CycloneDX plugin រួចជាស្រេច; បន្ថែមនេះដើម្បីបើកវា៖
        </p>
        <pre>
          <code>{SBOM_POM}</code>
        </pre>
        <pre>
          <code>{SBOM_OUTPUT}</code>
        </pre>
        <p>
          បន្ទាប់មក <code>/actuator/sbom/application</code> បានឆ្លើយឯកសារ CycloneDX 1.6 ដែលរាយ
          136 components ជាមួយ content type <code>application/vnd.cyclonedx+json</code>។ សម្រាប់ទម្រង់ផ្សេង
          សូមកំណត់ <code>management.endpoint.sbom.application.location</code> ឬបន្ថែមទៀតដោយ{' '}
          <code>{'management.endpoint.sbom.additional.<name>.location'}</code>។
        </p>

        <h2>9. Metrics ជាមួយ Micrometer</h2>
        <p>
          Micrometer សម្រាប់ metrics គឺដូច SLF4J សម្រាប់ logging៖ អ្នកកត់ត្រាតាម API តែមួយ ហើយ registry
          បញ្ជូនលេខទៅប្រព័ន្ធត្រួតពិនិត្យរបស់អ្នក។ Boot បង្កើត <code>MeterRegistry</code> ជាប្រភេទ composite
          ហើយបន្ថែម registry សម្រាប់គ្រប់ dependency <code>{'micrometer-registry-{system}'}</code>{' '}
          ដែលវារកឃើញ។ ប្រព័ន្ធដែលគាំទ្ររួមមាន Prometheus, OTLP, Datadog, Dynatrace, Elastic, Graphite,
          Influx, New Relic, Stackdriver និង StatsD។ បើគ្មានមួយណានៅលើ classpath ទេ registry សាមញ្ញក្នុង
          memory ផ្តល់ទិន្នន័យដល់ endpoint <code>metrics</code>។
        </p>
        <p>
          Meter មួយមានឈ្មោះដែលមានសញ្ញាចុច និង tags ដែលជាគូ key-value សម្រាប់ filter និងដាក់ជាក្រុម។
          មានប្រភេទមួយចំនួន៖
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>ប្រភេទ</th>
                <th>ប្រើសម្រាប់</th>
                <th>ឧទាហរណ៍</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>Counter</code></td>
                <td>អ្វីមួយដែលកើនឡើងតែប៉ុណ្ណោះ</td>
                <td>សៀវភៅដែលបានបន្ថែម ការទូទាត់ដែលបរាជ័យ</td>
              </tr>
              <tr>
                <td><code>Gauge</code></td>
                <td>តម្លៃបច្ចុប្បន្នដែលឡើងចុះ</td>
                <td>ទំហំ queue ចំនួនសៀវភៅដែលបានរក្សាទុក</td>
              </tr>
              <tr>
                <td><code>Timer</code></td>
                <td>រយៈពេលដែលអ្វីមួយត្រូវការ និងញឹកញាប់ប៉ុណ្ណា</td>
                <td>រយៈពេល request ឬ query</td>
              </tr>
              <tr>
                <td><code>DistributionSummary</code></td>
                <td>ការបែងចែកនៃតម្លៃដែលមិនមែនជាពេលវេលា</td>
                <td>ទំហំ response គិតជា bytes</td>
              </tr>
              <tr>
                <td><code>LongTaskTimer</code></td>
                <td>ការងារដែលនៅកំពុងដំណើរការ</td>
                <td>Batch import ដែលកំពុងដំណើរការ</td>
              </tr>
            </tbody>
          </table>
        </div>
        <h3>ការអាន metrics</h3>
        <pre>
          <code>{METRICS_LIST}</code>
        </pre>
        <pre>
          <code>{METRICS_DRILL}</code>
        </pre>
        <p>
          មានចំណុចបីអំពីលទ្ធផលនោះ។ Tag <code>uri</code> ផ្ទុក template{' '}
          <code>{'/books/{id}'}</code> មិនមែន path ពិតទេ ដែលរក្សាចំនួនតម្លៃផ្សេងៗឱ្យតិច។ Requests
          ដែលមិនត្រូវនឹង handler ណាមួយ ស្ថិតនៅក្នុង <code>UNKNOWN</code>។ ហើយ selector តែងតែប្រើឈ្មោះពីកូដ
          ដូចជា <code>jvm.memory.used</code> ទោះបីជាប្រព័ន្ធត្រួតពិនិត្យរបស់អ្នកសរសេរវាជា{' '}
          <code>jvm_memory_used</code> ក៏ដោយ។
        </p>
        <h3>អ្វីដែលត្រូវបានកត់ត្រាដោយស្វ័យប្រវត្តិ</h3>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Prefix</th>
                <th>គ្របដណ្តប់</th>
                <th>កំណត់សម្គាល់</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>http.server.requests</code></td>
                <td>Requests ទៅ handlers របស់ MVC និង WebFlux</td>
                <td>Tags៖ <code>method</code>, <code>uri</code>, <code>status</code>, <code>outcome</code>, <code>exception</code>, <code>error</code></td>
              </tr>
              <tr>
                <td><code>http.client.requests</code></td>
                <td>ការហៅចេញក្រៅ</td>
                <td>តែសម្រាប់ clients ដែលបង្កើតពី auto-configured builders; <code>CatalogClient</code> របស់ sample ត្រូវបានរួមបញ្ចូល</td>
              </tr>
              <tr>
                <td><code>jvm.*</code></td>
                <td>Memory, garbage collection, threads, classes, compilation</td>
                <td>ស្ថិតិ virtual threads ត្រូវការ <code>io.micrometer:micrometer-java21</code></td>
              </tr>
              <tr>
                <td><code>system.*</code>, <code>process.*</code>, <code>disk.*</code></td>
                <td>CPU, file descriptors, uptime, ទំហំថាស</td>
                <td>មានជានិច្ច</td>
              </tr>
              <tr>
                <td><code>application.started.time</code>, <code>application.ready.time</code></td>
                <td>រយៈពេលចាប់ផ្តើម</td>
                <td>Sample បានរាយការណ៍ 6.223 វិនាទីដើម្បីរួចរាល់</td>
              </tr>
              <tr>
                <td><code>hikaricp.*</code>, <code>jdbc.connections.*</code></td>
                <td>Connection pool</td>
                <td>តាមដាន <code>hikaricp.connections.pending</code> ពេល requests យឺត</td>
              </tr>
              <tr>
                <td><code>spring.data.repository.invocations</code></td>
                <td>ការហៅ methods របស់ repository</td>
                <td>Tags៖ <code>repository</code>, <code>method</code>, <code>state</code>, <code>exception</code></td>
              </tr>
              <tr>
                <td><code>logback.events</code></td>
                <td>ចំនួនបន្ទាត់ log តាមកម្រិត</td>
                <td>ការកើនឡើងភ្លាមៗនៃ <code>error</code> ជា alert ដ៏ល្អមួយ</td>
              </tr>
              <tr>
                <td><code>executor.*</code></td>
                <td>Thread pools សម្រាប់ tasks និង scheduling</td>
                <td>មាន tag ឈ្មោះ executor</td>
              </tr>
              <tr>
                <td><code>tomcat.sessions.*</code></td>
                <td>Tomcat sessions</td>
                <td>Meters <code>tomcat.*</code> ផ្សេងទៀតត្រូវការ <code>server.tomcat.mbeanregistry.enabled=true</code></td>
              </tr>
              <tr>
                <td><code>spring.security.*</code></td>
                <td>Filter chains, authentication, authorization</td>
                <td>មាននៅពេលប្រើ Spring Security</td>
              </tr>
              <tr>
                <td><code>cache.*</code></td>
                <td>Cache hits និង misses</td>
                <td>តែ caches ដែលមានពេលចាប់ផ្តើមប៉ុណ្ណោះ</td>
              </tr>
              <tr>
                <td><code>ssl.chain.expiry</code></td>
                <td>ចំនួនវិនាទីមុនពេល certificate chain ផុតកំណត់</td>
                <td>អវិជ្ជមានបន្ទាប់ពីផុតកំណត់; ជា alert ដ៏ល្អមួយ</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          Kafka, RabbitMQ, MongoDB, JMS, Spring Batch, Spring Integration និងផ្សេងទៀតបន្ថែម meters
          របស់វានៅពេលមានវត្តមាន។ Meters របស់ Hibernate ត្រូវការ{' '}
          <code>org.hibernate.orm:hibernate-micrometer</code> ហើយត្រូវបើកស្ថិតិ។ Reference មាន{' '}
          <Ext href={`${DOCS}/reference/actuator/metrics.html`}>បញ្ជីពេញលេញ</Ext>។
        </p>
        <h3>Counters, timers និង gauges ផ្ទាល់ខ្លួន</h3>
        <p>Inject <code>MeterRegistry</code> ហើយបង្កើត meters តែម្តងគត់នៅក្នុង constructor៖</p>
        <pre>
          <code>{BOOK_METRICS}</code>
        </pre>
        <p>Controller តូចមួយហៅប្រើវា៖</p>
        <pre>
          <code>{OPS_CONTROLLER}</code>
        </pre>
        <pre>
          <code>{CUSTOM_METRIC_OUTPUT}</code>
        </pre>
        <p>
          <strong>រក្សាតម្លៃ tag ឱ្យនៅក្នុងសំណុំតូច និងថេរ។</strong> បន្សំតម្លៃ tag ដែលខុសគ្នានីមួយៗ
          បង្កើត time series ដាច់ដោយឡែកមួយ ដែលប្រព័ន្ធត្រួតពិនិត្យរបស់អ្នករក្សាទុក និងគិតថ្លៃ។{' '}
          <code>source=api</code> គឺមិនអីទេ; tag ដែលផ្ទុក user ID, email ឬ URL ដើម
          អាចធ្វើឱ្យអស់ memory និងឡើងថ្លៃខ្លាំង។ ដាក់តម្លៃបែបនេះក្នុង traces វិញ (ផ្នែកទី 11)។
        </p>
        <h3>MeterBinder និង MeterFilter</h3>
        <p>
          នៅពេល meter មួយពឹងផ្អែកលើ bean ផ្សេង reference ណែនាំឱ្យប្រើ <code>MeterBinder</code>{' '}
          ដើម្បីឱ្យ bean នោះរួចរាល់នៅពេលអានតម្លៃ។ <code>MeterFilter</code> សរសេរឡើងវិញ ឬដក meters ចេញ។
          ត្រូវប្រើ registry ដែលបាន inject ជានិច្ច; static methods នៅលើ <code>Metrics</code> ប្រើ global
          registry ដែល Spring មិនគ្រប់គ្រង។
        </p>
        <pre>
          <code>{METRICS_CONFIG}</code>
        </pre>
        <p>
          ជាមួយ filter នោះ <code>/actuator/metrics/tomcat.sessions.created</code> បានឆ្លើយ 404។
        </p>
        <h3>Tags និងការកំណត់ distribution ពី properties</h3>
        <pre>
          <code>{METER_PROPERTIES}</code>
        </pre>
        <p>
          ការកំណត់ទាំងនេះអនុវត្តចំពោះ meter ណាដែលឈ្មោះចាប់ផ្តើមដោយ prefix ដែលបានផ្តល់។ សូមប្រើ{' '}
          <code>percentiles-histogram</code> បើអ្នកដំណើរការច្រើនជាងមួយ instance ព្រោះ histogram buckets
          អាចរួមបញ្ចូលគ្នាពី instances ផ្សេងៗបាន។ តម្លៃពី{' '}
          <code>management.metrics.distribution.percentiles</code> ត្រូវបានគណនានៅក្នុង application នីមួយៗ
          ហើយមិនអាចយកមកធ្វើមធ្យមឱ្យមានន័យបានទេ។ Histograms ស៊ីកន្លែងផ្ទុក ដូច្នេះបើកវាតែសម្រាប់ timers
          មួយចំនួនដែលអ្នកដាក់ alert ប៉ុណ្ណោះ។
        </p>
        <h3>Annotations</h3>
        <p>
          <code>@Timed</code>, <code>@Counted</code>, <code>@MeterTag</code> និង{' '}
          <code>@Observed</code> ដំណើរការនៅពេលអ្នកបន្ថែម <code>spring-boot-starter-aspectj</code>{' '}
          ហើយកំណត់ <code>management.observations.annotations.enabled=true</code> (លំនាំដើមគឺ{' '}
          <code>false</code>)។ វាដំណើរការតាមរយៈ proxies ដូច្នេះការហៅពីក្នុង class ដដែលមិនត្រូវបានវាស់ទេ។
          កុំដាក់ annotation លើ controllers ឬ repositories ដែលមាន instrumentation រួចហើយ
          បើមិនដូច្នោះទេអ្នកនឹងទទួលបានទិន្នន័យស្ទួន។ ផ្នែកទី 11 បង្ហាញការប្រើវា។
        </p>

        <h2>10. Prometheus</h2>
        <p>
          Prometheus ទាញ metrics ដោយហៅ application របស់អ្នកតាមកាលវិភាគ។ បន្ថែម registry ហើយ expose endpoint៖
        </p>
        <pre>
          <code>{PROMETHEUS_MAVEN}</code>
        </pre>
        <pre>
          <code>{PROMETHEUS_GRADLE}</code>
        </pre>
        <pre>
          <code>{PROMETHEUS_OUTPUT}</code>
        </pre>
        <p>
          សញ្ញាចុចក្លាយជាសញ្ញា underscore, counters ទទួលបាន <code>_total</code> ហើយ timers ទទួលបាន{' '}
          <code>_seconds</code>។ ការស្នើសុំ OpenMetrics ដោយ header <code>Accept</code> បានឆ្លើយ{' '}
          <code>application/openmetrics-text;version=1.0.0;charset=utf-8</code>
          ដែលជាទម្រង់ដែល Prometheus exemplars ត្រូវការ។ បន្ទាប់មកចង្អុល Prometheus ទៅ endpoint៖
        </p>
        <pre>
          <code>{PROMETHEUS_SCRAPE}</code>
        </pre>
        <p>
          បើ endpoint ទាមទារ authentication ដូចក្នុងផ្នែកទី 4 សូមបន្ថែម credentials ទៅ job នោះ។ នៅលើ
          Kubernetes ជាធម្មតា Prometheus រក targets តាម service discovery ជាជាងបញ្ជីថេរ។ សម្រាប់ batch jobs
          រយៈពេលខ្លីដែលចប់មុនពេល scrape សូមបន្ថែម{' '}
          <code>prometheus-metrics-exporter-pushgateway</code> ហើយកំណត់{' '}
          <code>management.prometheus.metrics.export.pushgateway.enabled=true</code>។
        </p>
        <h3>អន្ទាក់នៃការដាក់ឈ្មោះ៖ suffixes ដែលត្រូវបានបម្រុងទុក</h3>
        <p>
          ពេលកំពុងបង្កើតទំព័រនេះ យើងបានដាក់ឈ្មោះ counter មួយថា{' '}
          <code>bookstore.books.created</code> និង gauge មួយថា <code>bookstore.books.total</code>។
          ទាំងពីរបានបង្ហាញត្រឹមត្រូវក្នុង <code>/actuator/metrics</code> ប៉ុន្តែមាន series
          តែមួយប៉ុណ្ណោះដែលទៅដល់ Prometheus ហើយវាមានរូបរាងខុស៖ <code>bookstore_books_total</code>{' '}
          ដែលមានប្រភេទជា counter។ Gauge បានបាត់។ បន្ទាប់មកយើងបានចុះឈ្មោះ counter មួយ និង gauge
          មួយសម្រាប់ suffix ទូទៅនីមួយៗ។ Meters ទាំង 14 បានបង្កើត series តែ 8៖
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>ឈ្មោះ Micrometer បញ្ចប់ដោយ</th>
                <th>លទ្ធផលក្នុង Prometheus</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>.created</code>, <code>.total</code>, <code>.bucket</code>, <code>.info</code></td>
                <td>Suffix ត្រូវបានដកចេញ ដូច្នេះទាំងបួនរួមគ្នាជាឈ្មោះតែមួយ; មានតែមួយដែលចុះឈ្មោះមុនគេទេដែលនៅសល់</td>
              </tr>
              <tr>
                <td><code>.count</code>, <code>.sum</code>, <code>.max</code></td>
                <td>Suffix នៅដដែល</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>Application កត់ត្រារឿងនេះម្តងគត់នៅកម្រិត <code>WARN</code> ហើយលើកក្រោយៗនៅកម្រិត debug ប៉ុណ្ណោះ៖</p>
        <pre>
          <code>{PROMETHEUS_COLLISION}</code>
        </pre>
        <p>
          ដូច្នេះត្រូវជៀសវាងការបញ្ចប់ទាំងបួននោះ។ ប្រើឈ្មោះដូចជា <code>bookstore.books.added</code> ឬ{' '}
          <code>bookstore.books.stored</code> ហើយពិនិត្យ <code>/actuator/prometheus</code>
          មិនមែនតែ <code>/actuator/metrics</code> ទេ បន្ទាប់ពីបន្ថែម meter។
        </p>

        <h2>11. Observations, tracing និង OpenTelemetry</h2>
        <p>
          <strong>Trace</strong> តាមដាន request មួយឆ្លងកាត់គ្រប់ service ដែលវាប៉ះ។ វាមាន{' '}
          <strong>spans</strong> ដែលនីមួយៗជាឯកតាការងារដែលបានវាស់ពេល។ វិធីសាស្ត្ររបស់ Boot គឺ Micrometer
          Observation API៖ អ្នកដាក់ instrumentation ម្តង ហើយ observation តែមួយបង្កើតបានទាំង timer និង span។
        </p>
        <h3>ការបង្កើត observations</h3>
        <pre>
          <code>{COVER_SERVICE}</code>
        </pre>
        <pre>
          <code>{BOOK_SERVICE}</code>
        </pre>
        <pre>
          <code>{OBSERVED_OUTPUT}</code>
        </pre>
        <p>
          ភាពខុសគ្នារវាងគូ key-value ទាំងពីរប្រភេទនេះសំខាន់។ <code>lowCardinalityKeyValue</code>{' '}
          ទៅលើទាំង metric និង span។ <code>highCardinalityKeyValue</code> ទៅលើ span តែប៉ុណ្ណោះ
          ដែលជាមូលហេតុដែល <code>title</code> មិនបង្ហាញក្នុង tags ខាងលើ។ នេះជាកន្លែងត្រឹមត្រូវសម្រាប់ user
          IDs និងតម្លៃផ្សេងទៀតដែលនឹងធ្វើឱ្យ metric ខូច។ <code>contextualName</code> កំណត់ឈ្មោះ span ហើយ{' '}
          <code>import-book</code> បានបង្ហាញនៅក្នុង trace ដែលបាន export។
        </p>
        <h3>ការផ្ញើ traces ជាមួយ OpenTelemetry</h3>
        <pre>
          <code>{OTEL_MAVEN}</code>
        </pre>
        <p>
          Starter នេះនាំមកនូវ OpenTelemetry SDK, Micrometer Tracing bridge, OTLP span exporter និង{' '}
          <code>micrometer-registry-otlp</code>។ OTLP គឺជា protocol ដែល OpenTelemetry collectors
          និង vendors ភាគច្រើនទទួលយក។
        </p>
        <pre>
          <code>{OTEL_PROPERTIES}</code>
        </pre>
        <p>
          បើមិនបានកំណត់ span endpoint ទេ spans ត្រូវបានបង្កើត ប៉ុន្តែគ្មានមួយណាត្រូវបានផ្ញើទេ។ ដើម្បីពិនិត្យការ
          export ដោយគ្មាន backend ពិត យើងបានចង្អុល application ទៅ stub តូចមួយដែលទទួលគ្រប់ request៖
        </p>
        <pre>
          <code>{OTEL_COLLECTOR_OUTPUT}</code>
        </pre>
        <p>
          សូមកត់សម្គាល់ spans <code>security filterchain</code>។ Spring Security បន្ថែមវាជាច្រើនដល់គ្រប់ request
          ដែលជាការរំខាននៅក្នុងការមើល traces ភាគច្រើន។{' '}
          <code>management.observations.enable.spring.security=false</code> ដកវាចេញ៖ ជាមួយ requests
          ដូចគ្នា spans ទាំងនោះបានធ្លាក់ពី 16 មកនៅ 0 ខណៈ <code>import-book</code> នៅដដែល។ វាក៏ដក metrics{' '}
          <code>spring.security.*</code> ចេញដែរ៖ sample បានធ្លាក់ពី 97 ឈ្មោះ meter មកនៅ 67
          ដូច្នេះត្រូវពិនិត្យថាគ្មានមួយណាក្នុងចំណោម 30 នោះដែលអ្នកពឹងផ្អែកទេ។
        </p>
        <p>
          Boot ក៏អានផ្នែកមួយនៃអថេរ environment ស្តង់ដាររបស់ OpenTelemetry ហើយភ្ជាប់វាទៅ properties ទាំងនេះ
          រួមមាន <code>OTEL_EXPORTER_OTLP_ENDPOINT</code>, <code>OTEL_SERVICE_NAME</code>,{' '}
          <code>OTEL_RESOURCE_ATTRIBUTES</code>, <code>OTEL_TRACES_SAMPLER</code>,{' '}
          <code>OTEL_TRACES_SAMPLER_ARG</code> និង <code>OTEL_SDK_DISABLED</code>។
          ជាមួយអថេរ endpoint ទូទៅ Boot បន្ថែម <code>v1/traces</code> ឬ <code>v1/metrics</code> ឱ្យអ្នក។
          អថេរផ្សេងទៀតមិនត្រូវបានគាំទ្រទេ។{' '}
          <code>management.opentelemetry.map-environment-variables=false</code> បិទការភ្ជាប់នេះ ហើយ{' '}
          <code>management.opentelemetry.enabled=false</code> បិទ SDK។
        </p>
        <h3>អន្ទាក់៖ starter ក៏ផ្ញើ metrics ផងដែរ</h3>
        <p>
          ដោយសារ starter មាន <code>micrometer-registry-otlp</code>,{' '}
          <code>OtlpMeterRegistry</code> ចាប់ផ្តើមដំណើរការ ទោះបីជាអ្នកចង់បានតែ traces ក៏ដោយ។ URL របស់វាមានលំនាំដើម{' '}
          <code>localhost:4318</code> ដូច្នេះនៅក្នុង production អ្នកទទួលបានលទ្ធផលនេះ៖
        </p>
        <pre>
          <code>{OTLP_WARNING}</code>
        </pre>
        <p>
          កំណត់ <code>management.otlp.metrics.export.url</code> បើអ្នកចង់បាន OTLP metrics ឬ{' '}
          <code>management.otlp.metrics.export.enabled=false</code> បើមិនចង់។ ពេលកំណត់ property នោះជា{' '}
          <code>false</code> registry តែមួយគត់ដែលនៅសល់ក្នុង sample គឺ{' '}
          <code>PrometheusMeterRegistry</code>។ Prometheus និង OTLP ក៏អាចដំណើរការជាមួយគ្នាបានដែរ។
        </p>
        <h3>Sampling</h3>
        <p>
          តាមលំនាំដើម មានតែ 10% នៃ traces ប៉ុណ្ណោះត្រូវបានរក្សាទុក
          (<code>management.tracing.sampling.probability=0.1</code>) ដើម្បីការពារ backend និងថ្លៃចំណាយរបស់អ្នក។
          ប្រើ <code>1.0</code> ក្នុង development បើមិនដូច្នោះទេ អ្នកនឹងឆ្ងល់ថាហេតុអ្វី requests ភាគច្រើនគ្មាន trace។{' '}
          <code>management.opentelemetry.tracing.sampler</code> ជ្រើសយុទ្ធសាស្ត្រ៖
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Sampler</th>
                <th>ឥរិយាបថ</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>parent-based-trace-id-ratio</code> (លំនាំដើម)</td>
                <td>ដើរតាមការសម្រេចចិត្តរបស់ caller; បើគ្មាន caller អនុវត្ត probability</td>
              </tr>
              <tr>
                <td><code>trace-id-ratio</code></td>
                <td>អនុវត្ត probability ហើយមិនខ្វល់ពី caller</td>
              </tr>
              <tr>
                <td><code>always-on</code>, <code>always-off</code></td>
                <td>រក្សាគ្រប់ trace ឬមិនរក្សាសោះ</td>
              </tr>
              <tr>
                <td><code>parent-based-always-on</code>, <code>parent-based-always-off</code></td>
                <td>ដើរតាម caller; បើគ្មាន caller រក្សាទាំងអស់ ឬមិនរក្សាសោះ</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          ត្រូវរក្សា sampler ប្រភេទ parent-based ដើម្បីឱ្យគ្រប់ services ក្នុង request
          តែមួយធ្វើការសម្រេចចិត្តដូចគ្នា ហើយអ្នកមិនទទួលបាន traces ដែលដាច់ៗ។ ការដំណើរការមួយដែលមាន probability ជា{' '}
          <code>0</code> មិនបានផ្ញើអ្វីទៅ collector ទេ ប៉ុន្តែបន្ទាត់ log នៅតែមាន trace IDs។ ដូច្នេះ ID
          ក្នុងបន្ទាត់ log មិនបញ្ជាក់ថា trace ត្រូវបានរក្សាទុកទេ។
        </p>
        <h3>ការភ្ជាប់ logs ទៅ traces</h3>
        <p>
          ពេល tracing សកម្ម Boot បន្ថែម correlation ID ទៅគ្រប់បន្ទាត់ log ដោយមិនត្រូវការការកំណត់បន្ថែម។
          នេះច្រើនតែជាផ្នែកដែលមានប្រយោជន៍ភ្លាមៗបំផុត៖ យក trace ID ពី error មួយ ហើយស្វែងរកវាក្នុង logs ទាំងអស់។
        </p>
        <pre>
          <code>{CORRELATION_OUTPUT}</code>
        </pre>
        <p>ដើម្បីប្តូរទម្រង់ សូមកំណត់ <code>logging.pattern.correlation</code>៖</p>
        <pre>
          <code>{CORRELATION_CUSTOM}</code>
        </pre>
        <pre>
          <code>{CORRELATION_CUSTOM_OUTPUT}</code>
        </pre>
        <p>
          Pattern បញ្ចប់ដោយចន្លោះមួយ ដើម្បីបំបែកវាពីឈ្មោះ logger ដូច្នេះត្រូវរក្សាចន្លោះនោះ។ IDs
          ពឹងផ្អែកលើ thread បច្ចុប្បន្ន ដូច្នេះការងារដែលបញ្ជូនទៅ methods <code>@Async</code>{' '}
          នឹងបាត់វា លុះត្រាតែអ្នកកំណត់ <code>spring.task.execution.propagate-context</code> (មើល reference{' '}
          <Ext href={`${DOCS}/reference/actuator/observability.html`}>context propagation</Ext>{' '}
          សម្រាប់កូដ reactive វារៀបរាប់អំពី <code>spring.reactor.context-propagation</code>)។
        </p>
        <h3>ការបញ្ជូន trace រវាង services</h3>
        <p>
          Propagation ដំណើរការដោយស្វ័យប្រវត្តិទាំងពីរទិស បើអ្នកបង្កើត clients ពី auto-configured{' '}
          <code>RestClient.Builder</code>, <code>WebClient.Builder</code> ឬ{' '}
          <code>RestTemplateBuilder</code>។ Client ដែលអ្នកបង្កើតដោយ <code>new</code> ឬ static factory
          ធ្វើឱ្យខ្សែសង្វាក់ដាច់ដោយស្ងាត់។
        </p>
        <pre>
          <code>{PROPAGATION_OUTPUT}</code>
        </pre>
        <p>
          Trace ID <code>0af76519...</code> បានមកពី caller បង្ហាញក្នុង log របស់ application នេះ ហើយទៅដល់ service
          បន្ទាប់។ W3C <code>traceparent</code> គឺជាទម្រង់តែមួយគត់ដែលផ្ញើតាមលំនាំដើម; <code>b3</code>{' '}
          មិនត្រូវបានផ្ញើទេ ប៉ុន្តែ B3 ត្រូវបានទទួលនៅលើ requests ចូល។ ផ្លាស់ប្តូរនេះដោយ{' '}
          <code>management.tracing.propagation.produce</code> និង{' '}
          <code>management.tracing.propagation.consume</code>។
        </p>
        <h3>ជម្រើសផ្សេងទៀត</h3>
        <ul>
          <li>
            <strong>Zipkin៖</strong> <code>spring-boot-starter-zipkin</code> ប្រើ Brave ហើយរាយការណ៍ទៅ{' '}
            <code>management.tracing.export.zipkin.endpoint</code>។ ប្រើវាតែបើអ្នកកំពុងដំណើរការ Zipkin រួចហើយ;
            OTLP ជាជម្រើសលំនាំដើមដែលល្អជាងសម្រាប់ប្រព័ន្ធថ្មី។
          </li>
          <li>
            <strong>Baggage៖</strong> តម្លៃដែលធ្វើដំណើរជាមួយ trace។{' '}
            <code>management.tracing.baggage.remote-fields</code> ផ្ញើវាទៅ services ផ្សេង ហើយ{' '}
            <code>management.tracing.baggage.correlation.fields</code> បន្ថែមវាទៅបន្ទាត់ log។
          </li>
          <li>
            <strong>Logs តាម OTLP៖</strong> កំណត់{' '}
            <code>management.opentelemetry.logging.export.otlp.endpoint</code>។ អ្នកក៏ត្រូវបន្ថែម និងដំឡើង
            appender OpenTelemetry សម្រាប់ Logback ឬ Log4j2 ដោយខ្លួនឯងដែរ ព្រោះ Boot មិនផ្តល់វាទេ។
            ការសរសេរ structured logs ទៅ stdout ជាផ្លូវសាមញ្ញជាង; មើល{' '}
            <Link to="/docs/spring-boot-core-features">មុខងារស្នូល</Link>។
          </li>
          <li>
            <strong>OpenTelemetry Java agent៖</strong> ជម្រើសមួយទៀតដែលគាំទ្រដោយសហគមន៍
            ដែលប្រើ semantic conventions របស់ OTel ផ្ទាល់ ជាជាងរបស់ Spring ដែលបានរៀបរាប់នៅទីនេះ។
            ជ្រើសវិធីមួយ មិនមែនទាំងពីរទេ។
          </li>
          <li>
            <strong>តេស្ត៖</strong> components ដែលរាយការណ៍ទិន្នន័យមិនត្រូវបាន auto-configure ក្នុង{' '}
            <code>@SpringBootTest</code> ទេ ដូច្នេះតេស្តមិនផ្ញើអ្វីទេតាមលំនាំដើម។ មើល{' '}
            <Link to="/docs/spring-boot-testing">ការធ្វើតេស្ត</Link>។
          </li>
          <li>
            <strong>Tags រួមលើ observations៖</strong>{' '}
            <code>management.observations.key-values.region=us-east-1</code> បន្ថែម tag ទៅគ្រប់ observation ហើយ{' '}
            <code>management.observations.enable.denied.prefix=false</code>{' '}
            បញ្ឈប់ observations ដែលឈ្មោះចាប់ផ្តើមដោយ prefix មួយ។
          </li>
        </ul>

        <h2>12. ការផ្លាស់ប្តូរកម្រិត log ពេលកំពុងដំណើរការ</h2>
        <p>
          Endpoint <code>loggers</code> គឺជាមូលហេតុដែលក្រុមជាច្រើនរក្សា endpoint ដែលអាចសរសេរបាន៖
          អ្នកអាចបើក debug logging សម្រាប់ package មួយកំឡុងពេលឧប្បត្តិហេតុដោយមិន restart រួចបិទវាវិញ។
        </p>
        <pre>
          <code>{LOGGERS_OUTPUT}</code>
        </pre>
        <p>
          ខណៈកម្រិតជា <code>DEBUG</code> បន្ទាត់ <code>log.debug</code> នៅក្នុង{' '}
          <code>BookService</code> បានបង្ហាញជាលើកដំបូង៖
        </p>
        <pre>
          <code>{LOGGERS_EFFECT}</code>
        </pre>
        <p>
          <code>GET /actuator/loggers</code> បានឆ្លើយ <code>levels</code> ដែលមាន (<code>OFF</code>,{' '}
          <code>ERROR</code>, <code>WARN</code>, <code>INFO</code>, <code>DEBUG</code>,{' '}
          <code>TRACE</code>), <code>loggers</code> ចំនួន 908 និង log <code>groups</code>។
          មានដែនកំណត់ពីរដែលត្រូវចងចាំ។ ការផ្លាស់ប្តូរនៅក្នុង memory របស់ process តែមួយនោះ ដូច្នេះបើមាន instances
          ច្រើន អ្នកត្រូវហៅម្តងមួយៗ ហើយការ restart បាត់វា។ ហើយត្រូវ reset វិញជានិច្ច ព្រោះ debug logging
          អាចសរសេរទិន្នន័យរសើប និងធ្វើឱ្យ service យឺត។ ការកំណត់កម្រិតខ្លួនវាមានរៀបរាប់ក្នុង{' '}
          <Link to="/docs/spring-boot-core-features">មុខងារស្នូល</Link>។
        </p>

        <h2>13. HTTP exchanges</h2>
        <p>
          Endpoint <code>httpexchanges</code> បង្ហាញ requests និង responses ថ្មីៗ។ វាត្រូវការ repository bean
          ហើយ class នេះក៏ផ្តល់ audit repository សម្រាប់ផ្នែកបន្ទាប់ដែរ៖
        </p>
        <pre>
          <code>{OBSERVABILITY_CONFIG}</code>
        </pre>
        <pre>
          <code>{EXCHANGES_OUTPUT}</code>
        </pre>
        <p>
          <code>InMemoryHttpExchangeRepository</code> រក្សា exchanges 100 ចុងក្រោយក្នុងមួយ instance
          ហើយបាត់ពេល restart។ Reference ណែនាំឱ្យប្រើវាសម្រាប់ development តែប៉ុណ្ណោះ
          ហើយប្រើ tracing សម្រាប់ production។ <code>management.httpexchanges.recording.include</code>{' '}
          ជ្រើសអ្វីដែលត្រូវរក្សាទុក (លំនាំដើម៖ <code>time-taken</code>,{' '}
          <code>request-headers</code>, <code>response-headers</code>)។ Request ខាងលើត្រូវបានផ្ញើជាមួយពាក្យសម្ងាត់
          ហើយ headers ដែលបានកត់ត្រាទុកមិនមាន <code>Authorization</code> ទេ។ ត្រូវគិតមុននឹងបន្ថែមវា ឬ cookies
          ទៅក្នុងបញ្ជីនោះ ព្រោះអ្នកណាដែលអាចអាន endpoint អាចអានវាបានផងដែរ។
        </p>

        <h2>14. Auditing</h2>
        <p>
          ជាមួយ Spring Security និង bean <code>AuditEventRepository</code> Boot កត់ត្រា authentication
          ដែលជោគជ័យ និងបរាជ័យ ព្រមទាំង events នៃការបដិសេធ access។ ក្នុងការដំណើរការ sample ប្រភេទ events
          ដែលឃើញគឺ <code>AUTHENTICATION_SUCCESS</code>, <code>AUTHENTICATION_FAILURE</code> និង{' '}
          <code>AUTHORIZATION_FAILURE</code>។ អ្នកអាច filter តាម <code>type</code>,{' '}
          <code>principal</code> និង <code>after</code>។
        </p>
        <pre>
          <code>{AUDIT_OUTPUT}</code>
        </pre>
        <p>Publish <code>AuditApplicationEvent</code> ដើម្បីកត់ត្រា events ផ្ទាល់ខ្លួនរបស់អ្នក៖</p>
        <pre>
          <code>{AUDIT_PUBLISHER}</code>
        </pre>
        <p>
          <code>InMemoryAuditEventRepository</code> គឺសម្រាប់ development។ Audit trail
          ដែលបាត់ពេល restart ហើយមានដាច់ដោយឡែកតាម instance មិនមែនជា audit trail ពិតទេ ដូច្នេះក្នុង production
          សូម implement <code>AuditEventRepository</code> លើកន្លែងផ្ទុកដែលស្ថិតស្ថេរ។ ដើម្បីផ្លាស់ប្តូរ security
          events ដែលត្រូវ publish សូមផ្តល់ <code>AbstractAuthenticationAuditListener</code> និង{' '}
          <code>AbstractAuthorizationAuditListener</code> ផ្ទាល់ខ្លួន។
        </p>

        <h2>15. ទិន្នន័យពេលចាប់ផ្តើម</h2>
        <p>
          នៅពេល application ចាប់ផ្តើមយូរពេក endpoint <code>startup</code> បង្ហាញថាពេលវេលាបានទៅណា។
          វាត្រូវការ <code>BufferingApplicationStartup</code> ដែលកំណត់មុនពេល application ដំណើរការ៖
        </p>
        <pre>
          <code>{STARTUP_MAIN}</code>
        </pre>
        <pre>
          <code>{STARTUP_OUTPUT}</code>
        </pre>
        <p>
          លេខដែលបញ្ជូនទៅ constructor គឺជាទំហំ buffer៖ 2048 គឺគ្រប់គ្រាន់នៅទីនេះ សម្រាប់ 605 events។{' '}
          <code>GET</code> ទុកទិន្នន័យនៅដដែល ហើយ <code>POST</code> បញ្ចេញ buffer
          ដែលដោះ memory នៅពេលអ្នកមានរបាយការណ៍រួច។ រកមើលជំហានដែលយូរឈ្មោះ{' '}
          <code>spring.beans.instantiate</code>; tags របស់វាបញ្ជាក់ឈ្មោះ bean ដែលយឺត។
        </p>

        <h2>16. Thread dumps, heap dumps និងឯកសារ log</h2>
        <p>
          <code>threaddump</code> ជាវិធីលឿនបំផុតដើម្បីមើល application ដែលជាប់គាំង៖ វាបង្ហាញអ្វីដែល thread
          នីមួយៗកំពុងធ្វើ ដែលច្រើនតែបង្ហាញ pool ដែលកំពុងរង់ចាំ database connection។
          ពីរផ្សេងទៀតដំណើរការដូចនេះ៖
        </p>
        <pre>
          <code>{DIAGNOSTICS_OUTPUT}</code>
        </pre>
        <p>
          <strong>ចាត់ទុក heap dump ជាការសម្ងាត់។</strong> វាមានអ្វីៗទាំងអស់នៅក្នុង memory រួមទាំងពាក្យសម្ងាត់
          tokens និងទិន្នន័យអតិថិជន។ ការយកវាក៏ផ្អាក JVM ដែរ ហើយ sample តូចនេះបានបង្កើតរហូតដល់ 75 MB។
          ទុកវាឱ្យបិទតាមលំនាំដើម ហើយបើកវាតែសម្រាប់ការស៊ើបអង្កេតជាក់លាក់មួយ នៅលើ port ដែលត្រូវបានការពារ។
        </p>

        <h2>17. JMX</h2>
        <p>
          JMX គឺជា protocol គ្រប់គ្រងចាស់របស់ JVM ដែលប្រើដោយឧបករណ៍ដូចជា JConsole និង VisualVM។
          វាបិទតាមលំនាំដើម (<code>spring.jmx.enabled=false</code>)៖
        </p>
        <pre>
          <code>{JMX_PROPERTIES}</code>
        </pre>
        <p>JMX client តូចមួយបានរាយ MBeans ទាំងនេះក្នុងការកំណត់នោះ៖</p>
        <pre>
          <code>{JMX_OUTPUT}</code>
        </pre>
        <p>
          ពេលទុក JMX តាមលំនាំដើម client ដដែលមិនបានរកឃើញ MBeans ក្នុង domain នោះទេ
          ទោះបីជាពាក្យក្នុង reference អាចណែនាំផ្សេងក៏ដោយ។ ដូច្នេះ <code>spring.jmx.enabled</code>{' '}
          គ្រប់គ្រង MBeans របស់ Spring រួមទាំងរបស់ Actuator។ ការកំណត់ផ្សេងទៀត៖{' '}
          <code>management.endpoints.jmx.exposure.include</code> មានលំនាំដើម <code>health</code>;{' '}
          <code>management.endpoints.jmx.domain</code> ប្តូរ domain; ហើយ{' '}
          <code>spring.jmx.unique-names=true</code> ជៀសវាងឈ្មោះស្ទួន នៅពេល JVM មួយមាន contexts ច្រើន។ JMX
          ពីចម្ងាយពិបាកការពារ ដូច្នេះសូមប្រើ HTTP លុះត្រាតែឧបករណ៍ដែលអ្នកពឹងផ្អែកត្រូវការ JMX។
        </p>

        <h2>18. Endpoint shutdown</h2>
        <p>
          <code>POST /actuator/shutdown</code> បញ្ឈប់ application។ វាបិទតាមលំនាំដើម
          ហើយដំណើរការតែជាមួយការវេចខ្ចប់ជា jar ប៉ុណ្ណោះ។ បើកវាដោយ{' '}
          <code>management.endpoint.shutdown.access=unrestricted</code> ហើយ expose វា និងការពារវា
          ព្រោះបើមិនដូច្នោះទេ request តែមួយដែលគ្មាន authentication អាចបញ្ឈប់ service របស់អ្នកបាន។
        </p>
        <pre>
          <code>{SHUTDOWN_OUTPUT}</code>
        </pre>
        <p>
          Deployments ភាគច្រើនមិនត្រូវការវាទេ៖ <code>SIGTERM</code> ពី systemd ឬ Kubernetes បង្កឱ្យមាន graceful
          shutdown ដូចគ្នា។ មើល{' '}
          <Link to="/docs/spring-boot-packaging">ការវេចខ្ចប់ និងការ Deploy</Link>។
        </p>

        <h2>19. ការត្រួតពិនិត្យ process</h2>
        <p>
          កម្មវិធីត្រួតពិនិត្យ process ជំនាន់ចាស់ច្រើនតែចង់បានឯកសារដែលផ្ទុក PID។{' '}
          <code>ApplicationPidFileWriter</code> និង <code>WebServerPortFileWriter</code> សរសេរវា;
          មិនមានមួយណាសកម្មតាមលំនាំដើមទេ។ Main class ក្នុងផ្នែកទី 15 ចុះឈ្មោះទាំងពីរ។
          ឈ្មោះឯកសារលំនាំដើមគឺ <code>application.pid</code> និង <code>application.port</code>
          នៅក្នុង working directory។
        </p>
        <pre>
          <code>{PROCESS_OUTPUT}</code>
        </pre>
        <p>
          <code>spring.pid.file</code> កំណត់ទីតាំង ហើយ <code>spring.pid.fail-on-write-error</code>{' '}
          សម្រេចថាតើការសរសេរបរាជ័យបញ្ឈប់ application ឬទេ។ ក្រោម Kubernetes ឬ systemd អ្នកមិនត្រូវការឯកសារទាំងនេះទេ។
        </p>

        <h2>20. ការសរសេរ endpoint ផ្ទាល់ខ្លួន</h2>
        <p>
          នៅពេលអ្នកប្រតិបត្តិការរបស់អ្នកត្រូវការអ្វីដែល endpoints ស្រាប់មិនមាន សូមសរសេរ bean{' '}
          <code>@Endpoint</code>។ វាទទួលបានការគ្រប់គ្រង access, exposure និងសុវត្ថិភាពដូច endpoints ស្រាប់
          ហើយដំណើរការតាមទាំង HTTP និង JMX។
        </p>
        <pre>
          <code>{BOOK_STATS_ENDPOINT}</code>
        </pre>
        <pre>
          <code>{BOOK_STATS_OUTPUT}</code>
        </pre>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Annotation</th>
                <th>HTTP method</th>
                <th>Status ពេលមានតម្លៃត្រឡប់</th>
                <th>Status ពេលគ្មាន</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>@ReadOperation</code></td>
                <td><code>GET</code></td>
                <td>200</td>
                <td>404</td>
              </tr>
              <tr>
                <td><code>@WriteOperation</code></td>
                <td><code>POST</code></td>
                <td>200</td>
                <td>204</td>
              </tr>
              <tr>
                <td><code>@DeleteOperation</code></td>
                <td><code>DELETE</code></td>
                <td>200</td>
                <td>204</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          <code>@Selector</code> ប្រែ parameter ទៅជា path segment។ Parameters ត្រូវតែជាប្រភេទសាមញ្ញ
          ព្រោះ endpoints មិនពឹងផ្អែកលើបច្ចេកវិទ្យាតែមួយ; <code>@WriteOperation</code> យក property JSON
          កម្រិតឫសនីមួយៗជា parameter ដាច់ដោយឡែក។ Parameters ត្រូវបានទាមទារ លុះត្រាតែសម្គាល់{' '}
          <code>@Nullable</code> ហើយ parameter ដែលខ្វះឆ្លើយ 400។ ប្រើ <code>@WebEndpoint</code> ឬ{' '}
          <code>@JmxEndpoint</code> ដើម្បីកំណត់ endpoint ឱ្យនៅតែបច្ចេកវិទ្យាមួយ។
        </p>

        <h2>21. មូលដ្ឋានសម្រាប់ production</h2>
        <p>
          ដើម្បីបង្រួបបង្រួមទំព័រនេះ៖ ការកំណត់នេះ expose តែអ្វីដែល monitors ប្រើ នៅលើ port ដាច់ដោយឡែក
          ហើយបើក traces។ ជំនួស address របស់ collector ដោយរបស់អ្នក ហើយប្រើវាជាមួយការកំណត់សុវត្ថិភាពពីផ្នែកទី 4។
        </p>
        <pre>
          <code>{PROD_BASELINE}</code>
        </pre>
        <p>ការដំណើរការការកំណត់នេះបានផ្តល់លទ្ធផល៖</p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Request</th>
                <th>Anonymous</th>
                <th>ជាមួយ user <code>ops</code></th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Management port៖ <code>health/liveness</code>, <code>health/readiness</code>, <code>info</code></td>
                <td>200</td>
                <td>200</td>
              </tr>
              <tr>
                <td>Management port៖ <code>prometheus</code></td>
                <td>401</td>
                <td>200</td>
              </tr>
              <tr>
                <td>Management port៖ <code>env</code>, <code>metrics</code></td>
                <td>404</td>
                <td>404</td>
              </tr>
              <tr>
                <td>Port ចម្បង៖ <code>/actuator/health</code></td>
                <td>404</td>
                <td>មិនបានតេស្ត</td>
              </tr>
              <tr>
                <td>Port ចម្បង៖ <code>/livez</code>, <code>/readyz</code></td>
                <td>200</td>
                <td>មិនបានតេស្ត</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2>22. ការដោះស្រាយបញ្ហា</h2>
        <ul>
          <li>
            <strong><code>/actuator/env</code> ឆ្លើយ 404៖</strong> endpoint មិនត្រូវបាន expose ទេ។ បន្ថែមវាទៅ{' '}
            <code>management.endpoints.web.exposure.include</code>។ បើវាមានក្នុងបញ្ជីរួចហើយ សូមពិនិត្យ{' '}
            <code>{'management.endpoint.<id>.access'}</code> និងលក្ខខណ្ឌតម្រូវក្នុងផ្នែកទី 2។
          </li>
          <li>
            <strong><code>/actuator/prometheus</code> ឆ្លើយ 404៖</strong> អ្នកត្រូវការទាំង{' '}
            <code>micrometer-registry-prometheus</code> និងការកំណត់ exposure។
          </li>
          <li>
            <strong><code>/actuator/health</code> ឆ្លើយ 503 ប៉ុន្តែ application ដំណើរការ៖</strong> indicator មួយគឺ{' '}
            <code>DOWN</code>។ កំណត់ <code>show-details</code> ឬអាន groups ដើម្បីរកថាមួយណា។ ចង្អុល orchestrators
            ទៅ groups liveness និង readiness។
          </li>
          <li>
            <strong>គ្រប់ endpoint លើកលែងតែ health ឆ្លើយ 401៖</strong> Spring Security នៅលើ classpath
            ជាមួយច្បាប់លំនាំដើមរបស់វា។ ធ្វើ authentication ឬកំណត់ chain ដូចក្នុងផ្នែកទី 4។
          </li>
          <li>
            <strong><code>POST /actuator/loggers</code> បរាជ័យទោះមាន credentials ត្រឹមត្រូវ៖</strong>{' '}
            ការការពារ CSRF លើ chain លំនាំដើម។ បិទ CSRF លើ chain ដែលសម្រាប់តែ actuator។
          </li>
          <li>
            <strong>
              <code>{"Health contributor 'diskspace' defined in 'management.endpoint.health.group.g.include' does not exist"}</code>៖
            </strong>{' '}
            groups ប្រើឈ្មោះ contributor ដែលនៅទីនេះប្រកាន់អក្សរធំតូច។ ប្រើ <code>diskSpace</code>
            ដែលជាឈ្មោះក្នុង JSON។
          </li>
          <li>
            <strong>
              <code>Failed to publish metrics to OTLP receiver (context: url=http://localhost:4318/v1/metrics</code>៖
            </strong>{' '}
            <code>spring-boot-starter-opentelemetry</code> បានបើក OTLP registry។ កំណត់{' '}
            <code>management.otlp.metrics.export.url</code> ឬ{' '}
            <code>management.otlp.metrics.export.enabled=false</code>។
          </li>
          <li>
            <strong>Meter មួយមានក្នុង <code>/actuator/metrics</code> ប៉ុន្តែបាត់ពី Prometheus៖</strong>{' '}
            ឈ្មោះវាប្រហែលជាបញ្ចប់ដោយ <code>.created</code>, <code>.total</code>,{' '}
            <code>.bucket</code> ឬ <code>.info</code> ហើយប៉ះទង្គិចជាមួយមួយផ្សេង។ រកមើល{' '}
            <code>A meter with the same Prometheus name</code> ក្នុង log។ ប្តូរឈ្មោះវា។
          </li>
          <li>
            <strong>Tomcat ឆ្លើយ <code>HTTP Status 400 – Bad Request</code> សម្រាប់ metric query៖</strong>{' '}
            URL មាន <code>{'{'}</code> និង <code>{'}'}</code> ដើម ដូចក្នុង{' '}
            <code>{'tag=uri:/books/{id}'}</code>។ Encode វា; <code>curl -G --data-urlencode</code>{' '}
            ធ្វើវាឱ្យអ្នក។
          </li>
          <li>
            <strong>គ្រប់តម្លៃក្នុង <code>env</code> បង្ហាញ <code>******</code>៖</strong> នេះជាលំនាំដើម។ ប្រើ{' '}
            <code>show-values=when-authorized</code> ជាមួយ role។
          </li>
          <li>
            <strong><code>info</code> ទទេ ឬខ្វះតម្លៃ <code>info.*</code> របស់អ្នក៖</strong> កំណត់{' '}
            <code>management.info.env.enabled=true</code>។
          </li>
          <li>
            <strong>ពេលវេលា build ក្នុង <code>info</code> បង្ហាញ 1980៖</strong>{' '}
            <code>project.build.outputTimestamp</code> ថេររបស់ Maven 3.10 ដូចដែលផ្នែកទី 8 ពន្យល់។
          </li>
          <li>
            <strong><code>.git directory is not found!</code> កំឡុងពេល build៖</strong> git plugin ត្រូវការ repository។
            ក្នុង CI ត្រូវប្រាកដថាការ checkout មាន <code>.git</code> ឬទុក plugin នោះចេញពី build នោះ។
          </li>
          <li>
            <strong>Requests ភាគច្រើនគ្មាន trace៖</strong> sampling មានលំនាំដើម 10%។ បង្កើន{' '}
            <code>management.tracing.sampling.probability</code> ក្នុង development។
          </li>
          <li>
            <strong><code>@Observed</code> ឬ <code>@Timed</code> មិនកត់ត្រាអ្វីទេ៖</strong> បន្ថែម{' '}
            <code>spring-boot-starter-aspectj</code> កំណត់{' '}
            <code>management.observations.annotations.enabled=true</code> ហើយហៅ method ពី bean ផ្សេង។
          </li>
          <li>
            <strong>ការហៅចេញក្រៅគ្មាន header <code>traceparent</code>៖</strong> client
            មិនត្រូវបានបង្កើតពី auto-configured builder ទេ។
          </li>
        </ul>

        <h2>បញ្ជីពិនិត្យ</h2>
        <ul>
          <li>មានតែ endpoints ដែលមានអ្នកប្រើប៉ុណ្ណោះដែលត្រូវបាន expose។</li>
          <li><code>env</code>, <code>beans</code>, <code>heapdump</code> និង <code>shutdown</code> មិនមែនជាសាធារណៈទេ។</li>
          <li>Actuator នៅលើ port ដាច់ដោយឡែកដែលកំណត់ដោយបណ្តាញ ឬត្រូវបានការពារដោយ chain <code>EndpointRequest</code>។</li>
          <li>Orchestrators ប្រើ groups liveness និង readiness មិនមែន <code>/actuator/health</code> ទេ។</li>
          <li>Liveness មិនពឹងផ្អែកលើប្រព័ន្ធខាងក្រៅ; dependency នីមួយៗក្នុង readiness ជាការសម្រេចចិត្តដោយចេតនា។</li>
          <li><code>show-details</code> គឺ <code>when-authorized</code> ឬ <code>never</code> នៅគ្រប់កន្លែងដែល health អាចចូលដំណើរការជាសាធារណៈ។</li>
          <li><code>info</code> រាយការណ៍ build version និង git commit។</li>
          <li>Metrics ទៅដល់ប្រព័ន្ធត្រួតពិនិត្យរបស់អ្នក ហើយមាន alerts លើអត្រាកំហុស latency និងការប្រើ pool។</li>
          <li>តម្លៃ tag មកពីសំណុំតូច និងថេរ ហើយគ្មានឈ្មោះ meter ណាបញ្ចប់ដោយ suffix ដែលបម្រុងទុកទេ។</li>
          <li>Traces ទៅដល់ collector អត្រា sampling ត្រូវបានជ្រើសដោយចេតនា ហើយ logs មាន trace IDs។</li>
          <li>OTLP metrics registry មាន URL ឬត្រូវបានបិទ។</li>
          <li>មិនពឹងផ្អែកលើ exchange និង audit repositories ក្នុង memory ក្នុង production ទេ។</li>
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
