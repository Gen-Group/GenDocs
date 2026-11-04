import { Link } from 'react-router-dom'
import type { Doc } from '../types'
import { Ext } from './shared'

const REST_POM = `<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-restclient</artifactId>
</dependency>`

const REST_SERVICE = `import java.net.URI;
import java.util.List;
import java.util.Optional;

import com.example.bookstore.CatalogClient.BookSummary;
import com.example.bookstore.NewBook;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestClient;

@Service
public class CatalogRestService {

    private final RestClient client;

    public CatalogRestService(RestClient.Builder builder, @Value("\${catalog.url}") String url) {
        this.client = builder.baseUrl(url)
                .defaultHeader(HttpHeaders.ACCEPT, MediaType.APPLICATION_JSON_VALUE)
                .build();
    }

    public List<BookSummary> list() {
        return client.get().uri("/books")
                .retrieve()
                .body(new ParameterizedTypeReference<>() {
                });
    }

    public BookSummary get(long id) {
        return client.get().uri("/books/{id}", id)
                .retrieve()
                .body(BookSummary.class);
    }

    // A 4xx response becomes HttpClientErrorException, a 5xx HttpServerErrorException.
    public Optional<BookSummary> find(long id) {
        try {
            return Optional.ofNullable(get(id));
        }
        catch (HttpClientErrorException.NotFound ex) {
            return Optional.empty();
        }
    }

    public URI create(String title, String author) {
        return client.post().uri("/books")
                .contentType(MediaType.APPLICATION_JSON)
                .body(new NewBook(title, author))
                .retrieve()
                .toBodilessEntity()
                .getHeaders()
                .getLocation();
    }

    public void delete(long id) {
        client.delete().uri("/books/{id}", id)
                .retrieve()
                .toBodilessEntity();
    }

    // onStatus replaces the default exception with your own.
    public BookSummary getOrThrow(long id) {
        return client.get().uri("/books/{id}", id)
                .retrieve()
                .onStatus(HttpStatusCode::is4xxClientError, (request, response) -> {
                    throw new CatalogException(response.getStatusCode(), "No book with id " + id);
                })
                .body(BookSummary.class);
    }

    // exchange gives you the raw response, and no exception is thrown for you.
    public int statusOf(long id) {
        return client.get().uri("/books/{id}", id)
                .exchange((request, response) -> response.getStatusCode().value());
    }
}`

const REST_OUTPUT = `create location=/books/2
list=[BookSummary[id=2, title=Dune, author=Frank Herbert]]
get=BookSummary[id=2, title=Dune, author=Frank Herbert]
find missing=Optional.empty
status missing=404`

const SVC_INTERFACE = `import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.service.annotation.DeleteExchange;
import org.springframework.web.service.annotation.GetExchange;
import org.springframework.web.service.annotation.HttpExchange;
import org.springframework.web.service.annotation.PostExchange;

@HttpExchange("/books")
public interface BookApi {

    @GetExchange
    List<CatalogClient.BookSummary> list();

    @GetExchange("/{id}")
    CatalogClient.BookSummary get(@PathVariable long id);

    @PostExchange
    ResponseEntity<CatalogClient.BookSummary> create(@RequestBody NewBook book);

    @DeleteExchange("/{id}")
    void delete(@PathVariable long id);

    @GetExchange("/{id}")
    CatalogClient.BookSummary getWithOptions(@PathVariable long id,
            @RequestParam(required = false) String fields,
            @RequestHeader("X-Request-Id") String requestId);
}`

const SVC_IMPORT = `@SpringBootApplication
@ConfigurationPropertiesScan
@ImportHttpServices(group = "catalog", types = { CatalogClient.class, BookApi.class, HeaderProbe.class })
public class BookstoreApplication {`

const SVC_PROPS = `spring.http.serviceclient.catalog.base-url=http://localhost:8081
spring.http.serviceclient.catalog.read-timeout=500ms
spring.http.serviceclient.catalog.default-header.X-Client=bookstore`

const SVC_OUTPUT = `create status=201 CREATED location=/books/1 body=BookSummary[id=1, title=Emma, author=Jane Austen]
get=BookSummary[id=1, title=Emma, author=Jane Austen]
headers: X-Client=bookstore service-group=catalog
bean names=[catalog#com.example.bookstore.BookApi]
404: org.springframework.web.client.HttpClientErrorException$NotFound: 404 Not Found: "{"instance":"/books/99999","status":404,"title":"Not Found"}"
timeout: org.springframework.web.client.ResourceAccessException: I/O error on GET request for "http://localhost:8081/test/slow": get`

const SVC_CONFIGURER = `import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.client.support.RestClientHttpServiceGroupConfigurer;

@Configuration(proxyBeanMethods = false)
public class HttpServiceGroupConfig {

    // Runs for every group: adds a header naming the group.
    @Bean
    RestClientHttpServiceGroupConfigurer serviceGroupHeader() {
        return (groups) -> groups.forEachClient((group, builder) -> builder.defaultHeader("service-group", group.name()));
    }
}`

const WEBCLIENT_POM = `<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-webclient</artifactId>
</dependency>`

const WEBCLIENT_SERVICE = `import java.time.Duration;

import reactor.core.publisher.Mono;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.reactive.function.client.WebClientResponseException;

@Service
public class CatalogReactiveService {

    private final WebClient client;

    public CatalogReactiveService(WebClient.Builder builder, @Value("\${catalog.url}") String url) {
        this.client = builder.baseUrl(url).build();
    }

    public Mono<BookSummary> get(long id) {
        return client.get().uri("/books/{id}", id)
                .retrieve()
                .bodyToMono(BookSummary.class);
    }

    // Turn a 404 into an empty Mono, and put a deadline on the whole call.
    public Mono<BookSummary> find(long id) {
        return get(id)
                .onErrorResume(WebClientResponseException.NotFound.class, (ex) -> Mono.empty())
                .timeout(Duration.ofSeconds(2));
    }

    public Mono<BookSummary> getOrThrow(long id) {
        return client.get().uri("/books/{id}", id)
                .retrieve()
                .onStatus((status) -> status == HttpStatus.NOT_FOUND,
                        (response) -> Mono.error(new IllegalArgumentException("No book with id " + id)))
                .bodyToMono(BookSummary.class);
    }
}`

const WEBCLIENT_OUTPUT = `get=BookSummary[id=1, title=Dune, author=Frank Herbert]
find missing=Optional.empty
404: org.springframework.web.reactive.function.client.WebClientResponseException$NotFound: 404 Not Found from GET http://localhost:8081/books/999
onStatus: java.lang.IllegalArgumentException: No book with id 999`

const CLIENT_GLOBAL_PROPS = `spring.http.clients.connect-timeout=1s
spring.http.clients.read-timeout=300ms
spring.http.clients.redirects=dont-follow`

const CLIENT_GLOBAL_OUTPUT = `factory=org.springframework.http.client.JdkClientHttpRequestFactory
read timeout: org.springframework.web.client.ResourceAccessException: I/O error on GET request for "http://localhost:54012/test/slow": Request cancelled
dont-follow status=302 FOUND location=/hello`

const SSL_PROPS = `spring.ssl.bundle.jks.catalog.truststore.location=classpath:ssl/trust.p12
spring.ssl.bundle.jks.catalog.truststore.password=changeit
spring.ssl.bundle.jks.catalog.truststore.type=PKCS12`

const SSL_SERVICE = `import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.restclient.autoconfigure.RestClientSsl;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

@Service
public class SecureCatalogService {

    private final RestClient client;

    public SecureCatalogService(RestClient.Builder builder, RestClientSsl ssl,
            @Value("\${catalog.secure-url:https://localhost:8443}") String url) {
        this.client = builder.baseUrl(url).apply(ssl.fromBundle("catalog")).build();
    }

    public String hello() {
        return client.get().uri("/hello").retrieve().body(String.class);
    }
}`

const SSL_OUTPUT = `trusted: Hello, World!
untrusted: org.springframework.web.client.ResourceAccessException: I/O error on GET request for "https://localhost:53996/hello": (certificate_unknown) PKIX path building failed: sun.security.provider.certpath.SunCertPathBuilderException: unable to find valid certification path to requested target`

const SSL_GLOBAL_PROPS = `# Every auto-configured client
spring.http.clients.ssl.bundle=catalog

# One HTTP Service group
spring.http.serviceclient.catalog.ssl.bundle=catalog`

const SSRF_BEAN = `import org.springframework.boot.http.client.InetAddressFilter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration(proxyBeanMethods = false)
public class HttpClientFilterConfig {

    // Applied to every auto-configured HTTP client builder.
    @Bean
    InetAddressFilter httpClientInetAddressFilter() {
        return InetAddressFilter.externalAddresses();
    }
}`

const SSRF_OUTPUT = `builder: org.springframework.boot.http.client.FilteredHostException: Filtered host 'localhost'
service client: org.springframework.boot.http.client.FilteredHostException: Filtered host 'localhost'`

const CACHE_POM = `<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-cache</artifactId>
</dependency>
<dependency>
    <groupId>com.github.ben-manes.caffeine</groupId>
    <artifactId>caffeine</artifactId>
</dependency>`

const CACHE_CONFIG = `import org.springframework.cache.annotation.EnableCaching;
import org.springframework.context.annotation.Configuration;

// In its own class, not on the main class, so that slice tests do not need caching.
@Configuration(proxyBeanMethods = false)
@EnableCaching
public class CacheConfig {
}`

const CACHE_PROPS = `spring.cache.cache-names=books,books-by-author
spring.cache.caffeine.spec=maximumSize=500,expireAfterWrite=10m,recordStats`

const CACHE_SERVICE = `import java.util.List;
import java.util.concurrent.atomic.AtomicInteger;

import com.example.bookstore.Book;
import com.example.bookstore.BookRepository;

import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.CachePut;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;

@Service
public class BookLookup {

    private final BookRepository books;

    private final AtomicInteger databaseCalls = new AtomicInteger();

    public BookLookup(BookRepository books) {
        this.books = books;
    }

    // The key defaults to the method arguments: here, the id.
    @Cacheable("books")
    public BookInfo find(long id) {
        databaseCalls.incrementAndGet();
        Book book = books.findById(id).orElseThrow();
        return new BookInfo(book.getId(), book.getTitle(), book.getAuthor());
    }

    // SpEL controls the key; unless keeps empty results out of the cache.
    @Cacheable(cacheNames = "books-by-author", key = "#author.toLowerCase()", unless = "#result.isEmpty()")
    public List<String> titlesBy(String author) {
        databaseCalls.incrementAndGet();
        return books.findByAuthorIgnoreCase(author).stream().map(Book::getTitle).toList();
    }

    // Always runs the method, then stores the result.
    @CachePut(cacheNames = "books", key = "#result.id()")
    public BookInfo save(String title, String author) {
        Book saved = books.save(new Book(title, author));
        return new BookInfo(saved.getId(), saved.getTitle(), saved.getAuthor());
    }

    @CacheEvict(cacheNames = "books", key = "#id")
    public void delete(long id) {
        books.deleteById(id);
    }

    @CacheEvict(cacheNames = "books-by-author", allEntries = true)
    public void clearAuthors() {
    }

    // Self-invocation goes straight to the method and skips the cache.
    public BookInfo findThroughThis(long id) {
        return find(id);
    }

    public int databaseCalls() {
        return databaseCalls.get();
    }

    public record BookInfo(Long id, String title, String author) {
    }
}`

const CACHE_OUTPUT = `manager=org.springframework.cache.caffeine.CaffeineCacheManager caches=[books, books-by-author]
after save (CachePut) + 2 finds, db calls=0
db calls after evict=1
2 finds, db calls=1
2 self-invocations, db calls=2
key lowercased, db calls=1
unless empty, db calls=2`

const CACHE_METRIC = `$ curl -s 'localhost:8080/actuator/metrics/cache.gets?tag=cache:books&tag=result:hit'
{"availableTags":[{"tag":"cache.manager","values":["cacheManager"]},{"tag":"name","values":["books"]}],"description":"The number of times cache lookup methods have returned a cached (hit) or uncached (newly loaded or null) value (miss).","measurements":[{"statistic":"COUNT","value":3.0}],"name":"cache.gets"}`

const REDIS_CACHE = `import java.time.Duration;

import org.springframework.boot.cache.autoconfigure.RedisCacheManagerBuilderCustomizer;
import org.springframework.cache.annotation.EnableCaching;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.redis.cache.RedisCacheConfiguration;
import org.springframework.data.redis.serializer.RedisSerializationContext.SerializationPair;
import org.springframework.data.redis.serializer.RedisSerializer;

@Configuration(proxyBeanMethods = false)
@EnableCaching
public class RedisCacheConfig {

    // Store values as JSON instead of Java serialization.
    @Bean
    RedisCacheConfiguration redisCacheConfiguration() {
        return RedisCacheConfiguration.defaultCacheConfig()
                .entryTtl(Duration.ofMinutes(10))
                .disableCachingNullValues()
                .serializeValuesWith(SerializationPair.fromSerializer(RedisSerializer.json()));
    }

    // A different time to live for one cache.
    @Bean
    RedisCacheManagerBuilderCustomizer redisCacheCustomizer(RedisCacheConfiguration defaults) {
        return (builder) -> builder.withCacheConfiguration("books", defaults.entryTtl(Duration.ofHours(1)));
    }
}`

const REDIS_CACHE_PROPS = `spring.cache.redis.time-to-live=10m
spring.cache.redis.cache-null-values=false`

const NOOP_TEST = `import org.springframework.boot.cache.test.autoconfigure.AutoConfigureCache;
import org.springframework.boot.test.context.SpringBootTest;

@SpringBootTest
@AutoConfigureCache
class NoOpCacheTests {`

const VALID_SERVICE = `import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import org.springframework.stereotype.Service;
import org.springframework.validation.annotation.Validated;

@Service
@Validated
public class IsbnService {

    public String normalize(@Size(min = 10, max = 13) String isbn, @Min(1) int edition) {
        return isbn + "-" + edition;
    }

    // Return values can be constrained as well.
    public @NotBlank String lookupTitle(String isbn) {
        return "";
    }
}`

const VALID_OUTPUT = `param: jakarta.validation.ConstraintViolationException: normalize.edition: must be greater than or equal to 1, normalize.isbn: size must be between 10 and 13
return: jakarta.validation.ConstraintViolationException: lookupTitle.<return value>: must not be blank`

const VALID_CONTROLLER = `import jakarta.validation.constraints.Size;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class IsbnController {

    private final IsbnService isbns;

    public IsbnController(IsbnService isbns) {
        this.isbns = isbns;
    }

    // The constraint sits on the controller: Spring MVC answers 400.
    @GetMapping("/isbn/checked/{code}")
    public String checked(@PathVariable @Size(min = 10, max = 13) String code) {
        return code;
    }

    // The constraint sits on the service: the exception reaches the client as 500.
    @GetMapping("/isbn/unchecked/{code}")
    public String unchecked(@PathVariable String code) {
        return isbns.normalize(code, 1);
    }
}`

const VALID_HTTP = `/isbn/checked/123   -> 400 BAD_REQUEST {"detail":"Validation failure","instance":"/isbn/checked/123","status":400,"title":"Bad Request"}
/isbn/unchecked/123 -> 500 INTERNAL_SERVER_ERROR {"timestamp":"2026-11-04T10:41:41.980Z","status":500,"error":"Internal Server Error","path":"/isbn/unchecked/123"}`

const MAIL_POM = `<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-mail</artifactId>
</dependency>`

const MAIL_PROPS = `spring.mail.host=smtp.example.com
spring.mail.port=587
spring.mail.username=mailer
spring.mail.password=\${MAIL_PASSWORD}
spring.mail.properties[mail.smtp.auth]=true
spring.mail.properties[mail.smtp.starttls.enable]=true
spring.mail.properties[mail.smtp.connectiontimeout]=5000
spring.mail.properties[mail.smtp.timeout]=3000
spring.mail.properties[mail.smtp.writetimeout]=5000`

const MAIL_SERVICE = `import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;

import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

@Service
public class WelcomeMailer {

    private final JavaMailSender sender;

    public WelcomeMailer(JavaMailSender sender) {
        this.sender = sender;
    }

    public void sendText(String to) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom("help@example.com");
        message.setTo(to);
        message.setSubject("Welcome to the bookstore");
        message.setText("Your account is ready.");
        sender.send(message);
    }

    public void sendHtml(String to) throws MessagingException {
        MimeMessage message = sender.createMimeMessage();
        MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
        helper.setFrom("help@example.com");
        helper.setTo(to);
        helper.setSubject("Your receipt");
        helper.setText("Thanks for your order.", "<p>Thanks for your <b>order</b>.</p>");
        sender.send(message);
    }
}`

const MAIL_OUTPUT = `MAIL FROM:<help@example.com>
RCPT TO:<reader@example.com>
From: help@example.com
To: reader@example.com
Subject: Welcome to the bookstore
Content-Type: text/plain; charset=UTF-8`

const KAFKA_PROPS = `spring.kafka.bootstrap-servers=localhost:9092
spring.kafka.consumer.group-id=bookstore
spring.kafka.consumer.auto-offset-reset=earliest
spring.kafka.consumer.value-deserializer=org.springframework.kafka.support.serializer.JacksonJsonDeserializer
spring.kafka.consumer.properties[spring.json.trusted.packages]=com.example.bookstore.kafka
spring.kafka.producer.value-serializer=org.springframework.kafka.support.serializer.JacksonJsonSerializer
spring.kafka.producer.acks=all`

const KAFKA_TOPIC = `import org.apache.kafka.clients.admin.NewTopic;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.kafka.config.TopicBuilder;

@Configuration(proxyBeanMethods = false)
public class KafkaTopics {

    // Created on startup if it does not exist.
    @Bean
    NewTopic bookEvents() {
        return TopicBuilder.name("book-events").partitions(3).replicas(1).build();
    }
}`

const KAFKA_PRODUCER = `import java.util.concurrent.CompletableFuture;

import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.kafka.support.SendResult;
import org.springframework.stereotype.Component;

@Component
public class BookEventProducer {

    private final KafkaTemplate<String, BookAdded> kafka;

    public BookEventProducer(KafkaTemplate<String, BookAdded> kafka) {
        this.kafka = kafka;
    }

    // The key picks the partition: all events for one book stay in order.
    public CompletableFuture<SendResult<String, BookAdded>> publish(BookAdded event) {
        return kafka.send("book-events", String.valueOf(event.id()), event);
    }
}`

const KAFKA_CONSUMER = `import java.util.List;
import java.util.concurrent.CopyOnWriteArrayList;

import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

@Component
public class BookEventConsumer {

    private final List<BookAdded> received = new CopyOnWriteArrayList<>();

    @KafkaListener(topics = "book-events", groupId = "bookstore")
    public void onEvent(BookAdded event) {
        received.add(event);
    }

    public List<BookAdded> received() {
        return received;
    }
}`

const KAFKA_ERRORS = `import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.kafka.listener.CommonErrorHandler;
import org.springframework.kafka.listener.DeadLetterPublishingRecoverer;
import org.springframework.kafka.listener.DefaultErrorHandler;
import org.springframework.util.backoff.FixedBackOff;

@Configuration(proxyBeanMethods = false)
public class KafkaErrorConfig {

    // Retry twice, one second apart, then publish to book-events-dlt.
    @Bean
    CommonErrorHandler kafkaErrorHandler(KafkaTemplate<Object, Object> template) {
        return new DefaultErrorHandler(new DeadLetterPublishingRecoverer(template), new FixedBackOff(1000, 2));
    }
}`

const KAFKA_TEST = `@SpringBootTest
@EmbeddedKafka(partitions = 3, topics = "book-events", bootstrapServersProperty = "spring.kafka.bootstrap-servers")
class KafkaEmbeddedTests {`

const KAFKA_OUTPUT = `sent topic=book-events partition>=0=true
received=[BookAdded[id=1, title=Dune]]`

const RABBIT_PROPS = `spring.rabbitmq.host=localhost
spring.rabbitmq.port=5672
spring.rabbitmq.username=admin
spring.rabbitmq.password=\${RABBIT_PASSWORD}
spring.rabbitmq.listener.simple.retry.enabled=true
spring.rabbitmq.listener.simple.retry.max-retries=3
spring.rabbitmq.listener.simple.default-requeue-rejected=false`

const RABBIT_TOPOLOGY = `import org.springframework.amqp.core.Binding;
import org.springframework.amqp.core.BindingBuilder;
import org.springframework.amqp.core.Queue;
import org.springframework.amqp.core.QueueBuilder;
import org.springframework.amqp.core.TopicExchange;
import org.springframework.amqp.support.converter.JacksonJsonMessageConverter;
import org.springframework.amqp.support.converter.MessageConverter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration(proxyBeanMethods = false)
public class RabbitTopology {

    @Bean
    TopicExchange bookExchange() {
        return new TopicExchange("books");
    }

    // A rejected message goes to the dead-letter exchange instead of being lost.
    @Bean
    Queue bookAddedQueue() {
        return QueueBuilder.durable("book-added").deadLetterExchange("books.dlx").build();
    }

    @Bean
    Binding bookAddedBinding(Queue bookAddedQueue, TopicExchange bookExchange) {
        return BindingBuilder.bind(bookAddedQueue).to(bookExchange).with("book.added.#");
    }

    // Picked up automatically by RabbitTemplate and the listener container.
    @Bean
    MessageConverter jsonMessageConverter() {
        return new JacksonJsonMessageConverter();
    }
}`

