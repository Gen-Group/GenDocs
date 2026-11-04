import { Link } from 'react-router-dom'
import type { Doc } from '../types'
import { Ext } from './shared'

const TEST_DEPENDENCIES = `<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-webmvc-test</artifactId>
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
    <artifactId>spring-boot-starter-actuator-test</artifactId>
    <scope>test</scope>
</dependency>`

const STARTER_TREE = `\\- org.springframework.boot:spring-boot-starter-test:jar:4.1.2:test
   +- org.springframework.boot:spring-boot-test:jar:4.1.2:test
   +- org.springframework.boot:spring-boot-test-autoconfigure:jar:4.1.2:test
   +- com.jayway.jsonpath:json-path:jar:2.10.0:test
   +- org.assertj:assertj-core:jar:3.27.7:test
   +- org.awaitility:awaitility:jar:4.3.0:test
   +- org.hamcrest:hamcrest:jar:3.0:test
   +- org.junit.jupiter:junit-jupiter:jar:6.0.3:test
   +- org.mockito:mockito-core:jar:5.23.0:test
   +- org.mockito:mockito-junit-jupiter:jar:5.23.0:test
   +- org.skyscreamer:jsonassert:jar:1.5.3:test
   +- org.springframework:spring-test:jar:7.0.10:test
   \\- org.xmlunit:xmlunit-core:jar:2.11.0:test`

const LAYOUT = `src/
  main/
    java/com/example/bookstore/
      BookstoreApplication.java       @SpringBootApplication
      BookController.java
    resources/
      application.properties
  test/
    java/com/example/bookstore/       same package as the code under test
      BookControllerTests.java
      BookRepositoryTests.java
      SmokeIT.java
    resources/
      application-test.properties     added on top, with @ActiveProfiles("test")`

const FAILSAFE = `<plugin>
    <groupId>org.apache.maven.plugins</groupId>
    <artifactId>maven-failsafe-plugin</artifactId>
    <executions>
        <execution>
            <goals>
                <goal>integration-test</goal>
                <goal>verify</goal>
            </goals>
        </execution>
    </executions>
</plugin>`

const PHASES_OUTPUT = `$ ./mvnw verify
[INFO] --- surefire:3.5.6:test (default-test) @ bookstore ---
[INFO] Tests run: 1, Failures: 0, Errors: 0, Skipped: 0 -- in com.example.bookstore.UnitLikeTests
[INFO] --- failsafe:3.5.6:integration-test (default) @ bookstore ---
[INFO] Tests run: 1, Failures: 0, Errors: 0, Skipped: 0 -- in com.example.bookstore.SmokeIT
[INFO] --- failsafe:3.5.6:verify (default) @ bookstore ---
[INFO] BUILD SUCCESS`

const MOCKITO_WARNING = `Mockito is currently self-attaching to enable the inline-mock-maker. This will no longer work in future releases of the JDK. Please add Mockito as an agent to your build as described in Mockito's documentation
WARNING: A Java agent has been loaded dynamically
WARNING: Dynamic loading of agents will be disallowed by default in a future release`

const MOCKITO_AGENT = `<plugin>
    <groupId>org.apache.maven.plugins</groupId>
    <artifactId>maven-dependency-plugin</artifactId>
    <executions>
        <execution>
            <goals>
                <goal>properties</goal>
            </goals>
        </execution>
    </executions>
</plugin>
<plugin>
    <groupId>org.apache.maven.plugins</groupId>
    <artifactId>maven-surefire-plugin</artifactId>
    <configuration>
        <argLine>-javaagent:\${org.mockito:mockito-core:jar}</argLine>
    </configuration>
</plugin>`

const SHADOW_ERROR = `# src/test/resources/application.properties contains only: bookstore.page-size=5
Caused by: java.lang.IllegalStateException: Invalid mapping on handler class [com.example.bookstore.InfoController]
Caused by: java.lang.IllegalStateException: API version specified, but no ApiVersionStrategy configured`

const OVERLAY_TEST = `// src/test/resources/application-test.properties contains: bookstore.page-size=5
@SpringBootTest
@ActiveProfiles("test")
class OverlayTests {

    @Autowired
    private BookstoreProperties properties;

    @Test
    void testProfileAddsToMainProperties() {
        assertThat(properties.pageSize()).isEqualTo(5);
        assertThat(properties.supportEmail()).isEqualTo("help@example.com");
    }
}`

const UNIT_TEST = `package com.example.bookstore;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.BDDMockito.given;

@ExtendWith(MockitoExtension.class)
class BookServiceUnitTests {

    @Mock
    private BookRepository books;

    @InjectMocks
    private BookService service;

    @Test
    void summarisesTheCount() {
        given(books.count()).willReturn(3L);

        assertThat(service.summary()).isEqualTo("3 books");
    }
}`

const ARGS_TEST = `@SpringBootTest(args = "--app.test=one", useMainMethod = UseMainMethod.ALWAYS)
class ArgsWinnerTests {

    @Test
    void argumentsArePassedThroughTheMainMethod(@Autowired ApplicationArguments args) {
        assertThat(args.getOptionValues("app.test")).containsOnly("one");
    }
}`

const CACHE_LOG = `$ ./mvnw test -Dlogging.level.org.springframework.test.context.cache=DEBUG

Started APlainTests in 2.5 seconds (process running for 3.102)
Started CMockTests in 0.416 seconds (process running for 3.897)
Started EMockOtherNameTests in 0.236 seconds
Started FPropertyTests in 0.249 seconds
Started GProfileTests in 0.364 seconds

Spring test ApplicationContext cache statistics: [DefaultContextCache@1e0383d3 size = 5, maxSize = 32, contextUsageCount = 1, parentContextCount = 0, hitCount = 98, missCount = 5, failureCount = 0]`

const MOCK_ENV_TEST = `package com.example.bookstore;

import org.junit.jupiter.api.Test;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.resttestclient.autoconfigure.AutoConfigureRestTestClient;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.assertj.MockMvcTester;
import org.springframework.test.web.servlet.client.RestTestClient;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@AutoConfigureRestTestClient
class BookMockEnvironmentTests {

    @Test
    void withMockMvc(@Autowired MockMvc mvc) throws Exception {
        mvc.perform(get("/hello"))
                .andExpect(status().isOk())
                .andExpect(content().string("Hello, World!"));
    }

    @Test
    void withMockMvcTester(@Autowired MockMvcTester mvc) {
        assertThat(mvc.get().uri("/hello?name=Sokha"))
                .hasStatusOk()
                .hasBodyTextEqualTo("Hello, Sokha!");
    }

    @Test
    void withRestTestClient(@Autowired RestTestClient client) {
        client.get().uri("/hello")
                .exchange()
                .expectStatus().isOk()
                .expectBody(String.class).isEqualTo("Hello, World!");
    }
}`

const RANDOM_PORT_TEST = `package com.example.bookstore;

import org.junit.jupiter.api.Test;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.resttestclient.autoconfigure.AutoConfigureRestTestClient;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.client.RestTestClient;

@SpringBootTest(webEnvironment = WebEnvironment.RANDOM_PORT)
@AutoConfigureRestTestClient
class BookApiTests {

    @Autowired
    private RestTestClient client;

    @Test
    void createThenFetch() {
        String location = client.post().uri("/books")
                .contentType(MediaType.APPLICATION_JSON)
                .body(new NewBook("Dune", "Frank Herbert"))
                .exchange()
                .expectStatus().isCreated()
                .returnResult(Book.class)
                .getResponseHeaders().getLocation().toString();

        client.get().uri(location)
                .exchange()
                .expectStatus().isOk()
                .expectBody().jsonPath("$.author").isEqualTo("Frank Herbert");
    }
}`

const TEST_REST_TEMPLATE = `@SpringBootTest(webEnvironment = WebEnvironment.RANDOM_PORT)
@AutoConfigureTestRestTemplate
class TestRestTemplateTests {

    @Autowired
    private TestRestTemplate template;

    @Test
    void doesNotThrowOnErrorStatus() {
        ResponseEntity<String> response = template.getForEntity("/books/99", String.class);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.NOT_FOUND);
    }
}`

const WEB_MVC_TEST = `package com.example.bookstore;

import java.util.Optional;

import org.junit.jupiter.api.Test;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.assertj.MockMvcTester;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.BDDMockito.given;

@WebMvcTest(BookController.class)
class BookControllerTests {

    @Autowired
    private MockMvcTester mvc;

    @MockitoBean
    private BookRepository books;

    @Test
    void returnsABook() {
        given(books.findById(1L))
                .willReturn(Optional.of(new Book("Dune", "Frank Herbert")));

        assertThat(mvc.get().uri("/books/1"))
                .hasStatusOk()
                .bodyJson().extractingPath("$.title").isEqualTo("Dune");
    }

    @Test
    void returns404WhenMissing() {
        given(books.findById(99L)).willReturn(Optional.empty());

        assertThat(mvc.get().uri("/books/99")).hasStatus(HttpStatus.NOT_FOUND);
    }

    @Test
    void rejectsABlankTitle() {
        assertThat(mvc.post().uri("/books")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                        {"title": "", "author": "Frank Herbert"}
                        """))
                .hasStatus(HttpStatus.BAD_REQUEST);
    }
}`

const DATA_JPA_TEST = `package com.example.bookstore;

import org.junit.jupiter.api.Test;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;
import org.springframework.boot.jpa.test.autoconfigure.TestEntityManager;

import static org.assertj.core.api.Assertions.assertThat;

@DataJpaTest
class BookRepositoryTests {

    @Autowired
    private TestEntityManager entityManager;

    @Autowired
    private BookRepository books;

    @Test
    void findsByAuthorIgnoringCase() {
        entityManager.persist(new Book("Dune", "Frank Herbert"));
        entityManager.flush();
        entityManager.clear();

        assertThat(books.findByAuthorIgnoreCase("frank herbert"))
                .extracting(Book::getTitle)
                .containsExactly("Dune");
    }

    @Test
    void savedRowsCanBeReadBackFromTheDatabase() {
        Long id = entityManager.persistAndGetId(new Book("Emma", "Jane Austen"), Long.class);
        entityManager.flush();
        entityManager.clear();

        Book found = entityManager.find(Book.class, id);

        assertThat(found.getAuthor()).isEqualTo("Jane Austen");
    }

    @Test
    void eachTestStartsEmptyBecauseOfRollback() {
        assertThat(books.count()).isZero();
    }
}`

const JSON_TEST = `@JsonTest
class NewBookJsonTests {

    @Autowired
    private JacksonTester<NewBook> json;

    @Test
    void writes() throws IOException {
        NewBook book = new NewBook("Dune", "Frank Herbert");

        assertThat(json.write(book)).extractingJsonPathStringValue("$.title").isEqualTo("Dune");
        assertThat(json.write(book)).isEqualToJson("""
                {"title": "Dune", "author": "Frank Herbert"}
                """);
    }

    @Test
    void reads() throws IOException {
        NewBook book = json.parseObject("""
                {"title": "Emma", "author": "Jane Austen"}
                """);

        assertThat(book.author()).isEqualTo("Jane Austen");
    }
}`

const JDBC_TEST = `@JdbcTest
@Sql(statements = "create table review (id int primary key, stars int)")
class BookJdbcTests {

    @Autowired
    private JdbcClient jdbc;

    @Test
    void insertsAndReads() {
        jdbc.sql("insert into review (id, stars) values (1, 5)").update();

        Integer stars = jdbc.sql("select stars from review where id = 1")
                .query(Integer.class)
                .single();

        assertThat(stars).isEqualTo(5);
    }
}`

const PRICE_CLIENT = `@Service
public class PriceClient {

    private final RestClient client;

    public PriceClient(RestClient.Builder builder) {
        this.client = builder.baseUrl("https://prices.example.com").build();
    }

    public BigDecimal priceOf(long bookId) {
        return client.get().uri("/prices/{id}", bookId)
                .retrieve()
                .body(Price.class)
                .amount();
    }

    public record Price(BigDecimal amount) {
    }
}`

const REST_CLIENT_TEST = `@RestClientTest(PriceClient.class)
class PriceClientTests {

    @Autowired
    private PriceClient prices;

    @Autowired
    private MockRestServiceServer server;

    @Test
    void readsThePrice() {
        server.expect(requestTo("https://prices.example.com/prices/1"))
                .andRespond(withSuccess("""
                        {"amount": 12.50}
                        """, MediaType.APPLICATION_JSON));

        assertThat(prices.priceOf(1)).isEqualByComparingTo("12.50");
    }
}`

const WEB_FLUX_TEST = `@WebFluxTest(HelloController.class)
class HelloControllerTests {

    @Autowired
    private WebTestClient client;

    @MockitoBean
    private GreetingService greetings;

    @Test
    void returnsTheGreeting() {
        given(greetings.greeting()).willReturn("Hi");

        client.get().uri("/hello")
                .exchange()
                .expectStatus().isOk()
                .expectBody(String.class).isEqualTo("Hi");
    }
}`

const MOCK_TEST = `@SpringBootTest
class BookServiceMockTests {

    @Autowired
    private BookService service;

    @MockitoBean
    private BookRepository books;

    @Test
    void usesTheMockInsideTheFullContext() {
        given(books.count()).willReturn(7L);

        assertThat(service.summary()).isEqualTo("7 books");
    }
}`

const SPY_TEST = `@SpringBootTest
class BookServiceSpyTests {

    @MockitoSpyBean
    private BookService service;

    @Test
    void realMethodsRunUnlessStubbed() {
        assertThat(service.summary()).endsWith(" books");
        verify(service).total();
    }

    @Test
    void oneMethodCanBeStubbed() {
        given(service.total()).willReturn(99L);

        assertThat(service.summary()).isEqualTo("99 books");
    }
}`

const SERVER_TX_TEST = `@SpringBootTest(webEnvironment = WebEnvironment.RANDOM_PORT,
        properties = "spring.datasource.url=jdbc:h2:mem:leak;DB_CLOSE_DELAY=-1")
@AutoConfigureRestTestClient
@Transactional
@TestMethodOrder(MethodOrderer.OrderAnnotation.class)
class ServerTransactionTests {

    @Autowired
    private RestTestClient client;

    @Autowired
    private BookRepository books;

    private void createBook() {
        client.post().uri("/books")
                .contentType(MediaType.APPLICATION_JSON)
                .body(new NewBook("Dune", "Frank Herbert"))
                .exchange()
                .expectStatus().isCreated();
    }

    @Test
    @Order(1)
    void firstTestCreatesOneRow() {
        createBook();
        assertThat(books.count()).isEqualTo(1);
    }

    @Test
    @Order(2)
    void theRowFromTheFirstTestIsStillThere() {
        createBook();
        assertThat(books.count()).isEqualTo(2);
    }
}`

const PROPERTY_TESTS = `@SpringBootTest(properties = "bookstore.page-size=1")
@TestPropertySource(properties = "bookstore.page-size=2")
class DynamicPropertyTests {

    @DynamicPropertySource
    static void bookstoreProperties(DynamicPropertyRegistry registry) {
        registry.add("bookstore.page-size", () -> 3);
    }

    @Autowired
    private BookstoreProperties properties;

    @Test
    void dynamicValueWins() {
        assertThat(properties.pageSize()).isEqualTo(3);
    }
}`

const TEST_CONFIGURATION = `@TestConfiguration(proxyBeanMethods = false)
public class FixedClockConfiguration {

    @Bean
    Clock clock() {
        return Clock.fixed(Instant.parse("2026-01-01T00:00:00Z"), ZoneOffset.UTC);
    }
}`

const TEST_CONFIGURATION_USE = `@SpringBootTest
@Import(FixedClockConfiguration.class)
class TestConfigurationTests {

    @Autowired
    private Clock clock;

    @Autowired
    private BookRepository primaryConfigurationIsStillLoaded;

    @Autowired
    private String nestedBean;

    @Test
    void importedBeanIsAdded() {
        assertThat(clock.instant()).isEqualTo(Instant.parse("2026-01-01T00:00:00Z"));
    }

    @Test
    void nestedBeanIsAdded() {
        assertThat(nestedBean).isEqualTo("from nested configuration");
        assertThat(primaryConfigurationIsStillLoaded).isNotNull();
    }

    @TestConfiguration(proxyBeanMethods = false)
    static class NestedConfiguration {

        @Bean
        String nestedBean() {
            return "from nested configuration";
        }
    }
}`

const CONFIG_DATA_TEST = `@ExtendWith(SpringExtension.class)
@ContextConfiguration(classes = ConfigDataInitializerTests.Config.class,
        initializers = ConfigDataApplicationContextInitializer.class)
class ConfigDataInitializerTests {

    @Autowired
    private Environment environment;

    @Test
    void applicationPropertiesAreLoaded() {
        assertThat(environment.getProperty("bookstore.support-email")).isEqualTo("help@example.com");
    }

    @Configuration(proxyBeanMethods = false)
    static class Config {
    }
}`

const OUTPUT_CAPTURE_TEST = `@ExtendWith(OutputCaptureExtension.class)
class OutputCaptureTests {

    private static final Logger logger = LoggerFactory.getLogger(OutputCaptureTests.class);

    @Test
    void capturesStandardOutAndLogging(CapturedOutput output) {
        System.out.println("printed directly");
        logger.error("order failed");

        assertThat(output).contains("printed directly");
        assertThat(output.getOut()).contains("order failed");
    }
}`

const TEST_PROPERTY_VALUES = `class TestPropertyValuesTests {

    @Test
    void addsPropertiesToAnEnvironment() {
        MockEnvironment environment = new MockEnvironment();

        TestPropertyValues.of("bookstore.page-size=5", "bookstore.support-email=a@example.com")
                .applyTo(environment);

        assertThat(environment.getProperty("bookstore.page-size")).isEqualTo("5");
    }
}`

const TC_POM = `<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-testcontainers</artifactId>
    <scope>test</scope>
</dependency>
<dependency>
    <groupId>org.testcontainers</groupId>
    <artifactId>testcontainers-junit-jupiter</artifactId>
    <scope>test</scope>
</dependency>
<dependency>
    <groupId>org.testcontainers</groupId>
    <artifactId>testcontainers-postgresql</artifactId>
    <scope>test</scope>
</dependency>
<dependency>
    <groupId>org.postgresql</groupId>
    <artifactId>postgresql</artifactId>
    <scope>test</scope>
</dependency>`

const TC_CONFIG = `package com.example.bookstore;

import org.testcontainers.postgresql.PostgreSQLContainer;
import org.testcontainers.utility.DockerImageName;

import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.context.annotation.Bean;

@TestConfiguration(proxyBeanMethods = false)
public class PostgresContainerConfiguration {

    @Bean
    @ServiceConnection
    PostgreSQLContainer postgresContainer() {
        return new PostgreSQLContainer(DockerImageName.parse("postgres:17"));
    }
}`

const TC_BEAN_TEST = `@SpringBootTest
@Import(PostgresContainerConfiguration.class)
class BookstorePostgresIT {

    @Autowired
    private BookRepository books;

    @Test
    void savesToARealPostgres() {
        books.save(new Book("Dune", "Frank Herbert"));
        assertThat(books.count()).isPositive();
    }
}`

const TC_JUNIT_TEST = `@DataJpaTest
@Testcontainers(disabledWithoutDocker = true)
class BookRepositoryPostgresTests {

    @Container
    @ServiceConnection
    static PostgreSQLContainer postgres = new PostgreSQLContainer("postgres:17");

    @Autowired
    private BookRepository books;

    @Test
    void savesToARealPostgres() {
        books.save(new Book("Dune", "Frank Herbert"));
        assertThat(books.count()).isEqualTo(1);
    }
}`

const TC_INTERFACE = `interface MyContainers {

    @Container
    @ServiceConnection
    PostgreSQLContainer postgres = new PostgreSQLContainer("postgres:17");
}

@TestConfiguration(proxyBeanMethods = false)
@ImportTestcontainers(MyContainers.class)
class SharedContainersConfiguration {
}`