const RABBIT_CODE = `import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.stereotype.Component;

@Component
public class BookMessageProducer {

    private final RabbitTemplate rabbit;

    public BookMessageProducer(RabbitTemplate rabbit) {
        this.rabbit = rabbit;
    }

    public void publish(BookMessage message) {
        rabbit.convertAndSend("books", "book.added.fiction", message);
    }
}

@Component
public class BookMessageConsumer {

    @RabbitListener(queues = "book-added")
    public void onMessage(BookMessage message) {
        System.out.println("received " + message.title());
    }
}`

const JMS_POM = `<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-artemis</artifactId>
</dependency>
<!-- Only for the embedded broker. Leave it out to connect to a real one. -->
<dependency>
    <groupId>org.apache.activemq</groupId>
    <artifactId>artemis-jakarta-server</artifactId>
</dependency>`

const JMS_PROPS = `spring.artemis.mode=embedded
spring.artemis.embedded.queues=book-events`

const JMS_NATIVE_PROPS = `spring.artemis.mode=native
spring.artemis.broker-url=tcp://broker.example.com:61616
spring.artemis.user=admin
spring.artemis.password=\${ARTEMIS_PASSWORD}`

const JMS_CODE = `import org.springframework.jms.core.JmsClient;
import org.springframework.stereotype.Component;

@Component
public class BookEventPublisher {

    private final JmsClient jms;

    public BookEventPublisher(JmsClient jms) {
        this.jms = jms;
    }

    public void bookAdded(String title) {
        jms.destination("book-events").send(title);
    }
}`

const JMS_LISTENER = `import java.util.List;
import java.util.concurrent.CopyOnWriteArrayList;

import org.springframework.jms.annotation.JmsListener;
import org.springframework.stereotype.Component;

@Component
public class BookEventListener {

    private final List<String> received = new CopyOnWriteArrayList<>();

    @JmsListener(destination = "book-events")
    public void onBookAdded(String title) {
        received.add(title);
    }

    public List<String> received() {
        return received;
    }
}`

const JMS_OUTPUT = `received=[Dune]
factory=org.springframework.jms.connection.CachingConnectionFactory`

const PULSAR_PROPS = `spring.pulsar.client.service-url=pulsar://localhost:6650
spring.pulsar.admin.service-url=http://localhost:8080`

const PULSAR_CODE = `import org.apache.pulsar.client.api.SubscriptionType;

import org.springframework.pulsar.annotation.PulsarListener;
import org.springframework.pulsar.core.PulsarTemplate;
import org.springframework.stereotype.Component;

@Component
public class BookPulsarProducer {

    private final PulsarTemplate<String> pulsar;

    public BookPulsarProducer(PulsarTemplate<String> pulsar) {
        this.pulsar = pulsar;
    }

    public void publish(String title) {
        pulsar.send("book-events", title);
    }
}

@Component
public class BookPulsarConsumer {

    @PulsarListener(topics = "book-events", subscriptionName = "bookstore", subscriptionType = SubscriptionType.Shared)
    public void onMessage(String title) {
        System.out.println("received " + title);
    }
}`

const PULSAR_TOPIC = `import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.pulsar.core.PulsarTopic;
import org.springframework.pulsar.core.PulsarTopicBuilder;

@Configuration(proxyBeanMethods = false)
public class PulsarConfig {

    @Bean
    PulsarTopic bookTopic() {
        return new PulsarTopicBuilder().name("book-events").numberOfPartitions(3).build();
    }
}`

const SI_CONFIG = `import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.integration.dsl.IntegrationFlow;

@Configuration(proxyBeanMethods = false)
public class TitleFlowConfig {

    // Input channel name: <bean name>.input
    @Bean
    IntegrationFlow titles() {
        return (flow) -> flow
                .filter(String.class, (title) -> !title.isBlank())
                .transform(String.class, String::strip)
                .transform(String.class, String::toUpperCase);
    }
}`

const SI_GATEWAY = `import org.springframework.integration.annotation.MessagingGateway;

// Spring generates the implementation; calling it puts a message on the channel.
@MessagingGateway(defaultRequestChannel = "titles.input", defaultReplyTimeout = "2000")
public interface TitleGateway {

    String normalize(String title);
}`

const SI_OUTPUT = `gateway.normalize("  dune ") -> DUNE
gateway.normalize("   ")     -> null`

const RSOCKET_PROPS = `spring.rsocket.server.port=9898`

const RSOCKET_SERVER = `import java.time.Duration;

import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

import org.springframework.messaging.handler.annotation.DestinationVariable;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.stereotype.Controller;

@Controller
public class PriceController {

    // Request-response: one request, one reply.
    @MessageMapping("price.{isbn}")
    public Mono<Price> price(@DestinationVariable String isbn) {
        return Mono.just(new Price(isbn, 1299));
    }

    // Request-stream: one request, many replies over the same connection.
    @MessageMapping("price-feed")
    public Flux<Price> feed(String isbn) {
        return Flux.interval(Duration.ofMillis(50))
                .take(3)
                .map((tick) -> new Price(isbn, 1299 + tick.intValue()));
    }

    public record Price(String isbn, int cents) {
    }
}`

const RSOCKET_CLIENT = `import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.messaging.rsocket.RSocketRequester;
import org.springframework.stereotype.Service;

@Service
public class PriceClient {

    private final RSocketRequester requester;

    public PriceClient(RSocketRequester.Builder builder, @Value("\${spring.rsocket.server.port}") int port) {
        this.requester = builder.tcp("localhost", port);
    }

    public Mono<PriceController.Price> price(String isbn) {
        return requester.route("price.{isbn}", isbn).retrieveMono(PriceController.Price.class);
    }

    public Flux<PriceController.Price> feed(String isbn) {
        return requester.route("price-feed").data(isbn).retrieveFlux(PriceController.Price.class);
    }
}`

const RSOCKET_OUTPUT = `price=Price[isbn=9780441013593, cents=1299]
feed=[Price[isbn=9780441013593, cents=1299], Price[isbn=9780441013593, cents=1300], Price[isbn=9780441013593, cents=1301]]`

const WS_HANDLER = `import java.io.IOException;

import org.springframework.stereotype.Component;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;
import org.springframework.web.socket.handler.TextWebSocketHandler;

@Component
public class EchoHandler extends TextWebSocketHandler {

    @Override
    protected void handleTextMessage(WebSocketSession session, TextMessage message) throws IOException {
        session.sendMessage(new TextMessage("echo: " + message.getPayload()));
    }
}`

const WS_CONFIG = `import org.springframework.context.annotation.Configuration;
import org.springframework.web.socket.config.annotation.EnableWebSocket;
import org.springframework.web.socket.config.annotation.WebSocketConfigurer;
import org.springframework.web.socket.config.annotation.WebSocketHandlerRegistry;

@Configuration(proxyBeanMethods = false)
@EnableWebSocket
public class EchoSocketConfig implements WebSocketConfigurer {

    private final EchoHandler handler;

    public EchoSocketConfig(EchoHandler handler) {
        this.handler = handler;
    }

    @Override
    public void registerWebSocketHandlers(WebSocketHandlerRegistry registry) {
        registry.addHandler(handler, "/ws/echo").setAllowedOrigins("https://shop.example.com");
    }
}`

const WS_OUTPUT = `echo=echo: hello
bad origin: java.util.concurrent.ExecutionException: jakarta.websocket.DeploymentException: The HTTP response from the server [403] did not permit the HTTP upgrade to WebSocket`

const STOMP_CONFIG = `import org.springframework.context.annotation.Configuration;
import org.springframework.messaging.simp.config.MessageBrokerRegistry;
import org.springframework.web.socket.config.annotation.EnableWebSocketMessageBroker;
import org.springframework.web.socket.config.annotation.StompEndpointRegistry;
import org.springframework.web.socket.config.annotation.WebSocketMessageBrokerConfigurer;

@Configuration(proxyBeanMethods = false)
@EnableWebSocketMessageBroker
public class StompConfig implements WebSocketMessageBrokerConfigurer {

    @Override
    public void registerStompEndpoints(StompEndpointRegistry registry) {
        registry.addEndpoint("/ws/stomp");
    }

    @Override
    public void configureMessageBroker(MessageBrokerRegistry registry) {
        // Clients subscribe under /topic and send to /app. The broker is in memory.
        registry.enableSimpleBroker("/topic");
        registry.setApplicationDestinationPrefixes("/app");
    }
}`

const STOMP_CONTROLLER = `import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.SendTo;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;

@Controller
public class StockController {

    private final SimpMessagingTemplate messaging;

    public StockController(SimpMessagingTemplate messaging) {
        this.messaging = messaging;
    }

    // A client sends to /app/stock; every subscriber of /topic/stock gets the reply.
    @MessageMapping("/stock")
    @SendTo("/topic/stock")
    public String stock(String title) {
        return title + " is in stock";
    }

    // Any bean can push to subscribers.
    public void announce(String title) {
        messaging.convertAndSend("/topic/stock", title + " just arrived");
    }
}`

const STOMP_OUTPUT = `reply=Dune is in stock
push=Emma just arrived`

const BATCH_POM = `<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-batch-jdbc</artifactId>
</dependency>`

const BATCH_CONFIG = `import java.util.List;

import javax.sql.DataSource;

import org.springframework.batch.core.job.Job;
import org.springframework.batch.core.job.builder.JobBuilder;
import org.springframework.batch.core.repository.JobRepository;
import org.springframework.batch.core.step.Step;
import org.springframework.batch.core.step.builder.StepBuilder;
import org.springframework.batch.infrastructure.item.ItemProcessor;
import org.springframework.batch.infrastructure.item.ItemReader;
import org.springframework.batch.infrastructure.item.ItemWriter;
import org.springframework.batch.infrastructure.item.database.builder.JdbcBatchItemWriterBuilder;
import org.springframework.batch.infrastructure.item.support.ListItemReader;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.transaction.PlatformTransactionManager;

@Configuration(proxyBeanMethods = false)
public class ImportJobConfig {

    public record Line(String title, String author) {
    }

    @Bean
    ItemReader<Line> lineReader() {
        return new ListItemReader<>(List.of(
                new Line("dune", "Frank Herbert"),
                new Line("emma", "Jane Austen"),
                new Line("", "skipped: no title"),
                new Line("neuromancer", "William Gibson")));
    }

    // Returning null filters an item out.
    @Bean
    ItemProcessor<Line, Line> lineProcessor() {
        return (line) -> line.title().isBlank() ? null : new Line(line.title().toUpperCase(), line.author());
    }

    @Bean
    ItemWriter<Line> lineWriter(DataSource dataSource) {
        return new JdbcBatchItemWriterBuilder<Line>()
                .dataSource(dataSource)
                .sql("insert into book (title, author) values (:title, :author)")
                .beanMapped()
                .build();
    }

    @Bean
    Step importStep(JobRepository jobs, PlatformTransactionManager tx, ItemReader<Line> reader,
            ItemProcessor<Line, Line> processor, ItemWriter<Line> writer) {
        // Each chunk of 2 items is one transaction.
        return new StepBuilder("importStep", jobs)
                .<Line, Line>chunk(2)
                .transactionManager(tx)
                .reader(reader)
                .processor(processor)
                .writer(writer)
                .build();
    }

    @Bean
    Job importBooks(JobRepository jobs, Step importStep) {
        return new JobBuilder("importBooks", jobs).start(importStep).build();
    }
}`

const BATCH_LOG = `Job: [SimpleJob: [name=importBooks]] launched with the following parameters: [{}]
Executing step: [importStep]
Step: [importStep] executed in 11ms
Job: [SimpleJob: [name=importBooks]] completed with the following parameters: [{}] and the following status: [COMPLETED] in 23ms`

const BATCH_RESULT = `books=[DUNE, EMMA, NEUROMANCER]
step={STEP_NAME=importStep, STATUS=COMPLETED, READ_COUNT=4, FILTER_COUNT=1, WRITE_COUNT=3, COMMIT_COUNT=2}
tables=[BATCH_JOB_EXECUTION, BATCH_JOB_EXECUTION_CONTEXT, BATCH_JOB_EXECUTION_PARAMS, BATCH_JOB_INSTANCE, BATCH_STEP_EXECUTION, BATCH_STEP_EXECUTION_CONTEXT, BOOK]`

const BATCH_ARGS = `java -jar bookstore.jar --server.port=7070 runDate=2026-11-04`

const QUARTZ_JOB = `import org.quartz.JobExecutionContext;

import org.springframework.scheduling.quartz.QuartzJobBean;

public class ReminderJob extends QuartzJobBean {

    private final RestockService restock;

    private String audience;

    // Spring beans arrive through the constructor.
    public ReminderJob(RestockService restock) {
        this.restock = restock;
    }

    // A setter whose name matches a job data key receives that value.
    public void setAudience(String audience) {
        this.audience = audience;
    }

    @Override
    protected void executeInternal(JobExecutionContext context) {
        restock.remind(audience, context.getFireTime());
    }
}`

const QUARTZ_SCHEDULE = `import org.quartz.CronScheduleBuilder;
import org.quartz.JobBuilder;
import org.quartz.JobDetail;
import org.quartz.SimpleScheduleBuilder;
import org.quartz.Trigger;
import org.quartz.TriggerBuilder;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration(proxyBeanMethods = false)
public class ReminderSchedule {

    @Bean
    JobDetail reminderJob() {
        return JobBuilder.newJob(ReminderJob.class)
                .withIdentity("reminder")
                .usingJobData("audience", "buyers")
                .storeDurably()
                .build();
    }

    @Bean
    Trigger everySecond(JobDetail reminderJob) {
        return TriggerBuilder.newTrigger()
                .forJob(reminderJob)
                .withIdentity("every-second")
                .withSchedule(SimpleScheduleBuilder.repeatSecondlyForever())
                .build();
    }

    // 09:00 on weekdays, in the server's time zone unless you set one.
    @Bean
    Trigger weekdayMornings(JobDetail reminderJob) {
        return TriggerBuilder.newTrigger()
                .forJob(reminderJob)
                .withIdentity("weekday-mornings")
                .withSchedule(CronScheduleBuilder.cronSchedule("0 0 9 ? * MON-FRI"))
                .build();
    }
}`

const QUARTZ_NPE = `java.lang.NullPointerException: Cannot invoke "com.example.bookstore.quartz.RestockService.remind(String, java.util.Date)" because "this.restock" is null`

const QUARTZ_JDBC_PROPS = `spring.quartz.job-store-type=jdbc
spring.quartz.jdbc.initialize-schema=never`

const GRPC_PLUGIN = `<plugin>
    <groupId>io.github.ascopes</groupId>
    <artifactId>protobuf-maven-plugin</artifactId>
</plugin>`

const GRPC_POM = `<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-grpc-server</artifactId>
</dependency>
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-grpc-client</artifactId>
</dependency>
<!-- Optional: reflection and the standard health service. -->
<dependency>
    <groupId>io.grpc</groupId>
    <artifactId>grpc-services</artifactId>
</dependency>`

const GRPC_PROTO = `// src/main/proto/catalog.proto
syntax = "proto3";

option java_package = "com.example.bookstore.proto";
option java_multiple_files = true;

service Catalog {
    rpc FindBook (FindBookRequest) returns (BookReply) {}
}

message FindBookRequest {
    int64 id = 1;
}

message BookReply {
    int64 id = 1;
    string title = 2;
    string author = 3;
}`

const GRPC_SERVER = `import com.example.bookstore.proto.BookReply;
import com.example.bookstore.proto.CatalogGrpc;
import com.example.bookstore.proto.FindBookRequest;
import io.grpc.Status;
import io.grpc.stub.StreamObserver;

import org.springframework.grpc.server.service.GrpcService;

@GrpcService
public class CatalogGrpcService extends CatalogGrpc.CatalogImplBase {

    @Override
    public void findBook(FindBookRequest request, StreamObserver<BookReply> responses) {
        if (request.getId() != 1) {
            responses.onError(Status.NOT_FOUND.withDescription("No book " + request.getId()).asRuntimeException());
            return;
        }
        responses.onNext(BookReply.newBuilder().setId(1).setTitle("Dune").setAuthor("Frank Herbert").build());
        responses.onCompleted();
    }
}`

const GRPC_CLIENT = `import com.example.bookstore.proto.CatalogGrpc;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.grpc.client.ImportGrpcClients;

@SpringBootApplication
@ImportGrpcClients(target = "catalog", types = CatalogGrpc.CatalogBlockingStub.class)
public class BookstoreApplication {

	public static void main(String[] args) {
		SpringApplication.run(BookstoreApplication.class, args);
	}

}`

const GRPC_PROPS = `spring.grpc.server.port=9090
spring.grpc.client.channel.catalog.target=static://localhost:9090`

const GRPC_OUTPUT = `reply=Dune / Frank Herbert
missing: io.grpc.StatusRuntimeException: NOT_FOUND: No book 9`

const WS_SOAP_PROPS = `spring.webservices.path=/services
spring.webservices.wsdl-locations=classpath:/wsdl`

const SOAP_ENDPOINT = `import org.w3c.dom.Document;
import org.w3c.dom.Element;

import org.springframework.ws.server.endpoint.annotation.Endpoint;
import org.springframework.ws.server.endpoint.annotation.PayloadRoot;
import org.springframework.ws.server.endpoint.annotation.RequestPayload;
import org.springframework.ws.server.endpoint.annotation.ResponsePayload;

@Endpoint
public class TitleEndpoint {

    private static final String NAMESPACE = "https://example.com/titles";

    // Routed by the namespace and local name of the SOAP body's root element.
    @PayloadRoot(namespace = NAMESPACE, localPart = "titleRequest")
    @ResponsePayload
    public Element title(@RequestPayload Element request) throws Exception {
        String isbn = request.getElementsByTagNameNS(NAMESPACE, "isbn").item(0).getTextContent();
        Document document = request.getOwnerDocument();
        Element response = document.createElementNS(NAMESPACE, "titleResponse");
        response.setTextContent("Title for " + isbn);
        return response;
    }
}`

const SOAP_OUTPUT = `<SOAP-ENV:Envelope xmlns:SOAP-ENV="http://schemas.xmlsoap.org/soap/envelope/"><SOAP-ENV:Header/><SOAP-ENV:Body><titleResponse xmlns="https://example.com/titles">Title for 978</titleResponse></SOAP-ENV:Body></SOAP-ENV:Envelope>`

const SOAP_CLIENT = `import java.io.StringReader;
import java.io.StringWriter;
import java.time.Duration;

import javax.xml.transform.stream.StreamResult;
import javax.xml.transform.stream.StreamSource;

import org.springframework.boot.http.client.HttpClientSettings;
import org.springframework.boot.webservices.client.WebServiceMessageSenderFactory;
import org.springframework.boot.webservices.client.WebServiceTemplateBuilder;
import org.springframework.stereotype.Service;
import org.springframework.ws.client.core.WebServiceTemplate;

@Service
public class TitleSoapClient {

    private final WebServiceTemplate template;

    public TitleSoapClient(WebServiceTemplateBuilder builder) {
        HttpClientSettings settings = HttpClientSettings.defaults()
                .withConnectTimeout(Duration.ofSeconds(2))
                .withReadTimeout(Duration.ofSeconds(2));
        this.template = builder.httpMessageSenderFactory(WebServiceMessageSenderFactory.http(settings)).build();
    }

    public String call(String url, String isbn) {
        String body = "<titleRequest xmlns=\\"https://example.com/titles\\"><isbn>" + isbn + "</isbn></titleRequest>";
        StringWriter out = new StringWriter();
        template.sendSourceAndReceiveToResult(url, new StreamSource(new StringReader(body)), new StreamResult(out));
        return out.toString();
    }
}`

const BOOT_DOCS = 'https://docs.spring.io/spring-boot'