const TC_DYNAMIC = `@SpringBootTest
@Testcontainers(disabledWithoutDocker = true)
class DynamicPropertyPostgresTests {

    @Container
    static PostgreSQLContainer postgres = new PostgreSQLContainer("postgres:17");

    @DynamicPropertySource
    static void postgresProperties(DynamicPropertyRegistry registry) {
        registry.add("spring.datasource.url", postgres::getJdbcUrl);
        registry.add("spring.datasource.username", postgres::getUsername);
        registry.add("spring.datasource.password", postgres::getPassword);
    }

    @Test
    void contextLoads() {
    }
}`

const TC_NO_DOCKER = `# @Testcontainers(disabledWithoutDocker = true): the test is skipped
[WARNING] Tests run: 1, Failures: 0, Errors: 0, Skipped: 1 -- in com.example.bookstore.BookRepositoryPostgresTests

# A container bean with no Docker: the test fails
o.t.d.DockerClientProviderStrategy : Could not find a valid Docker environment. Please check configuration. Attempted configurations were:
Caused by: java.lang.IllegalStateException: Could not find a valid Docker environment. Please see logs and check configuration`

const TC_DEV_MAIN = `package com.example.bookstore;

import org.springframework.boot.SpringApplication;

public class TestBookstoreApplication {

    public static void main(String[] args) {
        SpringApplication.from(BookstoreApplication::main)
                .with(PostgresContainerConfiguration.class)
                .run(args);
    }
}`

const AUTO_CONFIG = `package com.example.greeting;

import org.springframework.boot.autoconfigure.AutoConfiguration;
import org.springframework.boot.autoconfigure.condition.ConditionalOnClass;
import org.springframework.boot.autoconfigure.condition.ConditionalOnMissingBean;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Bean;

@AutoConfiguration
@ConditionalOnClass(GreetingService.class)
@ConditionalOnProperty(name = "greeting.enabled", matchIfMissing = true)
public class GreetingAutoConfiguration {

    @Bean
    @ConditionalOnMissingBean
    GreetingService greetingService() {
        return new GreetingService("hello");
    }
}`

const RUNNER_TEST = `package com.example.greeting;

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
    void createsTheBeanByDefault() {
        runner.run(context -> assertThat(context).hasSingleBean(GreetingService.class));
    }

    @Test
    void backsOffWhenTheUserDefinesOne() {
        runner.withUserConfiguration(UserConfiguration.class).run(context -> {
            assertThat(context).hasSingleBean(GreetingService.class);
            assertThat(context.getBean(GreetingService.class).word()).isEqualTo("mine");
        });
    }

    @Test
    void canBeSwitchedOffWithAProperty() {
        runner.withPropertyValues("greeting.enabled=false")
                .run(context -> assertThat(context).doesNotHaveBean(GreetingService.class));
    }

    @Test
    void backsOffWhenTheClassIsMissing() {
        runner.withClassLoader(new FilteredClassLoader(GreetingService.class))
                .run(context -> assertThat(context).doesNotHaveBean(GreetingService.class));
    }

    @Configuration(proxyBeanMethods = false)
    static class UserConfiguration {

        @Bean
        GreetingService myGreeting() {
            return new GreetingService("mine");
        }
    }
}`

const FULL_RUN = `$ ./mvnw test
[INFO] Tests run: 3, Failures: 0, Errors: 0, Skipped: 0 -- in com.example.bookstore.BookControllerTests
[INFO] Tests run: 3, Failures: 0, Errors: 0, Skipped: 0 -- in com.example.bookstore.BookRepositoryTests
[INFO] Tests run: 3, Failures: 0, Errors: 0, Skipped: 0 -- in com.example.bookstore.BookMockEnvironmentTests
[INFO] Tests run: 2, Failures: 0, Errors: 0, Skipped: 0 -- in com.example.bookstore.ServerTransactionTests
[INFO] Tests run: 4, Failures: 0, Errors: 0, Skipped: 0 -- in com.example.greeting.GreetingAutoConfigurationTests
...
[INFO] Tests run: 47, Failures: 0, Errors: 0, Skipped: 2
[INFO] BUILD SUCCESS
[INFO] Total time:  14.472 s`

const BOOT = 'https://docs.spring.io/spring-boot'
const FW = 'https://docs.spring.io/spring-framework/reference/testing'

const references = [
  { href: `${BOOT}/reference/testing/index.html`, en: 'Spring Boot: testing', km: 'Spring Boot: ការធ្វើតេស្ត' },
  { href: `${BOOT}/reference/testing/test-scope-dependencies.html`, en: 'Test scope dependencies', km: 'Dependencies ក្នុង test scope' },
  { href: `${BOOT}/reference/testing/test-modules.html`, en: 'Test modules', km: 'Test modules' },
  { href: `${BOOT}/reference/testing/spring-boot-applications.html`, en: 'Testing Spring Boot applications', km: 'ការតេស្ត application Spring Boot' },
  { href: `${BOOT}/reference/testing/testcontainers.html`, en: 'Testcontainers', km: 'Testcontainers' },
  { href: `${BOOT}/reference/testing/test-utilities.html`, en: 'Test utilities', km: 'Test utilities' },
  { href: `${BOOT}/appendix/test-auto-configuration/slices.html`, en: 'Appendix: test slices', km: 'Appendix: test slices' },
  { href: `${BOOT}/how-to/testing.html`, en: 'How-to: testing', km: 'How-to: ការធ្វើតេស្ត' },
  { href: `${FW}/testcontext-framework/ctx-management/caching.html`, en: 'Spring Framework: context caching', km: 'Spring Framework: context caching' },
  { href: `${FW}/testcontext-framework/ctx-management/failure-threshold.html`, en: 'Spring Framework: context failure threshold', km: 'Spring Framework: កម្រិតបរាជ័យនៃ context' },
  { href: `${FW}/testcontext-framework/ctx-management/context-pausing.html`, en: 'Spring Framework: context pausing', km: 'Spring Framework: context pausing' },
  { href: `${FW}/annotations/integration-spring/annotation-mockitobean.html`, en: 'Spring Framework: @MockitoBean and @MockitoSpyBean', km: 'Spring Framework: @MockitoBean និង @MockitoSpyBean' },
  { href: `${FW}/testcontext-framework/ctx-management/property-sources.html`, en: 'Spring Framework: test property sources', km: 'Spring Framework: test property sources' },
  { href: `${FW}/testcontext-framework/ctx-management/dynamic-property-sources.html`, en: 'Spring Framework: dynamic property sources', km: 'Spring Framework: ប្រភព property ថាមវន្ត' },
  { href: `${FW}/testcontext-framework/tx.html`, en: 'Spring Framework: transaction management in tests', km: 'Spring Framework: ការគ្រប់គ្រង transaction ក្នុង tests' },
  { href: `${FW}/mockmvc/assertj.html`, en: 'Spring Framework: MockMvcTester', km: 'Spring Framework: MockMvcTester' },
  { href: `${FW}/resttestclient.html`, en: 'Spring Framework: RestTestClient', km: 'Spring Framework: RestTestClient' },
  { href: 'https://docs.junit.org/current/user-guide/', en: 'JUnit user guide', km: 'មគ្គុទ្ទេសក៍ JUnit' },
  { href: 'https://assertj.github.io/doc/', en: 'AssertJ documentation', km: 'ឯកសារ AssertJ' },
  { href: 'https://javadoc.io/doc/org.mockito/mockito-core/latest/org.mockito/org/mockito/Mockito.html', en: 'Mockito documentation, including the Java agent setup', km: 'ឯកសារ Mockito រួមទាំងការរៀបចំ Java agent' },
  { href: 'https://java.testcontainers.org/', en: 'Testcontainers for Java', km: 'Testcontainers សម្រាប់ Java' },
]