const references = [
  { href: `${BOOT_DOCS}/reference/io/rest-client.html`, en: 'Calling REST services', km: 'ការហៅ REST services' },
  { href: `${BOOT_DOCS}/reference/io/caching.html`, en: 'Caching', km: 'Caching' },
  { href: `${BOOT_DOCS}/reference/io/validation.html`, en: 'Validation', km: 'Validation' },
  { href: `${BOOT_DOCS}/reference/io/email.html`, en: 'Sending email', km: 'ការផ្ញើ email' },
  { href: `${BOOT_DOCS}/reference/io/spring-batch.html`, en: 'Spring Batch', km: 'Spring Batch' },
  { href: `${BOOT_DOCS}/how-to/batch.html`, en: 'How-to: batch applications', km: 'How-to៖ កម្មវិធី batch' },
  { href: `${BOOT_DOCS}/reference/io/quartz.html`, en: 'Quartz scheduler', km: 'Quartz scheduler' },
  { href: `${BOOT_DOCS}/reference/io/grpc.html`, en: 'gRPC', km: 'gRPC' },
  { href: `${BOOT_DOCS}/reference/io/webservices.html`, en: 'Web services', km: 'Web services' },
  { href: `${BOOT_DOCS}/reference/io/jta.html`, en: 'Distributed transactions with JTA', km: 'Distributed transactions ជាមួយ JTA' },
  { href: `${BOOT_DOCS}/reference/messaging/kafka.html`, en: 'Apache Kafka', km: 'Apache Kafka' },
  { href: `${BOOT_DOCS}/reference/messaging/amqp.html`, en: 'AMQP and RabbitMQ', km: 'AMQP និង RabbitMQ' },
  { href: `${BOOT_DOCS}/reference/messaging/jms.html`, en: 'JMS', km: 'JMS' },
  { href: `${BOOT_DOCS}/reference/messaging/pulsar.html`, en: 'Apache Pulsar', km: 'Apache Pulsar' },
  { href: `${BOOT_DOCS}/reference/messaging/spring-integration.html`, en: 'Spring Integration', km: 'Spring Integration' },
  { href: `${BOOT_DOCS}/reference/messaging/rsocket.html`, en: 'RSocket', km: 'RSocket' },
  { href: `${BOOT_DOCS}/reference/messaging/websockets.html`, en: 'WebSockets', km: 'WebSockets' },
  { href: `${BOOT_DOCS}/reference/features/ssl.html`, en: 'SSL bundles', km: 'SSL bundles' },
  { href: 'https://docs.spring.io/spring-framework/reference/integration/rest-clients.html', en: 'Spring Framework: REST clients', km: 'Spring Framework៖ REST clients' },
  { href: 'https://docs.spring.io/spring-framework/reference/integration/cache.html', en: 'Spring Framework: cache abstraction', km: 'Spring Framework៖ cache abstraction' },
  { href: 'https://docs.spring.io/spring-framework/reference/web/websocket.html', en: 'Spring Framework: WebSockets', km: 'Spring Framework៖ WebSockets' },
  { href: 'https://docs.spring.io/spring-kafka/reference/', en: 'Spring for Apache Kafka', km: 'Spring for Apache Kafka' },
  { href: 'https://docs.spring.io/spring-amqp/reference/', en: 'Spring AMQP', km: 'Spring AMQP' },
  { href: 'https://docs.spring.io/spring-pulsar/reference/', en: 'Spring for Apache Pulsar', km: 'Spring for Apache Pulsar' },
  { href: 'https://docs.spring.io/spring-integration/reference/', en: 'Spring Integration reference', km: 'Reference របស់ Spring Integration' },
  { href: 'https://docs.spring.io/spring-batch/reference/', en: 'Spring Batch reference', km: 'Reference របស់ Spring Batch' },
  { href: 'https://docs.spring.io/spring-grpc/reference/', en: 'Spring gRPC reference', km: 'Reference របស់ Spring gRPC' },
  { href: 'https://www.quartz-scheduler.org/documentation/', en: 'Quartz documentation', km: 'ឯកសារ Quartz' },
  { href: 'https://github.com/ben-manes/caffeine/wiki', en: 'Caffeine wiki', km: 'Wiki របស់ Caffeine' },
  { href: 'https://owasp.org/www-community/attacks/Server_Side_Request_Forgery', en: 'OWASP: server-side request forgery', km: 'OWASP៖ server-side request forgery' },
]