export const testingDoc: Doc = {
  id: 'doc-spring-boot-testing',
  slug: 'spring-boot-testing',
  title: {
    en: 'Testing',
    km: 'ការធ្វើតេស្ត',
  },
  categoryId: 'spring-boot',
  body: {
    en: (
      <>
        <p className="doc__lede">
          Spring Boot tests range from a plain JUnit class that runs in
          milliseconds to a full application on a real port talking to a real
          database in a container. This page covers each level, what each
          annotation loads, how test contexts are cached, and how to keep a large
          suite fast. All of it builds on the bookstore application, and every
          test shown here was compiled against Spring Boot 4.1.2. The tests ran
          on Java 25, except those that need Docker, which were only compiled.
        </p>

        <div className="doc__note">
          Use the smallest test that can prove what you care about, and watch how
          many contexts your suite loads. Spring caches each context by its exact
          configuration, so a different property, profile or{' '}
          <code>@MockitoBean</code> means another full startup. In a real run,
          seven test classes loaded five contexts, and renaming one mock field was
          enough to cost a whole extra context. Section 5 shows the numbers.
        </div>

        <h2>1. Test dependencies</h2>
        <p>
          Spring Boot 4 splits test support by technology. Each main starter has a
          matching test starter, and you add one per technology that you use. The
          bookstore has these:
        </p>
        <pre>
          <code>{TEST_DEPENDENCIES}</code>
        </pre>
        <p>
          A test starter brings the main starter, <code>spring-boot-starter-test</code>,
          and the focused test module. For example,{' '}
          <code>spring-boot-starter-webmvc-test</code> depends on{' '}
          <code>spring-boot-starter-webmvc</code>,{' '}
          <code>spring-boot-starter-test</code>, <code>spring-boot-webmvc-test</code>,{' '}
          <code>spring-boot-resttestclient</code> and{' '}
          <code>spring-boot-starter-jackson-test</code>. Keep the main starter
          declared as well, because a test-scoped dependency does not reach your
          production code.
        </p>
        <p>
          <strong>Upgrading from 3.x:</strong> <code>spring-boot-starter-test</code>{' '}
          alone is no longer enough for <code>@WebMvcTest</code> or{' '}
          <code>@DataJpaTest</code>, because those annotations moved into the
          focused modules. The compile error is a missing package. Add the matching
          test starter.
        </p>
        <h3>What spring-boot-starter-test brings</h3>
        <p>This is the real dependency tree for version 4.1.2, filtered to the testing libraries:</p>
        <pre>
          <code>{STARTER_TREE}</code>
        </pre>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Library</th>
                <th>What you use it for</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>JUnit</td>
                <td>Runs tests: <code>@Test</code>, <code>@BeforeEach</code>, <code>@Nested</code>. Boot 4 uses JUnit 6.</td>
              </tr>
              <tr>
                <td>Spring Test and Spring Boot Test</td>
                <td>Loads contexts, and provides <code>@SpringBootTest</code>, slices and helpers.</td>
              </tr>
              <tr>
                <td>AssertJ</td>
                <td>Fluent assertions: <code>assertThat(x).isEqualTo(y)</code>. The default choice.</td>
              </tr>
              <tr>
                <td>Hamcrest</td>
                <td>Matcher objects, used by the classic <code>MockMvc</code> API.</td>
              </tr>
              <tr>
                <td>Mockito</td>
                <td>Mocks and spies.</td>
              </tr>
              <tr>
                <td>JSONassert, JsonPath</td>
                <td>Compare JSON, and read values out of it.</td>
              </tr>
              <tr>
                <td>Awaitility</td>
                <td>Waits for asynchronous work without fixed sleeps.</td>
              </tr>
              <tr>
                <td>XMLUnit</td>
                <td>Compares XML.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          Tests that still use JUnit 4 can run through the vintage engine: add{' '}
          <code>junit-vintage-engine</code> with test scope. Without{' '}
          <code>@RunWith(SpringRunner.class)</code> the Spring annotations are ignored
          in those tests. Current <code>@SpringBootTest</code> and slice annotations
          already include the JUnit 6 extension, so do not add{' '}
          <code>@ExtendWith(SpringExtension.class)</code> to them.
        </p>

        <h2>2. Test layout and running tests</h2>
        <pre>
          <code>{LAYOUT}</code>
        </pre>
        <p>
          Put each test in the same package as the code it tests, or below it. Spring
          Boot finds your configuration by searching upwards from the test&apos;s
          package until it meets a class with <code>@SpringBootApplication</code> or{' '}
          <code>@SpringBootConfiguration</code>. A test in an unrelated package fails
          with the first error listed in section 15.
        </p>
        <h3>Commands</h3>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Goal</th>
                <th>Maven</th>
                <th>Gradle</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Run unit and slice tests</td>
                <td><code>./mvnw test</code></td>
                <td><code>./gradlew test</code></td>
              </tr>
              <tr>
                <td>One class</td>
                <td><code>./mvnw test -Dtest=BookControllerTests</code></td>
                <td><code>./gradlew test --tests &apos;*BookControllerTests&apos;</code></td>
              </tr>
              <tr>
                <td>One method</td>
                <td><code>./mvnw test -Dtest=&apos;BookControllerTests#returnsABook&apos;</code></td>
                <td><code>./gradlew test --tests &apos;*BookControllerTests.returnsABook&apos;</code></td>
              </tr>
              <tr>
                <td>Everything including integration tests</td>
                <td><code>./mvnw verify</code></td>
                <td><code>./gradlew check</code></td>
              </tr>
              <tr>
                <td>Skip test execution</td>
                <td><code>./mvnw package -DskipTests</code></td>
                <td><code>./gradlew assemble</code></td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          The Maven commands were run for this page; the Gradle ones were not.
        </p>
        <h3>Unit tests and integration tests in Maven</h3>
        <p>
          Surefire runs during <code>test</code> and picks up classes named{' '}
          <code>*Test</code> or <code>*Tests</code>. A class named <code>*IT</code>{' '}
          does not run there; a real <code>./mvnw test</code> skipped{' '}
          <code>SmokeIT</code>. To run those in <code>verify</code>, add Failsafe:
        </p>
        <pre>
          <code>{FAILSAFE}</code>
        </pre>
        <pre>
          <code>{PHASES_OUTPUT}</code>
        </pre>
        <p>
          Use this split to keep the everyday command quick. Tests that need Docker or
          a slow setup go in <code>*IT</code> classes.
        </p>
        <h3>Trap: application.properties under src/test/resources</h3>
        <p>
          A file with the same name and location on the test classpath{' '}
          <strong>replaces</strong> the main one instead of merging with it. In a real
          run, a one-line test file removed every main property, including the API
          versioning settings, so the context failed to start:
        </p>
        <pre>
          <code>{SHADOW_ERROR}</code>
        </pre>
        <p>Use a profile-specific file. It adds to the main file, and this test passed:</p>
        <pre>
          <code>{OVERLAY_TEST}</code>
        </pre>
        <h3>The Mockito warning on recent Java versions</h3>
        <p>Every run on Java 25 prints this unless you act:</p>
        <pre>
          <code>{MOCKITO_WARNING}</code>
        </pre>
        <p>
          Tests still pass today, but the JDK plans to block this mechanism. The fix is
          to load Mockito as an agent when the test JVM starts. With this configuration,
          a real run printed neither message:
        </p>
        <pre>
          <code>{MOCKITO_AGENT}</code>
        </pre>
        <p>
          The <code>properties</code> goal is what defines the{' '}
          <code>{'${org.mockito:mockito-core:jar}'}</code> property. If another tool also
          sets <code>argLine</code>, such as JaCoCo, combine the two values. The{' '}
          <Ext href="https://javadoc.io/doc/org.mockito/mockito-core/latest/org.mockito/org/mockito/Mockito.html">
            Mockito documentation
          </Ext>{' '}
          has the Gradle equivalent.
        </p>

        <h2>3. Choosing the right kind of test</h2>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Kind</th>
                <th>Loads</th>
                <th>Use it for</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Plain unit test</td>
                <td>Nothing from Spring</td>
                <td>Business rules and calculations. Your default.</td>
              </tr>
              <tr>
                <td>Slice, such as <code>@WebMvcTest</code></td>
                <td>One layer only</td>
                <td>Controller mappings, validation, JSON, queries.</td>
              </tr>
              <tr>
                <td><code>@SpringBootTest</code> with a mock web environment</td>
                <td>The whole context, no server</td>
                <td>The layers working together, through the filter chain.</td>
              </tr>
              <tr>
                <td><code>@SpringBootTest</code> with <code>RANDOM_PORT</code></td>
                <td>The whole context and a real server</td>
                <td>Real HTTP behaviour and end-to-end checks.</td>
              </tr>
              <tr>
                <td>With Testcontainers</td>
                <td>All of that and real services in Docker</td>
                <td>Database-specific SQL, migrations, brokers.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          Constructor injection is what makes the first row possible: a class that takes
          its collaborators as constructor parameters can be created with{' '}
          <code>new</code> or by Mockito, with no Spring involved. This test took 0.015
          seconds in a real run, while starting the <code>@WebMvcTest</code> context beside
          it took 1.27 seconds:
        </p>
        <pre>
          <code>{UNIT_TEST}</code>
        </pre>

        <h2>4. @SpringBootTest</h2>
        <p>
          <code>@SpringBootTest</code> creates the context through{' '}
          <code>SpringApplication</code>, so you get external properties, logging and
          auto-configuration as in the real application. It lives in{' '}
          <code>org.springframework.boot.test.context</code>.
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th><code>webEnvironment</code></th>
                <th>Server</th>
                <th>Behaviour</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>MOCK</code> (default)</td>
                <td>None</td>
                <td>
                  A web context with a mock servlet environment. Falls back to a non-web
                  context when no web support is on the classpath.
                </td>
              </tr>
              <tr>
                <td><code>RANDOM_PORT</code></td>
                <td>Real, on a free port</td>
                <td>The recommended way to test with a running server. Tests can run side by side.</td>
              </tr>
              <tr>
                <td><code>DEFINED_PORT</code></td>
                <td>Real, on <code>server.port</code> or 8080</td>
                <td>
                  Fails when the port is taken, so avoid it unless something outside the test
                  needs a fixed port.
                </td>
              </tr>
              <tr>
                <td><code>NONE</code></td>
                <td>None</td>
                <td>A context with no web environment at all, for jobs and libraries.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Attribute</th>
                <th>Use</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>properties</code></td>
                <td>Sets properties for this test. See section 10.</td>
              </tr>
              <tr>
                <td><code>args</code></td>
                <td>Application arguments, available through <code>ApplicationArguments</code>.</td>
              </tr>
              <tr>
                <td><code>classes</code></td>
                <td>Configuration classes to load, instead of searching for one.</td>
              </tr>
              <tr>
                <td><code>useMainMethod</code></td>
                <td>
                  <code>NEVER</code> by default. Use <code>ALWAYS</code> or{' '}
                  <code>WHEN_AVAILABLE</code> when your <code>main</code> method does extra
                  setup that the test must include.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <pre>
          <code>{ARGS_TEST}</code>
        </pre>
        <p>Other defaults that differ from a normal run:</p>
        <ul>
          <li>
            <strong>JMX is off,</strong> because cached contexts would otherwise register
            the same names twice. Turn it on with{' '}
            <code>@SpringBootTest(properties = &quot;spring.jmx.enabled=true&quot;)</code>{' '}
            and add <code>@DirtiesContext</code>.
          </li>
          <li>
            <strong>Metrics and tracing do not export.</strong> Only the in-memory meter
            registry is configured. Add <code>@AutoConfigureMetrics</code> or{' '}
            <code>@AutoConfigureTracing</code> when a test really needs them.
          </li>
          <li>
            <strong>MVC wins when both web stacks are present.</strong> To test a reactive
            application in that situation, set{' '}
            <code>spring.main.web-application-type=reactive</code>.
          </li>
          <li>
            <strong>The actual port</strong> is available through{' '}
            <code>@LocalServerPort</code>, from{' '}
            <code>org.springframework.boot.test.web.server</code>.
          </li>
        </ul>

        <h2>5. Context caching</h2>
        <p>
          Starting a context is the slow part of a Spring test. Spring keeps each context in
          a static cache and reuses it for any later test class with the same configuration,
          within the same JVM. The cache key includes:
        </p>
        <ul>
          <li>Configuration classes, locations and initializers (<code>@ContextConfiguration</code>).</li>
          <li>Active profiles (<code>@ActiveProfiles</code>).</li>
          <li>Test properties (<code>@TestPropertySource</code> and <code>properties</code> attributes).</li>
          <li>
            Context customizers: <code>@DynamicPropertySource</code> methods, bean overrides such as{' '}
            <code>@MockitoBean</code> and <code>@MockitoSpyBean</code>, and Spring Boot&apos;s own test
            features.
          </li>
          <li>The context loader, the parent context, and <code>@WebAppConfiguration</code>.</li>
        </ul>
        <h3>A real measurement</h3>
        <p>Seven empty test classes, all <code>@SpringBootTest</code>:</p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Class</th>
                <th>Difference</th>
                <th>Context</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>APlainTests</code></td>
                <td>None</td>
                <td>New</td>
              </tr>
              <tr>
                <td><code>BPlainTests</code></td>
                <td>None</td>
                <td>Reused from <code>APlainTests</code></td>
              </tr>
              <tr>
                <td><code>CMockTests</code></td>
                <td><code>@MockitoBean BookRepository books</code></td>
                <td>New</td>
              </tr>
              <tr>
                <td><code>DMockTests</code></td>
                <td><code>@MockitoBean BookRepository books</code></td>
                <td>Reused from <code>CMockTests</code></td>
              </tr>
              <tr>
                <td><code>EMockOtherNameTests</code></td>
                <td><code>@MockitoBean BookRepository repository</code></td>
                <td><strong>New</strong>, only because the field name differs</td>
              </tr>
              <tr>
                <td><code>FPropertyTests</code></td>
                <td><code>properties = &quot;bookstore.page-size=1&quot;</code></td>
                <td>New</td>
              </tr>
              <tr>
                <td><code>GProfileTests</code></td>
                <td><code>@ActiveProfiles(&quot;prod&quot;)</code></td>
                <td>New</td>
              </tr>
            </tbody>
          </table>
        </div>
        <pre>
          <code>{CACHE_LOG}</code>
        </pre>
        <p>
          <code>missCount</code> is the number of contexts loaded. The log category{' '}
          <code>org.springframework.test.context.cache</code> at DEBUG prints this line, and
          this is the number to watch when a suite gets slow. The full bookstore suite for this
          page reported <code>missCount = 22</code>, because it deliberately tries many
          configurations.
        </p>
        <h3>Keeping the cache effective</h3>
        <ul>
          <li>
            <strong>Standardise.</strong> Agree one set of properties and profiles for integration
            tests. Put shared annotations on a base class or a meta-annotation, so all classes share
            one key.
          </li>
          <li>
            <strong>Use the same field name for the same mock,</strong> as the measurement above
            shows. Field names count towards the key.
          </li>
          <li>
            <strong>Prefer a slice to a mock-heavy <code>@SpringBootTest</code>.</strong> A class
            with its own <code>@MockitoBean</code> set often gets its own full context.
          </li>
          <li>
            <strong>Avoid <code>@DirtiesContext</code>.</strong> It removes the context from the
            cache, so the next user rebuilds it. Clean up data with <code>@BeforeEach</code> or a
            transaction instead, and keep it for a test that really corrupts a bean.
          </li>
          <li>
            <strong>Do not fork per class.</strong> The cache is a static variable. If Surefire
            starts a new JVM for each class, caching stops working.
          </li>
          <li>
            <strong>Stay under the limit.</strong> The cache holds 32 contexts by default and evicts
            the least recently used. Change it with the JVM system property{' '}
            <code>spring.test.context.cache.maxSize</code>. Needing more usually means too many
            different configurations.
          </li>
        </ul>
        <h3>Cached contexts stay alive</h3>
        <p>
          A cached context remains in memory, with its connection pools and threads, until the JVM
          exits. Since Spring Framework 7.0, an inactive context can be paused: its{' '}
          <code>Lifecycle</code> beans, such as scheduled tasks and listener containers, stop until a
          test uses that context again. The JVM system property{' '}
          <code>spring.test.context.cache.pause</code> controls this, and its default is{' '}
          <code>ON_CONTEXT_SWITCH</code>. A context that fails to load is
          not retried: <code>spring.test.context.failure.threshold</code> defaults to 1, so later
          tests with the same key fail immediately rather than repeating a slow failure.
        </p>

        <h2>6. Testing the web layer</h2>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Client</th>
                <th>Package</th>
                <th>Enable with</th>
                <th>Choose it when</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>MockMvcTester</code></td>
                <td><code>org.springframework.test.web.servlet.assertj</code></td>
                <td><code>@WebMvcTest</code> or <code>@AutoConfigureMockMvc</code></td>
                <td>You test MVC with no server and want AssertJ. The default for new tests.</td>
              </tr>
              <tr>
                <td><code>MockMvc</code></td>
                <td><code>org.springframework.test.web.servlet</code></td>
                <td>The same</td>
                <td>Existing tests that use Hamcrest and <code>andExpect</code>.</td>
              </tr>
              <tr>
                <td><code>RestTestClient</code></td>
                <td><code>org.springframework.test.web.servlet.client</code></td>
                <td><code>@AutoConfigureRestTestClient</code></td>
                <td>You want one fluent API for both mock and running-server tests.</td>
              </tr>
              <tr>
                <td><code>WebTestClient</code></td>
                <td><code>org.springframework.test.web.reactive.server</code></td>
                <td><code>@WebFluxTest</code> or <code>@AutoConfigureWebTestClient</code></td>
                <td>Your application uses WebFlux.</td>
              </tr>
              <tr>
                <td><code>TestRestTemplate</code></td>
                <td><code>org.springframework.boot.resttestclient</code></td>
                <td><code>@AutoConfigureTestRestTemplate</code></td>
                <td>Existing tests. It returns error statuses instead of throwing.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          The annotation packages are{' '}
          <code>org.springframework.boot.webmvc.test.autoconfigure</code> for{' '}
          <code>@AutoConfigureMockMvc</code>,{' '}
          <code>org.springframework.boot.resttestclient.autoconfigure</code> for{' '}
          <code>@AutoConfigureRestTestClient</code> and{' '}
          <code>@AutoConfigureTestRestTemplate</code>, and{' '}
          <code>org.springframework.boot.webtestclient.autoconfigure</code> for{' '}
          <code>@AutoConfigureWebTestClient</code>.
        </p>
        <h3>With no server</h3>
        <p>
          All three clients below use the mock environment, so requests pass through the filters
          and <code>DispatcherServlet</code> with no socket involved:
        </p>
        <pre>
          <code>{MOCK_ENV_TEST}</code>
        </pre>
        <p>
          <code>MockMvcTester</code> needs no checked exceptions and reads naturally with AssertJ.
          Without <code>@AutoConfigureMockMvc</code> or <code>@AutoConfigureRestTestClient</code>, a
          plain <code>@SpringBootTest</code> has none of these beans; section 15 quotes the error.
        </p>
        <h3>With a real server</h3>
        <pre>
          <code>{RANDOM_PORT_TEST}</code>
        </pre>
        <p>
          Relative URLs go to the running server. In a mock test, request handling runs on the test
          thread, so test-managed transactions and <code>ThreadLocal</code> values are visible to the
          controller. With a real server they are not, as section 9 shows.
        </p>
        <h3>TestRestTemplate</h3>
        <p>
          It needs <code>spring-boot-resttestclient</code> and <code>spring-boot-restclient</code>. For
          new tests, use <code>RestTestClient</code>.
        </p>
        <pre>
          <code>{TEST_REST_TEMPLATE}</code>
        </pre>
        <h3>Settings for MockMvc</h3>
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
                <td><code>spring.test.mockmvc.add-filters</code></td>
                <td><code>true</code></td>
                <td>
                  Applies servlet filters. The annotation attribute is{' '}
                  <code>@AutoConfigureMockMvc(addFilters = false)</code>. Leave it on when the filters
                  matter, such as for security.
                </td>
              </tr>
              <tr>
                <td><code>spring.test.mockmvc.print</code></td>
                <td><code>default</code></td>
                <td>Where to print the exchange: the <code>print</code> attribute sets the same thing.</td>
              </tr>
              <tr>
                <td><code>spring.test.mockmvc.print-only-on-failure</code></td>
                <td><code>true</code></td>
                <td>Prints the request and response only when a test fails.</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2>7. Test slices</h2>
        <p>
          A slice loads one layer: it restricts component scanning to the relevant types and applies
          a short list of auto-configurations. Regular <code>@Component</code> and{' '}
          <code>@ConfigurationProperties</code> beans are not scanned, which is why slices start
          quickly and why a missing collaborator is the usual error. Names below were checked against
          the 4.1.2 jars and starter POMs. All packages begin with{' '}
          <code>org.springframework.boot</code>.
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Annotation</th>
                <th>Package suffix</th>
                <th>Module</th>
                <th>Test starter</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>@WebMvcTest</code></td>
                <td><code>webmvc.test.autoconfigure</code></td>
                <td><code>spring-boot-webmvc-test</code></td>
                <td><code>spring-boot-starter-webmvc-test</code></td>
              </tr>
              <tr>
                <td><code>@WebFluxTest</code></td>
                <td><code>webflux.test.autoconfigure</code></td>
                <td><code>spring-boot-webflux-test</code></td>
                <td><code>spring-boot-starter-webflux-test</code></td>
              </tr>
              <tr>
                <td><code>@GraphQlTest</code></td>
                <td><code>graphql.test.autoconfigure</code></td>
                <td><code>spring-boot-graphql-test</code></td>
                <td><code>spring-boot-starter-graphql-test</code></td>
              </tr>
              <tr>
                <td><code>@JsonTest</code></td>
                <td><code>test.autoconfigure.json</code></td>
                <td><code>spring-boot-test-autoconfigure</code></td>
                <td><code>spring-boot-starter-test</code></td>
              </tr>
              <tr>
                <td><code>@RestClientTest</code></td>
                <td><code>restclient.test.autoconfigure</code></td>
                <td><code>spring-boot-restclient-test</code></td>
                <td><code>spring-boot-starter-restclient-test</code></td>
              </tr>
              <tr>
                <td><code>@WebClientTest</code></td>
                <td><code>webclient.test.autoconfigure</code></td>
                <td><code>spring-boot-webclient-test</code></td>
                <td><code>spring-boot-starter-webclient-test</code></td>
              </tr>
              <tr>
                <td><code>@DataJpaTest</code></td>
                <td><code>data.jpa.test.autoconfigure</code></td>
                <td><code>spring-boot-data-jpa-test</code></td>
                <td><code>spring-boot-starter-data-jpa-test</code></td>
              </tr>
              <tr>
                <td><code>@JdbcTest</code></td>
                <td><code>jdbc.test.autoconfigure</code></td>
                <td><code>spring-boot-jdbc-test</code></td>
                <td><code>spring-boot-starter-jdbc-test</code></td>
              </tr>
              <tr>
                <td><code>@DataJdbcTest</code></td>
                <td><code>data.jdbc.test.autoconfigure</code></td>
                <td><code>spring-boot-data-jdbc-test</code></td>
                <td><code>spring-boot-starter-data-jdbc-test</code></td>
              </tr>
              <tr>
                <td><code>@DataR2dbcTest</code></td>
                <td><code>data.r2dbc.test.autoconfigure</code></td>
                <td><code>spring-boot-data-r2dbc-test</code></td>
                <td><code>spring-boot-starter-data-r2dbc-test</code></td>
              </tr>
              <tr>
                <td><code>@JooqTest</code></td>
                <td><code>jooq.test.autoconfigure</code></td>
                <td><code>spring-boot-jooq-test</code></td>
                <td><code>spring-boot-starter-jooq-test</code></td>
              </tr>
              <tr>
                <td><code>@DataMongoTest</code></td>
                <td><code>data.mongodb.test.autoconfigure</code></td>
                <td><code>spring-boot-data-mongodb-test</code></td>
                <td><code>spring-boot-starter-data-mongodb-test</code></td>
              </tr>
              <tr>
                <td><code>@DataRedisTest</code></td>
                <td><code>data.redis.test.autoconfigure</code></td>
                <td><code>spring-boot-data-redis-test</code></td>
                <td><code>spring-boot-starter-data-redis-test</code></td>
              </tr>
              <tr>
                <td><code>@DataCassandraTest</code></td>
                <td><code>data.cassandra.test.autoconfigure</code></td>
                <td><code>spring-boot-data-cassandra-test</code></td>
                <td><code>spring-boot-starter-data-cassandra-test</code></td>
              </tr>
              <tr>
                <td><code>@DataCouchbaseTest</code></td>
                <td><code>data.couchbase.test.autoconfigure</code></td>
                <td><code>spring-boot-data-couchbase-test</code></td>
                <td><code>spring-boot-starter-data-couchbase-test</code></td>
              </tr>
              <tr>
                <td><code>@DataElasticsearchTest</code></td>
                <td><code>data.elasticsearch.test.autoconfigure</code></td>
                <td><code>spring-boot-data-elasticsearch-test</code></td>
                <td><code>spring-boot-starter-data-elasticsearch-test</code></td>
              </tr>
              <tr>
                <td><code>@DataNeo4jTest</code></td>
                <td><code>data.neo4j.test.autoconfigure</code></td>
                <td><code>spring-boot-data-neo4j-test</code></td>
                <td><code>spring-boot-starter-data-neo4j-test</code></td>
              </tr>
              <tr>
                <td><code>@DataLdapTest</code></td>
                <td><code>data.ldap.test.autoconfigure</code></td>
                <td><code>spring-boot-data-ldap-test</code></td>
                <td><code>spring-boot-starter-data-ldap-test</code></td>
              </tr>
              <tr>
                <td><code>@WebServiceClientTest</code></td>
                <td><code>webservices.test.autoconfigure.client</code></td>
                <td><code>spring-boot-webservices-test</code></td>
                <td><code>spring-boot-starter-webservices-test</code></td>
              </tr>
              <tr>
                <td><code>@WebServiceServerTest</code></td>
                <td><code>webservices.test.autoconfigure.server</code></td>
                <td><code>spring-boot-webservices-test</code></td>
                <td><code>spring-boot-starter-webservices-test</code></td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          <code>@WebMvcTest</code>, <code>@WebFluxTest</code>, <code>@JsonTest</code>,{' '}
          <code>@RestClientTest</code>, <code>@DataJpaTest</code> and <code>@JdbcTest</code> have real
          passing tests below. The others were checked by class name and POM only. The official test
          modules page lists <code>spring-boot-mongodb-test</code> for <code>@DataMongoTest</code>, but
          the annotation is in <code>spring-boot-data-mongodb-test</code>, as this table shows.
        </p>
        <h3>@WebMvcTest</h3>
        <p>
          It loads Spring MVC and scans only web components: <code>@Controller</code>,{' '}
          <code>@ControllerAdvice</code>, <code>@JacksonComponent</code>, <code>Converter</code>,{' '}
          <code>GenericConverter</code>, <code>Filter</code>, <code>HandlerInterceptor</code>,{' '}
          <code>WebMvcConfigurer</code>, <code>WebMvcRegistrations</code> and{' '}
          <code>HandlerMethodArgumentResolver</code>. Name the controller you want, and mock what it
          needs. <code>MockMvcTester</code> is auto-configured.
        </p>
        <pre>
          <code>{WEB_MVC_TEST}</code>
        </pre>
        <p>
          With Spring Security on the classpath, your rules are not loaded unless you import them. See{' '}
          <Link to="/docs/spring-boot-security">Security</Link>.
        </p>
        <h3>@DataJpaTest and @JdbcTest</h3>
        <p>
          <code>@DataJpaTest</code> scans <code>@Entity</code> classes, sets up Spring Data repositories,
          replaces the data source with an embedded database when one is available, logs SQL, and wraps
          each test in a transaction that rolls back. Section 9 has an example.{' '}
          <code>@JdbcTest</code> does the same for plain JDBC, with <code>JdbcClient</code> and{' '}
          <code>JdbcTemplate</code>:
        </p>
        <pre>
          <code>{JDBC_TEST}</code>
        </pre>
        <p>
          To decide what happens to your data source, use <code>@AutoConfigureTestDatabase</code>, or set{' '}
          <code>spring.test.database.replace</code> for the whole suite:
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th><code>replace</code></th>
                <th>Effect</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>NON_TEST</code> (default)</td>
                <td>
                  Replaces the data source unless it is auto-configured and already points at a test
                  database: a <code>@ServiceConnection</code> container, Docker Compose, a URL from{' '}
                  <code>@DynamicPropertySource</code>, or the Testcontainers JDBC URL syntax.
                </td>
              </tr>
              <tr>
                <td><code>ANY</code></td>
                <td>Replaces it whether auto-configured or defined by you.</td>
              </tr>
              <tr>
                <td><code>AUTO_CONFIGURED</code></td>
                <td>Replaces it only if it was auto-configured.</td>
              </tr>
              <tr>
                <td><code>NONE</code></td>
                <td>Keeps your data source. Use this for a real database you set up another way.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <h3>@JsonTest</h3>
        <p>
          It checks JSON conversion in isolation, including custom serializers and{' '}
          <code>spring.jackson.*</code> settings. <code>JacksonTester</code> is in{' '}
          <code>org.springframework.boot.test.json</code>, beside <code>GsonTester</code>,{' '}
          <code>JsonbTester</code> and <code>BasicJsonTester</code>.
        </p>
        <pre>
          <code>{JSON_TEST}</code>
        </pre>
        <h3>@RestClientTest</h3>
        <p>
          It tests your HTTP client code with no network. Name the bean under test, and it receives a{' '}
          <code>RestClient.Builder</code> wired to a <code>MockRestServiceServer</code>. Here is the client:
        </p>
        <pre>
          <code>{PRICE_CLIENT}</code>
        </pre>
        <pre>
          <code>{REST_CLIENT_TEST}</code>
        </pre>
        <p>
          With <code>RestClient.Builder</code>, the expectation needs the full URI, including the base
          URL. With <code>RestTemplateBuilder</code> and a <code>baseUri</code>, leave the base out.
        </p>
        <h3>@WebFluxTest</h3>
        <p>
          The WebFlux equivalent of <code>@WebMvcTest</code>, using <code>WebTestClient</code>. It ran in
          a separate small project, because the bookstore uses MVC.
        </p>
        <pre>
          <code>{WEB_FLUX_TEST}</code>
        </pre>
        <h3>Rules that apply to every slice</h3>
        <ul>
          <li>
            <strong>One slice per test class.</strong> Combining them fails with the{' '}
            <code>@BootstrapWith</code> error in section 15. If you need parts of another slice, use one
            slice and add its <code>@AutoConfigure...</code> annotations, or use{' '}
            <code>@SpringBootTest</code>.
          </li>
          <li>
            <strong>Keep the main class clean.</strong> Your <code>@SpringBootApplication</code> class
            configures every slice. An <code>@EnableScheduling</code> or a custom{' '}
            <code>@ComponentScan</code> on it applies to all of them. Move such settings to a separate{' '}
            <code>@Configuration</code> class.
          </li>
          <li>
            <strong>
              <code>@Configuration</code> classes are not scanned in slices,
            </strong>{' '}
            so a bean defined in one is missing. Use <code>@Import</code>, and keep configuration classes
            small so that an import brings in only what the test needs.
          </li>
          <li>
            <strong>Adding auto-configuration:</strong> use <code>@ImportAutoConfiguration</code> on the
            test, not <code>@Import</code>. Remove one with the <code>excludeAutoConfiguration</code>{' '}
            attribute.
          </li>
        </ul>
        <h3>Using parts of a slice elsewhere</h3>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Annotation</th>
                <th>Package suffix</th>
                <th>Provides</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>@AutoConfigureMockMvc</code></td>
                <td><code>webmvc.test.autoconfigure</code></td>
                <td><code>MockMvc</code> and <code>MockMvcTester</code></td>
              </tr>
              <tr>
                <td><code>@AutoConfigureRestTestClient</code></td>
                <td><code>resttestclient.autoconfigure</code></td>
                <td><code>RestTestClient</code></td>
              </tr>
              <tr>
                <td><code>@AutoConfigureWebTestClient</code></td>
                <td><code>webtestclient.autoconfigure</code></td>
                <td><code>WebTestClient</code></td>
              </tr>
              <tr>
                <td><code>@AutoConfigureTestDatabase</code></td>
                <td><code>jdbc.test.autoconfigure</code></td>
                <td>The embedded replacement data source</td>
              </tr>
              <tr>
                <td><code>@AutoConfigureTestEntityManager</code></td>
                <td><code>jpa.test.autoconfigure</code></td>
                <td><code>TestEntityManager</code></td>
              </tr>
              <tr>
                <td><code>@AutoConfigureJsonTesters</code></td>
                <td><code>test.autoconfigure.json</code></td>
                <td><code>JacksonTester</code> and the other testers</td>
              </tr>
              <tr>
                <td><code>@AutoConfigureMockRestServiceServer</code></td>
                <td><code>restclient.test.autoconfigure</code></td>
                <td><code>MockRestServiceServer</code></td>
              </tr>
              <tr>
                <td><code>@AutoConfigureCache</code></td>
                <td><code>cache.test.autoconfigure</code></td>
                <td>Cache setup for tests</td>
              </tr>
              <tr>
                <td><code>@AutoConfigureMetrics</code></td>
                <td><code>micrometer.metrics.test.autoconfigure</code></td>
                <td>Meter registries</td>
              </tr>
              <tr>
                <td><code>@AutoConfigureTracing</code></td>
                <td><code>micrometer.tracing.test.autoconfigure</code></td>
                <td>Tracing components</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2>8. @MockitoBean and @MockitoSpyBean</h2>
        <p>
          These replace a bean in the context with a Mockito mock, or wrap it in a spy. They come from
          Spring Framework, in <code>org.springframework.test.context.bean.override.mockito</code>.{' '}
          <strong>
            <code>@MockBean</code> and <code>@SpyBean</code> are gone:
          </strong>{' '}
          neither class exists in the 4.1.2 test jars, so old imports do not compile.
        </p>
        <pre>
          <code>{MOCK_TEST}</code>
        </pre>
        <pre>
          <code>{SPY_TEST}</code>
        </pre>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Annotation</th>
                <th>If the bean exists</th>
                <th>If it does not</th>
                <th>Method calls</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>@MockitoBean</code></td>
                <td>Replaces it</td>
                <td>Creates one, unless you set <code>enforceOverride = true</code></td>
                <td>Do nothing unless stubbed</td>
              </tr>
              <tr>
                <td><code>@MockitoSpyBean</code></td>
                <td>Wraps it</td>
                <td>Fails: a spy needs exactly one real bean</td>
                <td>Run the real code unless stubbed</td>
              </tr>
            </tbody>
          </table>
        </div>
        <ul>
          <li>Fields can be private, but not static.</li>
          <li>Stubbing does not carry over: in a real test, a stub set in one method was gone in the next.</li>
          <li>
            To override several beans on the class, use the <code>types</code> attribute:{' '}
            <code>@MockitoBean(types = {'{'}OrderService.class, UserService.class{'}'})</code>. Choose among
            several candidates with <code>name</code>.
          </li>
          <li>
            A mock from <code>@MockitoBean</code> is a bare object, so proxy behaviour on the original bean,
            such as <code>@Transactional</code> or <code>@Cacheable</code>, does not apply to it.
          </li>
          <li>Each new combination of overrides is a new cache key, as section 5 shows.</li>
        </ul>

        <h2>9. TestEntityManager and transactions in tests</h2>
        <p>
          <code>TestEntityManager</code> is in{' '}
          <code>org.springframework.boot.jpa.test.autoconfigure</code> (module{' '}
          <code>spring-boot-jpa-test</code>). <code>@DataJpaTest</code> provides it, and any other
          transactional test can get it with <code>@AutoConfigureTestEntityManager</code>. Use it to set
          up data without going through the repository you are testing.
        </p>
        <pre>
          <code>{DATA_JPA_TEST}</code>
        </pre>
        <p>
          <code>flush()</code> sends the SQL and <code>clear()</code> empties the persistence context.
          Without them, Hibernate can answer from its first-level cache, so the test never touches the
          database and misses mapping and query errors. The third test shows the rollback: the rows
          from the other tests are gone.
        </p>
        <h3>Rollback rules</h3>
        <ul>
          <li>
            <code>@DataJpaTest</code>, <code>@JdbcTest</code>, <code>@DataJdbcTest</code> and{' '}
            <code>@JooqTest</code> tests are transactional and roll back by default.{' '}
            <code>@DataR2dbcTest</code> tests are not transactional.
          </li>
          <li>
            A <code>@SpringBootTest</code> with <code>@Transactional</code> also rolls back, when it uses
            the mock environment.
          </li>
          <li>
            To turn this off for a test, use{' '}
            <code>@Transactional(propagation = Propagation.NOT_SUPPORTED)</code>. Then clean up the data
            yourself.
          </li>
        </ul>
        <h3>Trap: a real server is outside your transaction</h3>
        <p>
          With <code>RANDOM_PORT</code> or <code>DEFINED_PORT</code>, the client and server run in
          different threads and different transactions, so <code>@Transactional</code> on the test does
          not undo what the server committed. This test proves it and passes: the second method sees the
          row from the first.
        </p>
        <pre>
          <code>{SERVER_TX_TEST}</code>
        </pre>
        <p>
          Delete the data explicitly in a <code>@BeforeEach</code> method for running-server tests. Data
          left behind also reaches any later test class that shares the cached context.
        </p>

        <h2>10. Test properties and test configuration</h2>
        <p>
          Test property sources win over the application&apos;s own. From lowest to highest, as confirmed
          by real tests on <code>bookstore.page-size</code>, whose normal default is 20:
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Source</th>
                <th>Test result</th>
                <th>Use it for</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>@ActiveProfiles(&quot;prod&quot;)</code></td>
                <td>50, from <code>application-prod.properties</code></td>
                <td>Loading a profile&apos;s files and beans.</td>
              </tr>
              <tr>
                <td><code>@SpringBootTest(properties = &quot;bookstore.page-size=33&quot;)</code></td>
                <td>33</td>
                <td>A value or two for one test class.</td>
              </tr>
              <tr>
                <td><code>@TestPropertySource(properties = &quot;bookstore.page-size=44&quot;)</code> with the <code>prod</code> profile</td>
                <td>44, beating the profile</td>
                <td>Properties, or a file through <code>locations</code>.</td>
              </tr>
              <tr>
                <td><code>@DynamicPropertySource</code></td>
                <td>3, beating all of the above</td>
                <td>Values known only at runtime, such as a container&apos;s port.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          The order of the middle two rows surprises people: in a real test with both set,{' '}
          <code>@TestPropertySource</code> won over the <code>properties</code> attribute. With all three
          together, the dynamic value wins:
        </p>
        <pre>
          <code>{PROPERTY_TESTS}</code>
        </pre>
        <p>
          The method must be static. Each of these changes the cache key, so reuse the same values across
          classes.
        </p>
        <h3>@TestConfiguration</h3>
        <p>
          A nested <code>@Configuration</code> class replaces your application&apos;s configuration. A{' '}
          <code>@TestConfiguration</code> class is <strong>added</strong> to it, which is usually what you
          want. A nested one applies automatically, and a top-level one is skipped by component scanning
          and takes effect only where you import it:
        </p>
        <pre>
          <code>{TEST_CONFIGURATION}</code>
        </pre>
        <pre>
          <code>{TEST_CONFIGURATION_USE}</code>
        </pre>

        <h2>11. Test utilities</h2>
        <h3>ConfigDataApplicationContextInitializer</h3>
        <p>
          Loads <code>application.properties</code> into the <code>Environment</code> for a plain Spring test,
          with no <code>SpringApplication</code>. It does not enable{' '}
          <code>{'@Value("${...}")'}</code> injection. For that, also configure a{' '}
          <code>PropertySourcesPlaceholderConfigurer</code>, or use <code>@SpringBootTest</code>.
        </p>
        <pre>
          <code>{CONFIG_DATA_TEST}</code>
        </pre>
        <h3>OutputCaptureExtension</h3>
        <p>
          Captures <code>System.out</code> and <code>System.err</code>, which also covers normal console
          logging. Use it to assert that a warning is really logged. <code>CapturedOutput</code> offers{' '}
          <code>getOut()</code> and <code>getErr()</code>.
        </p>
        <pre>
          <code>{OUTPUT_CAPTURE_TEST}</code>
        </pre>
        <h3>TestPropertyValues</h3>
        <p>
          Adds <code>key=value</code> pairs to an <code>Environment</code> or context. It is useful when you
          build a context by hand.
        </p>
        <pre>
          <code>{TEST_PROPERTY_VALUES}</code>
        </pre>

        <h2>12. Testcontainers</h2>
        <p>
          Testcontainers starts real services in Docker for the length of a test. Use it when the database
          matters: an embedded H2 does not behave like PostgreSQL for vendor-specific SQL, and it cannot
          prove your migrations work. <strong>These examples were compiled but not run,</strong> because no
          Docker daemon was available. The behaviour described comes from the official documentation, apart
          from the no-Docker results shown below.
        </p>
        <pre>
          <code>{TC_POM}</code>
        </pre>
        <h3>Containers as beans: the recommended form</h3>
        <p>
          <code>@ServiceConnection</code> creates the connection details from the container, so you need no{' '}
          <code>spring.datasource.*</code> properties. Those details take precedence over any connection
          properties you have set.
        </p>
        <pre>
          <code>{TC_CONFIG}</code>
        </pre>
        <pre>
          <code>{TC_BEAN_TEST}</code>
        </pre>
        <p>
          Spring starts container beans before other beans, and stops them after the others have been
          destroyed. The container lives as long as the cached context, so test classes can share it.
        </p>
        <h3>The JUnit extension</h3>
        <pre>
          <code>{TC_JUNIT_TEST}</code>
        </pre>
        <p>
          <code>@Testcontainers</code> and <code>@Container</code> come from Testcontainers itself. No{' '}
          <code>@AutoConfigureTestDatabase</code> is needed here, because the default <code>NON_TEST</code>{' '}
          keeps a <code>@ServiceConnection</code> data source.
        </p>
        <p>
          <strong>Lifecycle trap.</strong> The extension stops a static container after its test class, but
          the application context can stay in the cache. A later class reusing that context would talk to a
          stopped container. The official documentation therefore prefers beans, or an imported interface,
          when the context must stay usable.
        </p>
        <h3>Sharing declarations</h3>
        <pre>
          <code>{TC_INTERFACE}</code>
        </pre>
        <h3>Dynamic properties</h3>
        <p>
          Use this for a service with no connection details support, or to set your own properties. It is more
          verbose than <code>@ServiceConnection</code>.
        </p>
        <pre>
          <code>{TC_DYNAMIC}</code>
        </pre>
        <h3>What can use a service connection</h3>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Connection details</th>
                <th>Matched on</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>JdbcConnectionDetails</code>, <code>R2dbcConnectionDetails</code></td>
                <td>JDBC database containers; R2DBC for the listed database types. A <code>PostgreSQLContainer</code> creates both.</td>
              </tr>
              <tr>
                <td><code>FlywayConnectionDetails</code>, <code>LiquibaseConnectionDetails</code></td>
                <td><code>JdbcDatabaseContainer</code></td>
              </tr>
              <tr>
                <td><code>MongoConnectionDetails</code></td>
                <td><code>MongoDBContainer</code>, <code>MongoDBAtlasLocalContainer</code></td>
              </tr>
              <tr>
                <td><code>DataRedisConnectionDetails</code></td>
                <td><code>RedisContainer</code>, <code>RedisStackContainer</code>, or images named <code>redis</code></td>
              </tr>
              <tr>
                <td><code>KafkaConnectionDetails</code></td>
                <td><code>KafkaContainer</code>, <code>ConfluentKafkaContainer</code>, <code>RedpandaContainer</code></td>
              </tr>
              <tr>
                <td><code>RabbitConnectionDetails</code></td>
                <td><code>RabbitMQContainer</code></td>
              </tr>
              <tr>
                <td><code>ElasticsearchConnectionDetails</code>, <code>CassandraConnectionDetails</code>, <code>Neo4jConnectionDetails</code></td>
                <td>Their typed containers</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          A <code>GenericContainer</code> gives Boot no type to match, so name it:{' '}
          <code>@ServiceConnection(name = &quot;redis&quot;)</code>. The{' '}
          <Ext href={`${BOOT}/reference/testing/testcontainers.html`}>official page</Ext> has the complete list,
          including SSL options.
        </p>
        <h3>Without Docker</h3>
        <p>These are real results on a machine with no Docker daemon:</p>
        <pre>
          <code>{TC_NO_DOCKER}</code>
        </pre>
        <p>
          Use <code>disabledWithoutDocker = true</code> if developers may lack Docker, but make sure the build
          server has it, because skipped tests prove nothing and look like a pass.
        </p>
        <h3>Using containers while developing</h3>
        <p>
          This class in <code>src/test/java</code> starts the real application with the same containers.
          Run it from your IDE, or with <code>./mvnw spring-boot:test-run</code>.{' '}
          <Link to="/docs/spring-boot-data">Data Access</Link> covers this and Docker Compose support.
        </p>
        <pre>
          <code>{TC_DEV_MAIN}</code>
        </pre>

        <h2>13. ApplicationContextRunner</h2>
        <p>
          <code>ApplicationContextRunner</code>, in{' '}
          <code>org.springframework.boot.test.context.runner</code>, starts a small context for each test, in
          code, and closes it afterwards. No caching is involved, and it is very quick. Use it to test
          auto-configuration and condition logic: it can try many combinations of properties, beans and
          classpaths. For web conditions, use <code>WebApplicationContextRunner</code> or{' '}
          <code>ReactiveWebApplicationContextRunner</code>. Writing auto-configuration is covered in{' '}
          <Link to="/docs/spring-boot-core-features">Core Features</Link>.
        </p>
        <pre>
          <code>{AUTO_CONFIG}</code>
        </pre>
        <pre>
          <code>{RUNNER_TEST}</code>
        </pre>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Method</th>
                <th>Purpose</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>withConfiguration(AutoConfigurations.of(...))</code></td>
                <td>The auto-configuration under test, ordered as in a real application.</td>
              </tr>
              <tr>
                <td><code>withUserConfiguration(...)</code></td>
                <td>Configuration that represents the application, to test backing off.</td>
              </tr>
              <tr>
                <td><code>withPropertyValues(...)</code></td>
                <td>Properties for this run.</td>
              </tr>
              <tr>
                <td><code>withClassLoader(new FilteredClassLoader(...))</code></td>
                <td>Hides classes, to test <code>@ConditionalOnClass</code>.</td>
              </tr>
              <tr>
                <td><code>run(context -&gt; ...)</code></td>
                <td>Runs the assertions. <code>hasSingleBean</code>, <code>doesNotHaveBean</code> and <code>hasFailed</code> are available.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          The auto-configuration here is in its own <code>com.example.greeting</code> package. Inside the
          bookstore package, component scanning could pick it up in every other test.
        </p>

        <h2>14. Test speed</h2>
        <p>
          This is the complete suite for this page. It has 33 test classes, loads 22 contexts and starts a
          real server in four of the classes, and it still finishes in under 15 seconds on the machine used,
          because most contexts are small and shared:
        </p>
        <pre>
          <code>{FULL_RUN}</code>
        </pre>
        <ul>
          <li><strong>Write mostly plain unit tests.</strong> The one in section 3 took 0.015 seconds, against 1.27 seconds to start a small slice.</li>
          <li><strong>Use slices for layer behaviour,</strong> with <code>@SpringBootTest</code> for a smaller number of cross-layer checks.</li>
          <li><strong>Count context loads.</strong> Turn on the cache DEBUG log, and treat a rising <code>missCount</code> as a defect.</li>
          <li><strong>Keep one shared integration setup,</strong> ideally a base class or composed annotation holding the configuration.</li>
          <li><strong>Move Docker and slow tests to <code>*IT</code> classes,</strong> so <code>./mvnw test</code> stays fast locally.</li>
          <li><strong>Avoid <code>Thread.sleep</code>.</strong> Use Awaitility, which polls and stops as soon as the condition holds.</li>
          <li>
            <strong>Reduce the noise.</strong> Failed condition reports and MockMvc output print automatically.{' '}
            <code>spring.test.print-condition-evaluation-report</code> and{' '}
            <code>spring.test.mockmvc.print-only-on-failure</code> control them.
          </li>
          <li><strong>Be careful with parallel execution.</strong> Shared cached contexts and shared databases mean parallel tests can interfere with each other.</li>
        </ul>

        <h2>15. Troubleshooting and common mistakes</h2>
        <h3>Error messages</h3>
        <ul>
          <li>
            <strong>Unable to find a @SpringBootConfiguration by searching packages upwards from the test.</strong>{' '}
            The test is not in or below your application&apos;s package. Move it, or name the class with{' '}
            <code>@SpringBootTest(classes = ...)</code>.
          </li>
          <li>
            <strong>Configuration error: found multiple declarations of @BootstrapWith for test class.</strong>{' '}
            Two slice annotations are on one class, or a slice and <code>@SpringBootTest</code>. Keep one.
          </li>
          <li>
            <strong>
              Parameter 0 of constructor in com.example.bookstore.BookController required a bean of type
              &apos;com.example.bookstore.BookRepository&apos; that could not be found.
            </strong>{' '}
            In a <code>@WebMvcTest</code>, repositories and services are not loaded. Add a{' '}
            <code>@MockitoBean</code> for each collaborator.
          </li>
          <li>
            <strong>
              No qualifying bean of type &apos;org.springframework.test.web.servlet.assertj.MockMvcTester&apos;
              available.
            </strong>{' '}
            A plain <code>@SpringBootTest</code> does not create one. Add{' '}
            <code>@AutoConfigureMockMvc</code>.
          </li>
          <li>
            <strong>
              No qualifying bean of type &apos;org.springframework.test.web.servlet.client.RestTestClient&apos;
              available.
            </strong>{' '}
            Add <code>@AutoConfigureRestTestClient</code>. Starting a server is not enough.
          </li>
          <li>
            <strong>
              No qualifying bean of type &apos;com.example.bookstore.BookService&apos; available
            </strong>{' '}
            in a slice. The slice does not scan <code>@Service</code> classes. Use{' '}
            <code>@Import(BookService.class)</code>, a mock, or a wider test.
          </li>
          <li>
            <strong>API version specified, but no ApiVersionStrategy configured,</strong> or any setting that
            suddenly seems missing only in tests. Look for <code>src/test/resources/application.properties</code>;
            see section 2.
          </li>
          <li>
            <strong>Could not find a valid Docker environment.</strong> Testcontainers cannot reach Docker. Start
            it, or use <code>disabledWithoutDocker = true</code>.
          </li>
          <li>
            <strong>Mockito is currently self-attaching.</strong> Add the agent configuration from section 2.
          </li>
          <li>
            <strong>A compile error on <code>org.springframework.boot.test.autoconfigure.web.servlet</code></strong>{' '}
            or similar old packages. The annotations moved in Boot 4. Use the packages in section 7, and add the
            matching test starter.
          </li>
          <li>
            <strong>Expected 200 but got 401 or 403 in a web test.</strong> Spring Security is on the classpath. See{' '}
            <Link to="/docs/spring-boot-security">Security</Link> for <code>@WithMockUser</code> and{' '}
            <code>csrf()</code>.
          </li>
        </ul>
        <h3>Common mistakes</h3>
        <ul>
          <li>
            <strong>Using <code>@SpringBootTest</code> for everything.</strong> The suite slows down as it grows. Reach
            for a unit test or slice first.
          </li>
          <li>
            <strong>Testing JPA without <code>flush()</code> and <code>clear()</code>.</strong> The first-level cache
            hides mapping and query errors.
          </li>
          <li>
            <strong>Assuming <code>@Transactional</code> cleans up after real HTTP calls.</strong> It does not; see
            section 9.
          </li>
          <li>
            <strong>Relying on test order or data left by another test.</strong> Passing depends on what ran first. Each
            test should set up what it needs.
          </li>
          <li>
            <strong>Mocking the class under test&apos;s real work.</strong> A test that only proves the mock was called
            verifies nothing. Mock the boundaries, such as remote services.
          </li>
          <li>
            <strong>Using H2 to prove PostgreSQL behaviour.</strong> Test vendor-specific SQL and migrations against the
            real database, using Testcontainers.
          </li>
          <li>
            <strong>Using <code>DEFINED_PORT</code> by habit.</strong> Two builds on one machine collide. Use{' '}
            <code>RANDOM_PORT</code>.
          </li>
          <li>
            <strong>Leaving <code>disabledWithoutDocker</code> tests skipped in CI.</strong> Read the skipped count, not
            only the failures.
          </li>
        </ul>

        <h2>Checklist</h2>
        <ul>
          <li>Each technology has its <code>spring-boot-starter-*-test</code>, with test scope.</li>
          <li>Most tests are plain unit tests, followed by slices, then a few <code>@SpringBootTest</code> classes.</li>
          <li>Test classes are in or below the application&apos;s package.</li>
          <li>There is no <code>application.properties</code> under <code>src/test/resources</code>; a profile-specific file is used instead.</li>
          <li>No <code>@MockBean</code> or <code>@SpyBean</code> remains; old imports have moved to the new packages.</li>
          <li>The context count has been checked with the cache DEBUG log, and mock field names are consistent.</li>
          <li><code>@DirtiesContext</code> appears only where a test really corrupts a bean.</li>
          <li>Running-server tests use <code>RANDOM_PORT</code> and clean up their own data.</li>
          <li>JPA tests flush and clear before reading back.</li>
          <li>Database-specific behaviour is tested against the real database, and CI has Docker.</li>
          <li>The Mockito agent is configured, so the JVM warning is gone.</li>
          <li>Auto-configuration has <code>ApplicationContextRunner</code> tests, including backing off.</li>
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
          Tests របស់ Spring Boot មានចាប់ពី class JUnit ធម្មតាដែលដំណើរការក្នុងរយៈពេលប៉ុន្មានមិល្លីវិនាទី
          រហូតដល់ application ពេញលេញលើ port ពិត ដែលនិយាយជាមួយ database ពិតក្នុង container។
          ទំព័រនេះពន្យល់កម្រិតនីមួយៗ អ្វីដែល annotation នីមួយៗផ្ទុក របៀបដែល test contexts ត្រូវបាន cache
          និងរបៀបរក្សា suite ធំឱ្យលឿន។ ទាំងអស់នេះផ្អែកលើ application bookstore ហើយគ្រប់ test
          ដែលបង្ហាញនៅទីនេះត្រូវបាន compile ជាមួយ Spring Boot 4.1.2។ Tests បានដំណើរការលើ Java 25
          លើកលែងតែ tests ដែលត្រូវការ Docker ដែលត្រូវបាន compile ប៉ុណ្ណោះ។
        </p>

        <div className="doc__note">
          ត្រូវប្រើ test តូចបំផុតដែលអាចបញ្ជាក់អ្វីដែលអ្នកខ្វល់ ហើយតាមដានថា suite របស់អ្នកផ្ទុក contexts ប៉ុន្មាន។
          Spring cache context នីមួយៗតាមការកំណត់ពិតប្រាកដរបស់វា ដូច្នេះ property, profile ឬ{' '}
          <code>@MockitoBean</code> ខុសគ្នា មានន័យថាការចាប់ផ្តើមពេញលេញមួយទៀត។ ក្នុងការដំណើរការពិត
          test classes ប្រាំពីរបានផ្ទុក contexts ប្រាំ ហើយការប្តូរឈ្មោះ mock field មួយគ្រប់គ្រាន់ដើម្បីបន្ថែម context មួយទៀតទាំងមូល។
          ផ្នែកទី 5 បង្ហាញលេខទាំងនោះ។
        </div>

        <h2>1. Dependencies សម្រាប់ test</h2>
        <p>
          Spring Boot 4 បែងចែកការគាំទ្រ test តាមបច្ចេកវិទ្យា។ Main starter នីមួយៗមាន test starter ដែលត្រូវគ្នា
          ហើយអ្នកបន្ថែមមួយសម្រាប់បច្ចេកវិទ្យានីមួយៗដែលអ្នកប្រើ។ Bookstore មានទាំងនេះ៖
        </p>
        <pre>
          <code>{TEST_DEPENDENCIES}</code>
        </pre>
        <p>
          Test starter នាំមកនូវ main starter, <code>spring-boot-starter-test</code>{' '}
          និង test module ដែលផ្តោតជាក់លាក់។ ឧទាហរណ៍{' '}
          <code>spring-boot-starter-webmvc-test</code> ពឹងផ្អែកលើ{' '}
          <code>spring-boot-starter-webmvc</code>,{' '}
          <code>spring-boot-starter-test</code>, <code>spring-boot-webmvc-test</code>,{' '}
          <code>spring-boot-resttestclient</code> និង{' '}
          <code>spring-boot-starter-jackson-test</code>។ ត្រូវរក្សាការប្រកាស main starter ផងដែរ
          ព្រោះ dependency ក្នុង test scope មិនទៅដល់កូដ production របស់អ្នកទេ។
        </p>
        <p>
          <strong>ពេល upgrade ពី 3.x៖</strong> <code>spring-boot-starter-test</code>{' '}
          តែម្នាក់ឯងលែងគ្រប់គ្រាន់សម្រាប់ <code>@WebMvcTest</code> ឬ{' '}
          <code>@DataJpaTest</code> ទៀតហើយ ព្រោះ annotations ទាំងនោះបានផ្លាស់ទៅ modules ដែលផ្តោតជាក់លាក់។
          កំហុស compile គឺបាត់ package។ ត្រូវបន្ថែម test starter ដែលត្រូវគ្នា។
        </p>
        <h3>អ្វីដែល spring-boot-starter-test នាំមក</h3>
        <p>នេះជា dependency tree ពិតសម្រាប់ version 4.1.2 ដែលត្រងយកតែ libraries សម្រាប់ test៖</p>
        <pre>
          <code>{STARTER_TREE}</code>
        </pre>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Library</th>
                <th>អ្នកប្រើវាសម្រាប់អ្វី</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>JUnit</td>
                <td>ដំណើរការ tests៖ <code>@Test</code>, <code>@BeforeEach</code>, <code>@Nested</code>។ Boot 4 ប្រើ JUnit 6។</td>
              </tr>
              <tr>
                <td>Spring Test និង Spring Boot Test</td>
                <td>ផ្ទុក contexts ហើយផ្តល់ <code>@SpringBootTest</code>, slices និង helpers។</td>
              </tr>
              <tr>
                <td>AssertJ</td>
                <td>Assertions បែប fluent៖ <code>assertThat(x).isEqualTo(y)</code>។ ជាជម្រើសលំនាំដើម។</td>
              </tr>
              <tr>
                <td>Hamcrest</td>
                <td>Matcher objects ដែល API <code>MockMvc</code> បុរាណប្រើ។</td>
              </tr>
              <tr>
                <td>Mockito</td>
                <td>Mocks និង spies។</td>
              </tr>
              <tr>
                <td>JSONassert, JsonPath</td>
                <td>ប្រៀបធៀប JSON និងអានតម្លៃពីវា។</td>
              </tr>
              <tr>
                <td>Awaitility</td>
                <td>រង់ចាំការងារ asynchronous ដោយមិនប្រើ sleep ថេរ។</td>
              </tr>
              <tr>
                <td>XMLUnit</td>
                <td>ប្រៀបធៀប XML។</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          Tests ដែលនៅប្រើ JUnit 4 អាចដំណើរការតាម vintage engine៖ បន្ថែម{' '}
          <code>junit-vintage-engine</code> ជាមួយ test scope។ បើគ្មាន{' '}
          <code>@RunWith(SpringRunner.class)</code> annotations របស់ Spring ត្រូវបានមិនអើពើក្នុង tests ទាំងនោះ។{' '}
          <code>@SpringBootTest</code> និង slice annotations បច្ចុប្បន្នមាន extension របស់ JUnit 6 រួចហើយ
          ដូច្នេះកុំបន្ថែម{' '}
          <code>@ExtendWith(SpringExtension.class)</code> ទៅវា។
        </p>

        <h2>2. រចនាសម្ព័ន្ធ test និងការដំណើរការ tests</h2>
        <pre>
          <code>{LAYOUT}</code>
        </pre>
        <p>
          ត្រូវដាក់ test នីមួយៗក្នុង package ដូចកូដដែលវាតេស្ត ឬនៅក្រោមវា។ Spring Boot រកការកំណត់របស់អ្នក
          ដោយស្វែងរកឡើងលើពី package របស់ test រហូតដល់ជួប class ដែលមាន <code>@SpringBootApplication</code> ឬ{' '}
          <code>@SpringBootConfiguration</code>។ Test ក្នុង package ដែលមិនពាក់ព័ន្ធបរាជ័យជាមួយកំហុសទីមួយដែលរាយក្នុងផ្នែកទី 15។
        </p>
        <h3>Commands</h3>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>គោលដៅ</th>
                <th>Maven</th>
                <th>Gradle</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>ដំណើរការ unit tests និង slice tests</td>
                <td><code>./mvnw test</code></td>
                <td><code>./gradlew test</code></td>
              </tr>
              <tr>
                <td>Class មួយ</td>
                <td><code>./mvnw test -Dtest=BookControllerTests</code></td>
                <td><code>./gradlew test --tests &apos;*BookControllerTests&apos;</code></td>
              </tr>
              <tr>
                <td>Method មួយ</td>
                <td><code>./mvnw test -Dtest=&apos;BookControllerTests#returnsABook&apos;</code></td>
                <td><code>./gradlew test --tests &apos;*BookControllerTests.returnsABook&apos;</code></td>
              </tr>
              <tr>
                <td>ទាំងអស់ រួមទាំង integration tests</td>
                <td><code>./mvnw verify</code></td>
                <td><code>./gradlew check</code></td>
              </tr>
              <tr>
                <td>រំលងការដំណើរការ test</td>
                <td><code>./mvnw package -DskipTests</code></td>
                <td><code>./gradlew assemble</code></td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          Maven commands ត្រូវបានដំណើរការសម្រាប់ទំព័រនេះ; Gradle commands មិនបានដំណើរការទេ។
        </p>
        <h3>Unit tests និង integration tests ក្នុង Maven</h3>
        <p>
          Surefire ដំណើរការអំឡុង <code>test</code> ហើយរើស classes ដែលមានឈ្មោះ{' '}
          <code>*Test</code> ឬ <code>*Tests</code>។ Class ឈ្មោះ <code>*IT</code>{' '}
          មិនដំណើរការនៅទីនោះទេ; <code>./mvnw test</code> ពិតបានរំលង{' '}
          <code>SmokeIT</code>។ ដើម្បីដំណើរការពួកវាក្នុង <code>verify</code> ត្រូវបន្ថែម Failsafe៖
        </p>
        <pre>
          <code>{FAILSAFE}</code>
        </pre>
        <pre>
          <code>{PHASES_OUTPUT}</code>
        </pre>
        <p>
          ប្រើការបែងចែកនេះដើម្បីរក្សា command ប្រចាំថ្ងៃឱ្យលឿន។ Tests ដែលត្រូវការ Docker ឬការរៀបចំយឺត
          ត្រូវដាក់ក្នុង classes <code>*IT</code>។
        </p>
        <h3>អន្ទាក់៖ application.properties ក្រោម src/test/resources</h3>
        <p>
          ឯកសារដែលមានឈ្មោះ និងទីតាំងដូចគ្នានៅលើ test classpath{' '}
          <strong>ជំនួស</strong> ឯកសារ main ជាជាងបញ្ចូលគ្នា។ ក្នុងការដំណើរការពិត ឯកសារ test មួយបន្ទាត់បានលុបគ្រប់ main property
          រួមទាំងការកំណត់ API versioning ដូច្នេះ context ចាប់ផ្តើមមិនបាន៖
        </p>
        <pre>
          <code>{SHADOW_ERROR}</code>
        </pre>
        <p>ត្រូវប្រើឯកសារតាម profile។ វាបន្ថែមលើឯកសារ main ហើយ test នេះឆ្លងកាត់៖</p>
        <pre>
          <code>{OVERLAY_TEST}</code>
        </pre>
        <h3>ការព្រមានរបស់ Mockito លើ Java versions ថ្មីៗ</h3>
        <p>រាល់ការដំណើរការលើ Java 25 បោះពុម្ពសារនេះ លុះត្រាតែអ្នកចាត់វិធានការ៖</p>
        <pre>
          <code>{MOCKITO_WARNING}</code>
        </pre>
        <p>
          Tests នៅតែឆ្លងកាត់នាពេលនេះ ប៉ុន្តែ JDK គ្រោងរារាំងយន្តការនេះ។ វិធីជួសជុលគឺផ្ទុក Mockito ជា agent
          ពេល test JVM ចាប់ផ្តើម។ ជាមួយការកំណត់នេះ ការដំណើរការពិតមិនបានបោះពុម្ពសារណាមួយទេ៖
        </p>
        <pre>
          <code>{MOCKITO_AGENT}</code>
        </pre>
        <p>
          Goal <code>properties</code> ជាអ្នកកំណត់ property{' '}
          <code>{'${org.mockito:mockito-core:jar}'}</code>។ បើឧបករណ៍ផ្សេងក៏កំណត់{' '}
          <code>argLine</code> ដូចជា JaCoCo ត្រូវរួមបញ្ចូលតម្លៃទាំងពីរ។{' '}
          <Ext href="https://javadoc.io/doc/org.mockito/mockito-core/latest/org.mockito/org/mockito/Mockito.html">
            ឯកសារ Mockito
          </Ext>{' '}
          មានវិធីសមមូលសម្រាប់ Gradle។
        </p>

        <h2>3. ការជ្រើសប្រភេទ test ត្រឹមត្រូវ</h2>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>ប្រភេទ</th>
                <th>ផ្ទុក</th>
                <th>ប្រើសម្រាប់</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Unit test ធម្មតា</td>
                <td>គ្មានអ្វីពី Spring</td>
                <td>ច្បាប់អាជីវកម្ម និងការគណនា។ ជាជម្រើសលំនាំដើមរបស់អ្នក។</td>
              </tr>
              <tr>
                <td>Slice ដូចជា <code>@WebMvcTest</code></td>
                <td>តែស្រទាប់មួយ</td>
                <td>Controller mappings, validation, JSON, queries។</td>
              </tr>
              <tr>
                <td><code>@SpringBootTest</code> ជាមួយ mock web environment</td>
                <td>Context ទាំងមូល គ្មាន server</td>
                <td>ស្រទាប់នានាធ្វើការជាមួយគ្នា ឆ្លងកាត់ filter chain។</td>
              </tr>
              <tr>
                <td><code>@SpringBootTest</code> ជាមួយ <code>RANDOM_PORT</code></td>
                <td>Context ទាំងមូល និង server ពិត</td>
                <td>ឥរិយាបថ HTTP ពិត និងការពិនិត្យពីដើមដល់ចប់។</td>
              </tr>
              <tr>
                <td>ជាមួយ Testcontainers</td>
                <td>ទាំងអស់នោះ បូកនឹង services ពិតក្នុង Docker</td>
                <td>SQL ជាក់លាក់តាម database, migrations, brokers។</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          Constructor injection ជាអ្វីដែលធ្វើឱ្យជួរទីមួយអាចធ្វើបាន៖ class ដែលទទួល objects ដែលវាពឹងផ្អែកជា parameters របស់ constructor អាចត្រូវបង្កើតដោយ{' '}
          <code>new</code> ឬដោយ Mockito ដោយគ្មាន Spring ពាក់ព័ន្ធ។ Test នេះចំណាយពេល 0.015 វិនាទីក្នុងការដំណើរការពិត
          ខណៈការចាប់ផ្តើម context <code>@WebMvcTest</code> នៅក្បែរវាចំណាយពេល 1.27 វិនាទី៖
        </p>
        <pre>
          <code>{UNIT_TEST}</code>
        </pre>

        <h2>4. @SpringBootTest</h2>
        <p>
          <code>@SpringBootTest</code> បង្កើត context តាមរយៈ{' '}
          <code>SpringApplication</code> ដូច្នេះអ្នកទទួលបាន external properties, logging និង auto-configuration
          ដូចក្នុង application ពិត។ វាស្ថិតនៅក្នុង{' '}
          <code>org.springframework.boot.test.context</code>។
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th><code>webEnvironment</code></th>
                <th>Server</th>
                <th>ឥរិយាបថ</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>MOCK</code> (លំនាំដើម)</td>
                <td>គ្មាន</td>
                <td>
                  Web context ជាមួយ mock servlet environment។ ប្តូរទៅ context មិនមែន web ពេលគ្មានការគាំទ្រ web នៅលើ classpath។
                </td>
              </tr>
              <tr>
                <td><code>RANDOM_PORT</code></td>
                <td>ពិត លើ port ទំនេរ</td>
                <td>វិធីដែលណែនាំសម្រាប់តេស្តជាមួយ server ដែលកំពុងដំណើរការ។ Tests អាចដំណើរការក្បែរគ្នាបាន។</td>
              </tr>
              <tr>
                <td><code>DEFINED_PORT</code></td>
                <td>ពិត លើ <code>server.port</code> ឬ 8080</td>
                <td>
                  បរាជ័យពេល port ត្រូវបានប្រើរួច ដូច្នេះត្រូវជៀសវាង លុះត្រាតែអ្វីមួយនៅក្រៅ test ត្រូវការ port ថេរ។
                </td>
              </tr>
              <tr>
                <td><code>NONE</code></td>
                <td>គ្មាន</td>
                <td>Context ដែលគ្មាន web environment សោះ សម្រាប់ jobs និង libraries។</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Attribute</th>
                <th>ការប្រើ</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>properties</code></td>
                <td>កំណត់ properties សម្រាប់ test នេះ។ សូមមើលផ្នែកទី 10។</td>
              </tr>
              <tr>
                <td><code>args</code></td>
                <td>Application arguments ដែលអាចប្រើតាមរយៈ <code>ApplicationArguments</code>។</td>
              </tr>
              <tr>
                <td><code>classes</code></td>
                <td>Configuration classes ដែលត្រូវផ្ទុក ជំនួសឱ្យការស្វែងរក។</td>
              </tr>
              <tr>
                <td><code>useMainMethod</code></td>
                <td>
                  <code>NEVER</code> តាមលំនាំដើម។ ប្រើ <code>ALWAYS</code> ឬ{' '}
                  <code>WHEN_AVAILABLE</code> ពេល method <code>main</code> របស់អ្នកធ្វើការរៀបចំបន្ថែមដែល test ត្រូវរួមបញ្ចូល។
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <pre>
          <code>{ARGS_TEST}</code>
        </pre>
        <p>លំនាំដើមផ្សេងទៀតដែលខុសពីការដំណើរការធម្មតា៖</p>
        <ul>
          <li>
            <strong>JMX បិទ</strong> ព្រោះបើមិនដូច្នោះទេ contexts ដែល cache នឹងចុះឈ្មោះឈ្មោះដូចគ្នាពីរដង។ បើកវាដោយ{' '}
            <code>@SpringBootTest(properties = &quot;spring.jmx.enabled=true&quot;)</code>{' '}
            ហើយបន្ថែម <code>@DirtiesContext</code>។
          </li>
          <li>
            <strong>Metrics និង tracing មិន export ទេ។</strong> មានតែ in-memory meter registry ប៉ុណ្ណោះត្រូវបានកំណត់។ បន្ថែម{' '}
            <code>@AutoConfigureMetrics</code> ឬ{' '}
            <code>@AutoConfigureTracing</code> ពេល test ត្រូវការវាពិតប្រាកដ។
          </li>
          <li>
            <strong>MVC ឈ្នះពេលមាន web stacks ទាំងពីរ។</strong> ដើម្បីតេស្ត reactive application ក្នុងស្ថានភាពនោះ ត្រូវកំណត់{' '}
            <code>spring.main.web-application-type=reactive</code>។
          </li>
          <li>
            <strong>Port ពិត</strong> អាចទទួលបានតាមរយៈ{' '}
            <code>@LocalServerPort</code> ពី{' '}
            <code>org.springframework.boot.test.web.server</code>។
          </li>
        </ul>

        <h2>5. Context caching</h2>
        <p>
          ការចាប់ផ្តើម context គឺជាផ្នែកយឺតនៃ Spring test។ Spring រក្សា context នីមួយៗក្នុង static cache
          ហើយប្រើវាឡើងវិញសម្រាប់ test class ក្រោយៗដែលមានការកំណត់ដូចគ្នា ក្នុង JVM ដូចគ្នា។ Cache key រួមបញ្ចូល៖
        </p>
        <ul>
          <li>Configuration classes, locations និង initializers (<code>@ContextConfiguration</code>)។</li>
          <li>Active profiles (<code>@ActiveProfiles</code>)។</li>
          <li>Test properties (<code>@TestPropertySource</code> និង attributes <code>properties</code>)។</li>
          <li>
            Context customizers៖ methods <code>@DynamicPropertySource</code>, bean overrides ដូចជា{' '}
            <code>@MockitoBean</code> និង <code>@MockitoSpyBean</code> និងមុខងារ test ផ្ទាល់របស់ Spring Boot។
          </li>
          <li>Context loader, parent context និង <code>@WebAppConfiguration</code>។</li>
        </ul>
        <h3>ការវាស់វែងពិត</h3>
        <p>Test classes ទទេប្រាំពីរ ទាំងអស់ជា <code>@SpringBootTest</code>៖</p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Class</th>
                <th>ភាពខុសគ្នា</th>
                <th>Context</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>APlainTests</code></td>
                <td>គ្មាន</td>
                <td>ថ្មី</td>
              </tr>
              <tr>
                <td><code>BPlainTests</code></td>
                <td>គ្មាន</td>
                <td>ប្រើឡើងវិញពី <code>APlainTests</code></td>
              </tr>
              <tr>
                <td><code>CMockTests</code></td>
                <td><code>@MockitoBean BookRepository books</code></td>
                <td>ថ្មី</td>
              </tr>
              <tr>
                <td><code>DMockTests</code></td>
                <td><code>@MockitoBean BookRepository books</code></td>
                <td>ប្រើឡើងវិញពី <code>CMockTests</code></td>
              </tr>
              <tr>
                <td><code>EMockOtherNameTests</code></td>
                <td><code>@MockitoBean BookRepository repository</code></td>
                <td><strong>ថ្មី</strong> គ្រាន់តែព្រោះឈ្មោះ field ខុសគ្នា</td>
              </tr>
              <tr>
                <td><code>FPropertyTests</code></td>
                <td><code>properties = &quot;bookstore.page-size=1&quot;</code></td>
                <td>ថ្មី</td>
              </tr>
              <tr>
                <td><code>GProfileTests</code></td>
                <td><code>@ActiveProfiles(&quot;prod&quot;)</code></td>
                <td>ថ្មី</td>
              </tr>
            </tbody>
          </table>
        </div>
        <pre>
          <code>{CACHE_LOG}</code>
        </pre>
        <p>
          <code>missCount</code> ជាចំនួន contexts ដែលបានផ្ទុក។ Log category{' '}
          <code>org.springframework.test.context.cache</code> នៅកម្រិត DEBUG បោះពុម្ពបន្ទាត់នេះ
          ហើយនេះជាលេខដែលត្រូវតាមដានពេល suite ក្លាយជាយឺត។ Suite bookstore ពេញលេញសម្រាប់ទំព័រនេះរាយការណ៍{' '}
          <code>missCount = 22</code> ព្រោះវាសាកការកំណត់ជាច្រើនដោយចេតនា។
        </p>
        <h3>ការរក្សា cache ឱ្យមានប្រសិទ្ធភាព</h3>
        <ul>
          <li>
            <strong>ធ្វើឱ្យមានស្តង់ដារ។</strong> ព្រមព្រៀងសំណុំ properties និង profiles តែមួយសម្រាប់ integration tests។
            ដាក់ annotations រួមលើ base class ឬ meta-annotation ដើម្បីឱ្យ classes ទាំងអស់ចែករំលែក key តែមួយ។
          </li>
          <li>
            <strong>ប្រើឈ្មោះ field ដូចគ្នាសម្រាប់ mock ដូចគ្នា</strong> ដូចដែលការវាស់វែងខាងលើបង្ហាញ។ ឈ្មោះ field ត្រូវបានគិតក្នុង key។
          </li>
          <li>
            <strong>គួរប្រើ slice ជាជាង <code>@SpringBootTest</code> ដែលមាន mocks ច្រើន។</strong>{' '}
            Class ដែលមានសំណុំ <code>@MockitoBean</code> ផ្ទាល់ខ្លួនច្រើនតែទទួលបាន context ពេញផ្ទាល់ខ្លួន។
          </li>
          <li>
            <strong>ជៀសវាង <code>@DirtiesContext</code>។</strong> វាដក context ចេញពី cache
            ដូច្នេះអ្នកប្រើបន្ទាប់ត្រូវបង្កើតវាឡើងវិញ។ ត្រូវសម្អាតទិន្នន័យដោយ <code>@BeforeEach</code> ឬ transaction ជំនួសវិញ
            ហើយទុកវាសម្រាប់ test ដែលពិតជាធ្វើឱ្យ bean ខូច។
          </li>
          <li>
            <strong>កុំ fork តាម class។</strong> Cache គឺជា static variable។ បើ Surefire ចាប់ផ្តើម JVM ថ្មីសម្រាប់ class នីមួយៗ
            caching ឈប់ដំណើរការ។
          </li>
          <li>
            <strong>នៅក្រោមដែនកំណត់។</strong> Cache ផ្ទុក contexts 32 តាមលំនាំដើម ហើយបណ្តេញមួយដែលប្រើតិចបំផុតនាពេលថ្មីៗ។
            ផ្លាស់ប្តូរវាដោយ JVM system property{' '}
            <code>spring.test.context.cache.maxSize</code>។ ការត្រូវការច្រើនជាងនេះ ជាធម្មតាមានន័យថាមានការកំណត់ខុសគ្នាច្រើនពេក។
          </li>
        </ul>
        <h3>Contexts ដែល cache នៅតែដំណើរការ</h3>
        <p>
          Context ដែល cache នៅក្នុង memory ជាមួយ connection pools និង threads របស់វា រហូតដល់ JVM បញ្ចប់។
          ចាប់តាំងពី Spring Framework 7.0 context ដែលមិនសកម្មអាចត្រូវផ្អាកបាន៖ beans <code>Lifecycle</code>{' '}
          របស់វា ដូចជា scheduled tasks និង listener containers ឈប់រហូតដល់ test ប្រើ context នោះម្តងទៀត។ JVM system property{' '}
          <code>spring.test.context.cache.pause</code> គ្រប់គ្រងរឿងនេះ ហើយលំនាំដើមរបស់វាគឺ{' '}
          <code>ON_CONTEXT_SWITCH</code>។ Context ដែលផ្ទុកបរាជ័យមិនត្រូវសាកម្តងទៀតទេ៖{' '}
          <code>spring.test.context.failure.threshold</code> មានលំនាំដើម 1 ដូច្នេះ tests ក្រោយៗដែលមាន key ដូចគ្នាបរាជ័យភ្លាមៗ
          ជាជាងធ្វើកំហុសយឺតម្តងទៀត។
        </p>

        <h2>6. ការតេស្តស្រទាប់ web</h2>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Client</th>
                <th>Package</th>
                <th>បើកដោយ</th>
                <th>ជ្រើសវាពេល</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>MockMvcTester</code></td>
                <td><code>org.springframework.test.web.servlet.assertj</code></td>
                <td><code>@WebMvcTest</code> ឬ <code>@AutoConfigureMockMvc</code></td>
                <td>អ្នកតេស្ត MVC ដោយគ្មាន server ហើយចង់បាន AssertJ។ ជាលំនាំដើមសម្រាប់ tests ថ្មី។</td>
              </tr>
              <tr>
                <td><code>MockMvc</code></td>
                <td><code>org.springframework.test.web.servlet</code></td>
                <td>ដូចគ្នា</td>
                <td>Tests ដែលមានស្រាប់ដែលប្រើ Hamcrest និង <code>andExpect</code>។</td>
              </tr>
              <tr>
                <td><code>RestTestClient</code></td>
                <td><code>org.springframework.test.web.servlet.client</code></td>
                <td><code>@AutoConfigureRestTestClient</code></td>
                <td>អ្នកចង់បាន fluent API តែមួយសម្រាប់ tests ទាំង mock និង server ដែលកំពុងដំណើរការ។</td>
              </tr>
              <tr>
                <td><code>WebTestClient</code></td>
                <td><code>org.springframework.test.web.reactive.server</code></td>
                <td><code>@WebFluxTest</code> ឬ <code>@AutoConfigureWebTestClient</code></td>
                <td>Application របស់អ្នកប្រើ WebFlux។</td>
              </tr>
              <tr>
                <td><code>TestRestTemplate</code></td>
                <td><code>org.springframework.boot.resttestclient</code></td>
                <td><code>@AutoConfigureTestRestTemplate</code></td>
                <td>Tests ដែលមានស្រាប់។ វាត្រឡប់ error statuses ជាជាង throw។</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          Packages របស់ annotations គឺ{' '}
          <code>org.springframework.boot.webmvc.test.autoconfigure</code> សម្រាប់{' '}
          <code>@AutoConfigureMockMvc</code>,{' '}
          <code>org.springframework.boot.resttestclient.autoconfigure</code> សម្រាប់{' '}
          <code>@AutoConfigureRestTestClient</code> និង{' '}
          <code>@AutoConfigureTestRestTemplate</code> ហើយ{' '}
          <code>org.springframework.boot.webtestclient.autoconfigure</code> សម្រាប់{' '}
          <code>@AutoConfigureWebTestClient</code>។
        </p>
        <h3>ដោយគ្មាន server</h3>
        <p>
          Clients ទាំងបីខាងក្រោមប្រើ mock environment ដូច្នេះ requests ឆ្លងកាត់ filters
          និង <code>DispatcherServlet</code> ដោយគ្មាន socket ពាក់ព័ន្ធ៖
        </p>
        <pre>
          <code>{MOCK_ENV_TEST}</code>
        </pre>
        <p>
          <code>MockMvcTester</code> មិនត្រូវការ checked exceptions ទេ ហើយអានបានធម្មជាតិជាមួយ AssertJ។
          បើគ្មាន <code>@AutoConfigureMockMvc</code> ឬ <code>@AutoConfigureRestTestClient</code>{' '}
          <code>@SpringBootTest</code> ធម្មតាគ្មាន beans ទាំងនេះទេ; ផ្នែកទី 15 ដកស្រង់កំហុសនោះ។
        </p>
        <h3>ជាមួយ server ពិត</h3>
        <pre>
          <code>{RANDOM_PORT_TEST}</code>
        </pre>
        <p>
          URLs ដែល relative ទៅកាន់ server ដែលកំពុងដំណើរការ។ ក្នុង mock test ការដោះស្រាយ request ដំណើរការលើ thread របស់ test
          ដូច្នេះ transactions ដែល test គ្រប់គ្រង និងតម្លៃ <code>ThreadLocal</code> អាចមើលឃើញដោយ controller។
          ជាមួយ server ពិត វាមិនឃើញទេ ដូចដែលផ្នែកទី 9 បង្ហាញ។
        </p>
        <h3>TestRestTemplate</h3>
        <p>
          វាត្រូវការ <code>spring-boot-resttestclient</code> និង <code>spring-boot-restclient</code>។
          សម្រាប់ tests ថ្មី ត្រូវប្រើ <code>RestTestClient</code>។
        </p>
        <pre>
          <code>{TEST_REST_TEMPLATE}</code>
        </pre>
        <h3>ការកំណត់សម្រាប់ MockMvc</h3>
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
                <td><code>spring.test.mockmvc.add-filters</code></td>
                <td><code>true</code></td>
                <td>
                  អនុវត្ត servlet filters។ Annotation attribute គឺ{' '}
                  <code>@AutoConfigureMockMvc(addFilters = false)</code>។ ត្រូវទុកវាបើកពេល filters សំខាន់ ដូចជាសម្រាប់សុវត្ថិភាព។
                </td>
              </tr>
              <tr>
                <td><code>spring.test.mockmvc.print</code></td>
                <td><code>default</code></td>
                <td>កន្លែងបោះពុម្ពការផ្លាស់ប្តូរ៖ attribute <code>print</code> កំណត់រឿងដូចគ្នា។</td>
              </tr>
              <tr>
                <td><code>spring.test.mockmvc.print-only-on-failure</code></td>
                <td><code>true</code></td>
                <td>បោះពុម្ព request និង response តែពេល test បរាជ័យប៉ុណ្ណោះ។</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2>7. Test slices</h2>
        <p>
          Slice ផ្ទុកស្រទាប់មួយ៖ វាកម្រិត component scanning ត្រឹមប្រភេទដែលពាក់ព័ន្ធ ហើយអនុវត្តបញ្ជីខ្លីនៃ auto-configurations។
          Beans <code>@Component</code> និង{' '}
          <code>@ConfigurationProperties</code> ធម្មតាមិនត្រូវបាន scan ទេ ដែលនេះជាមូលហេតុដែល slices ចាប់ផ្តើមលឿន
          ហើយជាមូលហេតុដែល collaborator ដែលបាត់ជាកំហុសធម្មតា។ ឈ្មោះខាងក្រោមត្រូវបានពិនិត្យជាមួយ jars និង starter POMs របស់ 4.1.2។
          Packages ទាំងអស់ចាប់ផ្តើមដោយ{' '}
          <code>org.springframework.boot</code>។
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Annotation</th>
                <th>ផ្នែកបន្តរបស់ package</th>
                <th>Module</th>
                <th>Test starter</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>@WebMvcTest</code></td>
                <td><code>webmvc.test.autoconfigure</code></td>
                <td><code>spring-boot-webmvc-test</code></td>
                <td><code>spring-boot-starter-webmvc-test</code></td>
              </tr>
              <tr>
                <td><code>@WebFluxTest</code></td>
                <td><code>webflux.test.autoconfigure</code></td>
                <td><code>spring-boot-webflux-test</code></td>
                <td><code>spring-boot-starter-webflux-test</code></td>
              </tr>
              <tr>
                <td><code>@GraphQlTest</code></td>
                <td><code>graphql.test.autoconfigure</code></td>
                <td><code>spring-boot-graphql-test</code></td>
                <td><code>spring-boot-starter-graphql-test</code></td>
              </tr>
              <tr>
                <td><code>@JsonTest</code></td>
                <td><code>test.autoconfigure.json</code></td>
                <td><code>spring-boot-test-autoconfigure</code></td>
                <td><code>spring-boot-starter-test</code></td>
              </tr>
              <tr>
                <td><code>@RestClientTest</code></td>
                <td><code>restclient.test.autoconfigure</code></td>
                <td><code>spring-boot-restclient-test</code></td>
                <td><code>spring-boot-starter-restclient-test</code></td>
              </tr>
              <tr>
                <td><code>@WebClientTest</code></td>
                <td><code>webclient.test.autoconfigure</code></td>
                <td><code>spring-boot-webclient-test</code></td>
                <td><code>spring-boot-starter-webclient-test</code></td>
              </tr>
              <tr>
                <td><code>@DataJpaTest</code></td>
                <td><code>data.jpa.test.autoconfigure</code></td>
                <td><code>spring-boot-data-jpa-test</code></td>
                <td><code>spring-boot-starter-data-jpa-test</code></td>
              </tr>
              <tr>
                <td><code>@JdbcTest</code></td>
                <td><code>jdbc.test.autoconfigure</code></td>
                <td><code>spring-boot-jdbc-test</code></td>
                <td><code>spring-boot-starter-jdbc-test</code></td>
              </tr>
              <tr>
                <td><code>@DataJdbcTest</code></td>
                <td><code>data.jdbc.test.autoconfigure</code></td>
                <td><code>spring-boot-data-jdbc-test</code></td>
                <td><code>spring-boot-starter-data-jdbc-test</code></td>
              </tr>
              <tr>
                <td><code>@DataR2dbcTest</code></td>
                <td><code>data.r2dbc.test.autoconfigure</code></td>
                <td><code>spring-boot-data-r2dbc-test</code></td>
                <td><code>spring-boot-starter-data-r2dbc-test</code></td>
              </tr>
              <tr>
                <td><code>@JooqTest</code></td>
                <td><code>jooq.test.autoconfigure</code></td>
                <td><code>spring-boot-jooq-test</code></td>
                <td><code>spring-boot-starter-jooq-test</code></td>
              </tr>
              <tr>
                <td><code>@DataMongoTest</code></td>
                <td><code>data.mongodb.test.autoconfigure</code></td>
                <td><code>spring-boot-data-mongodb-test</code></td>
                <td><code>spring-boot-starter-data-mongodb-test</code></td>
              </tr>
              <tr>
                <td><code>@DataRedisTest</code></td>
                <td><code>data.redis.test.autoconfigure</code></td>
                <td><code>spring-boot-data-redis-test</code></td>
                <td><code>spring-boot-starter-data-redis-test</code></td>
              </tr>
              <tr>
                <td><code>@DataCassandraTest</code></td>
                <td><code>data.cassandra.test.autoconfigure</code></td>
                <td><code>spring-boot-data-cassandra-test</code></td>
                <td><code>spring-boot-starter-data-cassandra-test</code></td>
              </tr>
              <tr>
                <td><code>@DataCouchbaseTest</code></td>
                <td><code>data.couchbase.test.autoconfigure</code></td>
                <td><code>spring-boot-data-couchbase-test</code></td>
                <td><code>spring-boot-starter-data-couchbase-test</code></td>
              </tr>
              <tr>
                <td><code>@DataElasticsearchTest</code></td>
                <td><code>data.elasticsearch.test.autoconfigure</code></td>
                <td><code>spring-boot-data-elasticsearch-test</code></td>
                <td><code>spring-boot-starter-data-elasticsearch-test</code></td>
              </tr>
              <tr>
                <td><code>@DataNeo4jTest</code></td>
                <td><code>data.neo4j.test.autoconfigure</code></td>
                <td><code>spring-boot-data-neo4j-test</code></td>
                <td><code>spring-boot-starter-data-neo4j-test</code></td>
              </tr>
              <tr>
                <td><code>@DataLdapTest</code></td>
                <td><code>data.ldap.test.autoconfigure</code></td>
                <td><code>spring-boot-data-ldap-test</code></td>
                <td><code>spring-boot-starter-data-ldap-test</code></td>
              </tr>
              <tr>
                <td><code>@WebServiceClientTest</code></td>
                <td><code>webservices.test.autoconfigure.client</code></td>
                <td><code>spring-boot-webservices-test</code></td>
                <td><code>spring-boot-starter-webservices-test</code></td>
              </tr>
              <tr>
                <td><code>@WebServiceServerTest</code></td>
                <td><code>webservices.test.autoconfigure.server</code></td>
                <td><code>spring-boot-webservices-test</code></td>
                <td><code>spring-boot-starter-webservices-test</code></td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          <code>@WebMvcTest</code>, <code>@WebFluxTest</code>, <code>@JsonTest</code>,{' '}
          <code>@RestClientTest</code>, <code>@DataJpaTest</code> និង <code>@JdbcTest</code> មាន tests ពិតដែលឆ្លងកាត់ខាងក្រោម។
          ផ្សេងទៀតត្រូវបានពិនិត្យតែតាមឈ្មោះ class និង POM ប៉ុណ្ណោះ។ ទំព័រ test modules ផ្លូវការរាយ{' '}
          <code>spring-boot-mongodb-test</code> សម្រាប់ <code>@DataMongoTest</code> ប៉ុន្តែ annotation នោះស្ថិតក្នុង{' '}
          <code>spring-boot-data-mongodb-test</code> ដូចដែលតារាងនេះបង្ហាញ។
        </p>
        <h3>@WebMvcTest</h3>
        <p>
          វាផ្ទុក Spring MVC ហើយ scan តែ web components៖ <code>@Controller</code>,{' '}
          <code>@ControllerAdvice</code>, <code>@JacksonComponent</code>, <code>Converter</code>,{' '}
          <code>GenericConverter</code>, <code>Filter</code>, <code>HandlerInterceptor</code>,{' '}
          <code>WebMvcConfigurer</code>, <code>WebMvcRegistrations</code> និង{' '}
          <code>HandlerMethodArgumentResolver</code>។ ត្រូវដាក់ឈ្មោះ controller ដែលអ្នកចង់បាន ហើយ mock អ្វីដែលវាត្រូវការ។{' '}
          <code>MockMvcTester</code> ត្រូវបាន auto-configure។
        </p>
        <pre>
          <code>{WEB_MVC_TEST}</code>
        </pre>
        <p>
          ពេលមាន Spring Security នៅលើ classpath ច្បាប់របស់អ្នកមិនត្រូវបានផ្ទុក លុះត្រាតែអ្នក import វា។ សូមមើល{' '}
          <Link to="/docs/spring-boot-security">សុវត្ថិភាព</Link>។
        </p>
        <h3>@DataJpaTest និង @JdbcTest</h3>
        <p>
          <code>@DataJpaTest</code> scan classes <code>@Entity</code> រៀបចំ Spring Data repositories
          ជំនួស data source ដោយ embedded database ពេលមាន log SQL ហើយរុំ test នីមួយៗក្នុង transaction ដែល rollback។
          ផ្នែកទី 9 មានឧទាហរណ៍។{' '}
          <code>@JdbcTest</code> ធ្វើដូចគ្នាសម្រាប់ JDBC ធម្មតា ជាមួយ <code>JdbcClient</code> និង{' '}
          <code>JdbcTemplate</code>៖
        </p>
        <pre>
          <code>{JDBC_TEST}</code>
        </pre>
        <p>
          ដើម្បីសម្រេចថាមានអ្វីកើតឡើងចំពោះ data source របស់អ្នក ត្រូវប្រើ <code>@AutoConfigureTestDatabase</code> ឬកំណត់{' '}
          <code>spring.test.database.replace</code> សម្រាប់ suite ទាំងមូល៖
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th><code>replace</code></th>
                <th>ផលប៉ះពាល់</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>NON_TEST</code> (លំនាំដើម)</td>
                <td>
                  ជំនួស data source លុះត្រាតែវា auto-configure ហើយចង្អុលទៅ test database រួចហើយ៖ container{' '}
                  <code>@ServiceConnection</code>, Docker Compose, URL ពី{' '}
                  <code>@DynamicPropertySource</code> ឬ syntax JDBC URL របស់ Testcontainers។
                </td>
              </tr>
              <tr>
                <td><code>ANY</code></td>
                <td>ជំនួសវា មិនថា auto-configure ឬអ្នកកំណត់ផ្ទាល់។</td>
              </tr>
              <tr>
                <td><code>AUTO_CONFIGURED</code></td>
                <td>ជំនួសវាតែពេលវា auto-configure ប៉ុណ្ណោះ។</td>
              </tr>
              <tr>
                <td><code>NONE</code></td>
                <td>រក្សា data source របស់អ្នក។ ប្រើវាសម្រាប់ database ពិតដែលអ្នករៀបចំតាមវិធីផ្សេង។</td>
              </tr>
            </tbody>
          </table>
        </div>
        <h3>@JsonTest</h3>
        <p>
          វាពិនិត្យការបំប្លែង JSON ដាច់ដោយឡែក រួមទាំង custom serializers និងការកំណត់{' '}
          <code>spring.jackson.*</code>។ <code>JacksonTester</code> ស្ថិតក្នុង{' '}
          <code>org.springframework.boot.test.json</code> ក្បែរ <code>GsonTester</code>,{' '}
          <code>JsonbTester</code> និង <code>BasicJsonTester</code>។
        </p>
        <pre>
          <code>{JSON_TEST}</code>
        </pre>
        <h3>@RestClientTest</h3>
        <p>
          វាតេស្តកូដ HTTP client របស់អ្នកដោយគ្មានបណ្តាញ។ ដាក់ឈ្មោះ bean ដែលត្រូវតេស្ត ហើយវាទទួលបាន{' '}
          <code>RestClient.Builder</code> ដែលភ្ជាប់ទៅ <code>MockRestServiceServer</code>។ នេះជា client៖
        </p>
        <pre>
          <code>{PRICE_CLIENT}</code>
        </pre>
        <pre>
          <code>{REST_CLIENT_TEST}</code>
        </pre>
        <p>
          ជាមួយ <code>RestClient.Builder</code> expectation ត្រូវការ URI ពេញ រួមទាំង base URL។
          ជាមួយ <code>RestTemplateBuilder</code> និង <code>baseUri</code> ត្រូវទុក base ចេញ។
        </p>
        <h3>@WebFluxTest</h3>
        <p>
          សមមូលរបស់ <code>@WebMvcTest</code> សម្រាប់ WebFlux ដោយប្រើ <code>WebTestClient</code>។
          វាបានដំណើរការក្នុង project តូចដាច់ដោយឡែក ព្រោះ bookstore ប្រើ MVC។
        </p>
        <pre>
          <code>{WEB_FLUX_TEST}</code>
        </pre>
        <h3>ច្បាប់ដែលអនុវត្តចំពោះគ្រប់ slice</h3>
        <ul>
          <li>
            <strong>Slice មួយក្នុង test class មួយ។</strong> ការរួមបញ្ចូលគ្នាបរាជ័យជាមួយកំហុស{' '}
            <code>@BootstrapWith</code> ក្នុងផ្នែកទី 15។ បើអ្នកត្រូវការផ្នែកនៃ slice ផ្សេង ត្រូវប្រើ slice មួយ
            ហើយបន្ថែម annotations <code>@AutoConfigure...</code> របស់វា ឬប្រើ{' '}
            <code>@SpringBootTest</code>។
          </li>
          <li>
            <strong>រក្សា main class ឱ្យស្អាត។</strong> Class <code>@SpringBootApplication</code> របស់អ្នកកំណត់គ្រប់ slice។{' '}
            <code>@EnableScheduling</code> ឬ{' '}
            <code>@ComponentScan</code> ផ្ទាល់ខ្លួននៅលើវាអនុវត្តចំពោះទាំងអស់។ ត្រូវផ្លាស់ការកំណត់បែបនេះទៅ class{' '}
            <code>@Configuration</code> ដាច់ដោយឡែក។
          </li>
          <li>
            <strong>
              Classes <code>@Configuration</code> មិនត្រូវបាន scan ក្នុង slices ទេ
            </strong>{' '}
            ដូច្នេះ bean ដែលកំណត់ក្នុងនោះបាត់។ ត្រូវប្រើ <code>@Import</code> ហើយរក្សា configuration classes ឱ្យតូច
            ដើម្បីឱ្យការ import នាំមកតែអ្វីដែល test ត្រូវការ។
          </li>
          <li>
            <strong>ការបន្ថែម auto-configuration៖</strong> ប្រើ <code>@ImportAutoConfiguration</code> លើ test
            មិនមែន <code>@Import</code> ទេ។ ដកមួយចេញដោយ attribute <code>excludeAutoConfiguration</code>។
          </li>
        </ul>
        <h3>ការប្រើផ្នែកនៃ slice នៅកន្លែងផ្សេង</h3>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Annotation</th>
                <th>ផ្នែកបន្តរបស់ package</th>
                <th>ផ្តល់</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>@AutoConfigureMockMvc</code></td>
                <td><code>webmvc.test.autoconfigure</code></td>
                <td><code>MockMvc</code> និង <code>MockMvcTester</code></td>
              </tr>
              <tr>
                <td><code>@AutoConfigureRestTestClient</code></td>
                <td><code>resttestclient.autoconfigure</code></td>
                <td><code>RestTestClient</code></td>
              </tr>
              <tr>
                <td><code>@AutoConfigureWebTestClient</code></td>
                <td><code>webtestclient.autoconfigure</code></td>
                <td><code>WebTestClient</code></td>
              </tr>
              <tr>
                <td><code>@AutoConfigureTestDatabase</code></td>
                <td><code>jdbc.test.autoconfigure</code></td>
                <td>Data source ជំនួសដែលជា embedded</td>
              </tr>
              <tr>
                <td><code>@AutoConfigureTestEntityManager</code></td>
                <td><code>jpa.test.autoconfigure</code></td>
                <td><code>TestEntityManager</code></td>
              </tr>
              <tr>
                <td><code>@AutoConfigureJsonTesters</code></td>
                <td><code>test.autoconfigure.json</code></td>
                <td><code>JacksonTester</code> និង testers ផ្សេងទៀត</td>
              </tr>
              <tr>
                <td><code>@AutoConfigureMockRestServiceServer</code></td>
                <td><code>restclient.test.autoconfigure</code></td>
                <td><code>MockRestServiceServer</code></td>
              </tr>
              <tr>
                <td><code>@AutoConfigureCache</code></td>
                <td><code>cache.test.autoconfigure</code></td>
                <td>ការរៀបចំ cache សម្រាប់ tests</td>
              </tr>
              <tr>
                <td><code>@AutoConfigureMetrics</code></td>
                <td><code>micrometer.metrics.test.autoconfigure</code></td>
                <td>Meter registries</td>
              </tr>
              <tr>
                <td><code>@AutoConfigureTracing</code></td>
                <td><code>micrometer.tracing.test.autoconfigure</code></td>
                <td>Tracing components</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2>8. @MockitoBean និង @MockitoSpyBean</h2>
        <p>
          Annotations ទាំងនេះជំនួស bean ក្នុង context ដោយ Mockito mock ឬរុំវាក្នុង spy។ វាមកពី Spring Framework ក្នុង{' '}
          <code>org.springframework.test.context.bean.override.mockito</code>។{' '}
          <strong>
            <code>@MockBean</code> និង <code>@SpyBean</code> បានបាត់ហើយ៖
          </strong>{' '}
          class ទាំងពីរមិនមានក្នុង test jars របស់ 4.1.2 ទេ ដូច្នេះ imports ចាស់ compile មិនជាប់។
        </p>
        <pre>
          <code>{MOCK_TEST}</code>
        </pre>
        <pre>
          <code>{SPY_TEST}</code>
        </pre>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Annotation</th>
                <th>បើ bean មាន</th>
                <th>បើវាមិនមាន</th>
                <th>ការហៅ method</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>@MockitoBean</code></td>
                <td>ជំនួសវា</td>
                <td>បង្កើតមួយ លុះត្រាតែអ្នកកំណត់ <code>enforceOverride = true</code></td>
                <td>មិនធ្វើអ្វីទេ លុះត្រាតែ stub</td>
              </tr>
              <tr>
                <td><code>@MockitoSpyBean</code></td>
                <td>រុំវា</td>
                <td>បរាជ័យ៖ spy ត្រូវការ bean ពិតមួយបេះបិទ</td>
                <td>ដំណើរការកូដពិត លុះត្រាតែ stub</td>
              </tr>
            </tbody>
          </table>
        </div>
        <ul>
          <li>Fields អាចជា private ប៉ុន្តែមិនអាចជា static ទេ។</li>
          <li>Stub មិនបន្តទៅមុខទេ៖ ក្នុង test ពិត stub ដែលកំណត់ក្នុង method មួយបានបាត់ក្នុង method បន្ទាប់។</li>
          <li>
            ដើម្បី override beans ច្រើនលើ class ត្រូវប្រើ attribute <code>types</code>៖{' '}
            <code>@MockitoBean(types = {'{'}OrderService.class, UserService.class{'}'})</code>។ ជ្រើសក្នុងចំណោម candidates ច្រើនដោយ{' '}
            <code>name</code>។
          </li>
          <li>
            Mock ពី <code>@MockitoBean</code> ជា object សុទ្ធ ដូច្នេះឥរិយាបថ proxy លើ bean ដើម ដូចជា{' '}
            <code>@Transactional</code> ឬ <code>@Cacheable</code> មិនអនុវត្តចំពោះវាទេ។
          </li>
          <li>បន្សំ overrides ថ្មីនីមួយៗជា cache key ថ្មី ដូចដែលផ្នែកទី 5 បង្ហាញ។</li>
        </ul>

        <h2>9. TestEntityManager និង transactions ក្នុង tests</h2>
        <p>
          <code>TestEntityManager</code> ស្ថិតក្នុង{' '}
          <code>org.springframework.boot.jpa.test.autoconfigure</code> (module{' '}
          <code>spring-boot-jpa-test</code>)។ <code>@DataJpaTest</code> ផ្តល់វា ហើយ test ដែលមាន transaction ផ្សេងទៀតអាចទទួលបានវាដោយ{' '}
          <code>@AutoConfigureTestEntityManager</code>។ ប្រើវាដើម្បីរៀបចំទិន្នន័យដោយមិនឆ្លងកាត់ repository ដែលអ្នកកំពុងតេស្ត។
        </p>
        <pre>
          <code>{DATA_JPA_TEST}</code>
        </pre>
        <p>
          <code>flush()</code> ផ្ញើ SQL ហើយ <code>clear()</code> សម្អាត persistence context។
          បើគ្មានវា Hibernate អាចឆ្លើយពី first-level cache របស់វា ដូច្នេះ test មិនប៉ះ database ឡើយ
          ហើយខកខានកំហុស mapping និង query។ Test ទីបីបង្ហាញ rollback៖ rows ពី tests ផ្សេងទៀតបានបាត់។
        </p>
        <h3>ច្បាប់ rollback</h3>
        <ul>
          <li>
            Tests <code>@DataJpaTest</code>, <code>@JdbcTest</code>, <code>@DataJdbcTest</code> និង{' '}
            <code>@JooqTest</code> មាន transaction ហើយ rollback តាមលំនាំដើម។ Tests{' '}
            <code>@DataR2dbcTest</code> មិនមាន transaction ទេ។
          </li>
          <li>
            <code>@SpringBootTest</code> ដែលមាន <code>@Transactional</code> ក៏ rollback ដែរ ពេលវាប្រើ mock environment។
          </li>
          <li>
            ដើម្បីបិទរឿងនេះសម្រាប់ test មួយ ត្រូវប្រើ{' '}
            <code>@Transactional(propagation = Propagation.NOT_SUPPORTED)</code>។ បន្ទាប់មកត្រូវសម្អាតទិន្នន័យដោយខ្លួនឯង។
          </li>
        </ul>
        <h3>អន្ទាក់៖ server ពិតនៅក្រៅ transaction របស់អ្នក</h3>
        <p>
          ជាមួយ <code>RANDOM_PORT</code> ឬ <code>DEFINED_PORT</code> client និង server ដំណើរការលើ threads និង transactions ខុសគ្នា
          ដូច្នេះ <code>@Transactional</code> លើ test មិនលុបអ្វីដែល server បាន commit ទេ។
          Test នេះបញ្ជាក់រឿងនោះ ហើយឆ្លងកាត់៖ method ទីពីរឃើញ row ពី method ទីមួយ។
        </p>
        <pre>
          <code>{SERVER_TX_TEST}</code>
        </pre>
        <p>
          ត្រូវលុបទិន្នន័យឱ្យច្បាស់ក្នុង method <code>@BeforeEach</code> សម្រាប់ tests ជាមួយ server ដែលកំពុងដំណើរការ។
          ទិន្នន័យដែលនៅសល់ក៏ទៅដល់ test class ក្រោយៗដែលចែករំលែក context ដែល cache ដែរ។
        </p>

        <h2>10. Test properties និង test configuration</h2>
        <p>
          Test property sources ឈ្នះលើ properties របស់ application ផ្ទាល់។ ពីទាបបំផុតទៅខ្ពស់បំផុត ដូចដែលបញ្ជាក់ដោយ tests ពិតលើ{' '}
          <code>bookstore.page-size</code> ដែលលំនាំដើមធម្មតាគឺ 20៖
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>ប្រភព</th>
                <th>លទ្ធផល test</th>
                <th>ប្រើសម្រាប់</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>@ActiveProfiles(&quot;prod&quot;)</code></td>
                <td>50 ពី <code>application-prod.properties</code></td>
                <td>ការផ្ទុកឯកសារ និង beans របស់ profile។</td>
              </tr>
              <tr>
                <td><code>@SpringBootTest(properties = &quot;bookstore.page-size=33&quot;)</code></td>
                <td>33</td>
                <td>តម្លៃមួយឬពីរសម្រាប់ test class មួយ។</td>
              </tr>
              <tr>
                <td><code>@TestPropertySource(properties = &quot;bookstore.page-size=44&quot;)</code> ជាមួយ profile <code>prod</code></td>
                <td>44 ឈ្នះលើ profile</td>
                <td>Properties ឬឯកសារតាមរយៈ <code>locations</code>។</td>
              </tr>
              <tr>
                <td><code>@DynamicPropertySource</code></td>
                <td>3 ឈ្នះលើទាំងអស់ខាងលើ</td>
                <td>តម្លៃដែលដឹងតែពេលដំណើរការ ដូចជា port របស់ container។</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          លំដាប់នៃជួរកណ្តាលពីរធ្វើឱ្យមនុស្សភ្ញាក់ផ្អើល៖ ក្នុង test ពិតដែលកំណត់ទាំងពីរ{' '}
          <code>@TestPropertySource</code> ឈ្នះលើ attribute <code>properties</code>។ ពេលមានទាំងបីជាមួយគ្នា តម្លៃ dynamic ឈ្នះ៖
        </p>
        <pre>
          <code>{PROPERTY_TESTS}</code>
        </pre>
        <p>
          Method នោះត្រូវតែជា static។ ទាំងនេះនីមួយៗផ្លាស់ប្តូរ cache key ដូច្នេះត្រូវប្រើតម្លៃដូចគ្នាឡើងវិញនៅទូទាំង classes។
        </p>
        <h3>@TestConfiguration</h3>
        <p>
          Class <code>@Configuration</code> ដែលនៅខាងក្នុងជំនួសការកំណត់របស់ application អ្នក។ Class{' '}
          <code>@TestConfiguration</code> ត្រូវបាន<strong>បន្ថែម</strong>ទៅវា ដែលជាធម្មតាជាអ្វីដែលអ្នកចង់បាន។
          Class ខាងក្នុងអនុវត្តដោយស្វ័យប្រវត្តិ ហើយ class កម្រិតកំពូលត្រូវបានរំលងដោយ component scanning
          ហើយមានប្រសិទ្ធភាពតែកន្លែងដែលអ្នក import វា៖
        </p>
        <pre>
          <code>{TEST_CONFIGURATION}</code>
        </pre>
        <pre>
          <code>{TEST_CONFIGURATION_USE}</code>
        </pre>

        <h2>11. Test utilities</h2>
        <h3>ConfigDataApplicationContextInitializer</h3>
        <p>
          ផ្ទុក <code>application.properties</code> ទៅក្នុង <code>Environment</code> សម្រាប់ Spring test ធម្មតា
          ដោយគ្មាន <code>SpringApplication</code>។ វាមិនបើក{' '}
          <code>{'@Value("${...}")'}</code> injection ទេ។ សម្រាប់រឿងនោះ ត្រូវកំណត់{' '}
          <code>PropertySourcesPlaceholderConfigurer</code> បន្ថែម ឬប្រើ <code>@SpringBootTest</code>។
        </p>
        <pre>
          <code>{CONFIG_DATA_TEST}</code>
        </pre>
        <h3>OutputCaptureExtension</h3>
        <p>
          ចាប់យក <code>System.out</code> និង <code>System.err</code> ដែលគ្របដណ្តប់ console logging ធម្មតាផងដែរ។
          ប្រើវាដើម្បីបញ្ជាក់ថាការព្រមានមួយត្រូវបាន log ពិតមែន។ <code>CapturedOutput</code> ផ្តល់{' '}
          <code>getOut()</code> និង <code>getErr()</code>។
        </p>
        <pre>
          <code>{OUTPUT_CAPTURE_TEST}</code>
        </pre>
        <h3>TestPropertyValues</h3>
        <p>
          បន្ថែមគូ <code>key=value</code> ទៅ <code>Environment</code> ឬ context។ វាមានប្រយោជន៍ពេលអ្នកបង្កើត context ដោយដៃ។
        </p>
        <pre>
          <code>{TEST_PROPERTY_VALUES}</code>
        </pre>

        <h2>12. Testcontainers</h2>
        <p>
          Testcontainers ចាប់ផ្តើម services ពិតក្នុង Docker សម្រាប់រយៈពេលនៃ test។ ប្រើវាពេល database សំខាន់៖
          H2 ដែល embedded មិនមានឥរិយាបថដូច PostgreSQL សម្រាប់ SQL ជាក់លាក់តាមអ្នកផលិត ហើយវាមិនអាចបញ្ជាក់ថា migrations របស់អ្នកដំណើរការទេ។{' '}
          <strong>ឧទាហរណ៍ទាំងនេះត្រូវបាន compile ប៉ុន្តែមិនបានដំណើរការទេ</strong> ព្រោះគ្មាន Docker daemon។
          ឥរិយាបថដែលពិពណ៌នាមកពីឯកសារផ្លូវការ លើកលែងតែលទ្ធផលគ្មាន Docker ដែលបង្ហាញខាងក្រោម។
        </p>
        <pre>
          <code>{TC_POM}</code>
        </pre>
        <h3>Containers ជា beans៖ ទម្រង់ដែលណែនាំ</h3>
        <p>
          <code>@ServiceConnection</code> បង្កើត connection details ពី container ដូច្នេះអ្នកមិនត្រូវការ properties{' '}
          <code>spring.datasource.*</code> ទេ។ Details ទាំងនោះមានអាទិភាពលើ connection properties ណាដែលអ្នកបានកំណត់។
        </p>
        <pre>
          <code>{TC_CONFIG}</code>
        </pre>
        <pre>
          <code>{TC_BEAN_TEST}</code>
        </pre>
        <p>
          Spring ចាប់ផ្តើម container beans មុន beans ផ្សេងទៀត ហើយបញ្ឈប់វាបន្ទាប់ពី beans ផ្សេងទៀតត្រូវបានបំផ្លាញ។
          Container នៅបានយូរដូច context ដែល cache ដូច្នេះ test classes អាចចែករំលែកវាបាន។
        </p>
        <h3>JUnit extension</h3>
        <pre>
          <code>{TC_JUNIT_TEST}</code>
        </pre>
        <p>
          <code>@Testcontainers</code> និង <code>@Container</code> មកពី Testcontainers ផ្ទាល់។ មិនត្រូវការ{' '}
          <code>@AutoConfigureTestDatabase</code> នៅទីនេះទេ ព្រោះលំនាំដើម <code>NON_TEST</code>{' '}
          រក្សា data source <code>@ServiceConnection</code>។
        </p>
        <p>
          <strong>អន្ទាក់ lifecycle។</strong> Extension បញ្ឈប់ static container បន្ទាប់ពី test class របស់វា
          ប៉ុន្តែ application context អាចនៅក្នុង cache។ Class ក្រោយដែលប្រើ context នោះឡើងវិញនឹងនិយាយជាមួយ container ដែលបញ្ឈប់ហើយ។
          ដូច្នេះឯកសារផ្លូវការណែនាំឱ្យប្រើ beans ឬ interface ដែល import ពេល context ត្រូវតែនៅអាចប្រើបាន។
        </p>
        <h3>ការចែករំលែកការប្រកាស</h3>
        <pre>
          <code>{TC_INTERFACE}</code>
        </pre>
        <h3>Dynamic properties</h3>
        <p>
          ប្រើវាសម្រាប់ service ដែលគ្មានការគាំទ្រ connection details ឬដើម្បីកំណត់ properties ផ្ទាល់ខ្លួន។ វាវែងជាង{' '}
          <code>@ServiceConnection</code>។
        </p>
        <pre>
          <code>{TC_DYNAMIC}</code>
        </pre>
        <h3>អ្វីដែលអាចប្រើ service connection</h3>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Connection details</th>
                <th>ផ្គូផ្គងលើ</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>JdbcConnectionDetails</code>, <code>R2dbcConnectionDetails</code></td>
                <td>JDBC database containers; R2DBC សម្រាប់ប្រភេទ database ដែលបានរាយ។ <code>PostgreSQLContainer</code> បង្កើតទាំងពីរ។</td>
              </tr>
              <tr>
                <td><code>FlywayConnectionDetails</code>, <code>LiquibaseConnectionDetails</code></td>
                <td><code>JdbcDatabaseContainer</code></td>
              </tr>
              <tr>
                <td><code>MongoConnectionDetails</code></td>
                <td><code>MongoDBContainer</code>, <code>MongoDBAtlasLocalContainer</code></td>
              </tr>
              <tr>
                <td><code>DataRedisConnectionDetails</code></td>
                <td><code>RedisContainer</code>, <code>RedisStackContainer</code> ឬ images ឈ្មោះ <code>redis</code></td>
              </tr>
              <tr>
                <td><code>KafkaConnectionDetails</code></td>
                <td><code>KafkaContainer</code>, <code>ConfluentKafkaContainer</code>, <code>RedpandaContainer</code></td>
              </tr>
              <tr>
                <td><code>RabbitConnectionDetails</code></td>
                <td><code>RabbitMQContainer</code></td>
              </tr>
              <tr>
                <td><code>ElasticsearchConnectionDetails</code>, <code>CassandraConnectionDetails</code>, <code>Neo4jConnectionDetails</code></td>
                <td>Typed containers រៀងៗខ្លួន</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          <code>GenericContainer</code> មិនផ្តល់ប្រភេទឱ្យ Boot ផ្គូផ្គងទេ ដូច្នេះត្រូវដាក់ឈ្មោះវា៖{' '}
          <code>@ServiceConnection(name = &quot;redis&quot;)</code>។{' '}
          <Ext href={`${BOOT}/reference/testing/testcontainers.html`}>ទំព័រផ្លូវការ</Ext> មានបញ្ជីពេញលេញ រួមទាំងជម្រើស SSL។
        </p>
        <h3>ដោយគ្មាន Docker</h3>
        <p>នេះជាលទ្ធផលពិតលើម៉ាស៊ីនដែលគ្មាន Docker daemon៖</p>
        <pre>
          <code>{TC_NO_DOCKER}</code>
        </pre>
        <p>
          ប្រើ <code>disabledWithoutDocker = true</code> បើអ្នកអភិវឌ្ឍន៍ប្រហែលគ្មាន Docker
          ប៉ុន្តែត្រូវប្រាកដថា build server មានវា ព្រោះ tests ដែលរំលងមិនបញ្ជាក់អ្វីទេ ហើយមើលទៅដូចឆ្លងកាត់។
        </p>
        <h3>ការប្រើ containers ពេលអភិវឌ្ឍ</h3>
        <p>
          Class នេះក្នុង <code>src/test/java</code> ចាប់ផ្តើម application ពិតជាមួយ containers ដូចគ្នា។
          ដំណើរការវាពី IDE របស់អ្នក ឬដោយ <code>./mvnw spring-boot:test-run</code>។{' '}
          <Link to="/docs/spring-boot-data">ការចូលប្រើទិន្នន័យ</Link> ពន្យល់រឿងនេះ និងការគាំទ្រ Docker Compose។
        </p>
        <pre>
          <code>{TC_DEV_MAIN}</code>
        </pre>

        <h2>13. ApplicationContextRunner</h2>
        <p>
          <code>ApplicationContextRunner</code> ក្នុង{' '}
          <code>org.springframework.boot.test.context.runner</code> ចាប់ផ្តើម context តូចមួយសម្រាប់ test នីមួយៗក្នុងកូដ
          ហើយបិទវាបន្ទាប់មក។ គ្មាន caching ពាក់ព័ន្ធទេ ហើយវាលឿនណាស់។ ប្រើវាដើម្បីតេស្ត auto-configuration និងតក្កលក្ខខណ្ឌ៖
          វាអាចសាកបន្សំជាច្រើននៃ properties, beans និង classpaths។ សម្រាប់លក្ខខណ្ឌ web ត្រូវប្រើ{' '}
          <code>WebApplicationContextRunner</code> ឬ{' '}
          <code>ReactiveWebApplicationContextRunner</code>។ ការសរសេរ auto-configuration ត្រូវបានពន្យល់ក្នុង{' '}
          <Link to="/docs/spring-boot-core-features">មុខងារស្នូល</Link>។
        </p>
        <pre>
          <code>{AUTO_CONFIG}</code>
        </pre>
        <pre>
          <code>{RUNNER_TEST}</code>
        </pre>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Method</th>
                <th>គោលបំណង</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>withConfiguration(AutoConfigurations.of(...))</code></td>
                <td>Auto-configuration ដែលត្រូវតេស្ត តាមលំដាប់ដូចក្នុង application ពិត។</td>
              </tr>
              <tr>
                <td><code>withUserConfiguration(...)</code></td>
                <td>ការកំណត់ដែលតំណាងឱ្យ application ដើម្បីតេស្តការដកខ្លួន។</td>
              </tr>
              <tr>
                <td><code>withPropertyValues(...)</code></td>
                <td>Properties សម្រាប់ការដំណើរការនេះ។</td>
              </tr>
              <tr>
                <td><code>withClassLoader(new FilteredClassLoader(...))</code></td>
                <td>លាក់ classes ដើម្បីតេស្ត <code>@ConditionalOnClass</code>។</td>
              </tr>
              <tr>
                <td><code>run(context -&gt; ...)</code></td>
                <td>ដំណើរការ assertions។ <code>hasSingleBean</code>, <code>doesNotHaveBean</code> និង <code>hasFailed</code> អាចប្រើបាន។</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          Auto-configuration នៅទីនេះស្ថិតក្នុង package <code>com.example.greeting</code> ផ្ទាល់ខ្លួន។
          បើនៅក្នុង package bookstore component scanning អាចរើសវាក្នុងគ្រប់ test ផ្សេងទៀត។
        </p>

        <h2>14. ល្បឿន test</h2>
        <p>
          នេះជា suite ពេញលេញសម្រាប់ទំព័រនេះ។ វាមាន test classes 33 ផ្ទុក contexts 22
          ហើយចាប់ផ្តើម server ពិតក្នុងបួន classes ប៉ុន្តែនៅតែបញ្ចប់ក្រោម 15 វិនាទីលើម៉ាស៊ីនដែលបានប្រើ
          ព្រោះ contexts ភាគច្រើនតូច និងត្រូវបានចែករំលែក៖
        </p>
        <pre>
          <code>{FULL_RUN}</code>
        </pre>
        <ul>
          <li><strong>សរសេរ unit tests ធម្មតាឱ្យច្រើន។</strong> Test ក្នុងផ្នែកទី 3 ចំណាយពេល 0.015 វិនាទី ធៀបនឹង 1.27 វិនាទីដើម្បីចាប់ផ្តើម slice តូចមួយ។</li>
          <li><strong>ប្រើ slices សម្រាប់ឥរិយាបថស្រទាប់</strong> ជាមួយ <code>@SpringBootTest</code> ចំនួនតិចជាងសម្រាប់ការពិនិត្យឆ្លងស្រទាប់។</li>
          <li><strong>រាប់ការផ្ទុក context។</strong> បើក cache DEBUG log ហើយចាត់ទុក <code>missCount</code> ដែលកើនឡើងជាបញ្ហា។</li>
          <li><strong>រក្សាការរៀបចំ integration រួមតែមួយ</strong> ល្អបំផុតគឺ base class ឬ composed annotation ដែលផ្ទុកការកំណត់។</li>
          <li><strong>ផ្លាស់ Docker និង tests យឺតទៅ classes <code>*IT</code></strong> ដើម្បីឱ្យ <code>./mvnw test</code> នៅលឿនក្នុងម៉ាស៊ីន។</li>
          <li><strong>ជៀសវាង <code>Thread.sleep</code>។</strong> ប្រើ Awaitility ដែលពិនិត្យម្តងហើយម្តងទៀត ហើយឈប់ភ្លាមពេលលក្ខខណ្ឌពិត។</li>
          <li>
            <strong>កាត់បន្ថយសារមិនចាំបាច់។</strong> របាយការណ៍លក្ខខណ្ឌពេលបរាជ័យ និងលទ្ធផល MockMvc បោះពុម្ពដោយស្វ័យប្រវត្តិ។{' '}
            <code>spring.test.print-condition-evaluation-report</code> និង{' '}
            <code>spring.test.mockmvc.print-only-on-failure</code> គ្រប់គ្រងវា។
          </li>
          <li><strong>ប្រយ័ត្នជាមួយការដំណើរការស្របគ្នា។</strong> Contexts ដែល cache រួម និង databases រួមមានន័យថា tests ស្របគ្នាអាចរំខានគ្នា។</li>
        </ul>

        <h2>15. ការដោះស្រាយបញ្ហា និងកំហុសទូទៅ</h2>
        <h3>សារកំហុស</h3>
        <ul>
          <li>
            <strong>Unable to find a @SpringBootConfiguration by searching packages upwards from the test។</strong>{' '}
            Test មិននៅក្នុង ឬនៅក្រោម package របស់ application អ្នកទេ។ ផ្លាស់វា ឬដាក់ឈ្មោះ class ដោយ{' '}
            <code>@SpringBootTest(classes = ...)</code>។
          </li>
          <li>
            <strong>Configuration error: found multiple declarations of @BootstrapWith for test class។</strong>{' '}
            Slice annotations ពីរនៅលើ class មួយ ឬ slice មួយនិង <code>@SpringBootTest</code>។ ត្រូវរក្សាតែមួយ។
          </li>
          <li>
            <strong>
              Parameter 0 of constructor in com.example.bookstore.BookController required a bean of type
              &apos;com.example.bookstore.BookRepository&apos; that could not be found។
            </strong>{' '}
            ក្នុង <code>@WebMvcTest</code> repositories និង services មិនត្រូវបានផ្ទុកទេ។ ត្រូវបន្ថែម{' '}
            <code>@MockitoBean</code> សម្រាប់ collaborator នីមួយៗ។
          </li>
          <li>
            <strong>
              No qualifying bean of type &apos;org.springframework.test.web.servlet.assertj.MockMvcTester&apos;
              available។
            </strong>{' '}
            <code>@SpringBootTest</code> ធម្មតាមិនបង្កើតវាទេ។ ត្រូវបន្ថែម{' '}
            <code>@AutoConfigureMockMvc</code>។
          </li>
          <li>
            <strong>
              No qualifying bean of type &apos;org.springframework.test.web.servlet.client.RestTestClient&apos;
              available។
            </strong>{' '}
            ត្រូវបន្ថែម <code>@AutoConfigureRestTestClient</code>។ ការចាប់ផ្តើម server មិនគ្រប់គ្រាន់ទេ។
          </li>
          <li>
            <strong>
              No qualifying bean of type &apos;com.example.bookstore.BookService&apos; available
            </strong>{' '}
            ក្នុង slice។ Slice មិន scan classes <code>@Service</code> ទេ។ ត្រូវប្រើ{' '}
            <code>@Import(BookService.class)</code>, mock ឬ test ទូលាយជាងនេះ។
          </li>
          <li>
            <strong>API version specified, but no ApiVersionStrategy configured</strong> ឬការកំណត់ណាដែលស្រាប់តែបាត់តែក្នុង tests។
            ត្រូវរក <code>src/test/resources/application.properties</code>; សូមមើលផ្នែកទី 2។
          </li>
          <li>
            <strong>Could not find a valid Docker environment។</strong> Testcontainers មិនអាចទៅដល់ Docker។
            ត្រូវចាប់ផ្តើមវា ឬប្រើ <code>disabledWithoutDocker = true</code>។
          </li>
          <li>
            <strong>Mockito is currently self-attaching។</strong> ត្រូវបន្ថែមការកំណត់ agent ពីផ្នែកទី 2។
          </li>
          <li>
            <strong>កំហុស compile លើ <code>org.springframework.boot.test.autoconfigure.web.servlet</code></strong>{' '}
            ឬ packages ចាស់ស្រដៀងគ្នា។ Annotations បានផ្លាស់ទីក្នុង Boot 4។ ត្រូវប្រើ packages ក្នុងផ្នែកទី 7 ហើយបន្ថែម test starter ដែលត្រូវគ្នា។
          </li>
          <li>
            <strong>រំពឹង 200 ប៉ុន្តែទទួលបាន 401 ឬ 403 ក្នុង web test។</strong> Spring Security នៅលើ classpath។ សូមមើល{' '}
            <Link to="/docs/spring-boot-security">សុវត្ថិភាព</Link> សម្រាប់ <code>@WithMockUser</code> និង{' '}
            <code>csrf()</code>។
          </li>
        </ul>
        <h3>កំហុសទូទៅ</h3>
        <ul>
          <li>
            <strong>ប្រើ <code>@SpringBootTest</code> សម្រាប់អ្វីៗទាំងអស់។</strong> Suite យឺតទៅៗពេលវាធំឡើង។
            ត្រូវសាក unit test ឬ slice មុន។
          </li>
          <li>
            <strong>តេស្ត JPA ដោយគ្មាន <code>flush()</code> និង <code>clear()</code>។</strong> First-level cache លាក់កំហុស mapping និង query។
          </li>
          <li>
            <strong>សន្មតថា <code>@Transactional</code> សម្អាតបន្ទាប់ពីការហៅ HTTP ពិត។</strong> វាមិនធ្វើទេ; សូមមើលផ្នែកទី 9។
          </li>
          <li>
            <strong>ពឹងលើលំដាប់ test ឬទិន្នន័យដែល test ផ្សេងទុកចោល។</strong> ការឆ្លងកាត់អាស្រ័យលើអ្វីដែលដំណើរការមុន។
            Test នីមួយៗគួររៀបចំអ្វីដែលវាត្រូវការ។
          </li>
          <li>
            <strong>Mock ការងារពិតរបស់ class ដែលកំពុងតេស្ត។</strong> Test ដែលបញ្ជាក់តែថា mock ត្រូវបានហៅ មិនបញ្ជាក់អ្វីទេ។
            ត្រូវ mock ព្រំដែន ដូចជា services ពីចម្ងាយ។
          </li>
          <li>
            <strong>ប្រើ H2 ដើម្បីបញ្ជាក់ឥរិយាបថ PostgreSQL។</strong> ត្រូវតេស្ត SQL ជាក់លាក់តាមអ្នកផលិត និង migrations
            ជាមួយ database ពិត ដោយប្រើ Testcontainers។
          </li>
          <li>
            <strong>ប្រើ <code>DEFINED_PORT</code> តាមទម្លាប់។</strong> Builds ពីរលើម៉ាស៊ីនតែមួយប៉ះទង្គិចគ្នា។ ត្រូវប្រើ{' '}
            <code>RANDOM_PORT</code>។
          </li>
          <li>
            <strong>ទុក tests <code>disabledWithoutDocker</code> ឱ្យរំលងក្នុង CI។</strong> ត្រូវអានចំនួន skipped មិនមែនតែ failures ទេ។
          </li>
        </ul>

        <h2>បញ្ជីពិនិត្យ</h2>
        <ul>
          <li>បច្ចេកវិទ្យានីមួយៗមាន <code>spring-boot-starter-*-test</code> របស់វា ជាមួយ test scope។</li>
          <li>Tests ភាគច្រើនជា unit tests ធម្មតា បន្ទាប់មក slices រួច classes <code>@SpringBootTest</code> ពីរបី។</li>
          <li>Test classes នៅក្នុង ឬនៅក្រោម package របស់ application។</li>
          <li>គ្មាន <code>application.properties</code> ក្រោម <code>src/test/resources</code>; ប្រើឯកសារតាម profile ជំនួសវិញ។</li>
          <li>គ្មាន <code>@MockBean</code> ឬ <code>@SpyBean</code> នៅសល់; imports ចាស់បានផ្លាស់ទៅ packages ថ្មី។</li>
          <li>ចំនួន context ត្រូវបានពិនិត្យដោយ cache DEBUG log ហើយឈ្មោះ mock field ស៊ីសង្វាក់គ្នា។</li>
          <li><code>@DirtiesContext</code> លេចឡើងតែកន្លែងដែល test ពិតជាធ្វើឱ្យ bean ខូច។</li>
          <li>Tests ជាមួយ server ដែលកំពុងដំណើរការប្រើ <code>RANDOM_PORT</code> ហើយសម្អាតទិន្នន័យខ្លួនឯង។</li>
          <li>JPA tests flush និង clear មុនអានត្រឡប់មកវិញ។</li>
          <li>ឥរិយាបថជាក់លាក់តាម database ត្រូវបានតេស្តជាមួយ database ពិត ហើយ CI មាន Docker។</li>
          <li>Mockito agent ត្រូវបានកំណត់ ដូច្នេះការព្រមានរបស់ JVM បានបាត់។</li>
          <li>Auto-configuration មាន tests <code>ApplicationContextRunner</code> រួមទាំងការដកខ្លួន។</li>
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