export const integrationDoc: Doc = {
  id: 'doc-spring-boot-integration',
  slug: 'spring-boot-integration',
  title: {
    en: 'HTTP Clients, Caching and Messaging',
    km: 'HTTP Clients, Caching និង Messaging',
  },
  categoryId: 'spring-boot',
  body: {
    en: (
      <>
        <p className="doc__lede">
          This page covers how the bookstore talks to the outside world: calling
          other HTTP services, caching results, validating method calls, sending
          email, exchanging messages through Kafka, RabbitMQ, JMS and Pulsar, and
          running batch jobs, scheduled jobs, gRPC and SOAP. For each one it gives
          the starter, the key properties, working code and when to choose it. Each
          section says whether its code was executed. Kafka ran against an embedded
          broker and JMS against embedded Artemis. RabbitMQ, Pulsar and Redis were
          compiled only, because no servers were available.
        </p>

        <div className="doc__note">
          Every outbound call needs a timeout. Boot sets no default for HTTP clients,
          so a slow partner can hold your request threads until the service stops
          responding. Set{' '}
          <code>spring.http.clients.connect-timeout</code> and{' '}
          <code>spring.http.clients.read-timeout</code> before you ship the first call.
        </div>

        <h2>1. Which HTTP client to use</h2>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Client</th>
                <th>Starter</th>
                <th>Choose it when</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>HTTP Service client</td>
                <td><code>spring-boot-starter-restclient</code></td>
                <td>You call a service with several endpoints. An annotated interface is the contract, and URLs and timeouts come from properties. The best default.</td>
              </tr>
              <tr>
                <td><code>RestClient</code></td>
                <td><code>spring-boot-starter-restclient</code></td>
                <td>You want direct control of one call in ordinary blocking code, such as custom error handling.</td>
              </tr>
              <tr>
                <td><code>WebClient</code></td>
                <td><code>spring-boot-starter-webclient</code></td>
                <td>You are on WebFlux, or you need many concurrent calls or streaming.</td>
              </tr>
              <tr>
                <td><code>RestTemplate</code></td>
                <td><code>spring-boot-starter-restclient</code></td>
                <td>Existing code only. Boot provides a <code>RestTemplateBuilder</code> but no <code>RestTemplate</code> bean. Use <code>RestClient</code> in new code.</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2>2. RestClient</h2>
        <pre>
          <code>{REST_POM}</code>
        </pre>
        <p>
          Boot provides a prototype <code>RestClient.Builder</code>, so each injection
          point gets its own copy, configured with Boot&rsquo;s message converters and
          HTTP client. Inject the builder rather than calling{' '}
          <code>RestClient.create()</code>, which skips all of that. This service calls
          the sample&rsquo;s <code>/books</code> API, and the same code ran end to end:
        </p>
        <pre>
          <code>{REST_SERVICE}</code>
        </pre>
        <pre>
          <code>{REST_OUTPUT}</code>
        </pre>
        <h3>What failures look like</h3>
        <p>
          <code>retrieve()</code> throws on any 4xx or 5xx. These are the real
          exceptions from each failure:
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Situation</th>
                <th>Exception</th>
                <th>Real message</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>404</td>
                <td><code>HttpClientErrorException.NotFound</code></td>
                <td>404 Not Found: &quot;&#123;&quot;instance&quot;:&quot;/books/9999&quot;,&quot;status&quot;:404,&quot;title&quot;:&quot;Not Found&quot;&#125;&quot;</td>
              </tr>
              <tr>
                <td>400</td>
                <td><code>HttpClientErrorException.BadRequest</code></td>
                <td>400 Bad Request: &quot;&#123;&quot;detail&quot;:&quot;Invalid request content.&quot;,...&#125;&quot;</td>
              </tr>
              <tr>
                <td>503</td>
                <td><code>HttpServerErrorException.ServiceUnavailable</code></td>
                <td>503 Service Unavailable: &quot;status 503&quot;</td>
              </tr>
              <tr>
                <td>Connection refused</td>
                <td><code>ResourceAccessException</code></td>
                <td>I/O error on GET request for &quot;http://localhost:8081/x&quot;: null</td>
              </tr>
              <tr>
                <td>Read timeout</td>
                <td><code>ResourceAccessException</code></td>
                <td>I/O error on GET request for &quot;...&quot;: Request cancelled</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          The last two carry little text, and the wording after the colon changes with
          the underlying client: the same timeout also appeared as{' '}
          <code>: get</code>. Handle these by exception type and log the cause, and do
          not match on the message. Decide per call which errors are expected:{' '}
          <code>find</code> above turns 404 into an empty result, and{' '}
          <code>getOrThrow</code> turns it into a domain exception with{' '}
          <code>onStatus</code>. Do not retry a <code>POST</code> automatically unless
          the receiver can safely see it twice.
        </p>
        <h3>Three levels of customization</h3>
        <ul>
          <li>
            <strong>One client:</strong> call methods on the injected builder. Builders
            are stateful, so use <code>builder.clone()</code> to create two different
            clients from one.
          </li>
          <li>
            <strong>All clients:</strong> declare a <code>RestClientCustomizer</code> bean.
          </li>
          <li>
            <strong>No Boot defaults:</strong> <code>RestClient.create()</code>. No
            customizer or auto-configuration applies.
          </li>
        </ul>

        <h2>3. HTTP Service clients</h2>
        <p>
          Declare the remote API as a Java interface, and Spring generates the
          implementation. The sample&rsquo;s <code>CatalogClient</code> is the smallest
          form of this. A fuller one:
        </p>
        <pre>
          <code>{SVC_INTERFACE}</code>
        </pre>
        <p>
          Register interfaces with <code>@ImportHttpServices</code> on the main class. A{' '}
          <strong>group</strong> is a set of interfaces that share one client
          configuration, normally one per remote system. It can list{' '}
          <code>types</code> or scan <code>basePackages</code>, and it can be repeated
          for several groups. Without a group name, the group is called{' '}
          <code>default</code>.
        </p>
        <pre>
          <code>{SVC_IMPORT}</code>
        </pre>
        <p>The group name links the interfaces to their properties:</p>
        <pre>
          <code>{SVC_PROPS}</code>
        </pre>
        <p>
          Under <code>{'spring.http.serviceclient.<group>'}</code> you can set{' '}
          <code>base-url</code>, <code>default-header.*</code>, <code>connect-timeout</code>,{' '}
          <code>read-timeout</code>, <code>redirects</code>, <code>cookie-handling</code>,{' '}
          <code>ssl.bundle</code> and <code>apiversion.*</code>. A group setting overrides the
          global <code>spring.http.clients.*</code> one. For anything properties cannot
          express, such as authorization headers, declare a configurer:
        </p>
        <pre>
          <code>{SVC_CONFIGURER}</code>
        </pre>
        <p>A run against the bookstore, with a 2-second endpoint and the 500 ms timeout above:</p>
        <pre>
          <code>{SVC_OUTPUT}</code>
        </pre>
        <p>
          Errors are the same exceptions <code>RestClient</code> throws. Inject the
          interface like any bean. If you need a <code>WebClient</code>-backed group, use{' '}
          <code>WebClientHttpServiceGroupConfigurer</code> instead.
        </p>

        <h2>4. WebClient</h2>
        <pre>
          <code>{WEBCLIENT_POM}</code>
        </pre>
        <p>
          <code>WebClient</code> is the non-blocking client, returning <code>Mono</code> and{' '}
          <code>Flux</code>. Nothing is sent until something subscribes. Boot provides a
          prototype <code>WebClient.Builder</code>:
        </p>
        <pre>
          <code>{WEBCLIENT_SERVICE}</code>
        </pre>
        <p>Run in a Spring MVC application, blocking on the result in a test:</p>
        <pre>
          <code>{WEBCLIENT_OUTPUT}</code>
        </pre>
        <p>
          Do not call <code>.block()</code> in a WebFlux request thread, because it stalls
          the event loop. In a Spring MVC application that does not need concurrency,{' '}
          <code>RestClient</code> is simpler. A read timeout appeared here as{' '}
          <code>WebClientRequestException</code> with a null message.
        </p>

        <h2>5. Global settings: spring.http.clients</h2>
        <p>These properties apply to every auto-configured client, of any kind:</p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Property</th>
                <th>Effect</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>spring.http.clients.connect-timeout</code></td>
                <td>Limit on opening the connection.</td>
              </tr>
              <tr>
                <td><code>spring.http.clients.read-timeout</code></td>
                <td>Limit on waiting for data.</td>
              </tr>
              <tr>
                <td><code>spring.http.clients.redirects</code></td>
                <td><code>follow</code> or <code>dont-follow</code>.</td>
              </tr>
              <tr>
                <td><code>spring.http.clients.cookie-handling</code></td>
                <td><code>enable</code>, <code>enable-when-possible</code> or <code>disable</code>. Unset means the library&rsquo;s own behaviour, which differs between libraries.</td>
              </tr>
              <tr>
                <td><code>spring.http.clients.ssl.bundle</code></td>
                <td>The SSL bundle for all clients.</td>
              </tr>
              <tr>
                <td><code>spring.http.clients.imperative.factory</code></td>
                <td>Forces the library for <code>RestClient</code> and <code>RestTemplate</code>.</td>
              </tr>
              <tr>
                <td><code>spring.http.clients.reactive.connector</code></td>
                <td>Forces the library for <code>WebClient</code>.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>A run with these values, against an endpoint that takes 2 seconds and one that redirects:</p>
        <pre>
          <code>{CLIENT_GLOBAL_PROPS}</code>
        </pre>
        <pre>
          <code>{CLIENT_GLOBAL_OUTPUT}</code>
        </pre>
        <p>
          <strong>Boot picks the library from your classpath</strong>, and adding an
          unrelated starter can change it. For <code>RestClient</code> the order is Apache
          HttpClient, Jetty, Reactor Netty, the JDK client, then the simple JDK client. The
          bookstore used <code>JdkClientHttpRequestFactory</code>. Adding{' '}
          <code>spring-boot-starter-webclient</code> brought in Reactor Netty, and the same{' '}
          <code>RestClient</code> switched to <code>ReactorClientHttpRequestFactory</code>{' '}
          with no code change. Set <code>spring.http.clients.imperative.factory</code> if you
          need a specific one. For <code>WebClient</code> the order is Reactor Netty, Jetty,
          Apache HttpClient, then JDK.
        </p>

        <h2>6. SSL bundles for clients</h2>
        <p>
          To call a server whose certificate your JVM does not trust, such as one signed by
          a private CA, define an <strong>SSL bundle</strong>: a named set of trust material
          and keys. See <Link to="/docs/spring-boot-core-features">Core Features</Link> for
          bundles in depth. Here a bundle holds the server&rsquo;s certificate, and an
          injected <code>RestClientSsl</code> applies it:
        </p>
        <pre>
          <code>{SSL_PROPS}</code>
        </pre>
        <pre>
          <code>{SSL_SERVICE}</code>
        </pre>
        <p>Against a real HTTPS port with a self-signed certificate, with and without the bundle:</p>
        <pre>
          <code>{SSL_OUTPUT}</code>
        </pre>
        <p>
          <code>WebClient</code> has the same thing as <code>WebClientSsl</code>. Both of these
          property forms also worked, and need no code:
        </p>
        <pre>
          <code>{SSL_GLOBAL_PROPS}</code>
        </pre>
        <p>
          To apply a bundle and other settings together in code, build{' '}
          <code>HttpClientSettings.ofSslBundle(...)</code> and pass it to{' '}
          <code>ClientHttpRequestFactoryBuilder.detect().build(settings)</code>. Never fix a{' '}
          <code>PKIX path building failed</code> error by trusting every certificate.
        </p>

        <h2>7. SSRF protection with InetAddressFilter</h2>
        <p>
          <strong>Server-side request forgery (SSRF)</strong> is an attack where a user makes
          your server call an address they choose, such as an internal admin page or a cloud
          metadata service. It matters whenever a URL comes from user input: webhooks,
          &ldquo;import from URL&rdquo; features, or image fetchers. An{' '}
          <code>InetAddressFilter</code> restricts which IP addresses a client may reach, after
          DNS resolution. Declared as a bean, it applies to all auto-configured client builders:
        </p>
        <pre>
          <code>{SSRF_BEAN}</code>
        </pre>
        <p>Both a <code>RestClient</code> and an HTTP Service client were refused when calling localhost:</p>
        <pre>
          <code>{SSRF_OUTPUT}</code>
        </pre>
        <p>
          This exception is thrown directly, not wrapped in{' '}
          <code>ResourceAccessException</code>, so catch it separately. The filter gave these
          answers for <code>InetAddressFilter.externalAddresses()</code>:
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Address</th>
                <th>What it is</th>
                <th>Allowed</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>8.8.8.8</code></td>
                <td>Public</td>
                <td>Yes</td>
              </tr>
              <tr>
                <td><code>127.0.0.1</code></td>
                <td>Loopback</td>
                <td>No</td>
              </tr>
              <tr>
                <td><code>10.0.0.1</code>, <code>192.168.1.1</code></td>
                <td>Private network</td>
                <td>No</td>
              </tr>
              <tr>
                <td><code>169.254.169.254</code></td>
                <td>Link-local, the cloud metadata address</td>
                <td>No</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          Other factory methods include <code>InetAddressFilter.of(...)</code> with CIDR ranges,{' '}
          <code>internalAddresses()</code> and <code>routable()</code>, and filters combine with{' '}
          <code>and</code>, <code>or</code> and <code>andNot</code>. A bean applies to every
          client, including calls to your own internal services, so apply it per client through{' '}
          <code>HttpClientSettings.defaults().withInetAddressFilter(filter)</code> if you call
          both. If the client goes through a proxy, the proxy does the DNS lookup and the filter
          cannot restrict what it reaches; add the rules on the proxy.
        </p>

        <h2>8. Caching</h2>
        <p>
          Spring&rsquo;s cache abstraction stores a method&rsquo;s result and returns it next time
          without running the method. It suits data that is expensive to fetch and changes rarely.
          All code in this section except Redis was executed.
        </p>
        <pre>
          <code>{CACHE_POM}</code>
        </pre>
        <p>
          Nothing is cached until you add <code>@EnableCaching</code>. The Boot docs advise against
          putting it on the main class, since that makes caching mandatory in every test:
        </p>
        <pre>
          <code>{CACHE_CONFIG}</code>
        </pre>
        <pre>
          <code>{CACHE_PROPS}</code>
        </pre>
        <pre>
          <code>{CACHE_SERVICE}</code>
        </pre>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Annotation</th>
                <th>Behaviour</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>@Cacheable</code></td>
                <td>On a hit, returns the stored value and skips the method. On a miss, runs it and stores the result.</td>
              </tr>
              <tr>
                <td><code>@CachePut</code></td>
                <td>Always runs the method and stores the result. For keeping the cache current on writes.</td>
              </tr>
              <tr>
                <td><code>@CacheEvict</code></td>
                <td>Removes one key, or all with <code>allEntries = true</code>.</td>
              </tr>
              <tr>
                <td><code>@Caching</code></td>
                <td>Combines several of these on one method.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>Counting real database calls showed each rule working:</p>
        <pre>
          <code>{CACHE_OUTPUT}</code>
        </pre>
        <h3>Traps</h3>
        <ul>
          <li>
            <strong>Self-invocation.</strong> Caching works through a proxy, like{' '}
            <code>@Transactional</code>. <code>findThroughThis</code> hit the database twice
            because the call never went through the proxy. Call cached methods from another bean.
          </li>
          <li>
            <strong>Caching entities.</strong> A cached JPA entity is detached and its lazy
            relations will fail. Cache a record, as above.
          </li>
          <li>
            <strong>Stale data.</strong> Evict on every write path. With several instances and a
            local cache, each instance holds its own copy, so an eviction on one does not reach the
            others. Use a short expiry or a shared cache.
          </li>
          <li>
            <strong>Stampedes.</strong> Many concurrent misses for one key all run the method.{' '}
            <code>@Cacheable(sync = true)</code> lets one run while the others wait, on providers
            that support it.
          </li>
          <li>
            <strong>Unlisted names.</strong> Once <code>spring.cache.cache-names</code> is set, an
            unlisted cache fails at runtime when first used, not at startup.
          </li>
        </ul>
        <h3>Providers</h3>
        <p>
          With no <code>CacheManager</code> bean of your own, Boot tries these in order and uses the
          first it finds: Generic (any <code>Cache</code> beans), JCache, Hazelcast, Infinispan,
          Couchbase, Redis, Caffeine, Cache2k, Simple. Force one with{' '}
          <code>spring.cache.type</code>.
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Provider</th>
                <th>Add</th>
                <th>Use it when</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Simple</td>
                <td>Nothing</td>
                <td>Trying things out. A <code>ConcurrentHashMap</code> with no size limit or expiry, so not for production.</td>
              </tr>
              <tr>
                <td>Caffeine</td>
                <td><code>com.github.ben-manes.caffeine:caffeine</code></td>
                <td>One instance, or data that may differ briefly between instances. The fastest, with no network hop.</td>
              </tr>
              <tr>
                <td>Redis</td>
                <td><code>spring-boot-starter-data-redis</code></td>
                <td>Several instances must see the same entries, or the cache should survive restarts.</td>
              </tr>
              <tr>
                <td>None</td>
                <td><code>spring.cache.type=none</code></td>
                <td>Turning caching off in an environment.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          <code>spring.cache.caffeine.spec</code> sets the limits. Without{' '}
          <code>maximumSize</code> or an expiry a Caffeine cache grows without bound. Without{' '}
          <code>recordStats</code> no <code>cache.gets</code> meter was registered at all. Exposing{' '}
          <code>caches</code> in Actuator lists the caches, and the metric shows real hit counts:
        </p>
        <pre>
          <code>{CACHE_METRIC}</code>
        </pre>
        <h3>Redis as the cache (compiled, not executed)</h3>
        <p>
          Redis needs a <code>RedisCacheConfiguration</code> if you want JSON values, because the
          default is Java serialization, which requires <code>Serializable</code> classes. See{' '}
          <Link to="/docs/spring-boot-data">Data Access</Link> for the connection properties.
        </p>
        <pre>
          <code>{REDIS_CACHE}</code>
        </pre>
        <pre>
          <code>{REDIS_CACHE_PROPS}</code>
        </pre>
        <p>
          Those properties configure the default when you do not supply your own{' '}
          <code>RedisCacheConfiguration</code> bean. Without an expiry, Redis entries live until
          evicted.
        </p>
        <h3>Caching in tests</h3>
        <p>
          <code>@AutoConfigureCache</code>, from <code>spring-boot-starter-cache-test</code>,
          replaces the manager with a no-op, so nothing leaks between tests. Here it gave{' '}
          <code>NoOpCacheManager</code> and two database calls for two finds. See{' '}
          <Link to="/docs/spring-boot-testing">Testing</Link>.
        </p>
        <pre>
          <code>{NOOP_TEST}</code>
        </pre>

        <h2>9. Method validation</h2>
        <p>
          With <code>spring-boot-starter-validation</code> on the classpath, you can put constraints
          on the parameters and return values of any bean, if the class has{' '}
          <code>@Validated</code>. Use it to protect a service&rsquo;s contract, whoever the caller
          is. Validating request bodies in controllers is covered in{' '}
          <Link to="/docs/spring-boot-web">Web Applications</Link>.
        </p>
        <pre>
          <code>{VALID_SERVICE}</code>
        </pre>
        <pre>
          <code>{VALID_OUTPUT}</code>
        </pre>
        <p>
          The trap is the HTTP status. Where the constraint sits decides what the client sees, and
          these two endpoints have the same bad input:
        </p>
        <pre>
          <code>{VALID_CONTROLLER}</code>
        </pre>
        <pre>
          <code>{VALID_HTTP}</code>
        </pre>
        <p>
          A <code>ConstraintViolationException</code> from a service is not treated as a client
          error, so it surfaces as a 500. If bad input can reach a service from the web, either
          validate in the controller, or map that exception to a 400 in a{' '}
          <code>@RestControllerAdvice</code>. <code>@Validated</code> also relies on a proxy, so
          self-invocation skips it. The property{' '}
          <code>spring.validation.method.adapt-constraint-violations</code> adapts these violations to
          a <code>MethodValidationResult</code>.
        </p>

        <h2>10. Sending email</h2>
        <pre>
          <code>{MAIL_POM}</code>
        </pre>
        <p>
          Boot creates a <code>JavaMailSender</code> only when <code>spring.mail.host</code> is set.
          Without it, injecting the sender fails at startup. Set the timeouts: the docs warn that some
          defaults are infinite, so an unresponsive mail server can block a thread forever.
        </p>
        <pre>
          <code>{MAIL_PROPS}</code>
        </pre>
        <pre>
          <code>{MAIL_SERVICE}</code>
        </pre>
        <p>
          This code ran against a small local SMTP listener, with the three timeout properties above
          and without authentication or TLS, which were not tested. The listener received:
        </p>
        <pre>
          <code>{MAIL_OUTPUT}</code>
        </pre>
        <p>
          The second method sent a <code>multipart</code> message with plain text and HTML parts, which
          is what most mail clients prefer. Sending blocks on a network call, so do it after the
          transaction commits and off the request thread, with <code>@Async</code> or a queue, and
          keep retries in mind. <code>spring.mail.test-connection=true</code> checks the server at
          startup. With the server down, startup failed with <code>java.net.ConnectException: Connection refused</code>,
          so a mail outage would stop your application from starting.
        </p>

        <h2>11. Choosing a messaging technology</h2>
        <p>
          Messaging lets services work together without waiting for each other: the producer sends
          and moves on, and the broker holds the message until a consumer is ready.
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Technology</th>
                <th>Starter</th>
                <th>Choose it when</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Kafka</td>
                <td><code>spring-boot-starter-kafka</code></td>
                <td>High volume event streams that several consumers read and may replay. Messages stay in the log after they are read.</td>
              </tr>
              <tr>
                <td>RabbitMQ</td>
                <td><code>spring-boot-starter-amqp</code></td>
                <td>Task queues with flexible routing. A message goes away once acknowledged.</td>
              </tr>
              <tr>
                <td>JMS (Artemis, ActiveMQ)</td>
                <td><code>spring-boot-starter-artemis</code>, <code>spring-boot-starter-activemq</code></td>
                <td>You must integrate with an existing JMS broker, or want an embedded one for a single application.</td>
              </tr>
              <tr>
                <td>Pulsar</td>
                <td><code>spring-boot-starter-pulsar</code></td>
                <td>You run Pulsar for its multi-tenancy and tiered storage.</td>
              </tr>
              <tr>
                <td>Spring Integration</td>
                <td><code>spring-boot-starter-integration</code></td>
                <td>You connect systems with filter, transform and route pipelines. It sits on top of transports and is not a broker.</td>
              </tr>
              <tr>
                <td>RSocket</td>
                <td><code>spring-boot-starter-rsocket</code></td>
                <td>Two services need direct streaming in both directions, with no broker.</td>
              </tr>
              <tr>
                <td>WebSockets</td>
                <td><code>spring-boot-starter-websocket</code></td>
                <td>Your server pushes live updates to browsers.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          Two rules apply to all brokers. Delivery is at least once, so a consumer can see the same
          message twice and must cope with that, for example by recording processed ids. And sending a
          message inside a database transaction is not atomic with the commit: if the commit fails, the
          message has still gone. The usual fix is the transactional outbox pattern, where you write the
          message to a table in the same transaction and a separate process publishes it.
        </p>

        <h2>12. Apache Kafka</h2>
        <p>
          A Kafka <strong>topic</strong> is an append-only log split into partitions. Consumers in the
          same <strong>group</strong> share the partitions between them. This code ran end to end against
          an embedded broker from <code>spring-boot-starter-kafka-test</code>; it has not run against a
          production cluster.
        </p>
        <pre>
          <code>{KAFKA_PROPS}</code>
        </pre>
        <p>
          The default serializers handle strings only, so JSON needs the Jackson classes above, and the
          consumer must be told which packages it may deserialize. Without{' '}
          <code>auto-offset-reset=earliest</code>, a new group starts at the end of the topic and skips
          anything already there. A <code>NewTopic</code> bean creates the topic on startup:
        </p>
        <pre>
          <code>{KAFKA_TOPIC}</code>
        </pre>
        <pre>
          <code>{KAFKA_PRODUCER}</code>
        </pre>
        <pre>
          <code>{KAFKA_CONSUMER}</code>
        </pre>
        <p>
          <code>send</code> returns a future, and a failure shows up only there, so handle it. A listener
          that keeps throwing blocks its partition, so give it an error handler. A{' '}
          <code>CommonErrorHandler</code> bean is picked up by the default container factory automatically:
        </p>
        <pre>
          <code>{KAFKA_ERRORS}</code>
        </pre>
        <p>The test and its result:</p>
        <pre>
          <code>{KAFKA_TEST}</code>
        </pre>
        <pre>
          <code>{KAFKA_OUTPUT}</code>
        </pre>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Property</th>
                <th>Purpose</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>spring.kafka.bootstrap-servers</code></td>
                <td>Broker addresses.</td>
              </tr>
              <tr>
                <td><code>spring.kafka.consumer.group-id</code></td>
                <td>Consumer group.</td>
              </tr>
              <tr>
                <td><code>spring.kafka.producer.acks</code></td>
                <td><code>all</code> waits for all in-sync replicas: the safest choice.</td>
              </tr>
              <tr>
                <td><code>spring.kafka.producer.transaction-id-prefix</code></td>
                <td>Enables transactions and auto-configures a <code>KafkaTransactionManager</code>.</td>
              </tr>
              <tr>
                <td><code>spring.kafka.listener.concurrency</code></td>
                <td>Listener threads per listener. More than the partition count is wasted.</td>
              </tr>
              <tr>
                <td><code>spring.kafka.listener.ack-mode</code></td>
                <td>When offsets are committed.</td>
              </tr>
              <tr>
                <td><code>spring.kafka.retry.topic.enabled</code></td>
                <td>Non-blocking retries through separate retry topics.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          Kafka settings that Boot has no property for go in{' '}
          <code>spring.kafka.properties[...]</code>, or the same under{' '}
          <code>consumer</code>, <code>producer</code>, <code>admin</code> or <code>streams</code>. For stream
          processing, add <code>org.apache.kafka:kafka-streams</code> and <code>@EnableKafkaStreams</code>; the
          application id comes from <code>spring.kafka.streams.application-id</code>, or else{' '}
          <code>spring.application.name</code>.
        </p>

        <h2>13. RabbitMQ</h2>
        <p>
          RabbitMQ routes messages: a producer publishes to an <strong>exchange</strong>, and{' '}
          <strong>bindings</strong> decide which <strong>queues</strong> get a copy, based on the routing key.
          Compiled against Boot 4.1.2 but not executed, as no broker was available.
        </p>
        <pre>
          <code>{RABBIT_PROPS}</code>
        </pre>
        <p>
          <code>Queue</code>, <code>Exchange</code> and <code>Binding</code> beans are declared on the broker
          automatically, and a <code>MessageConverter</code> bean is used by both sides:
        </p>
        <pre>
          <code>{RABBIT_TOPOLOGY}</code>
        </pre>
        <pre>
          <code>{RABBIT_CODE}</code>
        </pre>
        <p>
          The trap to know: with retries off, a listener that throws has its message redelivered forever,
          according to the docs. A single bad message can then spin indefinitely. Enable retries, as in the
          properties above, and give the queue a dead-letter exchange, so a message that keeps failing is
          moved aside. You can also throw <code>AmqpRejectAndDontRequeueException</code> for messages you know
          can never succeed. <code>spring.rabbitmq.addresses</code> replaces host and port, and an{' '}
          <code>amqps</code> address turns on TLS.
        </p>

        <h2>14. JMS</h2>
        <p>
          JMS is the standard Java messaging API, implemented by brokers such as ActiveMQ Artemis. Boot
          configures a <code>ConnectionFactory</code>, <code>JmsClient</code> and listener containers. This ran
          against an embedded Artemis broker inside the application:
        </p>
        <pre>
          <code>{JMS_POM}</code>
        </pre>
        <pre>
          <code>{JMS_PROPS}</code>
        </pre>
        <pre>
          <code>{JMS_CODE}</code>
        </pre>
        <pre>
          <code>{JMS_LISTENER}</code>
        </pre>
        <pre>
          <code>{JMS_OUTPUT}</code>
        </pre>
        <p>To connect to a separate broker (not executed):</p>
        <pre>
          <code>{JMS_NATIVE_PROPS}</code>
        </pre>
        <p>
          An embedded broker keeps its messages in memory by default (
          <code>spring.artemis.embedded.persistent=false</code>), so they vanish on restart: fine for tests, not
          for real work. Boot wraps the factory in a <code>CachingConnectionFactory</code>, tuned with{' '}
          <code>spring.jms.cache.*</code>. <code>spring.jms.listener.max-concurrency</code> limits listener
          threads, and <code>spring.jms.pub-sub-domain=true</code> switches destinations from queues to topics.
          Listener sessions are transacted by default, so adding <code>@Transactional</code> to the listener ties
          your database work to the message acknowledgement. For ActiveMQ Classic, use{' '}
          <code>spring-boot-starter-activemq</code> and <code>spring.activemq.*</code>.
        </p>

        <h2>15. Apache Pulsar</h2>
        <p>
          Spring for Apache Pulsar provides <code>PulsarTemplate</code> and <code>@PulsarListener</code>. Compiled
          against Boot 4.1.2 but not executed. The URLs below are the defaults:
        </p>
        <pre>
          <code>{PULSAR_PROPS}</code>
        </pre>
        <pre>
          <code>{PULSAR_CODE}</code>
        </pre>
        <pre>
          <code>{PULSAR_TOPIC}</code>
        </pre>
        <p>
          The <code>subscriptionType</code> decides how consumers share a topic; the property default is{' '}
          <code>exclusive</code>, meaning one consumer at a time, so scaling out needs{' '}
          <code>Shared</code> or <code>Key_Shared</code>. <code>@PulsarReader</code> reads from a position you
          choose, without a subscription. <code>spring.pulsar.transaction.enabled=true</code> turns on transaction
          support. Names under <code>spring.pulsar.client.authentication.param.*</code> are not relaxed, and must
          match the auth plugin exactly.
        </p>

        <h2>16. Spring Integration</h2>
        <p>
          Spring Integration models a process as messages passing through channels and steps, in the style of
          enterprise integration patterns. Adapters for files, FTP, HTTP, JDBC, MQTT and more come as extra{' '}
          <code>spring-integration-*</code> modules. Add <code>spring-boot-starter-integration</code>; Boot enables
          it, with no <code>@EnableIntegration</code> needed. This ran as shown:
        </p>
        <pre>
          <code>{SI_CONFIG}</code>
        </pre>
        <pre>
          <code>{SI_GATEWAY}</code>
        </pre>
        <pre>
          <code>{SI_OUTPUT}</code>
        </pre>
        <p>
          The blank title was dropped by the filter, so no reply came back and the gateway returned{' '}
          <code>null</code> when its reply timeout ended. Set <code>defaultReplyTimeout</code> whenever a flow can
          filter messages, or the caller may wait a long time. Polling endpoints use the{' '}
          <code>spring.integration.poller.*</code> settings. Use this when you have real pipelines to connect. For
          one listener and one service call, the plain annotations in the sections above are simpler.
        </p>

        <h2>17. RSocket</h2>
        <p>
          RSocket is a binary protocol over one long-lived connection, supporting request-response, streams and
          calls in both directions. Add <code>spring-boot-starter-rsocket</code>. Setting a port starts a separate
          server. Inside a WebFlux application, set <code>spring.rsocket.server.mapping-path</code> and{' '}
          <code>spring.rsocket.server.transport=websocket</code> to share the web server instead. This ran over TCP:
        </p>
        <pre>
          <code>{RSOCKET_PROPS}</code>
        </pre>
        <pre>
          <code>{RSOCKET_SERVER}</code>
        </pre>
        <pre>
          <code>{RSOCKET_CLIENT}</code>
        </pre>
        <pre>
          <code>{RSOCKET_OUTPUT}</code>
        </pre>
        <p>
          <code>RSocketRequester.Builder</code> is a prototype bean, since it holds state. Choose RSocket for
          streaming between services you control. Browsers and most public clients do not speak it, so prefer HTTP or
          gRPC at those edges.
        </p>

        <h2>18. WebSockets</h2>
        <p>
          A WebSocket is a persistent two-way connection between browser and server. Add{' '}
          <code>spring-boot-starter-websocket</code> to a Spring MVC application. You can work at two levels. All of
          this was executed against a real embedded Tomcat.
        </p>
        <h3>A raw handler</h3>
        <p>Use this when you define your own message format:</p>
        <pre>
          <code>{WS_HANDLER}</code>
        </pre>
        <pre>
          <code>{WS_CONFIG}</code>
        </pre>
        <pre>
          <code>{WS_OUTPUT}</code>
        </pre>
        <p>
          WebSockets are not limited by the browser&rsquo;s same-origin policy, so the server has to check. Spring
          does, and rejected the other origin with a 403. Name your real origins in{' '}
          <code>setAllowedOrigins</code>; do not use <code>*</code> on an authenticated socket.
        </p>
        <h3>STOMP messaging</h3>
        <p>
          STOMP adds destinations and subscriptions on top, so you get publish and subscribe with almost no code.
          Prefer it for browser notifications.
        </p>
        <pre>
          <code>{STOMP_CONFIG}</code>
        </pre>
        <pre>
          <code>{STOMP_CONTROLLER}</code>
        </pre>
        <pre>
          <code>{STOMP_OUTPUT}</code>
        </pre>
        <p>
          The simple broker lives in memory and in one instance. With several instances, a message published on one
          never reaches clients connected to another, so use <code>enableStompBrokerRelay</code> with a real STOMP
          broker. A load balancer must also allow the upgrade, and sessions stick to one instance. For reactive
          applications, Boot uses <code>spring-boot-starter-webflux</code> plus{' '}
          <code>jakarta.websocket:jakarta.websocket-api</code>.
        </p>

        <h2>19. Spring Batch</h2>
        <p>
          Spring Batch processes large volumes in chunks, with progress stored in a database so a failed job can
          restart where it stopped. A <strong>job</strong> has <strong>steps</strong>, and a chunk step reads items,
          processes them and writes them in transactions. The starter choice decides where job state lives:
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Starter</th>
                <th>Job repository</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>spring-boot-starter-batch</code></td>
                <td>In memory. State is lost when the JVM exits, so failed jobs cannot be restarted later.</td>
              </tr>
              <tr>
                <td><code>spring-boot-starter-batch-jdbc</code></td>
                <td>SQL tables. Use this in production.</td>
              </tr>
              <tr>
                <td><code>spring-boot-starter-batch-data-mongodb</code></td>
                <td>MongoDB.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <pre>
          <code>{BATCH_POM}</code>
        </pre>
        <p>
          Spring Batch 6 moved packages, so older imports fail. Note{' '}
          <code>org.springframework.batch.core.job.Job</code>,{' '}
          <code>org.springframework.batch.core.step.Step</code> and{' '}
          <code>org.springframework.batch.infrastructure.item</code>. This job ran on H2:
        </p>
        <pre>
          <code>{BATCH_CONFIG}</code>
        </pre>
        <pre>
          <code>{BATCH_LOG}</code>
        </pre>
        <pre>
          <code>{BATCH_RESULT}</code>
        </pre>
        <p>
          Four items were read and one filtered by the processor, leaving three written in two chunks. Boot created the{' '}
          <code>BATCH_*</code> tables because the database is embedded. On a real database, set{' '}
          <code>spring.batch.jdbc.initialize-schema=always</code> once or, better, add the scripts to your migrations.
        </p>
        <ul>
          <li>
            <strong>Running.</strong> A single <code>Job</code> bean runs at startup, and the application exits when it
            finishes if nothing else is running. With several jobs, set <code>spring.batch.job.name</code>. Set{' '}
            <code>spring.batch.job.enabled=false</code> to start jobs yourself; here that left no executions in the
            table.
          </li>
          <li>
            <strong>Parameters.</strong> Pass job parameters without dashes. Arguments with{' '}
            <code>--</code> become Spring properties and the job ignores them, so only <code>runDate</code> reaches
            the job here:
          </li>
        </ul>
        <pre>
          <code>{BATCH_ARGS}</code>
        </pre>
        <p>
          Restarting a failed job requires all of its parameters again, because they are not copied from the previous
          execution. To point Batch at its own database, use <code>@BatchDataSource</code> with{' '}
          <code>defaultCandidate = false</code>. Adding <code>@EnableBatchProcessing</code> switches Boot&rsquo;s batch
          auto-configuration off entirely, including schema setup.
        </p>

        <h2>20. Quartz scheduler</h2>
        <p>
          <code>@Scheduled</code>, covered in <Link to="/docs/spring-boot-core-features">Core Features</Link>, is enough
          for most periodic work. Choose Quartz, with <code>spring-boot-starter-quartz</code>, when schedules must survive
          restarts, change at runtime, or fire only once across a cluster. <code>JobDetail</code>, <code>Trigger</code> and{' '}
          <code>Calendar</code> beans register automatically. This ran as shown:
        </p>
        <pre>
          <code>{QUARTZ_JOB}</code>
        </pre>
        <pre>
          <code>{QUARTZ_SCHEDULE}</code>
        </pre>
        <p>
          <strong>Inject beans through the constructor.</strong> The Boot docs show a plain setter for a bean, but when that
          form was run on 4.1.2 the bean stayed null and the job failed:
        </p>
        <pre>
          <code>{QUARTZ_NPE}</code>
        </pre>
        <p>
          Only job data, like <code>audience</code> here, was bound through a plain setter. With the constructor, as above,
          the job ran and logged <code>reminding buyers</code>. A job failure like this does not stop the application:
          Quartz only logs the error, so watch your logs.
        </p>
        <h3>Persistent jobs</h3>
        <p>
          By default jobs live in memory (<code>RAMJobStore</code>). The JDBC store keeps them in the database:
        </p>
        <pre>
          <code>{QUARTZ_JDBC_PROPS}</code>
        </pre>
        <p>
          Be careful with <code>spring.quartz.jdbc.initialize-schema</code>. On an embedded database, its default of{' '}
          <code>embedded</code> created the <code>QRTZ_*</code> tables in this run. The standard scripts <strong>drop existing
          tables</strong>, deleting all triggers on every restart, so never use <code>always</code> in production. Create
          the tables once through a migration, and use <code>never</code>. Jobs defined by configuration do not replace
          stored ones unless <code>spring.quartz.overwrite-existing-jobs=true</code>. Settings for clustering and the thread
          pool go in <code>spring.quartz.properties.*</code>. Set{' '}
          <code>spring.quartz.wait-for-jobs-to-complete-on-shutdown=true</code> to let running jobs finish.
        </p>

        <h2>21. gRPC</h2>
        <p>
          New in Spring Boot 4.1. gRPC is a high-performance RPC framework using HTTP/2 and binary Protocol Buffers. It
          suits calls between internal services, especially across languages and with streaming; for public APIs and
          browsers, REST is usually easier. This ran over a real network port on Netty.
        </p>
        <p>
          Boot manages the build plugin. With <code>spring-boot-starter-parent</code>, no plugin version or execution
          configuration is needed, and files in <code>src/main/proto</code> are compiled at build time:
        </p>
        <pre>
          <code>{GRPC_PLUGIN}</code>
        </pre>
        <pre>
          <code>{GRPC_POM}</code>
        </pre>
        <pre>
          <code>{GRPC_PROTO}</code>
        </pre>
        <p>
          Extend the generated base class and mark it <code>@GrpcService</code>. Report errors with a{' '}
          <code>Status</code>, not by throwing an ordinary exception:
        </p>
        <pre>
          <code>{GRPC_SERVER}</code>
        </pre>
        <p>
          On the client side, <code>@ImportGrpcClients</code> makes a stub bean. Its <code>target</code> is a logical channel
          name that properties resolve to an address, as with HTTP Service groups:
        </p>
        <pre>
          <code>{GRPC_CLIENT}</code>
        </pre>
        <pre>
          <code>{GRPC_PROPS}</code>
        </pre>
        <p>A test injected <code>CatalogGrpc.CatalogBlockingStub</code> and called it:</p>
        <pre>
          <code>{GRPC_OUTPUT}</code>
        </pre>
        <p>
          The server listens on port 9090 by default. <code>spring.grpc.server.port=0</code> picks a random port for tests.
          With <code>grpc-services</code> on the classpath, Boot adds reflection, so tools like <code>grpcurl</code> can browse
          your services, and the standard health service; turn them off with{' '}
          <code>spring.grpc.server.reflection.enabled=false</code> and{' '}
          <code>spring.grpc.server.health.enabled=false</code>. TLS uses SSL bundles through{' '}
          <code>spring.grpc.server.ssl.bundle</code> on the server and <code>ssl.bundle</code> under a channel on the client.
          Tests can use <code>@AutoConfigureTestGrpcTransport</code> to run in-process. To serve gRPC from Tomcat rather than
          Netty, follow the{' '}
          <Ext href={`${BOOT_DOCS}/reference/io/grpc.html`}>gRPC reference</Ext>; that, the bundles and the test transport
          were not run for this page.
        </p>

        <h2>22. Spring Web Services (SOAP)</h2>
        <p>
          Use <code>spring-boot-starter-webservices</code> when you must expose or call a SOAP API, which is common with banks,
          governments and older enterprise systems. Do not choose it for new APIs. The starter includes Spring MVC, and this
          ran on Tomcat. Boot registers the servlet at <code>/services</code>, and you add <code>@Endpoint</code> beans:
        </p>
        <pre>
          <code>{SOAP_ENDPOINT}</code>
        </pre>
        <pre>
          <code>{WS_SOAP_PROPS}</code>
        </pre>
        <p>A <code>POST</code> of a SOAP envelope returned:</p>
        <pre>
          <code>{SOAP_OUTPUT}</code>
        </pre>
        <p>
          <code>spring.webservices.wsdl-locations</code> publishes the WSDL and XSD files in that folder:{' '}
          <code>/services/titles.xsd</code> returned 200 once it was set, and 405 before. To call a SOAP service, inject the
          auto-configured <code>WebServiceTemplateBuilder</code>. Boot gives you the builder but no{' '}
          <code>WebServiceTemplate</code> bean:
        </p>
        <pre>
          <code>{SOAP_CLIENT}</code>
        </pre>
        <p>
          Real services normally use JAXB classes generated from the XSD, with a marshaller, rather than DOM elements as in
          this short example. That was not run here.
        </p>

        <h2>23. Distributed transactions (JTA)</h2>
        <p>
          JTA coordinates one transaction across several resources, such as two databases, or a database and a JMS broker.
          Boot&rsquo;s support works through a transaction manager found in JNDI, which in practice means deploying a war or
          ear to a Jakarta EE application server. It detects locations such as <code>java:comp/UserTransaction</code> and then
          uses <code>JtaTransactionManager</code>. Set <code>spring.jta.enabled=false</code> to keep local transactions in
          that environment. To wire in an embedded transaction manager yourself, implement{' '}
          <code>XADataSourceWrapper</code> and <code>XAConnectionFactoryWrapper</code>. Most Boot applications avoid JTA
          altogether and use the outbox pattern from section 11 instead.
          This was not run; see the{' '}
          <Ext href={`${BOOT_DOCS}/reference/io/jta.html`}>JTA reference</Ext>.
        </p>

        <h2>24. Troubleshooting</h2>
        <ul>
          <li>
            <strong>I/O error on GET request for &quot;...&quot;: Request cancelled</strong> or{' '}
            <strong>: get</strong> or <strong>: null</strong>. A <code>ResourceAccessException</code> from a timeout or a refused
            connection, with little detail in the text. Log the cause, and check the host and your read timeout.
          </li>
          <li>
            <strong>PKIX path building failed: ... unable to find valid certification path to requested target.</strong> The
            client does not trust the server&rsquo;s certificate. Add the CA to an SSL bundle and apply it. Do not disable
            verification.
          </li>
          <li>
            <strong>FilteredHostException: Filtered host &apos;localhost&apos;.</strong> An{' '}
            <code>InetAddressFilter</code> refused the address. A filter bean applies to every auto-configured client, so
            check whether it was meant for this one.
          </li>
          <li>
            <strong>A <code>RestClient</code> behaves differently after adding a dependency.</strong> The HTTP library changed
            with the classpath. Pin it with <code>spring.http.clients.imperative.factory</code>.
          </li>
          <li>
            <strong><code>@Cacheable</code> does nothing.</strong> Check for <code>@EnableCaching</code>, self-invocation, and{' '}
            <code>spring.cache.type=none</code>.
          </li>
          <li>
            <strong>The <code>cache.gets</code> metric is missing.</strong> Add <code>recordStats</code> to the Caffeine spec.
          </li>
          <li>
            <strong>A 500 for bad input, from a <code>ConstraintViolationException</code>.</strong> The constraint is on a
            service. Validate in the controller, or map the exception to a 400.
          </li>
          <li>
            <strong>Parameter 0 of constructor in ...WelcomeMailer required a bean of type
            &apos;org.springframework.mail.javamail.JavaMailSender&apos; that could not be found.</strong> Set{' '}
            <code>spring.mail.host</code>.
          </li>
          <li>
            <strong>A Kafka consumer receives nothing.</strong> A new group starts at the end of the topic, so use{' '}
            <code>auto-offset-reset=earliest</code>. Also check the group id and the topic name. For JSON, check the trusted
            packages.
          </li>
          <li>
            <strong>A RabbitMQ message is delivered again and again.</strong> A listener keeps throwing and the message is
            requeued. Enable retries and a dead-letter exchange.
          </li>
          <li>
            <strong>package org.springframework.batch.core.Job does not exist</strong> or similar. Spring Batch 6 moved its
            classes. Use the imports in section 19.
          </li>
          <li>
            <strong>A batch job ignores an argument.</strong> Arguments starting with <code>--</code> are Spring properties,
            not job parameters.
          </li>
          <li>
            <strong>Cannot invoke &quot;...&quot; because &quot;this.restock&quot; is null</strong> in a Quartz job. A bean was
            given a plain setter. Use constructor injection.
          </li>
          <li>
            <strong>Quartz triggers vanish after a restart.</strong> Schema initialization is dropping the tables. Set{' '}
            <code>spring.quartz.jdbc.initialize-schema=never</code>.
          </li>
          <li>
            <strong>The HTTP response from the server [403] did not permit the HTTP upgrade to WebSocket.</strong> The origin is
            not allowed. Add it to <code>setAllowedOrigins</code>.
          </li>
          <li>
            <strong>io.grpc.StatusRuntimeException: NOT_FOUND: No book 9.</strong> That is the server&rsquo;s status arriving at
            the client as designed. Catch <code>StatusRuntimeException</code> and read its status code.
          </li>
        </ul>

        <h2>Checklist</h2>
        <ul>
          <li>Every outbound client has connect and read timeouts.</li>
          <li>You know which HTTP library is in use, or have pinned it.</li>
          <li>User-supplied URLs go through an <code>InetAddressFilter</code>.</li>
          <li>Private CAs are in SSL bundles, and verification stays on.</li>
          <li>Caches have a size limit and an expiry, and metrics are on.</li>
          <li>Every write path evicts or updates the cache it affects.</li>
          <li><code>@EnableCaching</code> is on its own configuration class.</li>
          <li>Service constraint errors are mapped to a client error where needed.</li>
          <li>Mail timeouts are set, and sending happens off the request thread.</li>
          <li>Consumers tolerate duplicates, and failing messages go to a dead-letter destination.</li>
          <li>Broker credentials come from the environment.</li>
          <li>Batch and Quartz schemas are created by migrations in production.</li>
          <li>WebSocket origins are listed explicitly.</li>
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
          ទំព័រនេះគ្របដណ្តប់របៀបដែល bookstore ទាក់ទងជាមួយពិភពខាងក្រៅ៖ ការហៅសេវា HTTP ផ្សេងទៀត
          ការ cache លទ្ធផល ការ validate ការហៅ method ការផ្ញើ email ការផ្លាស់ប្តូរសារតាមរយៈ Kafka, RabbitMQ, JMS
          និង Pulsar ព្រមទាំងការដំណើរការ batch jobs, scheduled jobs, gRPC និង SOAP។ សម្រាប់នីមួយៗ
          វាផ្តល់ starter, properties សំខាន់ៗ កូដដែលដំណើរការ និងពេលគួរជ្រើសវា។ ផ្នែកនីមួយៗប្រាប់ថា
          កូដរបស់វាត្រូវបានដំណើរការឬទេ។ Kafka បានដំណើរការលើ broker embedded ហើយ JMS លើ Artemis embedded។
          RabbitMQ, Pulsar និង Redis ត្រូវបាន compile ប៉ុណ្ណោះ ព្រោះគ្មាន servers។
        </p>

        <div className="doc__note">
          ការហៅចេញគ្រប់ដងត្រូវការ timeout។ Boot មិនកំណត់លំនាំដើមសម្រាប់ HTTP clients ទេ
          ដូច្នេះដៃគូដែលយឺតអាចកាន់ request threads របស់អ្នក រហូតដល់សេវាឈប់ឆ្លើយតប។ កំណត់{' '}
          <code>spring.http.clients.connect-timeout</code> និង{' '}
          <code>spring.http.clients.read-timeout</code> មុនពេលអ្នកចេញការហៅដំបូង។
        </div>

        <h2>1. HTTP client មួយណាត្រូវប្រើ</h2>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Client</th>
                <th>Starter</th>
                <th>ជ្រើសវាពេល</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>HTTP Service client</td>
                <td><code>spring-boot-starter-restclient</code></td>
                <td>អ្នកហៅសេវាដែលមាន endpoints ច្រើន។ Interface ដែលមាន annotation ជាកិច្ចព្រមព្រៀង ហើយ URLs និង timeouts មកពី properties។ ជាជម្រើសលំនាំដើមល្អបំផុត។</td>
              </tr>
              <tr>
                <td><code>RestClient</code></td>
                <td><code>spring-boot-starter-restclient</code></td>
                <td>អ្នកចង់គ្រប់គ្រងការហៅមួយដោយផ្ទាល់ក្នុងកូដ blocking ធម្មតា ដូចជាការដោះស្រាយកំហុសផ្ទាល់ខ្លួន។</td>
              </tr>
              <tr>
                <td><code>WebClient</code></td>
                <td><code>spring-boot-starter-webclient</code></td>
                <td>អ្នកនៅលើ WebFlux ឬត្រូវការការហៅស្របគ្នាច្រើន ឬ streaming។</td>
              </tr>
              <tr>
                <td><code>RestTemplate</code></td>
                <td><code>spring-boot-starter-restclient</code></td>
                <td>សម្រាប់តែកូដដែលមានស្រាប់។ Boot ផ្តល់ <code>RestTemplateBuilder</code> ប៉ុន្តែគ្មាន bean <code>RestTemplate</code> ទេ។ ប្រើ <code>RestClient</code> ក្នុងកូដថ្មី។</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2>2. RestClient</h2>
        <pre>
          <code>{REST_POM}</code>
        </pre>
        <p>
          Boot ផ្តល់ prototype <code>RestClient.Builder</code> ដូច្នេះកន្លែង inject នីមួយៗទទួលបានច្បាប់ចម្លងផ្ទាល់ខ្លួន
          ដែលកំណត់រួចជាមួយ message converters និង HTTP client របស់ Boot។ Inject builder ជំនួសការហៅ{' '}
          <code>RestClient.create()</code> ដែលរំលងអ្វីៗទាំងនោះ។ Service នេះហៅ API{' '}
          <code>/books</code> របស់គំរូ ហើយកូដដដែលបានដំណើរការពីដើមដល់ចប់៖
        </p>
        <pre>
          <code>{REST_SERVICE}</code>
        </pre>
        <pre>
          <code>{REST_OUTPUT}</code>
        </pre>
        <h3>រូបរាងនៃការបរាជ័យ</h3>
        <p>
          <code>retrieve()</code> បោះ exception ចំពោះ 4xx ឬ 5xx ណាមួយ។ ទាំងនេះជា exceptions
          ពិតពីការបរាជ័យនីមួយៗ៖
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>ស្ថានភាព</th>
                <th>Exception</th>
                <th>សារពិត</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>404</td>
                <td><code>HttpClientErrorException.NotFound</code></td>
                <td>404 Not Found: &quot;&#123;&quot;instance&quot;:&quot;/books/9999&quot;,&quot;status&quot;:404,&quot;title&quot;:&quot;Not Found&quot;&#125;&quot;</td>
              </tr>
              <tr>
                <td>400</td>
                <td><code>HttpClientErrorException.BadRequest</code></td>
                <td>400 Bad Request: &quot;&#123;&quot;detail&quot;:&quot;Invalid request content.&quot;,...&#125;&quot;</td>
              </tr>
              <tr>
                <td>503</td>
                <td><code>HttpServerErrorException.ServiceUnavailable</code></td>
                <td>503 Service Unavailable: &quot;status 503&quot;</td>
              </tr>
              <tr>
                <td>Connection ត្រូវបានបដិសេធ</td>
                <td><code>ResourceAccessException</code></td>
                <td>I/O error on GET request for &quot;http://localhost:8081/x&quot;: null</td>
              </tr>
              <tr>
                <td>Read timeout</td>
                <td><code>ResourceAccessException</code></td>
                <td>I/O error on GET request for &quot;...&quot;: Request cancelled</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          ពីរចុងក្រោយមានអក្សរតិច ហើយពាក្យក្រោយសញ្ញា colon ប្រែប្រួលតាម client ខាងក្រោម៖
          timeout ដដែលក៏បានបង្ហាញជា{' '}
          <code>: get</code> ផងដែរ។ ដោះស្រាយវាតាមប្រភេទ exception ហើយ log មូលហេតុ កុំផ្គូផ្គងនឹងសារ។
          សម្រេចសម្រាប់ការហៅនីមួយៗថាកំហុសណាដែលរំពឹងទុក៖{' '}
          <code>find</code> ខាងលើប្តូរ 404 ទៅជាលទ្ធផលទទេ ហើយ{' '}
          <code>getOrThrow</code> ប្តូរវាទៅជា domain exception ដោយ{' '}
          <code>onStatus</code>។ កុំសាក <code>POST</code> ឡើងវិញដោយស្វ័យប្រវត្តិ លុះត្រាតែអ្នកទទួលអាចឃើញវាពីរដងដោយសុវត្ថិភាព។
        </p>
        <h3>កម្រិតបីនៃការប្តូរតាមបំណង</h3>
        <ul>
          <li>
            <strong>Client មួយ៖</strong> ហៅ methods លើ builder ដែល inject។ Builders
            មាន state ដូច្នេះប្រើ <code>builder.clone()</code> ដើម្បីបង្កើត clients ពីរខុសគ្នាពីមួយ។
          </li>
          <li>
            <strong>Clients ទាំងអស់៖</strong> ប្រកាស bean <code>RestClientCustomizer</code>។
          </li>
          <li>
            <strong>គ្មានលំនាំដើមរបស់ Boot៖</strong> <code>RestClient.create()</code>។ គ្មាន
            customizer ឬ auto-configuration អនុវត្តទេ។
          </li>
        </ul>

        <h2>3. HTTP Service clients</h2>
        <p>
          ប្រកាស API ពីចម្ងាយជា Java interface ហើយ Spring បង្កើតការអនុវត្ត។{' '}
          <code>CatalogClient</code> របស់គំរូជាទម្រង់តូចបំផុតនៃរឿងនេះ។ ទម្រង់ពេញជាងនេះ៖
        </p>
        <pre>
          <code>{SVC_INTERFACE}</code>
        </pre>
        <p>
          ចុះបញ្ជី interfaces ដោយ <code>@ImportHttpServices</code> លើ main class។{' '}
          <strong>Group</strong> គឺជាសំណុំ interfaces ដែលប្រើការកំណត់ client តែមួយ
          ជាធម្មតាមួយក្នុងមួយប្រព័ន្ធពីចម្ងាយ។ វាអាចរាយ{' '}
          <code>types</code> ឬ scan <code>basePackages</code> ហើយអាចប្រើឡើងវិញសម្រាប់ groups ច្រើន។
          បើគ្មានឈ្មោះ group, group ត្រូវបានហៅថា{' '}
          <code>default</code>។
        </p>
        <pre>
          <code>{SVC_IMPORT}</code>
        </pre>
        <p>ឈ្មោះ group ភ្ជាប់ interfaces ទៅនឹង properties របស់ពួកវា៖</p>
        <pre>
          <code>{SVC_PROPS}</code>
        </pre>
        <p>
          នៅក្រោម <code>{'spring.http.serviceclient.<group>'}</code> អ្នកអាចកំណត់{' '}
          <code>base-url</code>, <code>default-header.*</code>, <code>connect-timeout</code>,{' '}
          <code>read-timeout</code>, <code>redirects</code>, <code>cookie-handling</code>,{' '}
          <code>ssl.bundle</code> និង <code>apiversion.*</code>។ ការកំណត់ group មានអាទិភាពជាង
          ការកំណត់សកល <code>spring.http.clients.*</code>។ សម្រាប់អ្វីដែល properties មិនអាចបង្ហាញបាន
          ដូចជា authorization headers ប្រកាស configurer៖
        </p>
        <pre>
          <code>{SVC_CONFIGURER}</code>
        </pre>
        <p>ការដំណើរការលើ bookstore ជាមួយ endpoint 2 វិនាទី និង timeout 500 ms ខាងលើ៖</p>
        <pre>
          <code>{SVC_OUTPUT}</code>
        </pre>
        <p>
          កំហុសគឺជា exceptions ដូចគ្នានឹងដែល <code>RestClient</code> បោះ។ Inject
          interface ដូច bean ធម្មតា។ បើអ្នកត្រូវការ group ដែលប្រើ <code>WebClient</code> ប្រើ{' '}
          <code>WebClientHttpServiceGroupConfigurer</code> ជំនួស។
        </p>

        <h2>4. WebClient</h2>
        <pre>
          <code>{WEBCLIENT_POM}</code>
        </pre>
        <p>
          <code>WebClient</code> ជា client មិន block ដែលត្រឡប់ <code>Mono</code> និង{' '}
          <code>Flux</code>។ គ្មានអ្វីត្រូវបានផ្ញើរហូតដល់មានអ្វីមួយ subscribe។ Boot ផ្តល់
          prototype <code>WebClient.Builder</code>៖
        </p>
        <pre>
          <code>{WEBCLIENT_SERVICE}</code>
        </pre>
        <p>ដំណើរការក្នុង application Spring MVC ដោយ block លើលទ្ធផលក្នុងតេស្ត៖</p>
        <pre>
          <code>{WEBCLIENT_OUTPUT}</code>
        </pre>
        <p>
          កុំហៅ <code>.block()</code> ក្នុង request thread របស់ WebFlux ព្រោះវាធ្វើឱ្យ event loop គាំង។
          ក្នុង application Spring MVC ដែលមិនត្រូវការភាពស្របគ្នា{' '}
          <code>RestClient</code> សាមញ្ញជាង។ Read timeout បានបង្ហាញនៅទីនេះជា{' '}
          <code>WebClientRequestException</code> ដែលមានសារ null។
        </p>

        <h2>5. ការកំណត់សកល៖ spring.http.clients</h2>
        <p>Properties ទាំងនេះអនុវត្តចំពោះ client ដែលបាន auto-configure គ្រប់ប្រភេទ៖</p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Property</th>
                <th>ឥទ្ធិពល</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>spring.http.clients.connect-timeout</code></td>
                <td>ដែនកំណត់លើការបើក connection។</td>
              </tr>
              <tr>
                <td><code>spring.http.clients.read-timeout</code></td>
                <td>ដែនកំណត់លើការរង់ចាំទិន្នន័យ។</td>
              </tr>
              <tr>
                <td><code>spring.http.clients.redirects</code></td>
                <td><code>follow</code> ឬ <code>dont-follow</code>។</td>
              </tr>
              <tr>
                <td><code>spring.http.clients.cookie-handling</code></td>
                <td><code>enable</code>, <code>enable-when-possible</code> ឬ <code>disable</code>។ មិនកំណត់មានន័យថាតាមឥរិយាបថរបស់ library ដែលខុសគ្នារវាង libraries។</td>
              </tr>
              <tr>
                <td><code>spring.http.clients.ssl.bundle</code></td>
                <td>SSL bundle សម្រាប់ clients ទាំងអស់។</td>
              </tr>
              <tr>
                <td><code>spring.http.clients.imperative.factory</code></td>
                <td>បង្ខំ library សម្រាប់ <code>RestClient</code> និង <code>RestTemplate</code>។</td>
              </tr>
              <tr>
                <td><code>spring.http.clients.reactive.connector</code></td>
                <td>បង្ខំ library សម្រាប់ <code>WebClient</code>។</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>ការដំណើរការជាមួយតម្លៃទាំងនេះ លើ endpoint ដែលប្រើពេល 2 វិនាទី និងមួយទៀតដែល redirect៖</p>
        <pre>
          <code>{CLIENT_GLOBAL_PROPS}</code>
        </pre>
        <pre>
          <code>{CLIENT_GLOBAL_OUTPUT}</code>
        </pre>
        <p>
          <strong>Boot ជ្រើស library ពី classpath របស់អ្នក</strong> ហើយការបន្ថែម starter
          ដែលមិនពាក់ព័ន្ធអាចប្តូរវាបាន។ សម្រាប់ <code>RestClient</code> លំដាប់គឺ Apache
          HttpClient, Jetty, Reactor Netty, JDK client រួច simple JDK client។
          Bookstore បានប្រើ <code>JdkClientHttpRequestFactory</code>។ ការបន្ថែម{' '}
          <code>spring-boot-starter-webclient</code> បាននាំ Reactor Netty មក ហើយ{' '}
          <code>RestClient</code> ដដែលបានប្តូរទៅ <code>ReactorClientHttpRequestFactory</code>{' '}
          ដោយមិនផ្លាស់ប្តូរកូដ។ កំណត់ <code>spring.http.clients.imperative.factory</code> បើអ្នក
          ត្រូវការមួយជាក់លាក់។ សម្រាប់ <code>WebClient</code> លំដាប់គឺ Reactor Netty, Jetty,
          Apache HttpClient រួច JDK។
        </p>

        <h2>6. SSL bundles សម្រាប់ clients</h2>
        <p>
          ដើម្បីហៅ server ដែល JVM របស់អ្នកមិនទុកចិត្តវិញ្ញាបនបត្រ ដូចជាវិញ្ញាបនបត្រដែលចុះហត្ថលេខាដោយ
          CA ឯកជន ត្រូវកំណត់ <strong>SSL bundle</strong>៖ សំណុំមានឈ្មោះនៃ trust material
          និង keys។ មើល <Link to="/docs/spring-boot-core-features">មុខងារស្នូល</Link>{' '}
          អំពី bundles ឱ្យស៊ីជម្រៅ។ នៅទីនេះ bundle ផ្ទុកវិញ្ញាបនបត្ររបស់ server ហើយ{' '}
          <code>RestClientSsl</code> ដែល inject អនុវត្តវា៖
        </p>
        <pre>
          <code>{SSL_PROPS}</code>
        </pre>
        <pre>
          <code>{SSL_SERVICE}</code>
        </pre>
        <p>លើ port HTTPS ពិតជាមួយវិញ្ញាបនបត្រ self-signed ទាំងមាន និងគ្មាន bundle៖</p>
        <pre>
          <code>{SSL_OUTPUT}</code>
        </pre>
        <p>
          <code>WebClient</code> មានរឿងដូចគ្នាគឺ <code>WebClientSsl</code>។ ទម្រង់ property
          ទាំងពីរនេះក៏បានដំណើរការដែរ ហើយមិនត្រូវការកូដទេ៖
        </p>
        <pre>
          <code>{SSL_GLOBAL_PROPS}</code>
        </pre>
        <p>
          ដើម្បីអនុវត្ត bundle និងការកំណត់ផ្សេងទៀតជាមួយគ្នាក្នុងកូដ បង្កើត{' '}
          <code>HttpClientSettings.ofSslBundle(...)</code> ហើយបញ្ជូនវាទៅ{' '}
          <code>ClientHttpRequestFactoryBuilder.detect().build(settings)</code>។ កុំជួសជុលកំហុស{' '}
          <code>PKIX path building failed</code> ដោយទុកចិត្តវិញ្ញាបនបត្រទាំងអស់។
        </p>

        <h2>7. ការការពារ SSRF ជាមួយ InetAddressFilter</h2>
        <p>
          <strong>Server-side request forgery (SSRF)</strong> ជាការវាយប្រហារដែលអ្នកប្រើធ្វើឱ្យ server
          របស់អ្នកហៅអាសយដ្ឋានដែលគេជ្រើស ដូចជាទំព័រ admin ខាងក្នុង ឬសេវា metadata របស់ cloud។
          វាសំខាន់គ្រប់ពេលដែល URL មកពីការបញ្ចូលរបស់អ្នកប្រើ៖ webhooks, មុខងារ
          &ldquo;នាំចូលពី URL&rdquo; ឬកម្មវិធីទាញយករូបភាព។{' '}
          <code>InetAddressFilter</code> រឹតបន្តឹងអាសយដ្ឋាន IP ដែល client អាចទៅដល់ ក្រោយការដោះស្រាយ DNS។
          ពេលប្រកាសជា bean វាអនុវត្តចំពោះ client builders ដែលបាន auto-configure ទាំងអស់៖
        </p>
        <pre>
          <code>{SSRF_BEAN}</code>
        </pre>
        <p>ទាំង <code>RestClient</code> និង HTTP Service client ត្រូវបានបដិសេធពេលហៅ localhost៖</p>
        <pre>
          <code>{SSRF_OUTPUT}</code>
        </pre>
        <p>
          Exception នេះត្រូវបានបោះដោយផ្ទាល់ មិនរុំក្នុង{' '}
          <code>ResourceAccessException</code> ទេ ដូច្នេះចាប់វាដាច់ដោយឡែក។ Filter បានផ្តល់ចម្លើយទាំងនេះសម្រាប់{' '}
          <code>InetAddressFilter.externalAddresses()</code>៖
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>អាសយដ្ឋាន</th>
                <th>វាជាអ្វី</th>
                <th>អនុញ្ញាត</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>8.8.8.8</code></td>
                <td>សាធារណៈ</td>
                <td>បាទ/ចាស</td>
              </tr>
              <tr>
                <td><code>127.0.0.1</code></td>
                <td>Loopback</td>
                <td>ទេ</td>
              </tr>
              <tr>
                <td><code>10.0.0.1</code>, <code>192.168.1.1</code></td>
                <td>បណ្តាញឯកជន</td>
                <td>ទេ</td>
              </tr>
              <tr>
                <td><code>169.254.169.254</code></td>
                <td>Link-local ដែលជាអាសយដ្ឋាន metadata របស់ cloud</td>
                <td>ទេ</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          Factory methods ផ្សេងទៀតរួមមាន <code>InetAddressFilter.of(...)</code> ជាមួយជួរ CIDR,{' '}
          <code>internalAddresses()</code> និង <code>routable()</code> ហើយ filters បញ្ចូលគ្នាបានជាមួយ{' '}
          <code>and</code>, <code>or</code> និង <code>andNot</code>។ Bean អនុវត្តចំពោះ
          client គ្រប់មួយ រួមទាំងការហៅទៅសេវាខាងក្នុងរបស់អ្នក ដូច្នេះអនុវត្តតាម client តាមរយៈ{' '}
          <code>HttpClientSettings.defaults().withInetAddressFilter(filter)</code> បើអ្នកហៅទាំងពីរ។
          បើ client ឆ្លងកាត់ proxy, proxy ជាអ្នករក DNS ហើយ filter មិនអាចរឹតបន្តឹងអ្វីដែលវាទៅដល់បានទេ;
          បន្ថែមច្បាប់លើ proxy។
        </p>

        <h2>8. Caching</h2>
        <p>
          Cache abstraction របស់ Spring រក្សាលទ្ធផលរបស់ method ហើយត្រឡប់វាលើកក្រោយ
          ដោយមិនដំណើរការ method។ វាសមនឹងទិន្នន័យដែលថ្លៃក្នុងការយក ហើយកម្រផ្លាស់ប្តូរ។
          កូដទាំងអស់ក្នុងផ្នែកនេះ លើកលែង Redis ត្រូវបានដំណើរការ។
        </p>
        <pre>
          <code>{CACHE_POM}</code>
        </pre>
        <p>
          គ្មានអ្វីត្រូវបាន cache រហូតដល់អ្នកបន្ថែម <code>@EnableCaching</code>។ ឯកសារ Boot
          ណែនាំមិនឱ្យដាក់វាលើ main class ទេ ព្រោះវាធ្វើឱ្យ caching ចាំបាច់ក្នុងគ្រប់តេស្ត៖
        </p>
        <pre>
          <code>{CACHE_CONFIG}</code>
        </pre>
        <pre>
          <code>{CACHE_PROPS}</code>
        </pre>
        <pre>
          <code>{CACHE_SERVICE}</code>
        </pre>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Annotation</th>
                <th>ឥរិយាបថ</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>@Cacheable</code></td>
                <td>ពេល hit ត្រឡប់តម្លៃដែលរក្សាទុក ហើយរំលង method។ ពេល miss ដំណើរការវា ហើយរក្សាលទ្ធផល។</td>
              </tr>
              <tr>
                <td><code>@CachePut</code></td>
                <td>ដំណើរការ method ជានិច្ច ហើយរក្សាលទ្ធផល។ សម្រាប់រក្សា cache ឱ្យទាន់សម័យពេលសរសេរ។</td>
              </tr>
              <tr>
                <td><code>@CacheEvict</code></td>
                <td>ដក key មួយ ឬទាំងអស់ដោយ <code>allEntries = true</code>។</td>
              </tr>
              <tr>
                <td><code>@Caching</code></td>
                <td>បញ្ចូលទាំងនេះច្រើនលើ method មួយ។</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>ការរាប់ការហៅ database ពិតបានបង្ហាញថាច្បាប់នីមួយៗដំណើរការ៖</p>
        <pre>
          <code>{CACHE_OUTPUT}</code>
        </pre>
        <h3>អន្ទាក់</h3>
        <ul>
          <li>
            <strong>Self-invocation។</strong> Caching ដំណើរការតាមរយៈ proxy ដូច{' '}
            <code>@Transactional</code>។ <code>findThroughThis</code> បានទៅ database ពីរដង
            ព្រោះការហៅមិនដែលឆ្លងកាត់ proxy។ ហៅ cached methods ពី bean ផ្សេង។
          </li>
          <li>
            <strong>ការ cache entities។</strong> JPA entity ដែលបាន cache ត្រូវបាន detach
            ហើយទំនាក់ទំនង lazy របស់វានឹងបរាជ័យ។ Cache record ដូចខាងលើ។
          </li>
          <li>
            <strong>ទិន្នន័យហួសសម័យ។</strong> ធ្វើ evict លើគ្រប់ផ្លូវសរសេរ។ ជាមួយ instances
            ច្រើន និង cache ក្នុងម៉ាស៊ីន instance នីមួយៗមានច្បាប់ចម្លងផ្ទាល់ខ្លួន ដូច្នេះការ evict
            លើមួយមិនទៅដល់អ្នកផ្សេងទេ។ ប្រើរយៈពេលផុតកំណត់ខ្លី ឬ cache រួម។
          </li>
          <li>
            <strong>Stampedes។</strong> Misses ស្របគ្នាច្រើនសម្រាប់ key មួយ ដំណើរការ method ទាំងអស់។{' '}
            <code>@Cacheable(sync = true)</code> ឱ្យមួយដំណើរការ ខណៈផ្សេងទៀតរង់ចាំ លើ providers
            ដែលគាំទ្រ។
          </li>
          <li>
            <strong>ឈ្មោះដែលមិនបានរាយ។</strong> ពេលកំណត់ <code>spring.cache.cache-names</code>{' '}
            cache ដែលមិនបានរាយបរាជ័យពេលដំណើរការនៅពេលប្រើលើកដំបូង មិនមែនពេល startup ទេ។
          </li>
        </ul>
        <h3>Providers</h3>
        <p>
          ពេលគ្មាន bean <code>CacheManager</code> ផ្ទាល់ខ្លួន Boot សាកល្បងទាំងនេះតាមលំដាប់
          ហើយប្រើមួយដំបូងដែលវារកឃើញ៖ Generic (beans <code>Cache</code> ណាមួយ), JCache, Hazelcast, Infinispan,
          Couchbase, Redis, Caffeine, Cache2k, Simple។ បង្ខំមួយដោយ{' '}
          <code>spring.cache.type</code>។
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Provider</th>
                <th>បន្ថែម</th>
                <th>ប្រើវាពេល</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Simple</td>
                <td>គ្មានអ្វីទេ</td>
                <td>សាកល្បង។ <code>ConcurrentHashMap</code> ដែលគ្មានដែនកំណត់ទំហំ ឬរយៈពេលផុតកំណត់ ដូច្នេះមិនមែនសម្រាប់ production ទេ។</td>
              </tr>
              <tr>
                <td>Caffeine</td>
                <td><code>com.github.ben-manes.caffeine:caffeine</code></td>
                <td>Instance មួយ ឬទិន្នន័យដែលអាចខុសគ្នាបន្តិចរវាង instances។ លឿនបំផុត ដោយមិនឆ្លងបណ្តាញ។</td>
              </tr>
              <tr>
                <td>Redis</td>
                <td><code>spring-boot-starter-data-redis</code></td>
                <td>Instances ច្រើនត្រូវឃើញ entries ដូចគ្នា ឬ cache គួរនៅរស់ក្រោយ restart។</td>
              </tr>
              <tr>
                <td>None</td>
                <td><code>spring.cache.type=none</code></td>
                <td>បិទ caching ក្នុង environment មួយ។</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          <code>spring.cache.caffeine.spec</code> កំណត់ដែនកំណត់។ បើគ្មាន{' '}
          <code>maximumSize</code> ឬរយៈពេលផុតកំណត់ cache Caffeine ធំឡើងគ្មានព្រំដែន។ បើគ្មាន{' '}
          <code>recordStats</code> គ្មាន meter <code>cache.gets</code> ត្រូវបានចុះបញ្ជីសោះ។ ការបង្ហាញ{' '}
          <code>caches</code> ក្នុង Actuator រាយ caches ហើយ metric បង្ហាញចំនួន hit ពិត៖
        </p>
        <pre>
          <code>{CACHE_METRIC}</code>
        </pre>
        <h3>Redis ជា cache (បាន compile មិនបានដំណើរការ)</h3>
        <p>
          Redis ត្រូវការ <code>RedisCacheConfiguration</code> បើអ្នកចង់បានតម្លៃជា JSON ព្រោះលំនាំដើមគឺ
          Java serialization ដែលតម្រូវឱ្យ classes ជា <code>Serializable</code>។ មើល{' '}
          <Link to="/docs/spring-boot-data">ការចូលប្រើទិន្នន័យ</Link> សម្រាប់ properties connection។
        </p>
        <pre>
          <code>{REDIS_CACHE}</code>
        </pre>
        <pre>
          <code>{REDIS_CACHE_PROPS}</code>
        </pre>
        <p>
          Properties ទាំងនោះកំណត់លំនាំដើម ពេលអ្នកមិនផ្តល់ bean{' '}
          <code>RedisCacheConfiguration</code> ផ្ទាល់ខ្លួន។ បើគ្មានរយៈពេលផុតកំណត់ entries Redis នៅរហូតដល់ត្រូវបាន evict។
        </p>
        <h3>Caching ក្នុង tests</h3>
        <p>
          <code>@AutoConfigureCache</code> ពី <code>spring-boot-starter-cache-test</code>{' '}
          ជំនួស manager ដោយ no-op ដូច្នេះគ្មានអ្វីលេចធ្លាយរវាង tests។ នៅទីនេះវាបានផ្តល់{' '}
          <code>NoOpCacheManager</code> និងការហៅ database ពីរសម្រាប់ការរកពីរ។ មើល{' '}
          <Link to="/docs/spring-boot-testing">ការធ្វើតេស្ត</Link>។
        </p>
        <pre>
          <code>{NOOP_TEST}</code>
        </pre>

        <h2>9. Method validation</h2>
        <p>
          ពេលមាន <code>spring-boot-starter-validation</code> នៅលើ classpath អ្នកអាចដាក់ constraints
          លើ parameters និងតម្លៃត្រឡប់របស់ bean ណាក៏បាន បើ class មាន{' '}
          <code>@Validated</code>។ ប្រើវាដើម្បីការពារកិច្ចព្រមព្រៀងរបស់ service មិនថាអ្នកហៅជានរណាទេ។
          ការ validate request bodies ក្នុង controllers មានក្នុង{' '}
          <Link to="/docs/spring-boot-web">កម្មវិធី Web</Link>។
        </p>
        <pre>
          <code>{VALID_SERVICE}</code>
        </pre>
        <pre>
          <code>{VALID_OUTPUT}</code>
        </pre>
        <p>
          អន្ទាក់គឺ HTTP status។ ទីតាំង constraint សម្រេចអ្វីដែល client ឃើញ ហើយ
          endpoints ទាំងពីរនេះមានការបញ្ចូលមិនត្រឹមត្រូវដូចគ្នា៖
        </p>
        <pre>
          <code>{VALID_CONTROLLER}</code>
        </pre>
        <pre>
          <code>{VALID_HTTP}</code>
        </pre>
        <p>
          <code>ConstraintViolationException</code> ពី service មិនត្រូវបានចាត់ទុកជាកំហុសរបស់ client ទេ
          ដូច្នេះវាបង្ហាញជា 500។ បើការបញ្ចូលមិនត្រឹមត្រូវអាចទៅដល់ service ពី web ត្រូវ validate
          ក្នុង controller ឬ map exception នោះទៅ 400 ក្នុង{' '}
          <code>@RestControllerAdvice</code>។ <code>@Validated</code> ក៏ពឹងលើ proxy ដែរ ដូច្នេះ
          self-invocation រំលងវា។ Property{' '}
          <code>spring.validation.method.adapt-constraint-violations</code> បម្លែង violations ទាំងនេះទៅ{' '}
          <code>MethodValidationResult</code>។
        </p>

        <h2>10. ការផ្ញើ email</h2>
        <pre>
          <code>{MAIL_POM}</code>
        </pre>
        <p>
          Boot បង្កើត <code>JavaMailSender</code> តែពេលកំណត់ <code>spring.mail.host</code>។
          បើគ្មានវា ការ inject sender បរាជ័យពេល startup។ កំណត់ timeouts៖ ឯកសារព្រមានថាលំនាំដើមខ្លះ
          គ្មានដែនកំណត់ ដូច្នេះ mail server ដែលមិនឆ្លើយតបអាច block thread ជារៀងរហូត។
        </p>
        <pre>
          <code>{MAIL_PROPS}</code>
        </pre>
        <pre>
          <code>{MAIL_SERVICE}</code>
        </pre>
        <p>
          កូដនេះបានដំណើរការលើ SMTP listener តូចមួយក្នុងម៉ាស៊ីន ជាមួយ timeout properties បីខាងលើ
          ដោយគ្មាន authentication ឬ TLS ដែលមិនត្រូវបានតេស្ត។ Listener បានទទួល៖
        </p>
        <pre>
          <code>{MAIL_OUTPUT}</code>
        </pre>
        <p>
          Method ទីពីរបានផ្ញើសារ <code>multipart</code> ដែលមានផ្នែក plain text និង HTML
          ដែល mail clients ភាគច្រើនចូលចិត្ត។ ការផ្ញើ block លើការហៅបណ្តាញ ដូច្នេះធ្វើវាក្រោយ
          transaction commit ហើយនៅក្រៅ request thread ដោយ <code>@Async</code> ឬ queue
          ហើយគិតពីការសាកឡើងវិញ។ <code>spring.mail.test-connection=true</code> ពិនិត្យ server
          ពេល startup។ ពេល server ដាច់ startup បានបរាជ័យដោយ <code>java.net.ConnectException: Connection refused</code>{' '}
          ដូច្នេះការដាច់ mail អាចបញ្ឈប់ application របស់អ្នកមិនឱ្យ start។
        </p>

        <h2>11. ការជ្រើសបច្ចេកវិទ្យា messaging</h2>
        <p>
          Messaging ឱ្យសេវាធ្វើការជាមួយគ្នាដោយមិនរង់ចាំគ្នា៖ producer ផ្ញើ ហើយបន្តទៅមុខ
          ហើយ broker កាន់សាររហូតដល់ consumer រួចរាល់។
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>បច្ចេកវិទ្យា</th>
                <th>Starter</th>
                <th>ជ្រើសវាពេល</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Kafka</td>
                <td><code>spring-boot-starter-kafka</code></td>
                <td>Event streams បរិមាណខ្ពស់ ដែល consumers ច្រើនអាន ហើយអាចចាក់ឡើងវិញ។ សារនៅក្នុង log ក្រោយត្រូវបានអាន។</td>
              </tr>
              <tr>
                <td>RabbitMQ</td>
                <td><code>spring-boot-starter-amqp</code></td>
                <td>Task queues ជាមួយ routing ដែលបត់បែន។ សារបាត់ពេលត្រូវបាន acknowledge។</td>
              </tr>
              <tr>
                <td>JMS (Artemis, ActiveMQ)</td>
                <td><code>spring-boot-starter-artemis</code>, <code>spring-boot-starter-activemq</code></td>
                <td>អ្នកត្រូវភ្ជាប់ជាមួយ JMS broker ដែលមានស្រាប់ ឬចង់បាន broker embedded សម្រាប់ application តែមួយ។</td>
              </tr>
              <tr>
                <td>Pulsar</td>
                <td><code>spring-boot-starter-pulsar</code></td>
                <td>អ្នកដំណើរការ Pulsar សម្រាប់ multi-tenancy និង tiered storage របស់វា។</td>
              </tr>
              <tr>
                <td>Spring Integration</td>
                <td><code>spring-boot-starter-integration</code></td>
                <td>អ្នកភ្ជាប់ប្រព័ន្ធជាមួយ pipelines filter, transform និង route។ វានៅលើ transports មិនមែនជា broker ទេ។</td>
              </tr>
              <tr>
                <td>RSocket</td>
                <td><code>spring-boot-starter-rsocket</code></td>
                <td>សេវាពីរត្រូវការ streaming ផ្ទាល់ទាំងពីរទិស ដោយគ្មាន broker។</td>
              </tr>
              <tr>
                <td>WebSockets</td>
                <td><code>spring-boot-starter-websocket</code></td>
                <td>Server របស់អ្នក push ការធ្វើបច្ចុប្បន្នភាពផ្ទាល់ទៅ browsers។</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          ច្បាប់ពីរអនុវត្តចំពោះ brokers ទាំងអស់។ ការបញ្ជូនគឺយ៉ាងហោចណាស់ម្តង ដូច្នេះ consumer
          អាចឃើញសារដដែលពីរដង ហើយត្រូវដោះស្រាយវាបាន ឧទាហរណ៍ដោយកត់ត្រា ids ដែលបានដំណើរការ។
          ហើយការផ្ញើសារក្នុង database transaction មិនមែនអាតូមិកជាមួយ commit ទេ៖ បើ commit បរាជ័យ
          សារនៅតែបានទៅហើយ។ វិធីជួសជុលធម្មតាគឺ transactional outbox pattern ដែលអ្នកសរសេរសារទៅ
          table ក្នុង transaction ដដែល ហើយ process ដាច់ដោយឡែកបោះផ្សាយវា។
        </p>

        <h2>12. Apache Kafka</h2>
        <p>
          <strong>Topic</strong> របស់ Kafka គឺជា log សរសេរបន្តបន្ទាប់ ដែលបំបែកជា partitions។ Consumers ក្នុង{' '}
          <strong>group</strong> ដូចគ្នាចែករំលែក partitions ក្នុងចំណោមពួកគេ។ កូដនេះបានដំណើរការពីដើមដល់ចប់
          លើ broker embedded ពី <code>spring-boot-starter-kafka-test</code>; វាមិនបានដំណើរការលើ cluster production ទេ។
        </p>
        <pre>
          <code>{KAFKA_PROPS}</code>
        </pre>
        <p>
          Serializers លំនាំដើមដោះស្រាយតែ strings ដូច្នេះ JSON ត្រូវការ classes Jackson ខាងលើ ហើយ
          consumer ត្រូវដឹងថា packages ណាដែលវាអាច deserialize។ បើគ្មាន{' '}
          <code>auto-offset-reset=earliest</code>, group ថ្មីចាប់ផ្តើមនៅចុង topic ហើយរំលង
          អ្វីដែលមានស្រាប់។ Bean <code>NewTopic</code> បង្កើត topic ពេល startup៖
        </p>
        <pre>
          <code>{KAFKA_TOPIC}</code>
        </pre>
        <pre>
          <code>{KAFKA_PRODUCER}</code>
        </pre>
        <pre>
          <code>{KAFKA_CONSUMER}</code>
        </pre>
        <p>
          <code>send</code> ត្រឡប់ future ហើយការបរាជ័យបង្ហាញតែនៅទីនោះ ដូច្នេះត្រូវដោះស្រាយវា។ Listener
          ដែលបោះ exception ជានិច្ច block partition របស់វា ដូច្នេះផ្តល់ error handler ឱ្យវា។ Bean{' '}
          <code>CommonErrorHandler</code> ត្រូវបាន container factory លំនាំដើមយកទៅប្រើដោយស្វ័យប្រវត្តិ៖
        </p>
        <pre>
          <code>{KAFKA_ERRORS}</code>
        </pre>
        <p>តេស្ត និងលទ្ធផលរបស់វា៖</p>
        <pre>
          <code>{KAFKA_TEST}</code>
        </pre>
        <pre>
          <code>{KAFKA_OUTPUT}</code>
        </pre>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Property</th>
                <th>គោលបំណង</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>spring.kafka.bootstrap-servers</code></td>
                <td>អាសយដ្ឋាន broker។</td>
              </tr>
              <tr>
                <td><code>spring.kafka.consumer.group-id</code></td>
                <td>Consumer group។</td>
              </tr>
              <tr>
                <td><code>spring.kafka.producer.acks</code></td>
                <td><code>all</code> រង់ចាំ in-sync replicas ទាំងអស់៖ ជម្រើសមានសុវត្ថិភាពបំផុត។</td>
              </tr>
              <tr>
                <td><code>spring.kafka.producer.transaction-id-prefix</code></td>
                <td>បើក transactions ហើយ auto-configure <code>KafkaTransactionManager</code>។</td>
              </tr>
              <tr>
                <td><code>spring.kafka.listener.concurrency</code></td>
                <td>Listener threads ក្នុងមួយ listener។ ច្រើនជាងចំនួន partitions គឺខ្ជះខ្ជាយ។</td>
              </tr>
              <tr>
                <td><code>spring.kafka.listener.ack-mode</code></td>
                <td>ពេលដែល offsets ត្រូវបាន commit។</td>
              </tr>
              <tr>
                <td><code>spring.kafka.retry.topic.enabled</code></td>
                <td>ការសាកឡើងវិញមិន block តាមរយៈ retry topics ដាច់ដោយឡែក។</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          ការកំណត់ Kafka ដែល Boot គ្មាន property ដាក់ក្នុង{' '}
          <code>spring.kafka.properties[...]</code> ឬដូចគ្នានៅក្រោម{' '}
          <code>consumer</code>, <code>producer</code>, <code>admin</code> ឬ <code>streams</code>។
          សម្រាប់ stream processing បន្ថែម <code>org.apache.kafka:kafka-streams</code> និង{' '}
          <code>@EnableKafkaStreams</code>; application id មកពី{' '}
          <code>spring.kafka.streams.application-id</code> ឬបើមិនមាន{' '}
          <code>spring.application.name</code>។
        </p>

        <h2>13. RabbitMQ</h2>
        <p>
          RabbitMQ បញ្ជូនសារតាមផ្លូវ៖ producer បោះផ្សាយទៅ <strong>exchange</strong> ហើយ{' '}
          <strong>bindings</strong> សម្រេចថា <strong>queues</strong> ណាទទួលច្បាប់ចម្លង ដោយផ្អែកលើ routing key។
          បាន compile ជាមួយ Boot 4.1.2 ប៉ុន្តែមិនបានដំណើរការទេ ព្រោះគ្មាន broker។
        </p>
        <pre>
          <code>{RABBIT_PROPS}</code>
        </pre>
        <p>
          Beans <code>Queue</code>, <code>Exchange</code> និង <code>Binding</code> ត្រូវបានប្រកាសលើ broker
          ដោយស្វ័យប្រវត្តិ ហើយ bean <code>MessageConverter</code> ត្រូវបានប្រើដោយទាំងសងខាង៖
        </p>
        <pre>
          <code>{RABBIT_TOPOLOGY}</code>
        </pre>
        <pre>
          <code>{RABBIT_CODE}</code>
        </pre>
        <p>
          អន្ទាក់ដែលត្រូវដឹង៖ ពេលបិទការសាកឡើងវិញ listener ដែលបោះ exception នឹងឱ្យសាររបស់វាត្រូវបានបញ្ជូនឡើងវិញជារៀងរហូត
          តាមឯកសារ។ សារមិនល្អមួយអាចវិលគ្មានទីបញ្ចប់។ បើកការសាកឡើងវិញ ដូចក្នុង properties ខាងលើ
          ហើយផ្តល់ dead-letter exchange ឱ្យ queue ដូច្នេះសារដែលបរាជ័យជានិច្ចត្រូវបានផ្លាស់ចេញ។
          អ្នកក៏អាចបោះ <code>AmqpRejectAndDontRequeueException</code> សម្រាប់សារដែលអ្នកដឹងថាមិនអាចជោគជ័យ។{' '}
          <code>spring.rabbitmq.addresses</code> ជំនួស host និង port ហើយអាសយដ្ឋាន{' '}
          <code>amqps</code> បើក TLS។
        </p>

        <h2>14. JMS</h2>
        <p>
          JMS ជា messaging API ស្តង់ដារ Java ដែលអនុវត្តដោយ brokers ដូចជា ActiveMQ Artemis។ Boot
          កំណត់ <code>ConnectionFactory</code>, <code>JmsClient</code> និង listener containers។
          នេះបានដំណើរការលើ broker Artemis embedded នៅក្នុង application៖
        </p>
        <pre>
          <code>{JMS_POM}</code>
        </pre>
        <pre>
          <code>{JMS_PROPS}</code>
        </pre>
        <pre>
          <code>{JMS_CODE}</code>
        </pre>
        <pre>
          <code>{JMS_LISTENER}</code>
        </pre>
        <pre>
          <code>{JMS_OUTPUT}</code>
        </pre>
        <p>ដើម្បីភ្ជាប់ទៅ broker ដាច់ដោយឡែក (មិនបានដំណើរការ)៖</p>
        <pre>
          <code>{JMS_NATIVE_PROPS}</code>
        </pre>
        <p>
          Broker embedded រក្សាសារក្នុង memory តាមលំនាំដើម (
          <code>spring.artemis.embedded.persistent=false</code>) ដូច្នេះវាបាត់ពេល restart៖ ល្អសម្រាប់ tests
          មិនមែនសម្រាប់ការងារពិតទេ។ Boot រុំ factory ក្នុង <code>CachingConnectionFactory</code> ដែលកែសម្រួលដោយ{' '}
          <code>spring.jms.cache.*</code>។ <code>spring.jms.listener.max-concurrency</code> កំណត់ listener
          threads ហើយ <code>spring.jms.pub-sub-domain=true</code> ប្តូរ destinations ពី queues ទៅ topics។
          Listener sessions ជា transacted តាមលំនាំដើម ដូច្នេះការបន្ថែម <code>@Transactional</code> លើ listener
          ភ្ជាប់ការងារ database របស់អ្នកទៅនឹង acknowledgement របស់សារ។ សម្រាប់ ActiveMQ Classic ប្រើ{' '}
          <code>spring-boot-starter-activemq</code> និង <code>spring.activemq.*</code>។
        </p>

        <h2>15. Apache Pulsar</h2>
        <p>
          Spring for Apache Pulsar ផ្តល់ <code>PulsarTemplate</code> និង <code>@PulsarListener</code>។
          បាន compile ជាមួយ Boot 4.1.2 ប៉ុន្តែមិនបានដំណើរការទេ។ URLs ខាងក្រោមជាលំនាំដើម៖
        </p>
        <pre>
          <code>{PULSAR_PROPS}</code>
        </pre>
        <pre>
          <code>{PULSAR_CODE}</code>
        </pre>
        <pre>
          <code>{PULSAR_TOPIC}</code>
        </pre>
        <p>
          <code>subscriptionType</code> សម្រេចរបៀបដែល consumers ចែករំលែក topic; លំនាំដើមរបស់ property គឺ{' '}
          <code>exclusive</code> មានន័យថា consumer មួយក្នុងពេលតែមួយ ដូច្នេះការពង្រីកត្រូវការ{' '}
          <code>Shared</code> ឬ <code>Key_Shared</code>។ <code>@PulsarReader</code> អានពីទីតាំងដែលអ្នកជ្រើស
          ដោយគ្មាន subscription។ <code>spring.pulsar.transaction.enabled=true</code> បើកការគាំទ្រ transaction។
          ឈ្មោះនៅក្រោម <code>spring.pulsar.client.authentication.param.*</code> មិនមាន relaxed binding ទេ
          ហើយត្រូវតែត្រូវនឹង auth plugin ពិតប្រាកដ។
        </p>

        <h2>16. Spring Integration</h2>
        <p>
          Spring Integration ធ្វើគំរូដំណើរការជាសារដែលឆ្លងកាត់ channels និងជំហាន តាមរបៀប enterprise
          integration patterns។ Adapters សម្រាប់ឯកសារ, FTP, HTTP, JDBC, MQTT និងផ្សេងទៀតមកជា modules{' '}
          <code>spring-integration-*</code> បន្ថែម។ បន្ថែម <code>spring-boot-starter-integration</code>; Boot បើកវា
          ដោយមិនត្រូវការ <code>@EnableIntegration</code>។ នេះបានដំណើរការដូចបង្ហាញ៖
        </p>
        <pre>
          <code>{SI_CONFIG}</code>
        </pre>
        <pre>
          <code>{SI_GATEWAY}</code>
        </pre>
        <pre>
          <code>{SI_OUTPUT}</code>
        </pre>
        <p>
          ចំណងជើងទទេត្រូវបាន filter ទម្លាក់ ដូច្នេះគ្មានការឆ្លើយតបត្រឡប់មក ហើយ gateway បានត្រឡប់{' '}
          <code>null</code> ពេល reply timeout របស់វាចប់។ កំណត់ <code>defaultReplyTimeout</code> គ្រប់ពេលដែល flow អាច
          filter សារ បើមិនដូច្នោះទេ អ្នកហៅអាចរង់ចាំយូរ។ Polling endpoints ប្រើការកំណត់{' '}
          <code>spring.integration.poller.*</code>។ ប្រើវាពេលអ្នកមាន pipelines ពិតដែលត្រូវភ្ជាប់។
          សម្រាប់ listener មួយ និងការហៅ service មួយ annotations ធម្មតាក្នុងផ្នែកខាងលើសាមញ្ញជាង។
        </p>

        <h2>17. RSocket</h2>
        <p>
          RSocket ជា binary protocol លើ connection តែមួយដែលនៅបានយូរ គាំទ្រ request-response, streams និង
          ការហៅទាំងពីរទិស។ បន្ថែម <code>spring-boot-starter-rsocket</code>។ ការកំណត់ port ចាប់ផ្តើម
          server ដាច់ដោយឡែក។ ក្នុង application WebFlux កំណត់ <code>spring.rsocket.server.mapping-path</code> និង{' '}
          <code>spring.rsocket.server.transport=websocket</code> ដើម្បីប្រើ web server រួមគ្នាជំនួសវិញ។ នេះបានដំណើរការលើ TCP៖
        </p>
        <pre>
          <code>{RSOCKET_PROPS}</code>
        </pre>
        <pre>
          <code>{RSOCKET_SERVER}</code>
        </pre>
        <pre>
          <code>{RSOCKET_CLIENT}</code>
        </pre>
        <pre>
          <code>{RSOCKET_OUTPUT}</code>
        </pre>
        <p>
          <code>RSocketRequester.Builder</code> ជា prototype bean ព្រោះវាមាន state។ ជ្រើស RSocket សម្រាប់
          streaming រវាងសេវាដែលអ្នកគ្រប់គ្រង។ Browsers និង clients សាធារណៈភាគច្រើនមិននិយាយវាទេ
          ដូច្នេះប្រើ HTTP ឬ gRPC នៅគែមទាំងនោះ។
        </p>

        <h2>18. WebSockets</h2>
        <p>
          WebSocket គឺជា connection ពីរទិសជាប់រហូតរវាង browser និង server។ បន្ថែម{' '}
          <code>spring-boot-starter-websocket</code> ទៅ application Spring MVC។ អ្នកអាចធ្វើការនៅកម្រិតពីរ។
          អ្វីៗទាំងអស់នេះត្រូវបានដំណើរការលើ Tomcat embedded ពិត។
        </p>
        <h3>Raw handler</h3>
        <p>ប្រើវាពេលអ្នកកំណត់ទម្រង់សារផ្ទាល់ខ្លួន៖</p>
        <pre>
          <code>{WS_HANDLER}</code>
        </pre>
        <pre>
          <code>{WS_CONFIG}</code>
        </pre>
        <pre>
          <code>{WS_OUTPUT}</code>
        </pre>
        <p>
          WebSockets មិនត្រូវបានកំណត់ដោយ same-origin policy របស់ browser ទេ ដូច្នេះ server ត្រូវពិនិត្យ។
          Spring ពិនិត្យ ហើយបានបដិសេធ origin ផ្សេងជាមួយ 403។ ដាក់ឈ្មោះ origins ពិតរបស់អ្នកក្នុង{' '}
          <code>setAllowedOrigins</code>; កុំប្រើ <code>*</code> លើ socket ដែលមាន authentication។
        </p>
        <h3>STOMP messaging</h3>
        <p>
          STOMP បន្ថែម destinations និង subscriptions ពីលើ ដូច្នេះអ្នកបាន publish និង subscribe ដោយកូដតិចបំផុត។
          ប្រើវាសម្រាប់ការជូនដំណឹង browser។
        </p>
        <pre>
          <code>{STOMP_CONFIG}</code>
        </pre>
        <pre>
          <code>{STOMP_CONTROLLER}</code>
        </pre>
        <pre>
          <code>{STOMP_OUTPUT}</code>
        </pre>
        <p>
          Simple broker នៅក្នុង memory និងក្នុង instance មួយ។ ជាមួយ instances ច្រើន សារដែលបោះផ្សាយលើមួយ
          មិនដែលទៅដល់ clients ដែលភ្ជាប់ទៅមួយផ្សេងទេ ដូច្នេះប្រើ <code>enableStompBrokerRelay</code> ជាមួយ
          STOMP broker ពិត។ Load balancer ក៏ត្រូវអនុញ្ញាតការ upgrade ហើយ sessions ជាប់នឹង instance មួយ។
          សម្រាប់ applications reactive Boot ប្រើ <code>spring-boot-starter-webflux</code> បូក{' '}
          <code>jakarta.websocket:jakarta.websocket-api</code>។
        </p>

        <h2>19. Spring Batch</h2>
        <p>
          Spring Batch ដំណើរការបរិមាណធំជា chunks ដោយរក្សាវឌ្ឍនភាពក្នុង database ដូច្នេះ job
          ដែលបរាជ័យអាច restart ពីកន្លែងដែលវាឈប់។ <strong>Job</strong> មាន <strong>steps</strong> ហើយ
          chunk step អាន items ដំណើរការ ហើយសរសេរពួកវាក្នុង transactions។ ការជ្រើស starter សម្រេចកន្លែងដែល state របស់ job ស្ថិតនៅ៖
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Starter</th>
                <th>Job repository</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>spring-boot-starter-batch</code></td>
                <td>ក្នុង memory។ State បាត់ពេល JVM ចេញ ដូច្នេះ jobs ដែលបរាជ័យមិនអាច restart ពេលក្រោយបានទេ។</td>
              </tr>
              <tr>
                <td><code>spring-boot-starter-batch-jdbc</code></td>
                <td>SQL tables។ ប្រើវាក្នុង production។</td>
              </tr>
              <tr>
                <td><code>spring-boot-starter-batch-data-mongodb</code></td>
                <td>MongoDB។</td>
              </tr>
            </tbody>
          </table>
        </div>
        <pre>
          <code>{BATCH_POM}</code>
        </pre>
        <p>
          Spring Batch 6 បានផ្លាស់ packages ដូច្នេះ imports ចាស់បរាជ័យ។ សូមកត់សម្គាល់{' '}
          <code>org.springframework.batch.core.job.Job</code>,{' '}
          <code>org.springframework.batch.core.step.Step</code> និង{' '}
          <code>org.springframework.batch.infrastructure.item</code>។ Job នេះបានដំណើរការលើ H2៖
        </p>
        <pre>
          <code>{BATCH_CONFIG}</code>
        </pre>
        <pre>
          <code>{BATCH_LOG}</code>
        </pre>
        <pre>
          <code>{BATCH_RESULT}</code>
        </pre>
        <p>
          Items បួនត្រូវបានអាន ហើយមួយត្រូវបាន processor filter សល់បីដែលបានសរសេរក្នុងពីរ chunks។ Boot បានបង្កើត tables{' '}
          <code>BATCH_*</code> ព្រោះ database ជា embedded។ លើ database ពិត កំណត់{' '}
          <code>spring.batch.jdbc.initialize-schema=always</code> ម្តង ឬល្អជាងនេះ បន្ថែម scripts ទៅ migrations របស់អ្នក។
        </p>
        <ul>
          <li>
            <strong>ការដំណើរការ។</strong> Bean <code>Job</code> តែមួយដំណើរការពេល startup ហើយ application
            ចេញពេលវាបញ្ចប់ បើគ្មានអ្វីផ្សេងកំពុងដំណើរការ។ ជាមួយ jobs ច្រើន កំណត់ <code>spring.batch.job.name</code>។ កំណត់{' '}
            <code>spring.batch.job.enabled=false</code> ដើម្បីចាប់ផ្តើម jobs ដោយខ្លួនឯង; នៅទីនេះវាមិនទុក executions ក្នុង table ទេ។
          </li>
          <li>
            <strong>Parameters។</strong> បញ្ជូន job parameters ដោយគ្មានសញ្ញាដាច់។ Arguments ដែលមាន{' '}
            <code>--</code> ក្លាយជា Spring properties ហើយ job មិនអើពើពួកវា ដូច្នេះមានតែ <code>runDate</code> ដែលទៅដល់ job នៅទីនេះ៖
          </li>
        </ul>
        <pre>
          <code>{BATCH_ARGS}</code>
        </pre>
        <p>
          ការ restart job ដែលបរាជ័យតម្រូវឱ្យមាន parameters ទាំងអស់របស់វាម្តងទៀត ព្រោះពួកវាមិនត្រូវបានចម្លងពី
          execution មុនទេ។ ដើម្បីចង្អុល Batch ទៅ database ផ្ទាល់ខ្លួន ប្រើ <code>@BatchDataSource</code> ជាមួយ{' '}
          <code>defaultCandidate = false</code>។ ការបន្ថែម <code>@EnableBatchProcessing</code> បិទ
          auto-configuration batch របស់ Boot ទាំងស្រុង រួមទាំងការរៀបចំ schema។
        </p>

        <h2>20. Quartz scheduler</h2>
        <p>
          <code>@Scheduled</code> ដែលមានក្នុង <Link to="/docs/spring-boot-core-features">មុខងារស្នូល</Link>{' '}
          គ្រប់គ្រាន់សម្រាប់ការងារតាមកាលកំណត់ភាគច្រើន។ ជ្រើស Quartz ជាមួយ <code>spring-boot-starter-quartz</code>{' '}
          ពេល schedules ត្រូវនៅរស់ក្រោយ restart ផ្លាស់ប្តូរពេលដំណើរការ ឬដំណើរការតែម្តងក្នុង cluster។ Beans{' '}
          <code>JobDetail</code>, <code>Trigger</code> និង{' '}
          <code>Calendar</code> ចុះបញ្ជីដោយស្វ័យប្រវត្តិ។ នេះបានដំណើរការដូចបង្ហាញ៖
        </p>
        <pre>
          <code>{QUARTZ_JOB}</code>
        </pre>
        <pre>
          <code>{QUARTZ_SCHEDULE}</code>
        </pre>
        <p>
          <strong>Inject beans តាម constructor។</strong> ឯកសារ Boot បង្ហាញ setter ធម្មតាសម្រាប់ bean
          ប៉ុន្តែពេលដំណើរការទម្រង់នោះលើ 4.1.2 bean នៅតែ null ហើយ job បានបរាជ័យ៖
        </p>
        <pre>
          <code>{QUARTZ_NPE}</code>
        </pre>
        <p>
          មានតែ job data ដូចជា <code>audience</code> នៅទីនេះ ដែលត្រូវបាន bind តាម setter ធម្មតា។ ជាមួយ constructor ដូចខាងលើ
          job បានដំណើរការ ហើយកត់ត្រា <code>reminding buyers</code>។ ការបរាជ័យ job បែបនេះមិនបញ្ឈប់ application ទេ៖
          Quartz គ្រាន់តែកត់ត្រាកំហុស ដូច្នេះត្រូវមើល logs របស់អ្នក។
        </p>
        <h3>Jobs ដែលនៅជាប់</h3>
        <p>
          តាមលំនាំដើម jobs នៅក្នុង memory (<code>RAMJobStore</code>)។ JDBC store រក្សាវាក្នុង database៖
        </p>
        <pre>
          <code>{QUARTZ_JDBC_PROPS}</code>
        </pre>
        <p>
          ប្រយ័ត្នជាមួយ <code>spring.quartz.jdbc.initialize-schema</code>។ លើ embedded database លំនាំដើម{' '}
          <code>embedded</code> បានបង្កើត tables <code>QRTZ_*</code> ក្នុងការដំណើរការនេះ។ Scripts ស្តង់ដារ <strong>លុប tables
          ដែលមានស្រាប់</strong> ដែលលុប triggers ទាំងអស់រាល់ពេល restart ដូច្នេះកុំប្រើ <code>always</code> ក្នុង production។
          បង្កើត tables ម្តងតាមរយៈ migration ហើយប្រើ <code>never</code>។ Jobs ដែលកំណត់ដោយ configuration មិនជំនួស
          jobs ដែលរក្សាទុកទេ លុះត្រាតែ <code>spring.quartz.overwrite-existing-jobs=true</code>។ ការកំណត់សម្រាប់ clustering និង thread
          pool ដាក់ក្នុង <code>spring.quartz.properties.*</code>។ កំណត់{' '}
          <code>spring.quartz.wait-for-jobs-to-complete-on-shutdown=true</code> ដើម្បីឱ្យ jobs ដែលកំពុងដំណើរការបញ្ចប់។
        </p>

        <h2>21. gRPC</h2>
        <p>
          ថ្មីក្នុង Spring Boot 4.1។ gRPC ជា RPC framework ប្រសិទ្ធភាពខ្ពស់ ដែលប្រើ HTTP/2 និង Protocol Buffers ជា binary។
          វាសមនឹងការហៅរវាងសេវាខាងក្នុង ជាពិសេសឆ្លងភាសា និងជាមួយ streaming; សម្រាប់ APIs សាធារណៈ និង
          browsers, REST ជាធម្មតាងាយជាង។ នេះបានដំណើរការលើ port បណ្តាញពិតលើ Netty។
        </p>
        <p>
          Boot គ្រប់គ្រង build plugin។ ជាមួយ <code>spring-boot-starter-parent</code> មិនត្រូវការ version ឬការកំណត់
          execution របស់ plugin ទេ ហើយឯកសារក្នុង <code>src/main/proto</code> ត្រូវបាន compile ពេល build៖
        </p>
        <pre>
          <code>{GRPC_PLUGIN}</code>
        </pre>
        <pre>
          <code>{GRPC_POM}</code>
        </pre>
        <pre>
          <code>{GRPC_PROTO}</code>
        </pre>
        <p>
          Extend base class ដែលបានបង្កើត ហើយសម្គាល់វាជា <code>@GrpcService</code>។ រាយការណ៍កំហុសដោយ{' '}
          <code>Status</code> មិនមែនដោយបោះ exception ធម្មតាទេ៖
        </p>
        <pre>
          <code>{GRPC_SERVER}</code>
        </pre>
        <p>
          នៅផ្នែក client <code>@ImportGrpcClients</code> បង្កើត stub bean។ <code>target</code> របស់វាជាឈ្មោះ channel
          ដែល properties បកទៅជាអាសយដ្ឋាន ដូច HTTP Service groups៖
        </p>
        <pre>
          <code>{GRPC_CLIENT}</code>
        </pre>
        <pre>
          <code>{GRPC_PROPS}</code>
        </pre>
        <p>តេស្តមួយបាន inject <code>CatalogGrpc.CatalogBlockingStub</code> ហើយហៅវា៖</p>
        <pre>
          <code>{GRPC_OUTPUT}</code>
        </pre>
        <p>
          Server ស្តាប់លើ port 9090 តាមលំនាំដើម។ <code>spring.grpc.server.port=0</code> ជ្រើស port ចៃដន្យសម្រាប់ tests។
          ពេលមាន <code>grpc-services</code> នៅលើ classpath, Boot បន្ថែម reflection ដូច្នេះឧបករណ៍ដូចជា <code>grpcurl</code>{' '}
          អាចមើលសេវារបស់អ្នក និងសេវា health ស្តង់ដារ; បិទពួកវាដោយ{' '}
          <code>spring.grpc.server.reflection.enabled=false</code> និង{' '}
          <code>spring.grpc.server.health.enabled=false</code>។ TLS ប្រើ SSL bundles តាមរយៈ{' '}
          <code>spring.grpc.server.ssl.bundle</code> លើ server និង <code>ssl.bundle</code> ក្រោម channel លើ client។
          Tests អាចប្រើ <code>@AutoConfigureTestGrpcTransport</code> ដើម្បីដំណើរការក្នុង process។ ដើម្បីបម្រើ gRPC ពី Tomcat ជំនួស
          Netty ធ្វើតាម{' '}
          <Ext href={`${BOOT_DOCS}/reference/io/grpc.html`}>reference gRPC</Ext>; រឿងនោះ bundles និង test transport
          មិនត្រូវបានដំណើរការសម្រាប់ទំព័រនេះទេ។
        </p>

        <h2>22. Spring Web Services (SOAP)</h2>
        <p>
          ប្រើ <code>spring-boot-starter-webservices</code> ពេលអ្នកត្រូវបង្ហាញ ឬហៅ SOAP API ដែលជារឿងធម្មតាជាមួយធនាគារ
          រដ្ឋាភិបាល និងប្រព័ន្ធសហគ្រាសចាស់ៗ។ កុំជ្រើសវាសម្រាប់ APIs ថ្មី។ Starter រួមបញ្ចូល Spring MVC ហើយនេះ
          បានដំណើរការលើ Tomcat។ Boot ចុះបញ្ជី servlet នៅ <code>/services</code> ហើយអ្នកបន្ថែម beans <code>@Endpoint</code>៖
        </p>
        <pre>
          <code>{SOAP_ENDPOINT}</code>
        </pre>
        <pre>
          <code>{WS_SOAP_PROPS}</code>
        </pre>
        <p>ការ <code>POST</code> SOAP envelope បានត្រឡប់៖</p>
        <pre>
          <code>{SOAP_OUTPUT}</code>
        </pre>
        <p>
          <code>spring.webservices.wsdl-locations</code> បោះផ្សាយឯកសារ WSDL និង XSD ក្នុងថតនោះ៖{' '}
          <code>/services/titles.xsd</code> បានត្រឡប់ 200 ពេលកំណត់វា ហើយ 405 មុននោះ។ ដើម្បីហៅសេវា SOAP ត្រូវ inject{' '}
          <code>WebServiceTemplateBuilder</code> ដែលបាន auto-configure។ Boot ផ្តល់ builder ប៉ុន្តែគ្មាន bean{' '}
          <code>WebServiceTemplate</code> ទេ៖
        </p>
        <pre>
          <code>{SOAP_CLIENT}</code>
        </pre>
        <p>
          សេវាពិតជាធម្មតាប្រើ classes JAXB ដែលបង្កើតពី XSD ជាមួយ marshaller ជំនួសធាតុ DOM ដូចក្នុងឧទាហរណ៍ខ្លីនេះ។
          រឿងនោះមិនត្រូវបានដំណើរការនៅទីនេះទេ។
        </p>

        <h2>23. Distributed transactions (JTA)</h2>
        <p>
          JTA សម្របសម្រួល transaction មួយឆ្លងកាត់ resources ច្រើន ដូចជា databases ពីរ ឬ database និង JMS broker។
          ការគាំទ្ររបស់ Boot ដំណើរការតាមរយៈ transaction manager ដែលរកឃើញក្នុង JNDI ដែលជាក់ស្តែងមានន័យថា deploy war ឬ
          ear ទៅ application server Jakarta EE។ វារកទីតាំងដូចជា <code>java:comp/UserTransaction</code> រួច
          ប្រើ <code>JtaTransactionManager</code>។ កំណត់ <code>spring.jta.enabled=false</code> ដើម្បីរក្សា local transactions ក្នុង
          environment នោះ។ ដើម្បីភ្ជាប់ embedded transaction manager ដោយខ្លួនឯង អនុវត្ត{' '}
          <code>XADataSourceWrapper</code> និង <code>XAConnectionFactoryWrapper</code>។ Applications Boot ភាគច្រើនជៀសវាង JTA
          ទាំងស្រុង ហើយប្រើ outbox pattern ពីផ្នែកទី 11 ជំនួសវិញ។ នេះមិនត្រូវបានដំណើរការទេ; មើល{' '}
          <Ext href={`${BOOT_DOCS}/reference/io/jta.html`}>reference JTA</Ext>។
        </p>

        <h2>24. ការដោះស្រាយបញ្ហា</h2>
        <ul>
          <li>
            <strong>I/O error on GET request for &quot;...&quot;: Request cancelled</strong> ឬ{' '}
            <strong>: get</strong> ឬ <strong>: null</strong>។ <code>ResourceAccessException</code> ពី timeout ឬ
            connection ដែលត្រូវបានបដិសេធ ដោយមានព័ត៌មានតិចក្នុងអក្សរ។ Log មូលហេតុ ហើយពិនិត្យ host និង read timeout របស់អ្នក។
          </li>
          <li>
            <strong>PKIX path building failed: ... unable to find valid certification path to requested target.</strong> Client
            មិនទុកចិត្តវិញ្ញាបនបត្ររបស់ server។ បន្ថែម CA ទៅ SSL bundle ហើយអនុវត្តវា។ កុំបិទការផ្ទៀងផ្ទាត់។
          </li>
          <li>
            <strong>FilteredHostException: Filtered host &apos;localhost&apos;.</strong>{' '}
            <code>InetAddressFilter</code> បានបដិសេធអាសយដ្ឋាន។ Filter bean អនុវត្តចំពោះ client
            ដែលបាន auto-configure គ្រប់មួយ ដូច្នេះពិនិត្យថាវាបម្រុងសម្រាប់ client នេះឬទេ។
          </li>
          <li>
            <strong><code>RestClient</code> មានឥរិយាបថខុសគ្នាក្រោយបន្ថែម dependency។</strong> HTTP library បានប្តូរ
            ជាមួយ classpath។ ចងវាដោយ <code>spring.http.clients.imperative.factory</code>។
          </li>
          <li>
            <strong><code>@Cacheable</code> មិនធ្វើអ្វីទេ។</strong> ពិនិត្យ <code>@EnableCaching</code>, self-invocation និង{' '}
            <code>spring.cache.type=none</code>។
          </li>
          <li>
            <strong>Metric <code>cache.gets</code> បាត់។</strong> បន្ថែម <code>recordStats</code> ទៅ spec Caffeine។
          </li>
          <li>
            <strong>500 សម្រាប់ការបញ្ចូលមិនត្រឹមត្រូវ ពី <code>ConstraintViolationException</code>។</strong> Constraint នៅលើ
            service។ Validate ក្នុង controller ឬ map exception ទៅ 400។
          </li>
          <li>
            <strong>Parameter 0 of constructor in ...WelcomeMailer required a bean of type
            &apos;org.springframework.mail.javamail.JavaMailSender&apos; that could not be found.</strong> កំណត់{' '}
            <code>spring.mail.host</code>។
          </li>
          <li>
            <strong>Kafka consumer មិនទទួលអ្វីទេ។</strong> Group ថ្មីចាប់ផ្តើមនៅចុង topic ដូច្នេះប្រើ{' '}
            <code>auto-offset-reset=earliest</code>។ ពិនិត្យ group id និងឈ្មោះ topic ផងដែរ។ សម្រាប់ JSON ពិនិត្យ trusted
            packages។
          </li>
          <li>
            <strong>សារ RabbitMQ ត្រូវបានបញ្ជូនម្តងហើយម្តងទៀត។</strong> Listener បោះ exception ជានិច្ច ហើយសារត្រូវបាន
            requeue។ បើកការសាកឡើងវិញ និង dead-letter exchange។
          </li>
          <li>
            <strong>package org.springframework.batch.core.Job does not exist</strong> ឬស្រដៀង។ Spring Batch 6 បានផ្លាស់
            classes របស់វា។ ប្រើ imports ក្នុងផ្នែកទី 19។
          </li>
          <li>
            <strong>Batch job មិនអើពើ argument។</strong> Arguments ដែលចាប់ផ្តើមដោយ <code>--</code> ជា Spring properties
            មិនមែន job parameters ទេ។
          </li>
          <li>
            <strong>Cannot invoke &quot;...&quot; because &quot;this.restock&quot; is null</strong> ក្នុង Quartz job។ Bean
            ត្រូវបានផ្តល់ setter ធម្មតា។ ប្រើ constructor injection។
          </li>
          <li>
            <strong>Quartz triggers បាត់ក្រោយ restart។</strong> ការរៀបចំ schema កំពុងលុប tables។ កំណត់{' '}
            <code>spring.quartz.jdbc.initialize-schema=never</code>។
          </li>
          <li>
            <strong>The HTTP response from the server [403] did not permit the HTTP upgrade to WebSocket.</strong> Origin
            មិនត្រូវបានអនុញ្ញាត។ បន្ថែមវាទៅ <code>setAllowedOrigins</code>។
          </li>
          <li>
            <strong>io.grpc.StatusRuntimeException: NOT_FOUND: No book 9.</strong> នោះជា status របស់ server ដែលមកដល់
            client តាមការរចនា។ ចាប់ <code>StatusRuntimeException</code> ហើយអាន status code របស់វា។
          </li>
        </ul>

        <h2>បញ្ជីពិនិត្យ</h2>
        <ul>
          <li>Client ចេញគ្រប់មួយមាន connect និង read timeouts។</li>
          <li>អ្នកដឹងថា HTTP library ណាកំពុងប្រើ ឬបានចងវា។</li>
          <li>URLs ដែលអ្នកប្រើផ្តល់ឆ្លងកាត់ <code>InetAddressFilter</code>។</li>
          <li>CAs ឯកជននៅក្នុង SSL bundles ហើយការផ្ទៀងផ្ទាត់នៅបើក។</li>
          <li>Caches មានដែនកំណត់ទំហំ និងរយៈពេលផុតកំណត់ ហើយ metrics បើក។</li>
          <li>គ្រប់ផ្លូវសរសេរ evict ឬធ្វើបច្ចុប្បន្នភាព cache ដែលវាប៉ះពាល់។</li>
          <li><code>@EnableCaching</code> នៅលើ configuration class ផ្ទាល់ខ្លួន។</li>
          <li>កំហុស constraint របស់ service ត្រូវបាន map ទៅកំហុស client ពេលចាំបាច់។</li>
          <li>Mail timeouts ត្រូវបានកំណត់ ហើយការផ្ញើកើតឡើងក្រៅ request thread។</li>
          <li>Consumers ទ្រាំនឹងសារស្ទួន ហើយសារដែលបរាជ័យទៅ dead-letter destination។</li>
          <li>ព័ត៌មានផ្ទៀងផ្ទាត់ broker មកពី environment។</li>
          <li>Schemas របស់ Batch និង Quartz ត្រូវបានបង្កើតដោយ migrations ក្នុង production។</li>
          <li>Origins របស់ WebSocket ត្រូវបានរាយឱ្យច្បាស់។</li>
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
