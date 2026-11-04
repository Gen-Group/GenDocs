import { Link } from 'react-router-dom'
import type { Doc } from '../types'
import { Ext } from './shared'

const POM_JPA = `<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-data-jpa</artifactId>
</dependency>
<dependency>
    <groupId>org.postgresql</groupId>
    <artifactId>postgresql</artifactId>
    <scope>runtime</scope>
</dependency>`

const DATASOURCE_PROPS = `spring.datasource.url=jdbc:postgresql://localhost:5432/bookstore
spring.datasource.username=bookstore
spring.datasource.password=\${DB_PASSWORD}`

const H2_LOG = `bookstore-pool - Added connection conn0: url=jdbc:h2:mem:ffa24793-7650-40dd-974c-81876b39eadd user=SA
H2 console available at '/h2-console'. Database available at 'jdbc:h2:mem:ffa24793-7650-40dd-974c-81876b39eadd'`

const HIKARI_PROPS = `spring.datasource.hikari.pool-name=bookstore-pool
spring.datasource.hikari.maximum-pool-size=20
spring.datasource.hikari.minimum-idle=5
spring.datasource.hikari.connection-timeout=3000
spring.datasource.hikari.max-lifetime=1500000
spring.datasource.hikari.leak-detection-threshold=30000`

const HIKARI_METRIC = `$ curl -s localhost:8080/actuator/metrics/hikaricp.connections.max
{"availableTags":[{"tag":"pool","values":["bookstore-pool"]}],"description":"Max connections","measurements":[{"statistic":"VALUE","value":10.0}],"name":"hikaricp.connections.max"}`

const HEALTH_DB = `"db":{"details":{"database":"H2","validationQuery":"isValid()"},"status":"UP"}`

const BOOK_QUERIES = `import java.util.List;
import java.util.Optional;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.stereotype.Repository;

@Repository
public class BookQueries {

    private final JdbcClient jdbc;

    public BookQueries(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    public Optional<BookRow> findById(long id) {
        return jdbc.sql("select id, title, author from book where id = :id")
                .param("id", id)
                .query(BookRow.class)
                .optional();
    }

    public List<BookRow> findByAuthor(String author) {
        return jdbc.sql("select id, title, author from book where author = ? order by title")
                .param(author)
                .query(BookRow.class)
                .list();
    }

    public long count() {
        return jdbc.sql("select count(*) from book").query(Long.class).single();
    }

    public long insert(String title, String author) {
        KeyHolder keys = new GeneratedKeyHolder();
        jdbc.sql("insert into book (title, author) values (:title, :author)")
                .param("title", title)
                .param("author", author)
                .update(keys, "id");
        return keys.getKeyAs(Long.class);
    }

    public int renameAuthor(String from, String to) {
        return jdbc.sql("update book set author = :to where author = :from")
                .param("to", to)
                .param("from", from)
                .update();
    }
}`

const BOOK_ROW = `public record BookRow(Long id, String title, String author) {
}`

const BOOK_BATCH = `import java.util.List;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class BookBatch {

    private final JdbcTemplate jdbc;

    public BookBatch(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    public int[] insertAll(List<NewBook> books) {
        return jdbc.batchUpdate("insert into book (title, author) values (?, ?)",
                books.stream().map((b) -> new Object[] { b.title(), b.author() }).toList());
    }

    public List<String> titles() {
        return jdbc.query("select title from book order by title", (row, rowNumber) -> row.getString("title"));
    }
}`

const BOOK_ENTITY = `import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Version;

@Entity
public class Book {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 200)
    private String title;

    @Column(nullable = false)
    private String author;

    // Mapped to the column published_on by the default naming strategy.
    private LocalDate publishedOn;

    // Optimistic locking: Hibernate checks and increments this on every update.
    @Version
    private long version;

    // Lazy by default: the reviews are loaded only when the list is first read.
    @OneToMany(mappedBy = "book", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<Review> reviews = new ArrayList<>();

    // JPA needs a no-argument constructor; protected keeps it out of your code.
    protected Book() {
    }

    public Book(String title, String author) {
        this.title = title;
        this.author = author;
    }

    public void addReview(int stars, String body) {
        reviews.add(new Review(this, stars, body));
    }

    public Long getId() {
        return id;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getAuthor() {
        return author;
    }

    public LocalDate getPublishedOn() {
        return publishedOn;
    }

    public void setPublishedOn(LocalDate publishedOn) {
        this.publishedOn = publishedOn;
    }

    public List<Review> getReviews() {
        return reviews;
    }
}`

const REVIEW_ENTITY = `import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;

@Entity
public class Review {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // @ManyToOne is eager unless you say otherwise. Always say otherwise.
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "book_id")
    private Book book;

    private int stars;

    private String body;

    protected Review() {
    }

    Review(Book book, int stars, String body) {
        this.book = book;
        this.stars = stars;
        this.body = body;
    }

    public int getStars() {
        return stars;
    }

    public String getBody() {
        return body;
    }
}`

const ENTITY_SCAN = `import org.springframework.boot.persistence.autoconfigure.EntityScan;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;

@Configuration(proxyBeanMethods = false)
@EntityScan(basePackageClasses = Book.class)
@EnableJpaRepositories(basePackageClasses = Book.class)
public class EntityScanExample {
}`

const NAMING_PROPS = `spring.jpa.hibernate.naming.physical-strategy=org.hibernate.boot.model.naming.PhysicalNamingStrategyStandardImpl`

const SQL_LOG_PROPS = `logging.level.org.hibernate.SQL=debug
logging.level.org.hibernate.orm.jdbc.bind=trace`

const SQL_LOG_OUTPUT = `org.hibernate.SQL           : select b1_0.id,b1_0.author,b1_0.published_on,b1_0.title,b1_0.version from book b1_0 order by b1_0.title desc offset ? rows fetch first ? rows only
org.hibernate.orm.jdbc.bind : binding parameter (1:INTEGER) <- [0]
org.hibernate.orm.jdbc.bind : binding parameter (2:INTEGER) <- [2]
org.hibernate.SQL           : select count(b1_0.id) from book b1_0`

const BOOK_REPOSITORY = `import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Slice;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

public interface BookRepository extends JpaRepository<Book, Long> {

    // Derived queries: the method name is the query.
    List<Book> findByAuthorIgnoreCase(String author);

    List<Book> findByTitleContainingIgnoreCaseOrderByTitleAsc(String text);

    List<Book> findByPublishedOnBetween(LocalDate from, LocalDate to);

    Optional<Book> findFirstByAuthorOrderByPublishedOnDesc(String author);

    boolean existsByTitleAndAuthor(String title, String author);

    long countByAuthor(String author);

    long deleteByAuthor(String author);

    // Paging: Page also runs a count query, Slice does not.
    Page<Book> findByAuthor(String author, Pageable pageable);

    Slice<Book> findSliceByAuthor(String author, Pageable pageable);

    // JPQL: queries entities and fields, not tables and columns.
    @Query("select b from Book b where lower(b.title) like lower(concat('%', :text, '%'))")
    List<Book> search(String text);

    // A constructor expression returns a record instead of managed entities.
    @Query("""
            select new com.example.bookstore.BookRating(b.title, avg(r.stars), count(r))
            from Book b join b.reviews r
            group by b.title
            order by avg(r.stars) desc
            """)
    List<BookRating> ratings();

    // Native SQL: tied to your database, and to its real column names.
    @Query(value = "select count(*) from book where published_on >= :since", nativeQuery = true)
    long countPublishedSince(LocalDate since);

    // A bulk update skips the persistence context, so clear it afterwards.
    @Modifying(clearAutomatically = true)
    @Query("update Book b set b.author = :to where b.author = :from")
    int renameAuthor(String from, String to);

    // Fetch the reviews in one query.
    @EntityGraph(attributePaths = "reviews")
    @Query("select b from Book b order by b.id")
    List<Book> findAllWithReviews();

    @Query("select b from Book b left join fetch b.reviews where b.id = :id")
    Optional<Book> findByIdWithReviews(Long id);

    // Paging plus a collection fetch: Hibernate 7.4 limits the books in a subquery.
    @EntityGraph(attributePaths = "reviews")
    Page<Book> findWithReviewsByAuthor(String author, Pageable pageable);

    // An interface projection selects only the columns it exposes.
    List<TitleOnly> findTitlesByAuthor(String author);

    interface TitleOnly {
        String getTitle();
    }
}`

const QUERY_RESULTS = `findByAuthorIgnoreCase("frank herbert")           3 books
findByTitleContaining...("dune")                   [Children of Dune, Dune, Dune Messiah]
existsByTitleAndAuthor("Dune", "Frank Herbert")    true
countByAuthor("Frank Herbert")                     3
search("mess")                                     [Dune Messiah]
ratings()                                          [BookRating[title=Dune, averageStars=5.0, reviewCount=1], ...]
findTitlesByAuthor("William Gibson")               [Neuromancer]`

const PAGE_CONTROLLER = `import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class BookPageController {

    private final BookRepository books;

    public BookPageController(BookRepository books) {
        this.books = books;
    }

    // Spring Data binds ?page=0&size=2&sort=title,desc to the Pageable.
    @GetMapping("/catalog/page")
    public Page<BookRow> page(@PageableDefault(size = 2, sort = "title") Pageable pageable) {
        return books.findAll(pageable).map((b) -> new BookRow(b.getId(), b.getTitle(), b.getAuthor()));
    }
}`

const PAGE_DIRECT = `$ curl -s 'localhost:8080/catalog/page?page=0&size=2&sort=title,desc'
{"content":[{"id":3,"title":"Neuromancer","author":"William Gibson"},{"id":2,"title":"Dune Messiah","author":"Frank Herbert"}],"empty":false,"first":true,"last":false,"number":0,"numberOfElements":2,"pageable":{"offset":0,"pageNumber":0,"pageSize":2,"paged":true,"sort":{"empty":false,"sorted":true,"unsorted":false},"unpaged":false},"size":2,"sort":{"empty":false,"sorted":true,"unsorted":false},"totalElements":3,"totalPages":2}`

const PAGE_WARNING = `WARN ... : Serializing PageImpl instances as-is is not supported, meaning that there is no guarantee about the stability of the resulting JSON structure!`

const PAGE_VIA_DTO_PROPS = `spring.data.web.pageable.serialization-mode=via-dto
spring.data.web.pageable.max-page-size=100`

const PAGE_VIA_DTO = `{"content":[{"id":3,"title":"Neuromancer","author":"William Gibson"},{"id":2,"title":"Dune Messiah","author":"Frank Herbert"}],"page":{"size":2,"number":0,"totalElements":3,"totalPages":2}}`

const TX_SERVICE = `import java.io.IOException;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronizationManager;

@Service
public class CatalogService {

    private final BookRepository books;

    private final AuditLog audit;

    public CatalogService(BookRepository books, AuditLog audit) {
        this.books = books;
        this.audit = audit;
    }

    // Runtime exception: rolls back.
    @Transactional
    public void failWithRuntimeException(String title) {
        books.save(new Book(title, "test"));
        throw new IllegalStateException("boom");
    }

    // Checked exception: COMMITS, because that is the default rule.
    @Transactional
    public void failWithCheckedException(String title) throws IOException {
        books.save(new Book(title, "test"));
        throw new IOException("boom");
    }

    // Checked exception with rollbackFor: rolls back.
    @Transactional(rollbackFor = Exception.class)
    public void failWithCheckedExceptionAndRollbackFor(String title) throws IOException {
        books.save(new Book(title, "test"));
        throw new IOException("boom");
    }

    // The audit row survives the rollback because of REQUIRES_NEW.
    @Transactional
    public void failAfterAudit(String title) {
        audit.record("tried to add " + title);
        books.save(new Book(title, "test"));
        throw new IllegalStateException("boom");
    }

    // Self-invocation: this.inTransaction() bypasses the proxy, so @Transactional does nothing.
    public boolean callThroughThis() {
        return inTransaction();
    }

    @Transactional
    public boolean inTransaction() {
        return TransactionSynchronizationManager.isActualTransactionActive();
    }

    // The entity is managed, so the change is written at commit with no save() call.
    @Transactional
    public void rename(long id, String title) {
        Book book = books.findById(id).orElseThrow();
        book.setTitle(title);
    }

    // readOnly: Hibernate skips dirty checking and never flushes this change.
    @Transactional(readOnly = true)
    public void renameInReadOnly(long id, String title) {
        Book book = books.findById(id).orElseThrow();
        book.setTitle(title);
    }
}`

const AUDIT_LOG = `import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuditLog {

    private final AuditEntryRepository entries;

    public AuditLog(AuditEntryRepository entries) {
        this.entries = entries;
    }

    // Runs in its own transaction, which commits even if the caller rolls back.
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void record(String message) {
        entries.save(new AuditEntry(message));
    }
}`

const TX_RESULTS = `rows after failures: [checked]
audit rows: [tried to add audited]
direct call in tx: true
self-invocation in tx: false
package-private in tx: true
after rename: New title
after read-only rename: New title`

const READONLY_PG = `org.springframework.jdbc.UncategorizedSQLException
ERROR: cannot execute UPDATE in a read-only transaction`

const OPTIMISTIC_ERROR = `org.springframework.orm.ObjectOptimisticLockingFailureException: Row was already updated or deleted by another transaction for entity [com.example.bookstore.Book with id '6']`

const LAZY_500 = `$ curl -si localhost:8080/books
HTTP/1.1 500
Content-Type: application/problem+json

{"detail":"Failed to write request","instance":"/books","status":500,"title":"Internal Server Error"}`

const LAZY_DEBUG_PROP = `logging.level.org.springframework.web.servlet.mvc.method.annotation.ExceptionHandlerExceptionResolver=debug`

const LAZY_DEBUG_LOG = `Resolved [org.springframework.http.converter.HttpMessageNotWritableException: Could not write JSON: Cannot lazily initialize collection of role 'com.example.bookstore.Book.reviews' with key '1' (no session)]`

const OSIV_WARNING = `WARN ... : spring.jpa.open-in-view is enabled by default. Therefore, database queries may be performed during view rendering. Explicitly configure spring.jpa.open-in-view to disable this warning`

const N_PLUS_ONE_SQL = `org.hibernate.SQL : select b1_0.id,b1_0.author,b1_0.published_on,b1_0.title,b1_0.version from book b1_0
org.hibernate.SQL : select r1_0.book_id,r1_0.id,r1_0.body,r1_0.stars from review r1_0 where r1_0.book_id=?
org.hibernate.SQL : select r1_0.book_id,r1_0.id,r1_0.body,r1_0.stars from review r1_0 where r1_0.book_id=?
org.hibernate.SQL : select r1_0.book_id,r1_0.id,r1_0.body,r1_0.stars from review r1_0 where r1_0.book_id=?`

const FIX_SERVICE = `// Reading a lazy collection needs an open session, so keep the mapping inside the transaction.
@Transactional(readOnly = true)
public List<BookView> listWithReviews() {
    return books.findAllWithReviews().stream().map(BookView::from).toList();
}`

const BOOK_VIEW = `import java.util.List;

public record BookView(Long id, String title, String author, List<Integer> stars) {

    static BookView from(Book book) {
        List<Integer> stars = book.getReviews().stream().map(Review::getStars).toList();
        return new BookView(book.getId(), book.getTitle(), book.getAuthor(), stars);
    }
}`

const FIX_OUTPUT = `$ curl -s localhost:8080/catalog
[{"id":1,"title":"Dune","author":"Frank Herbert","stars":[5,4]},{"id":2,"title":"Dune Messiah","author":"Frank Herbert","stars":[5,4]},{"id":3,"title":"Neuromancer","author":"William Gibson","stars":[5,4]}]`

const BATCH_FETCH_PROP = `spring.jpa.properties.hibernate.default_batch_fetch_size=50`

const PAGED_FETCH_SQL = `select b1_0.id,b1_0.author,b1_0.published_on,r1_0.book_id,r1_0.id,r1_0.body,r1_0.stars,b1_0.title,b1_0.version
from (select b1_0.id,b1_0.version,b1_0.author,b1_0.published_on,b1_0.title from book b1_0 where b1_0.author=? offset ? rows fetch first ? rows only) b1_0(id,version,author,published_on,title)
left join review r1_0 on b1_0.id=r1_0.book_id`

const SQL_INIT_PROPS = `spring.sql.init.schema-locations=classpath:seed/schema.sql
spring.sql.init.data-locations=classpath:seed/data.sql
spring.jpa.defer-datasource-initialization=true`

const POM_FLYWAY = `<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-flyway</artifactId>
</dependency>
<dependency>
    <groupId>org.flywaydb</groupId>
    <artifactId>flyway-database-postgresql</artifactId>
</dependency>`

const GRADLE_FLYWAY = `implementation 'org.springframework.boot:spring-boot-starter-flyway'
implementation 'org.flywaydb:flyway-database-postgresql'`

const V1_SQL = `-- src/main/resources/db/migration/V1__create_book.sql
create table book (
    id           bigint generated by default as identity primary key,
    title        varchar(200) not null,
    author       varchar(255) not null,
    published_on date,
    version      bigint not null default 0
);`

const V2_SQL = `-- src/main/resources/db/migration/V2__create_review.sql
create table review (
    id      bigint generated by default as identity primary key,
    book_id bigint not null references book (id),
    stars   integer not null check (stars between 1 and 5),
    body    varchar(500)
);

create index idx_review_book on review (book_id);`

const FLYWAY_PROPS = `spring.jpa.hibernate.ddl-auto=validate`

const FLYWAY_LOG = `Database: jdbc:postgresql://localhost:5432/postgres (PostgreSQL 18.6)
Schema history table "public"."flyway_schema_history" does not exist yet
Successfully validated 3 migrations (execution time 00:00.021s)
Creating Schema History table "public"."flyway_schema_history" ...
Current version of schema "public": << Empty Schema >>
Migrating schema "public" to version "1 - create book"
Migrating schema "public" to version "2 - create review"
Migrating schema "public" to version "3 - create audit entry"
Successfully applied 3 migrations to schema "public", now at version v3 (execution time 00:00.017s)`

const FLYWAY_LOG_SECOND = `Successfully validated 3 migrations (execution time 00:00.002s)
Current version of schema "public": 3
Schema "public" is up to date. No migration necessary.`

const FLYWAY_HISTORY = `{installed_rank=1, version=1, description=create book, script=V1__create_book.sql, success=true}
{installed_rank=2, version=2, description=create review, script=V2__create_review.sql, success=true}
{installed_rank=3, version=3, description=create audit entry, script=V3__create_audit_entry.sql, success=true}`

const FLYWAY_DEV_PROPS = `spring.flyway.locations=classpath:db/migration,classpath:dev/db/migration`

const FLYWAY_SEED = `-- src/main/resources/dev/db/migration/V100__seed_books.sql
insert into book (title, author, published_on) values
    ('Dune', 'Frank Herbert', date '1965-08-01'),
    ('Dune Messiah', 'Frank Herbert', date '1969-10-15'),
    ('Neuromancer', 'William Gibson', date '1984-07-01');`

const POM_EMBEDDED_PG = `<dependency>
    <groupId>io.zonky.test</groupId>
    <artifactId>embedded-postgres</artifactId>
    <version>2.2.2</version>
    <scope>test</scope>
</dependency>
<!-- Apple silicon needs its binaries added by hand. -->
<dependency>
    <groupId>io.zonky.test.postgres</groupId>
    <artifactId>embedded-postgres-binaries-darwin-arm64v8</artifactId>
    <version>18.6.0</version>
    <scope>test</scope>
</dependency>`

const FLYWAY_PG_TEST = `import java.io.IOException;
import java.io.UncheckedIOException;

import io.zonky.test.db.postgres.embedded.EmbeddedPostgres;
import org.junit.jupiter.api.Test;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;

import static org.assertj.core.api.Assertions.assertThat;

// A real PostgreSQL server, started from a binary with no Docker involved.
@SpringBootTest(properties = "spring.jpa.hibernate.ddl-auto=validate")
class FlywayPostgresTests {

    private static final EmbeddedPostgres postgres = start();

    private static EmbeddedPostgres start() {
        try {
            return EmbeddedPostgres.builder().start();
        }
        catch (IOException ex) {
            throw new UncheckedIOException(ex);
        }
    }

    @DynamicPropertySource
    static void database(DynamicPropertyRegistry registry) {
        registry.add("spring.datasource.url", () -> postgres.getJdbcUrl("postgres", "postgres"));
    }

    @Autowired
    private BookRepository books;

    // Startup alone proves the migrations ran and match the entities.
    @Test
    void migrationsMatchTheEntities() {
        books.save(new Book("Dune", "Frank Herbert"));
        assertThat(books.findByAuthorIgnoreCase("frank herbert")).hasSize(1);
    }
}`

const LIQUIBASE_CHANGELOG = `# src/main/resources/db/changelog/db.changelog-master.yaml
databaseChangeLog:
  - changeSet:
      id: 1-create-book
      author: bookstore
      changes:
        - createTable:
            tableName: book
            columns:
              - column:
                  name: id
                  type: bigint
                  autoIncrement: true
                  constraints:
                    primaryKey: true
              - column:
                  name: title
                  type: varchar(200)
                  constraints:
                    nullable: false`

const LIQUIBASE_LOG = `Creating database changelog table with name: PUBLIC.DATABASECHANGELOG
Successfully acquired change log lock
Running Changeset: db/changelog/db.changelog-master.yaml::1-create-book::bookstore
Table book created
ChangeSet db/changelog/db.changelog-master.yaml::1-create-book::bookstore ran successfully in 2ms
...
UPDATE SUMMARY
Run:                          3
Previously run:               0
Filtered out:                 0
-------------------------------
Total change sets:            3
Liquibase: Update has been successful. Rows affected: 0
Successfully released change log lock`

const LIQUIBASE_ROWS = `{ID=1-create-book, AUTHOR=bookstore, ORDEREXECUTED=1, EXECTYPE=EXECUTED}
{ID=2-create-review, AUTHOR=bookstore, ORDEREXECUTED=2, EXECTYPE=EXECUTED}
{ID=3-create-audit-entry, AUTHOR=bookstore, ORDEREXECUTED=3, EXECTYPE=EXECUTED}`

const POM_COMPOSE = `<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-docker-compose</artifactId>
    <scope>runtime</scope>
    <optional>true</optional>
</dependency>`

const GRADLE_COMPOSE = `developmentOnly 'org.springframework.boot:spring-boot-docker-compose'`

const COMPOSE_YAML = `services:
  postgres:
    image: 'postgres:18'
    environment:
      - 'POSTGRES_DB=mydatabase'
      - 'POSTGRES_PASSWORD=secret'
      - 'POSTGRES_USER=myuser'
    ports:
      - '5432'`

const POM_TESTCONTAINERS = `<dependency>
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
</dependency>`

const TC_TEST = `import org.junit.jupiter.api.Test;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;
import org.testcontainers.postgresql.PostgreSQLContainer;

import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;

@SpringBootTest
@Testcontainers
class BookRepositoryIT {

    @Container
    @ServiceConnection
    static PostgreSQLContainer postgres = new PostgreSQLContainer("postgres:18");

    @Test
    void contextLoads() {
    }
}`

const TC_DEV_CONFIG = `// src/test/java/com/example/bookstore/TestcontainersConfiguration.java
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.context.annotation.Bean;
import org.testcontainers.postgresql.PostgreSQLContainer;
import org.testcontainers.utility.DockerImageName;

@TestConfiguration(proxyBeanMethods = false)
class TestcontainersConfiguration {

	@Bean
	@ServiceConnection
	PostgreSQLContainer postgresContainer() {
		return new PostgreSQLContainer(DockerImageName.parse("postgres:latest"));
	}

}

// src/test/java/com/example/bookstore/TestBookstoreApplication.java
import org.springframework.boot.SpringApplication;

public class TestBookstoreApplication {

	public static void main(String[] args) {
		SpringApplication.from(BookstoreApplication::main).with(TestcontainersConfiguration.class).run(args);
	}

}`

const TC_RUN = `./mvnw spring-boot:test-run
./gradlew bootTestRun`

const MULTI_DS = `import javax.sql.DataSource;

import com.zaxxer.hikari.HikariDataSource;

import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.jdbc.DataSourceBuilder;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.jdbc.core.simple.JdbcClient;

@Configuration(proxyBeanMethods = false)
public class ReportingDataSourceConfig {

    // defaultCandidate = false keeps Boot's own DataSource: this bean is only
    // injected where @Qualifier("reporting") asks for it.
    @Qualifier("reporting")
    @Bean(defaultCandidate = false)
    @ConfigurationProperties("app.reporting.datasource")
    public HikariDataSource reportingDataSource() {
        return DataSourceBuilder.create().type(HikariDataSource.class).build();
    }

    @Qualifier("reporting")
    @Bean(defaultCandidate = false)
    public JdbcClient reportingJdbcClient(@Qualifier("reporting") DataSource dataSource) {
        return JdbcClient.create(dataSource);
    }
}`

const MULTI_PROPS = `spring.datasource.url=jdbc:h2:mem:bookstoremain
app.reporting.datasource.jdbc-url=jdbc:h2:mem:reporting
app.reporting.datasource.username=sa
app.reporting.datasource.maximum-pool-size=2`

const MULTI_OUTPUT = `main url=jdbc:h2:mem:bookstoremain
reporting url=jdbc:h2:mem:reporting max=2
reporting tables=[SALES]
main tables=[AUDIT_ENTRY, BOOK, REVIEW, flyway_schema_history]
names=[reportingDataSource, dataSource]`

const DATA_JDBC_ENTITY = `import org.springframework.data.annotation.Id;
import org.springframework.data.relational.core.mapping.Table;

@Table
public record Book(@Id Long id, String title, String author) {
}`

const DATA_JDBC_REPO = `import java.util.List;

import org.springframework.data.jdbc.repository.query.Query;
import org.springframework.data.repository.ListCrudRepository;

public interface BookRepository extends ListCrudRepository<Book, Long> {

    List<Book> findByAuthor(String author);

    @Query("select * from book where lower(title) like lower(:pattern)")
    List<Book> search(String pattern);
}`

const DATA_JDBC_OUTPUT = `saved=Book[id=1, title=Dune, author=Frank Herbert]
byAuthor=[Book[id=1, title=Dune, author=Frank Herbert]]
search=[Book[id=1, title=Dune, author=Frank Herbert]]`

const JOOQ_QUERIES = `import java.util.List;

import org.jooq.DSLContext;

import org.springframework.stereotype.Repository;

import static org.jooq.impl.DSL.field;
import static org.jooq.impl.DSL.table;

@Repository
public class BookJooqQueries {

    private final DSLContext create;

    public BookJooqQueries(DSLContext create) {
        this.create = create;
    }

    // No generated classes here: names are plain strings, so typos fail at runtime.
    public List<String> titlesBy(String author) {
        return create.select(field("title", String.class))
                .from(table("book"))
                .where(field("author").eq(author))
                .orderBy(field("title"))
                .fetch(field("title", String.class));
    }
}`

const R2DBC_PROPS = `spring.r2dbc.url=r2dbc:postgresql://localhost/bookstore
spring.r2dbc.username=bookstore
spring.r2dbc.password=\${DB_PASSWORD}`

const R2DBC_CODE = `import reactor.core.publisher.Flux;

import org.springframework.data.repository.reactive.ReactiveCrudRepository;

public interface BookRepository extends ReactiveCrudRepository<Book, Long> {

    Flux<Book> findByAuthor(String author);
}`

const R2DBC_CLIENT = `import reactor.core.publisher.Flux;

import org.springframework.r2dbc.core.DatabaseClient;
import org.springframework.stereotype.Component;

@Component
public class BookTitles {

    private final DatabaseClient client;

    public BookTitles(DatabaseClient client) {
        this.client = client;
    }

    public Flux<String> byAuthor(String author) {
        return client.sql("select title from book where author = :author")
                .bind("author", author)
                .map((row, metadata) -> row.get("title", String.class))
                .all();
    }
}`

const R2DBC_OUTPUT = `saved=Book[id=1, title=Dune, author=Frank Herbert]
byAuthor=[Book[id=1, title=Dune, author=Frank Herbert]]
titles=[Dune]
datasource beans=0`

const REDIS_PROPS = `spring.data.redis.host=localhost
spring.data.redis.port=6379
spring.data.redis.password=\${REDIS_PASSWORD}
spring.data.redis.timeout=2s`

const REDIS_CODE = `import java.time.Duration;

import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Component;

@Component
public class ViewCounter {

    private final StringRedisTemplate redis;

    public ViewCounter(StringRedisTemplate redis) {
        this.redis = redis;
    }

    public long increment(long bookId) {
        String key = "views:book:" + bookId;
        Long views = redis.opsForValue().increment(key);
        redis.expire(key, Duration.ofDays(30));
        return views;
    }
}`

const REDIS_LISTENER = `import org.springframework.data.redis.annotation.RedisListener;
import org.springframework.stereotype.Component;

@Component
public class BookEvents {

    @RedisListener("book-events")
    public void onEvent(String content) {
        System.out.println("received: " + content);
    }
}`

const MONGO_PROPS = `spring.mongodb.uri=mongodb://bookstore:\${MONGO_PASSWORD}@localhost:27017/bookstore
spring.data.mongodb.auto-index-creation=true`

const MONGO_CODE = `import java.util.List;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;

@Document("books")
public record BookDocument(@Id String id, @Indexed String title, String author, List<String> tags) {
}

public interface BookDocumentRepository extends MongoRepository<BookDocument, String> {

    List<BookDocument> findByAuthor(String author);

    @Query("{ 'tags': ?0 }")
    List<BookDocument> findByTag(String tag);
}`

const SEARCH_PROPS = `spring.elasticsearch.uris=https://search.example.com:9200
spring.elasticsearch.username=user
spring.elasticsearch.password=\${ELASTIC_PASSWORD}
spring.elasticsearch.socket-timeout=10s`

const SEARCH_CODE = `import java.util.List;

import org.springframework.data.annotation.Id;
import org.springframework.data.elasticsearch.annotations.Document;
import org.springframework.data.elasticsearch.annotations.Field;
import org.springframework.data.elasticsearch.annotations.FieldType;
import org.springframework.data.elasticsearch.repository.ElasticsearchRepository;

@Document(indexName = "books")
public record BookIndex(@Id String id, @Field(type = FieldType.Text) String title, @Field(type = FieldType.Keyword) String author) {
}

public interface BookSearchRepository extends ElasticsearchRepository<BookIndex, String> {

    List<BookIndex> findByTitle(String title);
}`

const CASSANDRA_PROPS = `spring.cassandra.keyspace-name=bookstore
spring.cassandra.contact-points=cassandra1:9042,cassandra2:9042
spring.cassandra.local-datacenter=datacenter1`

const CASSANDRA_CODE = `import java.util.List;

import org.springframework.data.cassandra.core.cql.PrimaryKeyType;
import org.springframework.data.cassandra.core.mapping.PrimaryKeyColumn;
import org.springframework.data.cassandra.core.mapping.Table;
import org.springframework.data.cassandra.repository.CassandraRepository;
import org.springframework.data.cassandra.repository.Query;

@Table("books_by_author")
public record BookByAuthor(
        @PrimaryKeyColumn(name = "author", type = PrimaryKeyType.PARTITIONED) String author,
        @PrimaryKeyColumn(name = "title", ordinal = 1, type = PrimaryKeyType.CLUSTERED) String title) {
}

public interface BookByAuthorRepository extends CassandraRepository<BookByAuthor, String> {

    @Query("select * from books_by_author where author = ?0")
    List<BookByAuthor> findByAuthor(String author);
}`

const NEO4J_PROPS = `spring.neo4j.uri=bolt://localhost:7687
spring.neo4j.authentication.username=neo4j
spring.neo4j.authentication.password=\${NEO4J_PASSWORD}`

const NEO4J_CODE = `import org.springframework.data.neo4j.core.schema.Id;
import org.springframework.data.neo4j.core.schema.Node;
import org.springframework.data.neo4j.repository.Neo4jRepository;

@Node("Author")
public record AuthorNode(@Id String name) {
}

public interface AuthorRepository extends Neo4jRepository<AuthorNode, String> {
}`

const BOOT_DOCS = 'https://docs.spring.io/spring-boot'

const references = [
  { href: `${BOOT_DOCS}/reference/data/sql.html`, en: 'SQL databases', km: 'SQL databases' },
  { href: `${BOOT_DOCS}/reference/data/nosql.html`, en: 'NoSQL technologies', km: 'បច្ចេកវិទ្យា NoSQL' },
  { href: `${BOOT_DOCS}/how-to/data-access.html`, en: 'How-to: data access', km: 'How-to៖ ការចូលប្រើទិន្នន័យ' },
  { href: `${BOOT_DOCS}/how-to/data-initialization.html`, en: 'How-to: database initialization', km: 'How-to៖ ការរៀបចំ database ដំបូង' },
  { href: `${BOOT_DOCS}/reference/features/dev-services.html`, en: 'Development-time services', km: 'សេវាកម្មពេលអភិវឌ្ឍន៍' },
  { href: `${BOOT_DOCS}/reference/testing/testcontainers.html`, en: 'Testcontainers', km: 'Testcontainers' },
  { href: `${BOOT_DOCS}/appendix/application-properties/index.html`, en: 'Common application properties', km: 'Application properties ទូទៅ' },
  { href: 'https://docs.spring.io/spring-data/jpa/reference/', en: 'Spring Data JPA reference', km: 'Reference របស់ Spring Data JPA' },
  { href: 'https://docs.spring.io/spring-data/jpa/reference/repositories/query-keywords-reference.html', en: 'Repository query keywords', km: 'ពាក្យគន្លឹះ query របស់ repository' },
  { href: 'https://docs.spring.io/spring-framework/reference/data-access/transaction/declarative.html', en: 'Declarative transactions', km: 'Declarative transactions' },
  { href: 'https://docs.spring.io/spring-framework/reference/data-access/jdbc/core.html', en: 'JdbcTemplate and JdbcClient', km: 'JdbcTemplate និង JdbcClient' },
  { href: 'https://hibernate.org/orm/documentation/', en: 'Hibernate ORM documentation', km: 'ឯកសារ Hibernate ORM' },
  { href: 'https://github.com/brettwooldridge/HikariCP', en: 'HikariCP settings', km: 'ការកំណត់ HikariCP' },
  { href: 'https://documentation.red-gate.com/flyway', en: 'Flyway documentation', km: 'ឯកសារ Flyway' },
  { href: 'https://docs.liquibase.com/', en: 'Liquibase documentation', km: 'ឯកសារ Liquibase' },
  { href: 'https://github.com/zonkyio/embedded-postgres', en: 'Zonky embedded-postgres', km: 'Zonky embedded-postgres' },
  { href: 'https://docs.spring.io/spring-data/relational/reference/jdbc.html', en: 'Spring Data JDBC reference', km: 'Reference របស់ Spring Data JDBC' },
  { href: 'https://docs.spring.io/spring-data/relational/reference/r2dbc.html', en: 'Spring Data R2DBC reference', km: 'Reference របស់ Spring Data R2DBC' },
  { href: 'https://www.jooq.org/doc/latest/manual/', en: 'jOOQ manual', km: 'សៀវភៅណែនាំ jOOQ' },
]

export const dataDoc: Doc = {
  id: 'doc-spring-boot-data',
  slug: 'spring-boot-data',
  title: {
    en: 'Data Access',
    km: 'ការចូលប្រើទិន្នន័យ',
  },
  categoryId: 'spring-boot',
  body: {
    en: (
      <>
        <p className="doc__lede">
          This page takes the bookstore from one in-memory table to a real
          PostgreSQL schema managed by migrations. It covers connections and
          the pool, plain SQL with <code>JdbcClient</code>, JPA and Hibernate,
          Spring Data repositories, transactions, lazy loading and the N+1
          problem, schema management with Flyway and Liquibase, local database
          services, several databases at once, the non-JPA options, and NoSQL.
          The outputs below come from running the code on Spring Boot 4.1.2,
          Hibernate 7.4 and PostgreSQL 18.6, except where a section says it was
          compiled only.
        </p>

        <div className="doc__note">
          Let one tool own the schema. In any database that holds data you care
          about, a migration tool such as Flyway creates and changes the tables,
          and <code>spring.jpa.hibernate.ddl-auto=validate</code> makes Hibernate
          check them at startup without touching them. A mismatch between your
          entities and the database then stops the application at startup, where
          you see it, and not at the first query in production.
        </div>

        <h2>1. Choosing a data technology</h2>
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
                <td><code>JdbcClient</code> / <code>JdbcTemplate</code></td>
                <td><code>spring-boot-starter-jdbc</code></td>
                <td>You want to write the SQL yourself: reports, bulk work, or a small schema.</td>
              </tr>
              <tr>
                <td>JPA with Hibernate and Spring Data JPA</td>
                <td><code>spring-boot-starter-data-jpa</code></td>
                <td>You have a rich object model and mostly load, change and save whole objects. This is the usual default.</td>
              </tr>
              <tr>
                <td>Spring Data JDBC</td>
                <td><code>spring-boot-starter-data-jdbc</code></td>
                <td>You want repositories without lazy loading, a persistence context or dirty checking.</td>
              </tr>
              <tr>
                <td>jOOQ</td>
                <td><code>spring-boot-starter-jooq</code></td>
                <td>You write complex SQL and want the compiler to check it against your schema.</td>
              </tr>
              <tr>
                <td>R2DBC</td>
                <td><code>spring-boot-starter-data-r2dbc</code></td>
                <td>Your whole application is reactive on WebFlux. Do not use it in a Spring MVC application.</td>
              </tr>
              <tr>
                <td>Redis, MongoDB, Elasticsearch, Cassandra, Neo4j</td>
                <td>See section 16</td>
                <td>The data or the access pattern does not suit tables.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          You can mix these. <code>JdbcClient</code> and JPA share the same{' '}
          <code>DataSource</code> and the same transaction, so a JPA application
          can drop to SQL for one report without any extra setup.
        </p>

        <h2>2. Configuring the DataSource</h2>
        <p>
          A <code>DataSource</code> is the standard Java object that hands out
          database connections. Add a starter and a JDBC driver:
        </p>
        <pre>
          <code>{POM_JPA}</code>
        </pre>
        <p>Then give it the connection details:</p>
        <pre>
          <code>{DATASOURCE_PROPS}</code>
        </pre>
        <p>
          Boot works out the driver class from the URL, so{' '}
          <code>spring.datasource.driver-class-name</code> is rarely needed. Read
          the password from an environment variable, as above, and keep real
          values out of the file. See{' '}
          <Link to="/docs/spring-boot-configuration">Configuration and Profiles</Link>{' '}
          for how placeholders and secrets work.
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
                <td><code>spring.datasource.url</code></td>
                <td>none</td>
                <td>JDBC URL. If it is missing and an embedded database is on the classpath, Boot starts that one.</td>
              </tr>
              <tr>
                <td><code>spring.datasource.username</code>, <code>spring.datasource.password</code></td>
                <td>none</td>
                <td>Credentials.</td>
              </tr>
              <tr>
                <td><code>spring.datasource.type</code></td>
                <td>detected</td>
                <td>Forces a pool implementation.</td>
              </tr>
              <tr>
                <td><code>spring.datasource.jndi-name</code></td>
                <td>none</td>
                <td>Looks the <code>DataSource</code> up in JNDI when an application server owns it. Replaces URL and credentials.</td>
              </tr>
              <tr>
                <td><code>spring.datasource.generate-unique-name</code></td>
                <td><code>true</code></td>
                <td>Gives each embedded database a random name, so test contexts do not share one.</td>
              </tr>
              <tr>
                <td><code>spring.datasource.embedded-database-connection</code></td>
                <td>detected</td>
                <td>Picks the embedded database when several are present. <code>none</code> disables embedded auto-configuration.</td>
              </tr>
              <tr>
                <td><code>spring.datasource.connection-fetch</code></td>
                <td><code>eager</code></td>
                <td><code>lazy</code> wraps the pool in a <code>LazyConnectionDataSourceProxy</code> that takes a connection only when the first statement runs.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          If you define your own <code>DataSource</code> bean, auto-configuration
          steps aside completely and the <code>spring.datasource.*</code>{' '}
          properties stop applying unless you bind them yourself.
        </p>

        <h3>Embedded databases</h3>
        <p>
          Put H2, HSQLDB or Derby (deprecated) on the classpath with no URL and
          Boot starts it in memory. The sample uses H2. Everything is lost when
          the application stops, which suits tests and first experiments. H2 is
          not PostgreSQL: its SQL dialect, types and identifier casing all differ,
          so a query that passes on H2 can still fail in production. Test
          migrations and native queries against your real database, as shown in
          section 10.
        </p>

        <h3>HikariCP, the connection pool</h3>
        <p>
          Opening a database connection is slow, so a pool keeps a set open and
          lends them out. Boot chooses HikariCP when it is present, and both{' '}
          <code>spring-boot-starter-jdbc</code> and{' '}
          <code>spring-boot-starter-data-jpa</code> bring it in. If it is missing,
          Boot tries Tomcat&rsquo;s pool, then Commons DBCP2, then Oracle UCP.
          Settings go under <code>spring.datasource.hikari.*</code>. These defaults
          were read from a running pool:
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Property</th>
                <th>Real default</th>
                <th>What it controls</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>maximum-pool-size</code></td>
                <td>10</td>
                <td>Most connections the pool will hold, in use or idle.</td>
              </tr>
              <tr>
                <td><code>minimum-idle</code></td>
                <td>10 (same as the maximum)</td>
                <td>Idle connections kept ready. Leaving it equal to the maximum gives a fixed-size pool, which HikariCP&rsquo;s authors recommend.</td>
              </tr>
              <tr>
                <td><code>connection-timeout</code></td>
                <td>30000 ms</td>
                <td>How long a thread waits for a free connection before an exception.</td>
              </tr>
              <tr>
                <td><code>idle-timeout</code></td>
                <td>600000 ms</td>
                <td>How long an extra idle connection may sit before it is closed.</td>
              </tr>
              <tr>
                <td><code>max-lifetime</code></td>
                <td>1800000 ms</td>
                <td>Maximum age of a connection. Keep it shorter than any limit set by your database or network.</td>
              </tr>
              <tr>
                <td><code>keepalive-time</code></td>
                <td>120000 ms</td>
                <td>How often idle connections are tested so firewalls do not drop them.</td>
              </tr>
              <tr>
                <td><code>validation-timeout</code></td>
                <td>5000 ms</td>
                <td>Limit on the connection liveness check.</td>
              </tr>
              <tr>
                <td><code>leak-detection-threshold</code></td>
                <td>0 (off)</td>
                <td>Logs a warning when a connection is held longer than this.</td>
              </tr>
              <tr>
                <td><code>initialization-fail-timeout</code></td>
                <td>1 ms</td>
                <td>The pool fails fast at startup if it cannot connect.</td>
              </tr>
              <tr>
                <td><code>auto-commit</code></td>
                <td><code>true</code></td>
                <td>Default auto-commit state of pooled connections.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>A configuration for a small production service:</p>
        <pre>
          <code>{HIKARI_PROPS}</code>
        </pre>
        <p>
          Size the pool from the database&rsquo;s connection limit, divided by
          the number of application instances. A larger pool is not automatically
          faster: extra connections compete for the same database CPU and disk.
          The 30-second default wait is long for a web request, so a short{' '}
          <code>connection-timeout</code> makes overload visible sooner. Do not
          set a pool of 1 with Flyway on the same <code>DataSource</code>: Flyway
          needs a second connection, and startup failed here with the pool
          exhaustion error shown in Troubleshooting.
        </p>
        <p>
          With Actuator on the classpath, the pool publishes metrics and the
          database appears in the health response when details are shown:
        </p>
        <pre>
          <code>{HIKARI_METRIC}</code>
        </pre>
        <pre>
          <code>{HEALTH_DB}</code>
        </pre>
        <p>
          The useful pool metrics are <code>hikaricp.connections.active</code>,{' '}
          <code>hikaricp.connections.pending</code> and{' '}
          <code>hikaricp.connections.timeout</code>. A rising pending count means
          requests are queueing for connections. See{' '}
          <Link to="/docs/spring-boot-production">Production</Link>.
        </p>

        <h3>The H2 console</h3>
        <p>
          In Boot 4 the console has its own module,{' '}
          <code>spring-boot-h2console</code>, which the sample already has. It is
          auto-configured in a servlet application when that module is present and
          either DevTools is active or <code>spring.h2.console.enabled=true</code>{' '}
          is set. Startup logs the address, and because database names are random
          by default it also logs the JDBC URL you need to log in:
        </p>
        <pre>
          <code>{H2_LOG}</code>
        </pre>
        <p>
          Open <code>/h2-console</code>, paste that URL, and use user{' '}
          <code>SA</code> with an empty password. Change the path with{' '}
          <code>spring.h2.console.path</code>. The console has no CSRF protection
          and uses frames, so it must never be enabled in production. With Spring
          Security on the classpath it needs its own filter chain, built with{' '}
          <code>PathRequest.toH2Console()</code>; see{' '}
          <Link to="/docs/spring-boot-security">Security</Link>.
        </p>

        <h2>3. SQL with JdbcClient and JdbcTemplate</h2>
        <p>
          <code>JdbcClient</code> is the modern fluent API and the one to use in
          new code. It takes named (<code>:id</code>) or positional (<code>?</code>)
          parameters, and maps rows onto a record by matching column names to
          component names:
        </p>
        <pre>
          <code>{BOOK_ROW}</code>
        </pre>
        <pre>
          <code>{BOOK_QUERIES}</code>
        </pre>
        <p>
          <code>.optional()</code> returns an empty <code>Optional</code> for no
          rows, <code>.single()</code> throws unless there is exactly one row, and{' '}
          <code>.list()</code> returns all of them. Always pass values as
          parameters: building SQL by joining strings opens the door to SQL
          injection.
        </p>
        <p>
          <code>JdbcTemplate</code> is the older API, also auto-configured along
          with <code>NamedParameterJdbcTemplate</code>. Use it where{' '}
          <code>JdbcClient</code> has no equivalent, mainly batch updates:
        </p>
        <pre>
          <code>{BOOK_BATCH}</code>
        </pre>
        <p>
          The <code>spring.jdbc.template.*</code> properties apply to both APIs:{' '}
          <code>query-timeout</code> (a <code>Duration</code>),{' '}
          <code>fetch-size</code> and <code>max-rows</code>. Both default to no
          limit, so set a query timeout on anything user-facing.
        </p>
        <p>
          Spring translates driver errors into its own unchecked hierarchy, the
          same across databases. Here, a bad column raised{' '}
          <code>BadSqlGrammarException</code> and a <code>NOT NULL</code> violation
          raised <code>DataIntegrityViolationException</code>. Catch those types,
          not <code>SQLException</code>.
        </p>

        <h2>4. Mapping entities with JPA</h2>
        <p>
          JPA (Jakarta Persistence) is the standard API for mapping objects to
          tables, and Hibernate is the implementation Boot uses. An{' '}
          <strong>entity</strong> is a class mapped to a table. Here the sample&rsquo;s{' '}
          <code>Book</code> gains a publication date, a version and a list of
          reviews:
        </p>
        <pre>
          <code>{BOOK_ENTITY}</code>
        </pre>
        <pre>
          <code>{REVIEW_ENTITY}</code>
        </pre>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Annotation</th>
                <th>Meaning</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>@Entity</code></td>
                <td>Maps the class to a table. Needs a no-argument constructor, which may be <code>protected</code>.</td>
              </tr>
              <tr>
                <td><code>@Id</code>, <code>@GeneratedValue</code></td>
                <td>The primary key and how it is generated. <code>IDENTITY</code> lets the database assign it on insert.</td>
              </tr>
              <tr>
                <td><code>@Column</code></td>
                <td>Column details such as <code>nullable</code> and <code>length</code>. Schema generation reads these; they do not check your values the way Bean Validation does.</td>
              </tr>
              <tr>
                <td><code>@ManyToOne</code>, <code>@OneToMany</code></td>
                <td>Relationships. <code>mappedBy</code> marks the side that does not own the foreign key.</td>
              </tr>
              <tr>
                <td><code>@Version</code></td>
                <td>Enables optimistic locking; see section 7.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          Default fetch types are a common trap. <code>@OneToMany</code> and{' '}
          <code>@ManyToMany</code> are lazy, but <code>@ManyToOne</code> and{' '}
          <code>@OneToOne</code> are eager, which adds joins and extra queries you
          did not ask for. Mark every <code>@ManyToOne</code> as{' '}
          <code>FetchType.LAZY</code> and fetch explicitly where you need the data.
        </p>
        <p>
          Do not return entities from a controller. JSON serialization then follows
          every getter, including lazy relations, and your table structure becomes
          your public API. Section 8 shows what goes wrong and the fix.
        </p>

        <h3>Finding entities: @EntityScan</h3>
        <p>
          Boot scans for <code>@Entity</code>, <code>@Embeddable</code> and{' '}
          <code>@MappedSuperclass</code> classes in the package of your main class
          and below, so no <code>persistence.xml</code> is needed. If entities or
          repositories live outside that tree, point to them explicitly. Note the
          Boot 4 package for <code>@EntityScan</code>:
        </p>
        <pre>
          <code>{ENTITY_SCAN}</code>
        </pre>

        <h3>Naming strategy</h3>
        <p>
          Boot&rsquo;s default physical naming strategy turns camelCase into
          snake_case and lowercases names, so <code>publishedOn</code> maps to{' '}
          <code>published_on</code> and a <code>TelephoneNumber</code> entity to{' '}
          <code>telephone_number</code>. You can see it in the generated SQL in the
          next section. To use the names exactly as written in your Java code, set
          the standard strategy. Doing that made the column come out as{' '}
          <code>PUBLISHEDON</code> on H2, which folds unquoted names to upper case:
        </p>
        <pre>
          <code>{NAMING_PROPS}</code>
        </pre>

        <h3>Seeing the SQL</h3>
        <p>
          Hibernate writes the SQL for you, so read what it wrote. Use loggers
          instead of <code>spring.jpa.show-sql=true</code>, which prints to standard
          output and bypasses your logging setup. Note the Hibernate 7 category for
          parameter values:
        </p>
        <pre>
          <code>{SQL_LOG_PROPS}</code>
        </pre>
        <pre>
          <code>{SQL_LOG_OUTPUT}</code>
        </pre>
        <p>
          Other Hibernate settings pass through <code>spring.jpa.properties.*</code>{' '}
          with the prefix removed. These names are not relaxed: they must match
          Hibernate&rsquo;s exactly, as in{' '}
          <code>spring.jpa.properties.hibernate.jdbc.batch_size</code>. Hibernate
          detects the dialect itself, so leave{' '}
          <code>spring.jpa.database-platform</code> unset.
        </p>

        <h2>5. Spring Data repositories</h2>
        <p>
          You declare an interface and Spring Data generates the implementation at
          startup. <code>JpaRepository</code> brings <code>save</code>,{' '}
          <code>findById</code>, <code>findAll</code>, <code>deleteById</code>,{' '}
          <code>count</code> and paging. Boot finds repositories in the same
          packages it scans for entities.
        </p>
        <pre>
          <code>{BOOK_REPOSITORY}</code>
        </pre>
        <p>Running these against four books printed:</p>
        <pre>
          <code>{QUERY_RESULTS}</code>
        </pre>

        <h3>Derived queries</h3>
        <p>
          Spring Data parses the method name. The parts before <code>By</code>{' '}
          choose the operation, and the rest are properties joined by keywords. A
          misspelled property fails at startup, not at runtime, which is the main
          reason to prefer these for simple queries. When a name stops being
          readable, switch to <code>@Query</code>.
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Keyword</th>
                <th>Example</th>
                <th>Produces</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>And</code>, <code>Or</code></td>
                <td><code>existsByTitleAndAuthor</code></td>
                <td><code>where title = ? and author = ?</code></td>
              </tr>
              <tr>
                <td><code>Between</code></td>
                <td><code>findByPublishedOnBetween</code></td>
                <td><code>published_on between ? and ?</code></td>
              </tr>
              <tr>
                <td><code>Containing</code></td>
                <td><code>findByTitleContaining</code></td>
                <td><code>title like %?%</code>, with the wildcards added for you</td>
              </tr>
              <tr>
                <td><code>IgnoreCase</code></td>
                <td><code>findByAuthorIgnoreCase</code></td>
                <td>Case-insensitive comparison</td>
              </tr>
              <tr>
                <td><code>OrderBy</code></td>
                <td><code>...OrderByTitleAsc</code></td>
                <td>A fixed sort order</td>
              </tr>
              <tr>
                <td><code>First</code>, <code>Top</code></td>
                <td><code>findFirstByAuthorOrderByPublishedOnDesc</code></td>
                <td>A row limit</td>
              </tr>
              <tr>
                <td><code>countBy</code>, <code>existsBy</code>, <code>deleteBy</code></td>
                <td><code>countByAuthor</code></td>
                <td>A count, a boolean, or deletes</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h3>@Query, projections and bulk updates</h3>
        <p>
          <code>@Query</code> takes JPQL by default, which names entities and
          fields. <code>nativeQuery = true</code> takes real SQL, using real column
          names, and ties that method to your database. Named parameters such as{' '}
          <code>:text</code> bind by method parameter name with no{' '}
          <code>@Param</code>, because Boot&rsquo;s Maven parent and Gradle plugin
          compile with <code>-parameters</code>.
        </p>
        <p>
          When you only read, avoid loading whole entities. A constructor expression
          returns records (<code>ratings()</code> above), and an interface
          projection selects only the columns its getters name (<code>findTitlesByAuthor</code>).
          Neither result is managed by Hibernate, so they cost less and cannot
          trigger lazy loading.
        </p>
        <p>
          <code>deleteBy...</code> and <code>@Modifying</code> queries need a
          transaction, which the repository does not start for you. Without one
          they failed like this:
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Call with no transaction</th>
                <th>Real error</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>books.deleteByAuthor(...)</code></td>
                <td><code>InvalidDataAccessApiUsageException</code>: No EntityManager with actual transaction available for current thread - cannot reliably process &apos;remove&apos; call</td>
              </tr>
              <tr>
                <td><code>books.renameAuthor(...)</code></td>
                <td><code>InvalidDataAccessApiUsageException</code>: No active transaction for update or delete query</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          Call them from a <code>@Transactional</code> service method. Bulk updates
          go straight to the database and skip entities already loaded in the
          session, which is why <code>renameAuthor</code> sets{' '}
          <code>clearAutomatically = true</code>.
        </p>

        <h2>6. Paging and sorting</h2>
        <p>
          Never return an unbounded list from a table that can grow. Pass a{' '}
          <code>Pageable</code>, built with{' '}
          <code>{'PageRequest.of(0, 2, Sort.by("title"))'}</code> or bound from
          the request:
        </p>
        <pre>
          <code>{PAGE_CONTROLLER}</code>
        </pre>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Return type</th>
                <th>SQL statements here</th>
                <th>Use it when</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>Page</code></td>
                <td>2: the rows and a count</td>
                <td>The client needs the total number of pages.</td>
              </tr>
              <tr>
                <td><code>Slice</code></td>
                <td>1: <code>hasNext</code> comes without a count query</td>
                <td>&ldquo;Load more&rdquo; screens, and tables where counting is slow.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>Returning a <code>Page</code> from a controller gives this by default:</p>
        <pre>
          <code>{PAGE_DIRECT}</code>
        </pre>
        <p>and logs a warning that the structure is not guaranteed:</p>
        <pre>
          <code>{PAGE_WARNING}</code>
        </pre>
        <p>
          Switch to the stable form, and lower the largest page a client may
          request, whose default is 2000:
        </p>
        <pre>
          <code>{PAGE_VIA_DTO_PROPS}</code>
        </pre>
        <pre>
          <code>{PAGE_VIA_DTO}</code>
        </pre>
        <p>
          Offset paging gets slower with deep pages, because the database still
          walks the skipped rows. Order by something unique as well, or rows can
          repeat between pages.
        </p>

        <h2>7. Transactions</h2>
        <p>
          A transaction groups statements so they all commit or all roll back.
          Boot auto-configures the transaction manager, and you add{' '}
          <code>@Transactional</code> to service methods. No{' '}
          <code>@EnableTransactionManagement</code> is needed. Spring wraps the bean
          in a <strong>proxy</strong>, an object that starts the transaction, calls
          your method, then commits or rolls back. That design explains every rule
          below.
        </p>
        <pre>
          <code>{TX_SERVICE}</code>
        </pre>
        <pre>
          <code>{AUDIT_LOG}</code>
        </pre>
        <p>A test called each method and printed the result:</p>
        <pre>
          <code>{TX_RESULTS}</code>
        </pre>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Rule</th>
                <th>What the run showed</th>
                <th>What to do</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Unchecked exceptions roll back; checked ones do not</td>
                <td>Of the books added before each failure, only <code>checked</code> remained in the table.</td>
                <td>Use <code>rollbackFor = Exception.class</code> wherever a checked exception should undo the work.</td>
              </tr>
              <tr>
                <td>Self-invocation skips the proxy</td>
                <td>The direct call was in a transaction; the call through <code>this</code> was not.</td>
                <td>Move the transactional method to another bean, and call it from there.</td>
              </tr>
              <tr>
                <td>Only calls through the proxy count</td>
                <td>A package-private method worked on the class-based proxy. A private method can only be reached by self-invocation.</td>
                <td>Keep transactional methods non-private and call them from other beans.</td>
              </tr>
              <tr>
                <td>Managed entities save themselves</td>
                <td><code>rename</code> changed the row with no <code>save()</code> call.</td>
                <td>Do not change a loaded entity unless you mean to persist the change.</td>
              </tr>
              <tr>
                <td><code>readOnly</code> stops Hibernate flushing</td>
                <td>The change made in the read-only method was silently not written.</td>
                <td>Use <code>readOnly = true</code> for read methods: it also saves dirty-checking work.</td>
              </tr>
              <tr>
                <td><code>REQUIRES_NEW</code> is independent</td>
                <td>The audit row survived the caller&rsquo;s rollback.</td>
                <td>Keep it rare. It takes a second connection while the first is held, so it can exhaust a small pool.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          <code>readOnly</code> also reaches the database. On PostgreSQL, a plain
          SQL update inside a read-only transaction was rejected:
        </p>
        <pre>
          <code>{READONLY_PG}</code>
        </pre>
        <p>
          Keep transactions short, and never make a remote HTTP call inside one:
          the connection stays checked out of the pool the whole time. Put{' '}
          <code>@Transactional</code> on the service layer, where one business
          operation is one unit of work. A test with{' '}
          <code>@Transactional</code> behaves differently, because it rolls back at
          the end; see <Link to="/docs/spring-boot-testing">Testing</Link>.
        </p>
        <p>
          Two properties apply everywhere: <code>spring.transaction.default-timeout</code>{' '}
          sets a default time limit, and{' '}
          <code>spring.transaction.rollback-on-commit-failure</code> controls rollback
          when the commit itself fails.
        </p>

        <h3>Optimistic locking</h3>
        <p>
          <code>@Version</code> stops one user silently overwriting another. Every
          update checks the version it read and increments it, and a stale update
          changes no rows. Saving a second stale copy of the same book failed with:
        </p>
        <pre>
          <code>{OPTIMISTIC_ERROR}</code>
        </pre>
        <p>
          Catch this at the edge and return a 409 Conflict, or reload and retry when
          the operation is safe to repeat.
        </p>

        <h2>8. Lazy loading, open-in-view and N+1</h2>
        <p>
          A lazy relation is a placeholder that runs a query on first use, and that
          needs an open Hibernate session. Three real problems follow.
        </p>
        <h3>The silent 500</h3>
        <p>
          With <code>reviews</code> added to <code>Book</code> and{' '}
          <code>spring.jpa.open-in-view=false</code> as in the sample, the
          unchanged <code>GET /books</code> stops working, because Jackson reads the
          lazy list after the session has closed:
        </p>
        <pre>
          <code>{LAZY_500}</code>
        </pre>
        <p>
          The default log showed no stack trace and no mention of the cause. Raising
          one logger reveals it:
        </p>
        <pre>
          <code>{LAZY_DEBUG_PROP}</code>
        </pre>
        <pre>
          <code>{LAZY_DEBUG_LOG}</code>
        </pre>
        <p>
          Outside a web request the same mistake throws directly:{' '}
          <code>org.hibernate.LazyInitializationException</code>: Cannot lazily
          initialize collection of role
          &apos;com.example.bookstore.Book.reviews&apos; with key &apos;10&apos; (no
          session).
        </p>

        <h3>Open-in-view: why it looks fine by default</h3>
        <p>
          <code>spring.jpa.open-in-view</code> defaults to <code>true</code>. It keeps
          a session open for the whole web request, so the same endpoint returns
          200. Boot warns about it at startup if you leave it unset:
        </p>
        <pre>
          <code>{OSIV_WARNING}</code>
        </pre>
        <p>
          That hides the real cost, shown below: queries run while JSON is being
          written, outside your transaction, and the request holds a database
          connection longer. Set it to <code>false</code> in new applications, as the
          sample does, and load what you need in the service layer.
        </p>

        <h3>The N+1 problem</h3>
        <p>
          With open-in-view on, three books took four statements: one for the books
          and one more per book for its reviews. That is N+1, and it grows with your
          data:
        </p>
        <pre>
          <code>{N_PLUS_ONE_SQL}</code>
        </pre>
        <p>
          Fix both problems the same way: fetch explicitly inside a transaction and
          map to a DTO, a plain object shaped for the response:
        </p>
        <pre>
          <code>{BOOK_VIEW}</code>
        </pre>
        <pre>
          <code>{FIX_SERVICE}</code>
        </pre>
        <pre>
          <code>{FIX_OUTPUT}</code>
        </pre>
        <p>Prepared statements counted by Hibernate statistics on three books with reviews:</p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Approach</th>
                <th>Statements</th>
                <th>When to use it</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Plain <code>findAll()</code>, reading each list</td>
                <td>4</td>
                <td>Never in a loop.</td>
              </tr>
              <tr>
                <td><code>{'@EntityGraph(attributePaths = "reviews")'}</code></td>
                <td>1</td>
                <td>Screens that always need the relation. Declared on the repository method.</td>
              </tr>
              <tr>
                <td><code>hibernate.default_batch_fetch_size</code></td>
                <td>2</td>
                <td>A safe global default: loads lazy lists for many parents with one <code>in (...)</code> query.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <pre>
          <code>{BATCH_FETCH_PROP}</code>
        </pre>
        <p>
          <code>left join fetch</code> in a <code>@Query</code>, as in{' '}
          <code>findByIdWithReviews</code>, does the same as an entity graph when you
          are writing JPQL anyway.
        </p>
        <p>
          Older guides warn that paging plus a collection fetch makes Hibernate load
          every row and page in memory, with the warning HHH90003004. On Hibernate
          7.4.13, a paged <code>@EntityGraph</code> method gave no such warning and
          limited the parent rows in a subquery, followed by a separate count query:
        </p>
        <pre>
          <code>{PAGED_FETCH_SQL}</code>
        </pre>
        <p>
          Check your own generated SQL for this rather than trusting either
          description, as the plan depends on the Hibernate version.
        </p>

        <h2>9. Creating the schema</h2>
        <p>
          Use only one way of creating the schema. The options are Hibernate&rsquo;s{' '}
          <code>ddl-auto</code>, plain SQL scripts, or a migration tool.
        </p>
        <h3>spring.jpa.hibernate.ddl-auto</h3>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Value</th>
                <th>At startup</th>
                <th>Use</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>none</code></td>
                <td>Does nothing.</td>
                <td>Production, if another tool owns the schema.</td>
              </tr>
              <tr>
                <td><code>validate</code></td>
                <td>Compares entities with the database and fails on a mismatch. Changes nothing.</td>
                <td>Production, with migrations. The recommended setting.</td>
              </tr>
              <tr>
                <td><code>update</code></td>
                <td>Adds missing tables and columns. Never drops or renames, and keeps no history.</td>
                <td>Throwaway local work at most. Not production.</td>
              </tr>
              <tr>
                <td><code>create</code></td>
                <td>Drops and recreates the tables.</td>
                <td>Tests. Destroys data.</td>
              </tr>
              <tr>
                <td><code>create-drop</code></td>
                <td>As <code>create</code>, and drops them again at shutdown.</td>
                <td>Tests and in-memory work. Destroys data.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          The default depends on the situation, and this catches people moving from
          H2 to a real database. It is <code>create-drop</code> only for an embedded
          database with no schema manager; otherwise it is <code>none</code>. Three
          runs, with the property unset, confirmed it:
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Database</th>
                <th>Flyway</th>
                <th>Tables after startup</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>H2</td>
                <td>off</td>
                <td><code>AUDIT_ENTRY, BOOK, REVIEW</code></td>
              </tr>
              <tr>
                <td>H2</td>
                <td>on, no scripts in the location</td>
                <td><code>flyway_schema_history</code> only</td>
              </tr>
              <tr>
                <td>PostgreSQL</td>
                <td>off</td>
                <td>None. The first query failed with <code>{'ERROR: relation "book" does not exist'}</code>.</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h3>schema.sql and data.sql</h3>
        <p>
          Boot runs <code>schema.sql</code> and <code>data.sql</code> from the
          classpath at startup, plus <code>{'schema-${platform}.sql'}</code> variants
          chosen by <code>spring.sql.init.platform</code>. Change the locations with{' '}
          <code>spring.sql.init.schema-locations</code> and{' '}
          <code>spring.sql.init.data-locations</code>. A failing script stops
          startup unless <code>spring.sql.init.continue-on-error=true</code> is set.
          Two behaviours trip people up, and both were confirmed by running them:
        </p>
        <ul>
          <li>
            <strong>Embedded only by default.</strong>{' '}
            <code>spring.sql.init.mode</code> defaults to <code>embedded</code>. On
            PostgreSQL the script was skipped without any message and no table
            appeared; with <code>spring.sql.init.mode=always</code> the{' '}
            <code>genre</code> table was created.
          </li>
          <li>
            <strong>Scripts run before Hibernate.</strong> A <code>data.sql</code>{' '}
            inserting into an entity&rsquo;s table failed at startup with{' '}
            <code>{'Table "BOOK" not found'}</code>, because Hibernate had not
            created it yet. Setting{' '}
            <code>spring.jpa.defer-datasource-initialization=true</code> runs the
            scripts afterwards.
          </li>
        </ul>
        <pre>
          <code>{SQL_INIT_PROPS}</code>
        </pre>
        <p>
          These scripts rerun on every start and record nothing, so they suit
          demos and tests, not a production schema. Do not combine them with Flyway
          or Liquibase: the docs say support for that combination will be removed.
        </p>

        <h2>10. Flyway migrations</h2>
        <p>
          A <strong>migration</strong> is a versioned SQL file that changes the
          schema. Flyway applies the ones a database has not yet seen, in order, and
          records each in a history table. Every environment therefore reaches the
          same schema by the same steps. In-memory and file databases need only the
          starter. Server databases also need a database module:
        </p>
        <pre>
          <code>{POM_FLYWAY}</code>
        </pre>
        <pre>
          <code>{GRADLE_FLYWAY}</code>
        </pre>
        <p>
          MySQL uses <code>org.flywaydb:flyway-mysql</code>. Without the PostgreSQL
          module, startup failed with{' '}
          <code>Unsupported Database: PostgreSQL 18.6</code>.
        </p>
        <h3>Naming migration files</h3>
        <p>
          The name is <code>{'V<VERSION>__<NAME>.sql'}</code> in{' '}
          <code>classpath:db/migration</code>, with two underscores. The version
          uses digits with underscores or dots, such as <code>2_1</code>, and the
          description appears in the history table.
        </p>
        <pre>
          <code>{V1_SQL}</code>
        </pre>
        <pre>
          <code>{V2_SQL}</code>
        </pre>
        <p>Then make Hibernate check the result instead of creating anything:</p>
        <pre>
          <code>{FLYWAY_PROPS}</code>
        </pre>
        <h3>What a run looks like</h3>
        <p>
          The first start against an empty PostgreSQL 18.6 database, with three
          migrations:
        </p>
        <pre>
          <code>{FLYWAY_LOG}</code>
        </pre>
        <p>
          The rows Flyway recorded in <code>flyway_schema_history</code>:
        </p>
        <pre>
          <code>{FLYWAY_HISTORY}</code>
        </pre>
        <p>A second start changes nothing:</p>
        <pre>
          <code>{FLYWAY_LOG_SECOND}</code>
        </pre>
        <p>
          Boot runs Flyway before Hibernate starts, so <code>validate</code> sees the
          migrated schema. When the database and the entities disagree, startup
          stops with a precise message. Dropping a column, then changing its type,
          gave these:
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Change</th>
                <th>Real error</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Column dropped</td>
                <td>Schema validation: missing column [published_on] in table [book]</td>
              </tr>
              <tr>
                <td>Column is <code>varchar</code></td>
                <td>Schema validation: wrong column type encountered in column [published_on] in table [book]; found [varchar (Types#VARCHAR)], but expecting [date (Types#DATE)]</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h3>Rules for working with migrations</h3>
        <ul>
          <li>
            <strong>Never edit a migration that has run anywhere.</strong> Flyway
            stores a checksum for each file and refuses to start if one changes.
            Add a new file for each change.
          </li>
          <li>
            <strong>An existing database needs a baseline.</strong> If the schema
            already has tables but no history table, Flyway stops. Set{' '}
            <code>spring.flyway.baseline-on-migrate=true</code> and{' '}
            <code>spring.flyway.baseline-version</code> once, to tell it which
            version the database is already at.
          </li>
          <li>
            <strong>Make changes backward compatible.</strong> During a rolling
            deployment old and new code run together. Add a column in one release,
            and remove the old one in a later release.
          </li>
          <li>
            <strong>Commit the migrations with the code that needs them.</strong>{' '}
            They are part of the application.
          </li>
        </ul>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Property</th>
                <th>Default</th>
                <th>Purpose</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>spring.flyway.enabled</code></td>
                <td><code>true</code></td>
                <td>Turns Flyway off, for example when another job runs migrations.</td>
              </tr>
              <tr>
                <td><code>spring.flyway.locations</code></td>
                <td><code>classpath:db/migration</code></td>
                <td>Where to find scripts. <code>{'{vendor}'}</code> selects a folder per database.</td>
              </tr>
              <tr>
                <td><code>spring.flyway.url</code>, <code>spring.flyway.user</code>, <code>spring.flyway.password</code></td>
                <td>from the <code>DataSource</code></td>
                <td>A separate connection, such as an owner account with DDL rights.</td>
              </tr>
              <tr>
                <td><code>spring.flyway.validate-on-migrate</code></td>
                <td><code>true</code></td>
                <td>Checks checksums before migrating.</td>
              </tr>
              <tr>
                <td><code>spring.flyway.out-of-order</code></td>
                <td><code>false</code></td>
                <td>Allows older versions to be applied after newer ones.</td>
              </tr>
              <tr>
                <td><code>spring.flyway.clean-disabled</code></td>
                <td><code>true</code></td>
                <td>Keeps the destructive <code>clean</code> command disabled. Leave it on.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <h3>Seed data for one environment</h3>
        <p>
          Add a second location through a profile, so data migrations run only there.
          Test-only scripts can go in <code>src/test/resources/db/migration</code>,
          which never reaches your jar. With the settings below, the bookstore
          started with three books:
        </p>
        <pre>
          <code>{FLYWAY_DEV_PROPS}</code>
        </pre>
        <pre>
          <code>{FLYWAY_SEED}</code>
        </pre>
        <h3>Testing migrations on real PostgreSQL without Docker</h3>
        <p>
          H2 will accept SQL that PostgreSQL rejects, and the reverse. The Zonky
          library downloads a real PostgreSQL binary as a Maven dependency and starts
          it from your test, so this needs no Docker. It is not part of Boot, so you
          manage its version. Its POM brings binaries for Windows, Linux and Intel
          macOS at PostgreSQL 14; add a matching binary artifact on Apple silicon or to
          choose a newer server version, as here:
        </p>
        <pre>
          <code>{POM_EMBEDDED_PG}</code>
        </pre>
        <pre>
          <code>{FLYWAY_PG_TEST}</code>
        </pre>
        <p>
          This test passed, and the Flyway logs above came from the same library. If
          Docker is available, Testcontainers in section 12 is the more common choice,
          as it can also run your exact production image.
        </p>

        <h2>11. Liquibase migrations</h2>
        <p>
          Liquibase does the same job in a different form. Add{' '}
          <code>spring-boot-starter-liquibase</code>, and write a change log in YAML,
          XML, JSON or SQL. The default file is{' '}
          <code>classpath:/db/changelog/db.changelog-master.yaml</code>; change it
          with <code>spring.liquibase.change-log</code>. Each{' '}
          <code>changeSet</code> is identified by its <code>id</code>,{' '}
          <code>author</code> and file:
        </p>
        <pre>
          <code>{LIQUIBASE_CHANGELOG}</code>
        </pre>
        <p>A run with Flyway disabled and three change sets:</p>
        <pre>
          <code>{LIQUIBASE_LOG}</code>
        </pre>
        <p>The tracking rows, from <code>DATABASECHANGELOG</code>:</p>
        <pre>
          <code>{LIQUIBASE_ROWS}</code>
        </pre>
        <p>
          <code>spring.liquibase.contexts</code> and{' '}
          <code>spring.liquibase.label-filter</code> select which change sets run in
          an environment. Choose Flyway if you want to write plain SQL and keep things
          small, which suits most projects. Choose Liquibase if you need one change
          log across several database products, or features such as rollback
          definitions and contexts. Do not use both on the same database.
        </p>

        <h2>12. Database services during development</h2>
        <p>
          Boot can start your real database for you locally. Both options need a
          running Docker daemon. Neither was executed for this page, because Docker
          was not available; the code and POMs below were compiled, and the behaviour
          described follows the official documentation.
        </p>
        <h3>Docker Compose support</h3>
        <p>
          Add the module, keep a compose file in your working directory, and run the
          application normally:
        </p>
        <pre>
          <code>{POM_COMPOSE}</code>
        </pre>
        <pre>
          <code>{GRADLE_COMPOSE}</code>
        </pre>
        <pre>
          <code>{COMPOSE_YAML}</code>
        </pre>
        <p>
          On startup Boot finds <code>compose.yml</code> or a similar file, calls{' '}
          <code>docker compose up</code>, and creates service connection beans from
          each container it recognises, by image name. You set no{' '}
          <code>spring.datasource.*</code> properties, because those details take
          precedence over them. It uses the mapped local port, even when that is
          random. At shutdown it calls <code>docker compose stop</code>. Containers
          that are already running are reused and left running.
        </p>
        <p>
          The module is left out of repackaged jars by default, so this never reaches
          production. It needs Docker Compose 2.2.0 or later. It is disabled in tests
          unless <code>spring.docker.compose.skip.in-tests=false</code>. Other useful
          properties are <code>spring.docker.compose.file</code> and{' '}
          <code>spring.docker.compose.lifecycle-management</code>, which takes{' '}
          <code>none</code>, <code>start-only</code> or <code>start-and-stop</code>.
        </p>
        <h3>Testcontainers</h3>
        <p>
          Testcontainers starts containers from Java code.{' '}
          <code>@ServiceConnection</code> wires the container into auto-configuration
          without any properties. Note the package in Testcontainers 2, where{' '}
          <code>PostgreSQLContainer</code> lives in{' '}
          <code>org.testcontainers.postgresql</code>:
        </p>
        <pre>
          <code>{POM_TESTCONTAINERS}</code>
        </pre>
        <pre>
          <code>{TC_TEST}</code>
        </pre>
        <p>
          The same setup can run the application itself in development, with the
          launcher class kept under <code>src/test</code>. Spring Initializr generates
          these two files:
        </p>
        <pre>
          <code>{TC_DEV_CONFIG}</code>
        </pre>
        <pre>
          <code>{TC_RUN}</code>
        </pre>
        <p>
          Change the generated image to a pinned version such as{' '}
          <code>postgres:18</code> to match production, because <code>latest</code>{' '}
          changes underneath you. Use Compose when your team already keeps a compose
          file, and Testcontainers when you want the same definition in tests and in
          development. See <Link to="/docs/spring-boot-testing">Testing</Link>, and{' '}
          <Link to="/docs/docker-docs">the Docker guide</Link> if containers are new
          to you.
        </p>

        <h2>13. Several DataSources</h2>
        <p>
          Adding a <code>DataSource</code> bean normally makes Boot&rsquo;s own back
          off. To keep it and add a second one, declare yours with{' '}
          <code>defaultCandidate = false</code>, and inject it by qualifier:
        </p>
        <pre>
          <code>{MULTI_DS}</code>
        </pre>
        <pre>
          <code>{MULTI_PROPS}</code>
        </pre>
        <pre>
          <code>{MULTI_OUTPUT}</code>
        </pre>
        <p>
          Each database stayed separate, and Flyway, JPA and an unqualified{' '}
          <code>JdbcClient</code> all kept using the main one. Two traps, both
          reproduced:
        </p>
        <ul>
          <li>
            <strong>Forgetting <code>defaultCandidate = false</code>.</strong> The
            application still started, but only{' '}
            <code>[reportingDataSource]</code> existed, and it was silently used as the
            main database. <code>spring.datasource.url</code> was ignored.
          </li>
          <li>
            <strong>Using <code>url</code> instead of <code>jdbc-url</code>.</strong>{' '}
            These properties bind directly onto <code>HikariDataSource</code>, which
            has no <code>url</code> property; the result is in Troubleshooting. To keep{' '}
            <code>url</code>, bind a <code>DataSourceProperties</code> bean and call{' '}
            <code>initializeDataSourceBuilder()</code>, as the how-to guide shows.
          </li>
        </ul>
        <p>
          JPA on a second database needs its own{' '}
          <code>LocalContainerEntityManagerFactoryBean</code>, a{' '}
          <code>JpaTransactionManager</code>, and <code>@EnableJpaRepositories</code>{' '}
          on each repository package; the{' '}
          <Ext href={`${BOOT_DOCS}/how-to/data-access.html`}>data access how-to</Ext>{' '}
          has the full code, which was not run for this page. A transaction on one
          database does not cover the other. To run Flyway on a different database, mark
          its bean with <code>@FlywayDataSource</code>, or set{' '}
          <code>spring.flyway.url</code>.
        </p>

        <h2>14. Spring Data JDBC and jOOQ</h2>
        <h3>Spring Data JDBC</h3>
        <p>
          Spring Data JDBC gives you repositories with none of JPA&rsquo;s machinery.
          Each <code>save</code> runs SQL at that moment. There is no lazy loading, no
          persistence context and no dirty checking, so what you read is what happens.
          Add <code>spring-boot-starter-data-jdbc</code>:
        </p>
        <pre>
          <code>{DATA_JDBC_ENTITY}</code>
        </pre>
        <pre>
          <code>{DATA_JDBC_REPO}</code>
        </pre>
        <pre>
          <code>{DATA_JDBC_OUTPUT}</code>
        </pre>
        <p>
          It quotes identifiers. <code>{'@Table("book")'}</code> on H2 failed with{' '}
          <code>{'Table "book" not found (candidates are: "BOOK")'}</code>,
          because the quoted lower-case name did not match H2&rsquo;s upper-case one.
          A plain <code>@Table</code>, as above, worked. If you use ahead-of-time
          processing, define a dialect bean such as <code>JdbcPostgresDialect</code> so
          no connection is needed at build time.
        </p>
        <h3>jOOQ</h3>
        <p>
          jOOQ builds SQL through a fluent Java API. Add{' '}
          <code>spring-boot-starter-jooq</code>, and Boot provides a{' '}
          <code>DSLContext</code> connected to your <code>DataSource</code> and detects
          the dialect. jOOQ requires Java 21 or later:
        </p>
        <pre>
          <code>{JOOQ_QUERIES}</code>
        </pre>
        <p>
          This ran on H2 and returned <code>[Emma]</code> with dialect <code>H2</code>.
          The example uses string names so it needs no build step, but the real value of
          jOOQ comes from generated classes, which let the compiler catch a renamed
          column. Set that up with the <code>jooq-codegen-maven</code> plugin, whose
          version Boot manages; follow the{' '}
          <Ext href="https://www.jooq.org/doc/latest/manual/">jOOQ manual</Ext>. Code
          generation was not run for this page. Set the dialect yourself with{' '}
          <code>spring.jooq.sql-dialect</code> if detection is wrong, and customize further
          with a <code>DefaultConfigurationCustomizer</code> bean.
        </p>

        <h2>15. R2DBC</h2>
        <p>
          R2DBC is a non-blocking database API, returning <code>Mono</code> and{' '}
          <code>Flux</code> instead of blocking a thread. It pays off only if the whole
          request path is reactive, so choose it together with WebFlux; see{' '}
          <Link to="/docs/spring-boot-web">Web Applications</Link>. Add{' '}
          <code>spring-boot-starter-data-r2dbc</code> and a driver such as{' '}
          <code>io.r2dbc:r2dbc-h2</code>. A real server is configured like this:
        </p>
        <pre>
          <code>{R2DBC_PROPS}</code>
        </pre>
        <pre>
          <code>{R2DBC_CODE}</code>
        </pre>
        <pre>
          <code>{R2DBC_CLIENT}</code>
        </pre>
        <p>The same application on embedded H2, with its schema from <code>schema.sql</code>:</p>
        <pre>
          <code>{R2DBC_OUTPUT}</code>
        </pre>
        <p>
          The last line matters: once a <code>ConnectionFactory</code> exists, the JDBC{' '}
          <code>DataSource</code> backs off. Flyway and Liquibase use JDBC, so with R2DBC
          they need their own connection details through{' '}
          <code>spring.flyway.url</code> or <code>spring.liquibase.url</code>, plus a JDBC
          driver. R2DBC has no lazy loading or relationships: you fetch related rows
          yourself.
        </p>

        <h2>16. NoSQL databases</h2>
        <p>
          Boot auto-configures clients and Spring Data support for each store below.
          The repository model is the one from JPA: extend an interface and derive
          queries from method names. No servers were available for this page, so the
          code in this section was compiled against Boot 4.1.2 but not executed. Every
          property name was checked against the release metadata.
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Store</th>
                <th>Starter</th>
                <th>Properties</th>
                <th>Default target</th>
                <th>Good for</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Redis</td>
                <td><code>spring-boot-starter-data-redis</code></td>
                <td><code>spring.data.redis.*</code></td>
                <td><code>localhost:6379</code></td>
                <td>Caches, counters, sessions, short-lived data.</td>
              </tr>
              <tr>
                <td>MongoDB</td>
                <td><code>spring-boot-starter-data-mongodb</code></td>
                <td><code>spring.mongodb.*</code></td>
                <td><code>mongodb://localhost/test</code></td>
                <td>Documents with varying shape, read as a whole.</td>
              </tr>
              <tr>
                <td>Elasticsearch</td>
                <td><code>spring-boot-starter-data-elasticsearch</code></td>
                <td><code>spring.elasticsearch.*</code></td>
                <td><code>http://localhost:9200</code></td>
                <td>Full-text search and log analytics.</td>
              </tr>
              <tr>
                <td>Cassandra</td>
                <td><code>spring-boot-starter-data-cassandra</code></td>
                <td><code>spring.cassandra.*</code></td>
                <td><code>127.0.0.1:9042</code></td>
                <td>Very high write volume across data centres.</td>
              </tr>
              <tr>
                <td>Neo4j</td>
                <td><code>spring-boot-starter-data-neo4j</code></td>
                <td><code>spring.neo4j.*</code></td>
                <td><code>bolt://localhost:7687</code></td>
                <td>Data that is mostly relationships.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          Couchbase (<code>spring-boot-starter-data-couchbase</code>) and LDAP (
          <code>spring-boot-starter-data-ldap</code>) are also supported. Reactive starters
          exist too, such as <code>spring-boot-starter-data-mongodb-reactive</code> and{' '}
          <code>spring-boot-starter-data-redis-reactive</code>.
        </p>
        <h3>Renamed properties in Boot 4</h3>
        <p>
          Older tutorials often use the old names. MongoDB connection settings moved
          out of <code>spring.data</code>, while Redis stayed there. The old MongoDB names
          are deprecated:
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Old name (deprecated)</th>
                <th>Use now</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>spring.data.mongodb.uri</code></td>
                <td><code>spring.mongodb.uri</code></td>
              </tr>
              <tr>
                <td><code>spring.data.mongodb.host</code>, <code>spring.data.mongodb.port</code>, <code>spring.data.mongodb.database</code></td>
                <td><code>spring.mongodb.host</code>, <code>spring.mongodb.port</code>, <code>spring.mongodb.database</code></td>
              </tr>
              <tr>
                <td><code>spring.data.mongodb.uuid-representation</code></td>
                <td><code>spring.mongodb.representation.uuid</code></td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          Settings that belong to Spring Data remain under <code>spring.data.mongodb</code>,
          including <code>spring.data.mongodb.auto-index-creation</code> and{' '}
          <code>spring.data.mongodb.gridfs.database</code>.
        </p>
        <h3>Redis</h3>
        <pre>
          <code>{REDIS_PROPS}</code>
        </pre>
        <pre>
          <code>{REDIS_CODE}</code>
        </pre>
        <p>
          <code>StringRedisTemplate</code> and <code>RedisTemplate</code> are auto-configured,
          using the Lettuce client by default. A connection pool is added if{' '}
          <code>commons-pool2</code> is on the classpath. Any bean can receive pub/sub
          messages with <code>@RedisListener</code>:
        </p>
        <pre>
          <code>{REDIS_LISTENER}</code>
        </pre>
        <p>
          Use Redis behind <code>@Cacheable</code> with the setup in{' '}
          <Link to="/docs/spring-boot-integration">HTTP Clients, Caching and Messaging</Link>.
          A <code>spring.data.redis.url</code> overrides host, port and credentials.
        </p>
        <h3>MongoDB</h3>
        <pre>
          <code>{MONGO_PROPS}</code>
        </pre>
        <pre>
          <code>{MONGO_CODE}</code>
        </pre>
        <p>
          <code>MongoTemplate</code> is auto-configured for queries a repository cannot
          express. If you define your own <code>MongoClientSettings</code> bean, the{' '}
          <code>spring.mongodb.*</code> properties are ignored; use a{' '}
          <code>MongoClientSettingsBuilderCustomizer</code> to keep them.
        </p>
        <h3>Elasticsearch</h3>
        <pre>
          <code>{SEARCH_PROPS}</code>
        </pre>
        <pre>
          <code>{SEARCH_CODE}</code>
        </pre>
        <p>
          The connection timeout defaults to 1s and the socket timeout to 30s. Keep your
          source of truth in another database and index into Elasticsearch: search
          indexes are rebuilt, not treated as the only copy.
        </p>
        <h3>Cassandra</h3>
        <pre>
          <code>{CASSANDRA_PROPS}</code>
        </pre>
        <pre>
          <code>{CASSANDRA_CODE}</code>
        </pre>
        <p>
          Design one table per query, as the name <code>books_by_author</code> shows,
          because Cassandra has no joins. Name the local data centre, as above, along
          with the keyspace and contact points. Repositories support less than JPA does
          and rely on <code>@Query</code> methods.
        </p>
        <h3>Neo4j</h3>
        <pre>
          <code>{NEO4J_PROPS}</code>
        </pre>
        <pre>
          <code>{NEO4J_CODE}</code>
        </pre>
        <p>
          The starter also enables transaction management, and an auto-configured{' '}
          <code>Driver</code> gives you direct Cypher access. In a reactive application,
          define a <code>ReactiveNeo4jTransactionManager</code> bean yourself, because it
          is not auto-configured.
        </p>

        <h2>17. Troubleshooting</h2>
        <ul>
          <li>
            <strong>Failed to configure a DataSource: &apos;url&apos; attribute is not
            specified and no embedded datasource could be configured.</strong> There is
            a JDBC starter but no URL and no embedded database. Set{' '}
            <code>spring.datasource.url</code>, add H2, or check that the profile holding
            your settings is active.
          </li>
          <li>
            <strong>Connection to localhost:5432 refused. Check that the hostname and
            port are correct and that the postmaster is accepting TCP/IP
            connections.</strong> The database is not reachable. With Flyway enabled,
            startup fails in Flyway. With Flyway off, the same outage surfaces as the next
            error, which is misleading.
          </li>
          <li>
            <strong>Unable to determine Dialect without JDBC metadata (please set
            &apos;jakarta.persistence.jdbc.url&apos; for common cases or
            &apos;hibernate.dialect&apos; when a custom Dialect implementation must be
            provided).</strong> Usually not a dialect problem: Hibernate could not connect.
            Look further up the log for the connection error before setting anything.
          </li>
          <li>
            <strong>HikariPool-18 - Connection is not available, request timed out after
            1005ms (total=2, active=2, idle=0, waiting=0).</strong> Every connection is in
            use. <code>active</code> equal to <code>total</code> means long transactions,
            leaks or a pool too small. Turn on <code>leak-detection-threshold</code>, and
            look for HTTP calls inside transactions before raising the pool size.
          </li>
          <li>
            <strong>Unsupported Database: PostgreSQL 18.6.</strong> Flyway is missing its
            database module. Add <code>flyway-database-postgresql</code>.
          </li>
          <li>
            <strong>Migration checksum mismatch for migration version 1.</strong> A migration
            file changed after it ran. Revert the file and add a new migration. Flyway&rsquo;s{' '}
            <code>repair</code> command updates the stored checksum, but only use it if you
            are certain the database matches the edited file.
          </li>
          <li>
            <strong>Found non-empty schema(s) &quot;public&quot; but no schema history table.
            Use baseline() or set baselineOnMigrate to true to initialize the schema history
            table.</strong> Flyway met an existing database. Baseline it as described in
            section 10, and check you are pointing at the right database.
          </li>
          <li>
            <strong>Schema validation: missing column [published_on] in table [book].</strong>{' '}
            The entity and the schema disagree. Add a migration; do not switch{' '}
            <code>ddl-auto</code> to <code>update</code> to make the error go away.
          </li>
          <li>
            <strong>ERROR: relation &quot;book&quot; does not exist.</strong> Nothing created
            the table. On a real database <code>ddl-auto</code> defaults to <code>none</code>,
            so add migrations.
          </li>
          <li>
            <strong>Table &quot;BOOK&quot; not found</strong> while running{' '}
            <code>data.sql</code>. The script ran before Hibernate. Set{' '}
            <code>spring.jpa.defer-datasource-initialization=true</code>, or move to migrations.
          </li>
          <li>
            <strong>{'{"detail":"Failed to write request",...,"status":500}'}</strong> with
            nothing in the log. Usually a lazy relation read during JSON writing. Use a DTO.
          </li>
          <li>
            <strong>Cannot lazily initialize collection of role ... (no session).</strong>{' '}
            Lazy data was read after the transaction ended. Fetch it inside the transaction
            with <code>@EntityGraph</code> or <code>join fetch</code>. Do not turn open-in-view
            back on to hide it.
          </li>
          <li>
            <strong>Changes are not saved, or <code>@Transactional</code> seems ignored.</strong>{' '}
            Check for self-invocation, a read-only transaction, or a checked exception that
            committed when you expected a rollback.
          </li>
          <li>
            <strong>dataSource or dataSourceClassName or jdbcUrl is required.</strong> Your own{' '}
            <code>HikariDataSource</code> was given <code>url</code>. Use{' '}
            <code>jdbc-url</code>.
          </li>
        </ul>

        <h2>Checklist</h2>
        <ul>
          <li>Migrations own the schema, and <code>spring.jpa.hibernate.ddl-auto=validate</code> is set.</li>
          <li><code>spring.jpa.open-in-view=false</code> is set explicitly.</li>
          <li>Every <code>@ManyToOne</code> is <code>FetchType.LAZY</code>.</li>
          <li>Controllers return DTOs, not entities.</li>
          <li>SQL logging has been read on your main screens, looking for N+1.</li>
          <li>List endpoints are paged, with a sensible <code>max-page-size</code>.</li>
          <li><code>@Transactional</code> sits on service methods, with <code>readOnly = true</code> on reads, and no remote calls inside.</li>
          <li>Pool size fits the database&rsquo;s connection limit across all instances.</li>
          <li>Migrations and native queries are tested against your real database engine.</li>
          <li>Database passwords come from the environment, not from committed files.</li>
          <li>The H2 console is off in production.</li>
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
          ទំព័រនេះនាំ bookstore ពី table មួយក្នុង memory ទៅកាន់ schema PostgreSQL ពិតប្រាកដ
          ដែលគ្រប់គ្រងដោយ migrations។ វាគ្របដណ្តប់ connections និង pool, SQL ធម្មតាជាមួយ{' '}
          <code>JdbcClient</code>, JPA និង Hibernate, Spring Data repositories, transactions,
          lazy loading និងបញ្ហា N+1, ការគ្រប់គ្រង schema ជាមួយ Flyway និង Liquibase,
          សេវា database ក្នុងម៉ាស៊ីនអភិវឌ្ឍន៍, databases ច្រើនក្នុងពេលតែមួយ, ជម្រើសក្រៅពី JPA
          និង NoSQL។ លទ្ធផលខាងក្រោមបានមកពីការដំណើរការកូដពិតលើ Spring Boot 4.1.2,
          Hibernate 7.4 និង PostgreSQL 18.6 លើកលែងតែកន្លែងដែលផ្នែកនោះប្រាប់ថាបាន compile ប៉ុណ្ណោះ។
        </p>

        <div className="doc__note">
          ឱ្យឧបករណ៍តែមួយជាម្ចាស់ schema។ ក្នុង database ណាដែលផ្ទុកទិន្នន័យសំខាន់
          ឧបករណ៍ migration ដូចជា Flyway ជាអ្នកបង្កើត និងផ្លាស់ប្តូរ tables ហើយ{' '}
          <code>spring.jpa.hibernate.ddl-auto=validate</code> ធ្វើឱ្យ Hibernate
          ពិនិត្យពួកវាពេល startup ដោយមិនប៉ះពាល់ពួកវាទេ។ ពេលនោះ ភាពមិនស៊ីគ្នារវាង entities
          និង database នឹងបញ្ឈប់ application នៅពេល startup ដែលអ្នកមើលឃើញភ្លាម
          មិនមែននៅ query ដំបូងក្នុង production ទេ។
        </div>

        <h2>1. ការជ្រើសបច្ចេកវិទ្យាទិន្នន័យ</h2>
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
                <td><code>JdbcClient</code> / <code>JdbcTemplate</code></td>
                <td><code>spring-boot-starter-jdbc</code></td>
                <td>អ្នកចង់សរសេរ SQL ដោយខ្លួនឯង៖ របាយការណ៍ ការងារច្រើនជួរ ឬ schema តូច។</td>
              </tr>
              <tr>
                <td>JPA ជាមួយ Hibernate និង Spring Data JPA</td>
                <td><code>spring-boot-starter-data-jpa</code></td>
                <td>អ្នកមាន object model ស្មុគស្មាញ ហើយភាគច្រើនផ្ទុក ផ្លាស់ប្តូរ និងរក្សាទុក objects ទាំងមូល។ នេះជាជម្រើសទូទៅ។</td>
              </tr>
              <tr>
                <td>Spring Data JDBC</td>
                <td><code>spring-boot-starter-data-jdbc</code></td>
                <td>អ្នកចង់បាន repositories ដោយគ្មាន lazy loading, persistence context ឬ dirty checking។</td>
              </tr>
              <tr>
                <td>jOOQ</td>
                <td><code>spring-boot-starter-jooq</code></td>
                <td>អ្នកសរសេរ SQL ស្មុគស្មាញ ហើយចង់ឱ្យ compiler ពិនិត្យវាធៀបនឹង schema របស់អ្នក។</td>
              </tr>
              <tr>
                <td>R2DBC</td>
                <td><code>spring-boot-starter-data-r2dbc</code></td>
                <td>Application ទាំងមូលរបស់អ្នកជា reactive លើ WebFlux។ កុំប្រើវាក្នុង application Spring MVC។</td>
              </tr>
              <tr>
                <td>Redis, MongoDB, Elasticsearch, Cassandra, Neo4j</td>
                <td>មើលផ្នែកទី 16</td>
                <td>ទិន្នន័យ ឬរបៀបចូលប្រើមិនសមនឹង tables។</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          អ្នកអាចប្រើបញ្ចូលគ្នាបាន។ <code>JdbcClient</code> និង JPA ប្រើ{' '}
          <code>DataSource</code> តែមួយ និង transaction តែមួយ ដូច្នេះ application JPA
          អាចប្រើ SQL សម្រាប់របាយការណ៍មួយបាន ដោយមិនចាំបាច់រៀបចំអ្វីបន្ថែម។
        </p>

        <h2>2. ការកំណត់ DataSource</h2>
        <p>
          <code>DataSource</code> គឺជា object ស្តង់ដារ Java ដែលផ្តល់ connections ទៅ database។
          បន្ថែម starter មួយ និង JDBC driver មួយ៖
        </p>
        <pre>
          <code>{POM_JPA}</code>
        </pre>
        <p>បន្ទាប់មកផ្តល់ព័ត៌មាន connection៖</p>
        <pre>
          <code>{DATASOURCE_PROPS}</code>
        </pre>
        <p>
          Boot រក driver class ពី URL ដោយខ្លួនឯង ដូច្នេះ{' '}
          <code>spring.datasource.driver-class-name</code> កម្រត្រូវការណាស់។ អាន password
          ពីអថេរ environment ដូចខាងលើ ហើយកុំដាក់តម្លៃពិតក្នុងឯកសារ។ មើល{' '}
          <Link to="/docs/spring-boot-configuration">ការកំណត់រចនាសម្ព័ន្ធ និង Profiles</Link>{' '}
          អំពីរបៀបដែល placeholders និង secrets ដំណើរការ។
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
                <td><code>spring.datasource.url</code></td>
                <td>គ្មាន</td>
                <td>JDBC URL។ បើគ្មានវា ហើយមាន embedded database នៅលើ classpath, Boot នឹងចាប់ផ្តើម database នោះ។</td>
              </tr>
              <tr>
                <td><code>spring.datasource.username</code>, <code>spring.datasource.password</code></td>
                <td>គ្មាន</td>
                <td>ព័ត៌មានផ្ទៀងផ្ទាត់អត្តសញ្ញាណ។</td>
              </tr>
              <tr>
                <td><code>spring.datasource.type</code></td>
                <td>រកឃើញដោយស្វ័យប្រវត្តិ</td>
                <td>បង្ខំឱ្យប្រើ pool ជាក់លាក់មួយ។</td>
              </tr>
              <tr>
                <td><code>spring.datasource.jndi-name</code></td>
                <td>គ្មាន</td>
                <td>រក <code>DataSource</code> ក្នុង JNDI ពេល application server ជាម្ចាស់វា។ ជំនួស URL និងព័ត៌មានផ្ទៀងផ្ទាត់។</td>
              </tr>
              <tr>
                <td><code>spring.datasource.generate-unique-name</code></td>
                <td><code>true</code></td>
                <td>ផ្តល់ឈ្មោះចៃដន្យដល់ embedded database នីមួយៗ ដូច្នេះ test contexts មិនប្រើរួមគ្នាទេ។</td>
              </tr>
              <tr>
                <td><code>spring.datasource.embedded-database-connection</code></td>
                <td>រកឃើញដោយស្វ័យប្រវត្តិ</td>
                <td>ជ្រើស embedded database ពេលមានច្រើន។ <code>none</code> បិទ auto-configuration របស់ embedded database។</td>
              </tr>
              <tr>
                <td><code>spring.datasource.connection-fetch</code></td>
                <td><code>eager</code></td>
                <td><code>lazy</code> រុំ pool ក្នុង <code>LazyConnectionDataSourceProxy</code> ដែលយក connection តែពេល statement ដំបូងដំណើរការ។</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          បើអ្នកកំណត់ bean <code>DataSource</code> ផ្ទាល់ខ្លួន auto-configuration ដកខ្លួនចេញទាំងស្រុង ហើយ
          properties <code>spring.datasource.*</code>{' '}
          លែងអនុវត្ត លុះត្រាតែអ្នក bind ពួកវាដោយខ្លួនឯង។
        </p>

        <h3>Embedded databases</h3>
        <p>
          ដាក់ H2, HSQLDB ឬ Derby (deprecated) នៅលើ classpath ដោយគ្មាន URL ហើយ Boot
          នឹងចាប់ផ្តើមវាក្នុង memory។ គំរូនេះប្រើ H2។ អ្វីៗទាំងអស់បាត់ពេល application ឈប់
          ដែលសមនឹង tests និងការសាកល្បងដំបូង។ H2 មិនមែនជា PostgreSQL ទេ៖ SQL dialect, types
          និងការប្រើអក្សរធំតូចក្នុងឈ្មោះ សុទ្ធតែខុសគ្នា ដូច្នេះ query ដែលជាប់លើ H2
          នៅតែអាចបរាជ័យក្នុង production។ តេស្ត migrations និង native queries លើ database ពិតរបស់អ្នក
          ដូចបង្ហាញក្នុងផ្នែកទី 10។
        </p>

        <h3>HikariCP ដែលជា connection pool</h3>
        <p>
          ការបើក database connection យឺត ដូច្នេះ pool រក្សា connections មួយចំនួនឱ្យបើកជានិច្ច ហើយឱ្យខ្ចី។
          Boot ជ្រើស HikariCP ពេលវាមាន ហើយទាំង{' '}
          <code>spring-boot-starter-jdbc</code> និង{' '}
          <code>spring-boot-starter-data-jpa</code> នាំវាមកជាមួយ។ បើគ្មានវា Boot
          សាកល្បង pool របស់ Tomcat បន្ទាប់មក Commons DBCP2 រួច Oracle UCP។
          ការកំណត់នៅក្រោម <code>spring.datasource.hikari.*</code>។ តម្លៃលំនាំដើមទាំងនេះ
          ត្រូវបានអានពី pool ដែលកំពុងដំណើរការ៖
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Property</th>
                <th>លំនាំដើមពិត</th>
                <th>អ្វីដែលវាគ្រប់គ្រង</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>maximum-pool-size</code></td>
                <td>10</td>
                <td>ចំនួន connections អតិបរមាដែល pool រក្សា ទាំងកំពុងប្រើ និងទំនេរ។</td>
              </tr>
              <tr>
                <td><code>minimum-idle</code></td>
                <td>10 (ស្មើនឹងអតិបរមា)</td>
                <td>Connections ទំនេរដែលរក្សាទុកឱ្យរួចរាល់។ ការទុកឱ្យស្មើនឹងអតិបរមា ផ្តល់ pool ទំហំថេរ ដែលអ្នកបង្កើត HikariCP ណែនាំ។</td>
              </tr>
              <tr>
                <td><code>connection-timeout</code></td>
                <td>30000 ms</td>
                <td>រយៈពេលដែល thread រង់ចាំ connection ទំនេរ មុនពេលមាន exception។</td>
              </tr>
              <tr>
                <td><code>idle-timeout</code></td>
                <td>600000 ms</td>
                <td>រយៈពេលដែល connection ទំនេរបន្ថែមអាចនៅបាន មុនត្រូវបិទ។</td>
              </tr>
              <tr>
                <td><code>max-lifetime</code></td>
                <td>1800000 ms</td>
                <td>អាយុអតិបរមារបស់ connection។ រក្សាឱ្យខ្លីជាងដែនកំណត់ណាមួយរបស់ database ឬបណ្តាញ។</td>
              </tr>
              <tr>
                <td><code>keepalive-time</code></td>
                <td>120000 ms</td>
                <td>ភាពញឹកញាប់នៃការតេស្ត connections ទំនេរ ដើម្បីកុំឱ្យ firewall ផ្តាច់វា។</td>
              </tr>
              <tr>
                <td><code>validation-timeout</code></td>
                <td>5000 ms</td>
                <td>ដែនកំណត់លើការពិនិត្យថា connection នៅដំណើរការ។</td>
              </tr>
              <tr>
                <td><code>leak-detection-threshold</code></td>
                <td>0 (បិទ)</td>
                <td>កត់ត្រា warning ពេល connection ត្រូវបានកាន់យូរជាងនេះ។</td>
              </tr>
              <tr>
                <td><code>initialization-fail-timeout</code></td>
                <td>1 ms</td>
                <td>Pool បរាជ័យភ្លាមៗពេល startup បើមិនអាចភ្ជាប់បាន។</td>
              </tr>
              <tr>
                <td><code>auto-commit</code></td>
                <td><code>true</code></td>
                <td>ស្ថានភាព auto-commit លំនាំដើមរបស់ connections ក្នុង pool។</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>ការកំណត់សម្រាប់សេវា production តូចមួយ៖</p>
        <pre>
          <code>{HIKARI_PROPS}</code>
        </pre>
        <p>
          កំណត់ទំហំ pool ពីដែនកំណត់ connections របស់ database ចែកនឹងចំនួន instances របស់ application។
          Pool ធំជាងមិនមែនលឿនជាងដោយស្វ័យប្រវត្តិទេ៖ connections បន្ថែមប្រកួតប្រជែងគ្នាលើ CPU
          និង disk តែមួយរបស់ database។ ការរង់ចាំលំនាំដើម 30 វិនាទី វែងពេកសម្រាប់ web request ដូច្នេះ{' '}
          <code>connection-timeout</code> ខ្លីធ្វើឱ្យឃើញការផ្ទុកលើសឆាប់ជាង។ កុំកំណត់ pool ទំហំ 1
          ជាមួយ Flyway លើ <code>DataSource</code> តែមួយ៖ Flyway ត្រូវការ connection ទីពីរ ហើយ startup
          បានបរាជ័យនៅទីនេះ ជាមួយកំហុស pool អស់ connection ដែលបង្ហាញក្នុង Troubleshooting។
        </p>
        <p>
          ពេលមាន Actuator នៅលើ classpath, pool បញ្ចេញ metrics ហើយ database បង្ហាញក្នុង
          response របស់ health ពេលបើកបង្ហាញ details៖
        </p>
        <pre>
          <code>{HIKARI_METRIC}</code>
        </pre>
        <pre>
          <code>{HEALTH_DB}</code>
        </pre>
        <p>
          Metrics មានប្រយោជន៍របស់ pool គឺ <code>hikaricp.connections.active</code>,{' '}
          <code>hikaricp.connections.pending</code> និង{' '}
          <code>hikaricp.connections.timeout</code>។ ចំនួន pending កើនឡើងមានន័យថា requests
          កំពុងតម្រង់ជួររង់ចាំ connections។ មើល{' '}
          <Link to="/docs/spring-boot-production">Production</Link>។
        </p>

        <h3>H2 console</h3>
        <p>
          ក្នុង Boot 4 console មាន module ផ្ទាល់ខ្លួន{' '}
          <code>spring-boot-h2console</code> ដែលគំរូមានរួចហើយ។ វាត្រូវបាន auto-configure
          ក្នុង application servlet ពេលមាន module នោះ ហើយ DevTools សកម្ម ឬបានកំណត់{' '}
          <code>spring.h2.console.enabled=true</code>។
          Startup កត់ត្រាអាសយដ្ឋាន ហើយដោយសារឈ្មោះ database ចៃដន្យតាមលំនាំដើម
          វាក៏កត់ត្រា JDBC URL ដែលអ្នកត្រូវការដើម្បី login ផងដែរ៖
        </p>
        <pre>
          <code>{H2_LOG}</code>
        </pre>
        <p>
          បើក <code>/h2-console</code> បិទភ្ជាប់ URL នោះ ហើយប្រើ user{' '}
          <code>SA</code> ជាមួយ password ទទេ។ ប្តូរ path ដោយ{' '}
          <code>spring.h2.console.path</code>។ Console គ្មានការការពារ CSRF ហើយប្រើ frames
          ដូច្នេះមិនត្រូវបើកវាក្នុង production ឡើយ។ ពេលមាន Spring Security នៅលើ classpath
          វាត្រូវការ filter chain ផ្ទាល់ខ្លួន ដែលបង្កើតដោយ{' '}
          <code>PathRequest.toH2Console()</code>; មើល{' '}
          <Link to="/docs/spring-boot-security">សុវត្ថិភាព</Link>។
        </p>

        <h2>3. SQL ជាមួយ JdbcClient និង JdbcTemplate</h2>
        <p>
          <code>JdbcClient</code> ជា fluent API ទំនើប និងជាអ្វីដែលគួរប្រើក្នុងកូដថ្មី។ វាទទួល parameters
          តាមឈ្មោះ (<code>:id</code>) ឬតាមទីតាំង (<code>?</code>) ហើយ map rows
          ទៅ record ដោយផ្គូផ្គងឈ្មោះ columns ទៅនឹងឈ្មោះ components៖
        </p>
        <pre>
          <code>{BOOK_ROW}</code>
        </pre>
        <pre>
          <code>{BOOK_QUERIES}</code>
        </pre>
        <p>
          <code>.optional()</code> ត្រឡប់ <code>Optional</code> ទទេពេលគ្មាន rows,{' '}
          <code>.single()</code> បោះ exception បើមិនមានមួយ row ពិតប្រាកដ ហើយ{' '}
          <code>.list()</code> ត្រឡប់ទាំងអស់។ ត្រូវបញ្ជូនតម្លៃជា parameters ជានិច្ច៖
          ការបង្កើត SQL ដោយភ្ជាប់ strings បើកផ្លូវឱ្យ SQL injection។
        </p>
        <p>
          <code>JdbcTemplate</code> ជា API ចាស់ ដែលត្រូវបាន auto-configure ផងដែរ ជាមួយ{' '}
          <code>NamedParameterJdbcTemplate</code>។ ប្រើវាកន្លែងដែល{' '}
          <code>JdbcClient</code> គ្មានសមមូល ជាពិសេស batch updates៖
        </p>
        <pre>
          <code>{BOOK_BATCH}</code>
        </pre>
        <p>
          Properties <code>spring.jdbc.template.*</code> អនុវត្តចំពោះ API ទាំងពីរ៖{' '}
          <code>query-timeout</code> (ជា <code>Duration</code>),{' '}
          <code>fetch-size</code> និង <code>max-rows</code>។ ទាំងពីរគ្មានដែនកំណត់តាមលំនាំដើម
          ដូច្នេះត្រូវកំណត់ query timeout លើអ្វីដែលអ្នកប្រើប្រាស់រង់ចាំ។
        </p>
        <p>
          Spring បកប្រែកំហុសរបស់ driver ទៅជា hierarchy unchecked ផ្ទាល់ខ្លួន ដែលដូចគ្នាគ្រប់ database។
          នៅទីនេះ column ខុសបានបង្កើត{' '}
          <code>BadSqlGrammarException</code> ហើយការរំលោភ <code>NOT NULL</code> បានបង្កើត{' '}
          <code>DataIntegrityViolationException</code>។ ចាប់ types ទាំងនោះ មិនមែន{' '}
          <code>SQLException</code> ទេ។
        </p>

        <h2>4. ការ map entities ជាមួយ JPA</h2>
        <p>
          JPA (Jakarta Persistence) ជា API ស្តង់ដារសម្រាប់ map objects ទៅ tables ហើយ Hibernate
          ជាការអនុវត្តដែល Boot ប្រើ។{' '}
          <strong>Entity</strong> គឺជា class ដែល map ទៅ table មួយ។ នៅទីនេះ{' '}
          <code>Book</code> របស់គំរូទទួលបានកាលបរិច្ឆេទបោះពុម្ព version និងបញ្ជី reviews៖
        </p>
        <pre>
          <code>{BOOK_ENTITY}</code>
        </pre>
        <pre>
          <code>{REVIEW_ENTITY}</code>
        </pre>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Annotation</th>
                <th>អត្ថន័យ</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>@Entity</code></td>
                <td>Map class ទៅ table។ ត្រូវការ constructor គ្មាន argument ដែលអាចជា <code>protected</code>។</td>
              </tr>
              <tr>
                <td><code>@Id</code>, <code>@GeneratedValue</code></td>
                <td>Primary key និងរបៀបបង្កើតវា។ <code>IDENTITY</code> ឱ្យ database កំណត់វាពេល insert។</td>
              </tr>
              <tr>
                <td><code>@Column</code></td>
                <td>ព័ត៌មាន column ដូចជា <code>nullable</code> និង <code>length</code>។ ការបង្កើត schema អានទាំងនេះ; វាមិនពិនិត្យតម្លៃរបស់អ្នកដូច Bean Validation ទេ។</td>
              </tr>
              <tr>
                <td><code>@ManyToOne</code>, <code>@OneToMany</code></td>
                <td>ទំនាក់ទំនង។ <code>mappedBy</code> សម្គាល់ផ្នែកដែលមិនមែនជាម្ចាស់ foreign key។</td>
              </tr>
              <tr>
                <td><code>@Version</code></td>
                <td>បើក optimistic locking; មើលផ្នែកទី 7។</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          Fetch types លំនាំដើមជាអន្ទាក់ទូទៅ។ <code>@OneToMany</code> និង{' '}
          <code>@ManyToMany</code> ជា lazy ប៉ុន្តែ <code>@ManyToOne</code> និង{' '}
          <code>@OneToOne</code> ជា eager ដែលបន្ថែម joins និង queries ដែលអ្នកមិនបានស្នើ។
          សម្គាល់ <code>@ManyToOne</code> គ្រប់កន្លែងជា{' '}
          <code>FetchType.LAZY</code> ហើយ fetch ឱ្យច្បាស់នៅកន្លែងដែលត្រូវការទិន្នន័យ។
        </p>
        <p>
          កុំត្រឡប់ entities ពី controller។ JSON serialization នឹងដើរតាម getter គ្រប់មួយ
          រួមទាំងទំនាក់ទំនង lazy ហើយរចនាសម្ព័ន្ធ table របស់អ្នកក្លាយជា API សាធារណៈ។
          ផ្នែកទី 8 បង្ហាញអ្វីដែលខុស និងវិធីជួសជុល។
        </p>

        <h3>ការរក entities៖ @EntityScan</h3>
        <p>
          Boot scan រក classes <code>@Entity</code>, <code>@Embeddable</code> និង{' '}
          <code>@MappedSuperclass</code> ក្នុង package របស់ main class និងខាងក្រោម
          ដូច្នេះមិនត្រូវការ <code>persistence.xml</code> ទេ។ បើ entities ឬ repositories
          នៅក្រៅមែកធាងនោះ ត្រូវចង្អុលទៅពួកវាឱ្យច្បាស់។ សូមកត់សម្គាល់ package របស់ Boot 4 សម្រាប់{' '}
          <code>@EntityScan</code>៖
        </p>
        <pre>
          <code>{ENTITY_SCAN}</code>
        </pre>

        <h3>Naming strategy</h3>
        <p>
          Physical naming strategy លំនាំដើមរបស់ Boot បំប្លែង camelCase ទៅជា snake_case
          និងប្តូរឈ្មោះទៅអក្សរតូច ដូច្នេះ <code>publishedOn</code> map ទៅ{' '}
          <code>published_on</code> ហើយ entity <code>TelephoneNumber</code> ទៅ{' '}
          <code>telephone_number</code>។ អ្នកអាចមើលឃើញវាក្នុង SQL ដែលបង្កើតឡើងក្នុងផ្នែកបន្ទាប់។
          ដើម្បីប្រើឈ្មោះតាមដែលសរសេរក្នុងកូដ Java ត្រូវកំណត់ standard strategy។
          ការធ្វើដូច្នោះបានធ្វើឱ្យ column ចេញជា{' '}
          <code>PUBLISHEDON</code> លើ H2 ដែលប្តូរឈ្មោះគ្មាន quote ទៅអក្សរធំ៖
        </p>
        <pre>
          <code>{NAMING_PROPS}</code>
        </pre>

        <h3>ការមើល SQL</h3>
        <p>
          Hibernate សរសេរ SQL ឱ្យអ្នក ដូច្នេះត្រូវអានអ្វីដែលវាសរសេរ។ ប្រើ loggers ជំនួស{' '}
          <code>spring.jpa.show-sql=true</code> ដែលបោះពុម្ពទៅ standard output
          ហើយរំលងការរៀបចំ logging របស់អ្នក។ សូមកត់សម្គាល់ category របស់ Hibernate 7
          សម្រាប់តម្លៃ parameter៖
        </p>
        <pre>
          <code>{SQL_LOG_PROPS}</code>
        </pre>
        <pre>
          <code>{SQL_LOG_OUTPUT}</code>
        </pre>
        <p>
          ការកំណត់ Hibernate ផ្សេងទៀតឆ្លងកាត់ <code>spring.jpa.properties.*</code>{' '}
          ដោយដក prefix ចេញ។ ឈ្មោះទាំងនេះមិនមាន relaxed binding ទេ៖ ត្រូវតែត្រូវនឹងរបស់
          Hibernate ពិតប្រាកដ ដូចជា{' '}
          <code>spring.jpa.properties.hibernate.jdbc.batch_size</code>។ Hibernate
          រក dialect ដោយខ្លួនឯង ដូច្នេះទុក{' '}
          <code>spring.jpa.database-platform</code> ចោលកុំកំណត់។
        </p>

        <h2>5. Spring Data repositories</h2>
        <p>
          អ្នកប្រកាស interface មួយ ហើយ Spring Data បង្កើតការអនុវត្តនៅពេល startup។{' '}
          <code>JpaRepository</code> នាំមកនូវ <code>save</code>,{' '}
          <code>findById</code>, <code>findAll</code>, <code>deleteById</code>,{' '}
          <code>count</code> និង paging។ Boot រក repositories ក្នុង packages
          ដូចគ្នានឹងដែលវា scan រក entities។
        </p>
        <pre>
          <code>{BOOK_REPOSITORY}</code>
        </pre>
        <p>ការដំណើរការទាំងនេះលើសៀវភៅបួនក្បាល បានបោះពុម្ព៖</p>
        <pre>
          <code>{QUERY_RESULTS}</code>
        </pre>

        <h3>Derived queries</h3>
        <p>
          Spring Data វិភាគឈ្មោះ method។ ផ្នែកមុន <code>By</code>{' '}
          ជ្រើសប្រតិបត្តិការ ហើយផ្នែកដែលនៅសល់ជា properties ដែលភ្ជាប់ដោយពាក្យគន្លឹះ។
          Property ដែលសរសេរខុសបរាជ័យពេល startup មិនមែនពេលដំណើរការ ដែលជាហេតុផលចម្បងក្នុងការប្រើវាសម្រាប់
          queries សាមញ្ញ។ ពេលឈ្មោះលែងងាយអាន ប្តូរទៅ <code>@Query</code>។
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>ពាក្យគន្លឹះ</th>
                <th>ឧទាហរណ៍</th>
                <th>បង្កើតបាន</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>And</code>, <code>Or</code></td>
                <td><code>existsByTitleAndAuthor</code></td>
                <td><code>where title = ? and author = ?</code></td>
              </tr>
              <tr>
                <td><code>Between</code></td>
                <td><code>findByPublishedOnBetween</code></td>
                <td><code>published_on between ? and ?</code></td>
              </tr>
              <tr>
                <td><code>Containing</code></td>
                <td><code>findByTitleContaining</code></td>
                <td><code>title like %?%</code> ដោយបន្ថែម wildcards ឱ្យអ្នក</td>
              </tr>
              <tr>
                <td><code>IgnoreCase</code></td>
                <td><code>findByAuthorIgnoreCase</code></td>
                <td>ការប្រៀបធៀបដោយមិនគិតអក្សរធំតូច</td>
              </tr>
              <tr>
                <td><code>OrderBy</code></td>
                <td><code>...OrderByTitleAsc</code></td>
                <td>លំដាប់តម្រៀបថេរ</td>
              </tr>
              <tr>
                <td><code>First</code>, <code>Top</code></td>
                <td><code>findFirstByAuthorOrderByPublishedOnDesc</code></td>
                <td>ដែនកំណត់ចំនួន rows</td>
              </tr>
              <tr>
                <td><code>countBy</code>, <code>existsBy</code>, <code>deleteBy</code></td>
                <td><code>countByAuthor</code></td>
                <td>ចំនួនរាប់ boolean ឬការលុប</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h3>@Query, projections និង bulk updates</h3>
        <p>
          <code>@Query</code> ទទួល JPQL តាមលំនាំដើម ដែលប្រើឈ្មោះ entities និង fields។{' '}
          <code>nativeQuery = true</code> ទទួល SQL ពិត ដោយប្រើឈ្មោះ columns ពិត
          ហើយចង method នោះនឹង database របស់អ្នក។ Named parameters ដូចជា{' '}
          <code>:text</code> bind តាមឈ្មោះ parameter របស់ method ដោយមិនត្រូវការ{' '}
          <code>@Param</code> ពីព្រោះ Maven parent និង Gradle plugin របស់ Boot
          compile ជាមួយ <code>-parameters</code>។
        </p>
        <p>
          ពេលអ្នកគ្រាន់តែអាន ជៀសវាងការផ្ទុក entities ទាំងមូល។ Constructor expression
          ត្រឡប់ records (<code>ratings()</code> ខាងលើ) ហើយ interface
          projection ជ្រើសតែ columns ដែល getters របស់វាដាក់ឈ្មោះ (<code>findTitlesByAuthor</code>)។
          លទ្ធផលទាំងពីរមិនត្រូវបាន Hibernate គ្រប់គ្រង ដូច្នេះចំណាយតិចជាង ហើយមិនអាចបង្ក lazy loading បានទេ។
        </p>
        <p>
          <code>deleteBy...</code> និង queries <code>@Modifying</code> ត្រូវការ transaction
          ដែល repository មិនចាប់ផ្តើមឱ្យអ្នកទេ។ បើគ្មានវា ពួកវាបរាជ័យដូចនេះ៖
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>ការហៅដោយគ្មាន transaction</th>
                <th>កំហុសពិត</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>books.deleteByAuthor(...)</code></td>
                <td><code>InvalidDataAccessApiUsageException</code>: No EntityManager with actual transaction available for current thread - cannot reliably process &apos;remove&apos; call</td>
              </tr>
              <tr>
                <td><code>books.renameAuthor(...)</code></td>
                <td><code>InvalidDataAccessApiUsageException</code>: No active transaction for update or delete query</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          ហៅពួកវាពី service method ដែលមាន <code>@Transactional</code>។ Bulk updates
          ទៅ database ដោយផ្ទាល់ ហើយរំលង entities ដែលបានផ្ទុករួចក្នុង session
          ដែលជាមូលហេតុដែល <code>renameAuthor</code> កំណត់{' '}
          <code>clearAutomatically = true</code>។
        </p>

        <h2>6. Paging និង sorting</h2>
        <p>
          កុំត្រឡប់បញ្ជីគ្មានដែនកំណត់ពី table ដែលអាចធំឡើង។ បញ្ជូន{' '}
          <code>Pageable</code> ដែលបង្កើតដោយ{' '}
          <code>{'PageRequest.of(0, 2, Sort.by("title"))'}</code> ឬ bind ពី request៖
        </p>
        <pre>
          <code>{PAGE_CONTROLLER}</code>
        </pre>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>ប្រភេទត្រឡប់</th>
                <th>SQL statements នៅទីនេះ</th>
                <th>ប្រើវាពេល</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>Page</code></td>
                <td>2៖ rows និងការរាប់</td>
                <td>Client ត្រូវការចំនួនទំព័រសរុប។</td>
              </tr>
              <tr>
                <td><code>Slice</code></td>
                <td>1៖ <code>hasNext</code> បានមកដោយគ្មាន count query</td>
                <td>អេក្រង់ &ldquo;ផ្ទុកបន្ថែម&rdquo; និង tables ដែលការរាប់យឺត។</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>ការត្រឡប់ <code>Page</code> ពី controller ផ្តល់លទ្ធផលនេះតាមលំនាំដើម៖</p>
        <pre>
          <code>{PAGE_DIRECT}</code>
        </pre>
        <p>ហើយកត់ត្រា warning ថារចនាសម្ព័ន្ធនេះមិនមានការធានា៖</p>
        <pre>
          <code>{PAGE_WARNING}</code>
        </pre>
        <p>
          ប្តូរទៅទម្រង់ស្ថិរភាព ហើយបន្ថយទំព័រធំបំផុតដែល client អាចស្នើ ដែលលំនាំដើមគឺ 2000៖
        </p>
        <pre>
          <code>{PAGE_VIA_DTO_PROPS}</code>
        </pre>
        <pre>
          <code>{PAGE_VIA_DTO}</code>
        </pre>
        <p>
          Offset paging យឺតជាងចំពោះទំព័រជ្រៅ ព្រោះ database នៅតែដើរកាត់ rows ដែលរំលង។
          តម្រៀបតាមអ្វីដែលមិនស្ទួនផងដែរ បើមិនដូច្នោះទេ rows អាចស្ទួនរវាងទំព័រ។
        </p>

        <h2>7. Transactions</h2>
        <p>
          Transaction ដាក់ statements ជាក្រុម ដើម្បីឱ្យទាំងអស់ commit ឬទាំងអស់ roll back។
          Boot auto-configure transaction manager ហើយអ្នកបន្ថែម{' '}
          <code>@Transactional</code> លើ service methods។ មិនត្រូវការ{' '}
          <code>@EnableTransactionManagement</code> ទេ។ Spring រុំ bean
          ក្នុង <strong>proxy</strong> ដែលជា object ចាប់ផ្តើម transaction ហៅ method របស់អ្នក
          រួច commit ឬ roll back។ ការរចនានេះពន្យល់គ្រប់ច្បាប់ខាងក្រោម។
        </p>
        <pre>
          <code>{TX_SERVICE}</code>
        </pre>
        <pre>
          <code>{AUDIT_LOG}</code>
        </pre>
        <p>តេស្តមួយបានហៅ method នីមួយៗ ហើយបោះពុម្ពលទ្ធផល៖</p>
        <pre>
          <code>{TX_RESULTS}</code>
        </pre>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>ច្បាប់</th>
                <th>អ្វីដែលការដំណើរការបង្ហាញ</th>
                <th>អ្វីដែលត្រូវធ្វើ</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Unchecked exceptions ធ្វើ rollback; checked exceptions មិនធ្វើទេ</td>
                <td>ក្នុងចំណោមសៀវភៅដែលបានបន្ថែមមុនការបរាជ័យនីមួយៗ មានតែ <code>checked</code> ដែលនៅក្នុង table។</td>
                <td>ប្រើ <code>rollbackFor = Exception.class</code> កន្លែងដែល checked exception គួរលុបចោលការងារ។</td>
              </tr>
              <tr>
                <td>Self-invocation រំលង proxy</td>
                <td>ការហៅផ្ទាល់នៅក្នុង transaction; ការហៅតាម <code>this</code> មិននៅទេ។</td>
                <td>ផ្លាស់ transactional method ទៅ bean ផ្សេង ហើយហៅវាពីទីនោះ។</td>
              </tr>
              <tr>
                <td>មានតែការហៅតាម proxy ទេដែលរាប់</td>
                <td>Method package-private ដំណើរការលើ class-based proxy។ Method private អាចទៅដល់បានតែតាម self-invocation។</td>
                <td>រក្សា transactional methods មិនឱ្យជា private ហើយហៅពួកវាពី beans ផ្សេង។</td>
              </tr>
              <tr>
                <td>Managed entities រក្សាទុកខ្លួនឯង</td>
                <td><code>rename</code> បានផ្លាស់ប្តូរ row ដោយមិនហៅ <code>save()</code>។</td>
                <td>កុំផ្លាស់ប្តូរ entity ដែលបានផ្ទុក លុះត្រាតែអ្នកចង់រក្សាការផ្លាស់ប្តូរនោះ។</td>
              </tr>
              <tr>
                <td><code>readOnly</code> បញ្ឈប់ Hibernate មិនឱ្យ flush</td>
                <td>ការផ្លាស់ប្តូរក្នុង read-only method មិនត្រូវបានសរសេរ ដោយគ្មានការជូនដំណឹង។</td>
                <td>ប្រើ <code>readOnly = true</code> សម្រាប់ methods អាន៖ វាក៏សន្សំការងារ dirty checking ផងដែរ។</td>
              </tr>
              <tr>
                <td><code>REQUIRES_NEW</code> ឯករាជ្យ</td>
                <td>Audit row នៅរស់ក្រោយ rollback របស់អ្នកហៅ។</td>
                <td>ប្រើឱ្យកម្រ។ វាយក connection ទីពីរខណៈកំពុងកាន់ទីមួយ ដូច្នេះអាចធ្វើឱ្យ pool តូចអស់។</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          <code>readOnly</code> ក៏ទៅដល់ database ដែរ។ លើ PostgreSQL ការ update ដោយ
          SQL ធម្មតាក្នុង read-only transaction ត្រូវបានបដិសេធ៖
        </p>
        <pre>
          <code>{READONLY_PG}</code>
        </pre>
        <p>
          រក្សា transactions ឱ្យខ្លី ហើយកុំហៅ HTTP ពីចម្ងាយនៅខាងក្នុង៖
          connection នៅតែត្រូវបានយកចេញពី pool ពេញមួយរយៈពេលនោះ។ ដាក់{' '}
          <code>@Transactional</code> លើស្រទាប់ service ដែលប្រតិបត្តិការអាជីវកម្មមួយ
          ជាឯកតាការងារមួយ។ តេស្តដែលមាន{' '}
          <code>@Transactional</code> មានឥរិយាបថខុសគ្នា ព្រោះវា roll back នៅចុងបញ្ចប់;
          មើល <Link to="/docs/spring-boot-testing">ការធ្វើតេស្ត</Link>។
        </p>
        <p>
          Properties ពីរអនុវត្តគ្រប់កន្លែង៖ <code>spring.transaction.default-timeout</code>{' '}
          កំណត់ដែនកំណត់ពេលលំនាំដើម ហើយ{' '}
          <code>spring.transaction.rollback-on-commit-failure</code> គ្រប់គ្រង rollback
          ពេល commit ខ្លួនឯងបរាជ័យ។
        </p>

        <h3>Optimistic locking</h3>
        <p>
          <code>@Version</code> ការពារអ្នកប្រើម្នាក់ពីការសរសេរជាន់លើម្នាក់ទៀតដោយស្ងាត់។
          Update នីមួយៗពិនិត្យ version ដែលវាបានអាន ហើយបង្កើនវា ហើយ update ដែលហួសសម័យ
          មិនផ្លាស់ប្តូរ row ណាទេ។ ការរក្សាទុកច្បាប់ចម្លងហួសសម័យទីពីរនៃសៀវភៅដដែល បានបរាជ័យដោយ៖
        </p>
        <pre>
          <code>{OPTIMISTIC_ERROR}</code>
        </pre>
        <p>
          ចាប់វានៅគែម ហើយត្រឡប់ 409 Conflict ឬផ្ទុកឡើងវិញ ហើយសាកម្តងទៀតពេលប្រតិបត្តិការនោះអាចធ្វើឡើងវិញដោយសុវត្ថិភាព។
        </p>

        <h2>8. Lazy loading, open-in-view និង N+1</h2>
        <p>
          ទំនាក់ទំនង lazy គឺជាអ្នកកាន់កន្លែងដែលដំណើរការ query ពេលប្រើលើកដំបូង
          ហើយនោះត្រូវការ session Hibernate ដែលបើក។ បញ្ហាពិតបីកើតឡើងពីនេះ។
        </p>
        <h3>500 ស្ងាត់</h3>
        <p>
          ពេលបន្ថែម <code>reviews</code> ទៅ <code>Book</code> និង{' '}
          <code>spring.jpa.open-in-view=false</code> ដូចក្នុងគំរូ{' '}
          <code>GET /books</code> ដែលមិនបានផ្លាស់ប្តូរ ឈប់ដំណើរការ ព្រោះ Jackson អានបញ្ជី lazy
          បន្ទាប់ពី session បានបិទ៖
        </p>
        <pre>
          <code>{LAZY_500}</code>
        </pre>
        <p>
          Log លំនាំដើមមិនបង្ហាញ stack trace និងមិននិយាយពីមូលហេតុទេ។ ការបង្កើនកម្រិត logger មួយបង្ហាញវា៖
        </p>
        <pre>
          <code>{LAZY_DEBUG_PROP}</code>
        </pre>
        <pre>
          <code>{LAZY_DEBUG_LOG}</code>
        </pre>
        <p>
          នៅក្រៅ web request កំហុសដដែលបោះដោយផ្ទាល់៖{' '}
          <code>org.hibernate.LazyInitializationException</code>: Cannot lazily
          initialize collection of role
          &apos;com.example.bookstore.Book.reviews&apos; with key &apos;10&apos; (no
          session)។
        </p>

        <h3>Open-in-view៖ ហេតុអ្វីវាមើលទៅល្អតាមលំនាំដើម</h3>
        <p>
          <code>spring.jpa.open-in-view</code> លំនាំដើមគឺ <code>true</code>។ វារក្សា session
          ឱ្យបើកពេញមួយ web request ដូច្នេះ endpoint ដដែលត្រឡប់ 200។ Boot
          ព្រមានអំពីវាពេល startup បើអ្នកមិនកំណត់វា៖
        </p>
        <pre>
          <code>{OSIV_WARNING}</code>
        </pre>
        <p>
          នោះលាក់ការចំណាយពិត ដែលបង្ហាញខាងក្រោម៖ queries ដំណើរការខណៈកំពុងសរសេរ JSON
          នៅក្រៅ transaction របស់អ្នក ហើយ request កាន់ database connection យូរជាង។
          កំណត់វាជា <code>false</code> ក្នុង applications ថ្មី ដូចគំរូធ្វើ
          ហើយផ្ទុកអ្វីដែលត្រូវការក្នុងស្រទាប់ service។
        </p>

        <h3>បញ្ហា N+1</h3>
        <p>
          ពេលបើក open-in-view សៀវភៅបីក្បាលប្រើ statements បួន៖ មួយសម្រាប់សៀវភៅ
          និងមួយទៀតក្នុងមួយក្បាលសម្រាប់ reviews របស់វា។ នោះហើយជា N+1 ហើយវាកើនតាមទិន្នន័យរបស់អ្នក៖
        </p>
        <pre>
          <code>{N_PLUS_ONE_SQL}</code>
        </pre>
        <p>
          ជួសជុលបញ្ហាទាំងពីរតាមវិធីដូចគ្នា៖ fetch ឱ្យច្បាស់នៅក្នុង transaction ហើយ map ទៅ DTO
          ដែលជា object ធម្មតាមានរូបរាងសម្រាប់ response៖
        </p>
        <pre>
          <code>{BOOK_VIEW}</code>
        </pre>
        <pre>
          <code>{FIX_SERVICE}</code>
        </pre>
        <pre>
          <code>{FIX_OUTPUT}</code>
        </pre>
        <p>Prepared statements ដែលរាប់ដោយ Hibernate statistics លើសៀវភៅបីក្បាលដែលមាន reviews៖</p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>វិធីសាស្ត្រ</th>
                <th>Statements</th>
                <th>ពេលត្រូវប្រើ</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>findAll()</code> ធម្មតា រួចអានបញ្ជីនីមួយៗ</td>
                <td>4</td>
                <td>កុំប្រើក្នុង loop ឡើយ។</td>
              </tr>
              <tr>
                <td><code>{'@EntityGraph(attributePaths = "reviews")'}</code></td>
                <td>1</td>
                <td>អេក្រង់ដែលតែងតែត្រូវការទំនាក់ទំនងនោះ។ ប្រកាសលើ repository method។</td>
              </tr>
              <tr>
                <td><code>hibernate.default_batch_fetch_size</code></td>
                <td>2</td>
                <td>លំនាំដើមសកលដែលមានសុវត្ថិភាព៖ ផ្ទុកបញ្ជី lazy សម្រាប់ parents ច្រើនដោយ query <code>in (...)</code> តែមួយ។</td>
              </tr>
            </tbody>
          </table>
        </div>
        <pre>
          <code>{BATCH_FETCH_PROP}</code>
        </pre>
        <p>
          <code>left join fetch</code> ក្នុង <code>@Query</code> ដូចក្នុង{' '}
          <code>findByIdWithReviews</code> ធ្វើដូច entity graph ពេលអ្នកកំពុងសរសេរ JPQL ស្រាប់។
        </p>
        <p>
          មគ្គុទ្ទេសក៍ចាស់ៗព្រមានថា paging ជាមួយ collection fetch ធ្វើឱ្យ Hibernate ផ្ទុក rows
          ទាំងអស់ ហើយបែងចែកទំព័រក្នុង memory ជាមួយ warning HHH90003004។ លើ Hibernate
          7.4.13 method <code>@EntityGraph</code> ដែលមាន paging មិនបានផ្តល់ warning នោះទេ
          ហើយបានកំណត់ parent rows ក្នុង subquery បន្ទាប់មកមាន count query ដាច់ដោយឡែក៖
        </p>
        <pre>
          <code>{PAGED_FETCH_SQL}</code>
        </pre>
        <p>
          ពិនិត្យ SQL ដែលបង្កើតឡើងផ្ទាល់ខ្លួនរបស់អ្នក ជាជាងទុកចិត្តការពិពណ៌នាណាមួយ
          ព្រោះផែនការនេះអាស្រ័យលើ version របស់ Hibernate។
        </p>

        <h2>9. ការបង្កើត schema</h2>
        <p>
          ប្រើតែវិធីមួយក្នុងការបង្កើត schema។ ជម្រើសមាន <code>ddl-auto</code> របស់ Hibernate,
          SQL scripts ធម្មតា ឬឧបករណ៍ migration។
        </p>
        <h3>spring.jpa.hibernate.ddl-auto</h3>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>តម្លៃ</th>
                <th>ពេល startup</th>
                <th>ការប្រើ</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>none</code></td>
                <td>មិនធ្វើអ្វីទេ។</td>
                <td>Production បើឧបករណ៍ផ្សេងជាម្ចាស់ schema។</td>
              </tr>
              <tr>
                <td><code>validate</code></td>
                <td>ប្រៀបធៀប entities ជាមួយ database ហើយបរាជ័យពេលមិនស៊ីគ្នា។ មិនផ្លាស់ប្តូរអ្វីទេ។</td>
                <td>Production ជាមួយ migrations។ ការកំណត់ដែលណែនាំ។</td>
              </tr>
              <tr>
                <td><code>update</code></td>
                <td>បន្ថែម tables និង columns ដែលខ្វះ។ មិនដែលលុប ឬប្តូរឈ្មោះ ហើយគ្មានប្រវត្តិ។</td>
                <td>ច្រើនបំផុតគឺការងារក្នុងម៉ាស៊ីនដែលអាចបោះចោលបាន។ មិនមែន production ទេ។</td>
              </tr>
              <tr>
                <td><code>create</code></td>
                <td>លុប ហើយបង្កើត tables ឡើងវិញ។</td>
                <td>Tests។ បំផ្លាញទិន្នន័យ។</td>
              </tr>
              <tr>
                <td><code>create-drop</code></td>
                <td>ដូច <code>create</code> ហើយលុបវាម្តងទៀតពេល shutdown។</td>
                <td>Tests និងការងារក្នុង memory។ បំផ្លាញទិន្នន័យ។</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          លំនាំដើមអាស្រ័យលើស្ថានភាព ហើយនេះធ្វើឱ្យអ្នកដែលប្តូរពី H2 ទៅ database ពិតជួបបញ្ហា។
          វាគឺ <code>create-drop</code> សម្រាប់តែ embedded database ដែលគ្មាន schema manager;
          បើមិនដូច្នោះទេ វាគឺ <code>none</code>។ ការដំណើរការបីដង ដោយមិនកំណត់ property នេះ បានបញ្ជាក់វា៖
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Database</th>
                <th>Flyway</th>
                <th>Tables ក្រោយ startup</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>H2</td>
                <td>បិទ</td>
                <td><code>AUDIT_ENTRY, BOOK, REVIEW</code></td>
              </tr>
              <tr>
                <td>H2</td>
                <td>បើក គ្មាន scripts ក្នុងទីតាំង</td>
                <td>មានតែ <code>flyway_schema_history</code></td>
              </tr>
              <tr>
                <td>PostgreSQL</td>
                <td>បិទ</td>
                <td>គ្មានទេ។ Query ដំបូងបានបរាជ័យដោយ <code>{'ERROR: relation "book" does not exist'}</code>។</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h3>schema.sql និង data.sql</h3>
        <p>
          Boot ដំណើរការ <code>schema.sql</code> និង <code>data.sql</code> ពី
          classpath ពេល startup បូកនឹង variants <code>{'schema-${platform}.sql'}</code>{' '}
          ដែលជ្រើសដោយ <code>spring.sql.init.platform</code>។ ប្តូរទីតាំងដោយ{' '}
          <code>spring.sql.init.schema-locations</code> និង{' '}
          <code>spring.sql.init.data-locations</code>។ Script ដែលបរាជ័យបញ្ឈប់ startup
          លុះត្រាតែកំណត់ <code>spring.sql.init.continue-on-error=true</code>។
          ឥរិយាបថពីរធ្វើឱ្យមនុស្សច្រឡំ ហើយទាំងពីរត្រូវបានបញ្ជាក់ដោយការដំណើរការ៖
        </p>
        <ul>
          <li>
            <strong>តែ embedded តាមលំនាំដើម។</strong>{' '}
            <code>spring.sql.init.mode</code> លំនាំដើមគឺ <code>embedded</code>។ លើ
            PostgreSQL script ត្រូវបានរំលងដោយគ្មានសារអ្វី ហើយគ្មាន table បង្ហាញ;
            ជាមួយ <code>spring.sql.init.mode=always</code> table{' '}
            <code>genre</code> ត្រូវបានបង្កើត។
          </li>
          <li>
            <strong>Scripts ដំណើរការមុន Hibernate។</strong> <code>data.sql</code>{' '}
            ដែល insert ទៅ table របស់ entity បានបរាជ័យពេល startup ដោយ{' '}
            <code>{'Table "BOOK" not found'}</code> ព្រោះ Hibernate មិនទាន់បង្កើតវា។ ការកំណត់{' '}
            <code>spring.jpa.defer-datasource-initialization=true</code> ដំណើរការ
            scripts នៅពេលក្រោយ។
          </li>
        </ul>
        <pre>
          <code>{SQL_INIT_PROPS}</code>
        </pre>
        <p>
          Scripts ទាំងនេះដំណើរការឡើងវិញរាល់ពេល start ហើយមិនកត់ត្រាអ្វីទេ ដូច្នេះសមនឹង demos
          និង tests មិនមែន schema production ទេ។ កុំប្រើវាជាមួយ Flyway ឬ Liquibase៖
          ឯកសារនិយាយថាការគាំទ្របន្សំនោះនឹងត្រូវដកចេញ។
        </p>

        <h2>10. Flyway migrations</h2>
        <p>
          <strong>Migration</strong> គឺជាឯកសារ SQL មាន version ដែលផ្លាស់ប្តូរ schema។
          Flyway អនុវត្តឯកសារដែល database មិនទាន់បានឃើញ តាមលំដាប់ ហើយកត់ត្រានីមួយៗក្នុង table ប្រវត្តិ។
          ដូច្នេះគ្រប់ environment ទៅដល់ schema ដូចគ្នាតាមជំហានដូចគ្នា។ Databases ក្នុង memory
          និងជាឯកសារត្រូវការតែ starter។ Databases ជា server ត្រូវការ database module បន្ថែម៖
        </p>
        <pre>
          <code>{POM_FLYWAY}</code>
        </pre>
        <pre>
          <code>{GRADLE_FLYWAY}</code>
        </pre>
        <p>
          MySQL ប្រើ <code>org.flywaydb:flyway-mysql</code>។ បើគ្មាន module PostgreSQL
          startup បានបរាជ័យដោយ{' '}
          <code>Unsupported Database: PostgreSQL 18.6</code>។
        </p>
        <h3>ការដាក់ឈ្មោះឯកសារ migration</h3>
        <p>
          ឈ្មោះគឺ <code>{'V<VERSION>__<NAME>.sql'}</code> ក្នុង{' '}
          <code>classpath:db/migration</code> ដោយមាន underscore ពីរ។ Version
          ប្រើលេខជាមួយ underscores ឬចំណុច ដូចជា <code>2_1</code> ហើយការពិពណ៌នា
          បង្ហាញក្នុង table ប្រវត្តិ។
        </p>
        <pre>
          <code>{V1_SQL}</code>
        </pre>
        <pre>
          <code>{V2_SQL}</code>
        </pre>
        <p>បន្ទាប់មកឱ្យ Hibernate ពិនិត្យលទ្ធផល ជំនួសការបង្កើតអ្វីមួយ៖</p>
        <pre>
          <code>{FLYWAY_PROPS}</code>
        </pre>
        <h3>រូបរាងនៃការដំណើរការ</h3>
        <p>
          ការ start ដំបូងលើ database PostgreSQL 18.6 ទទេ ជាមួយ migrations បី៖
        </p>
        <pre>
          <code>{FLYWAY_LOG}</code>
        </pre>
        <p>
          Rows ដែល Flyway បានកត់ត្រាក្នុង <code>flyway_schema_history</code>៖
        </p>
        <pre>
          <code>{FLYWAY_HISTORY}</code>
        </pre>
        <p>ការ start លើកទីពីរមិនផ្លាស់ប្តូរអ្វីទេ៖</p>
        <pre>
          <code>{FLYWAY_LOG_SECOND}</code>
        </pre>
        <p>
          Boot ដំណើរការ Flyway មុន Hibernate ចាប់ផ្តើម ដូច្នេះ <code>validate</code> ឃើញ
          schema ដែលបាន migrate។ ពេល database និង entities មិនស៊ីគ្នា startup
          ឈប់ជាមួយសារច្បាស់លាស់។ ការលុប column មួយ រួចការប្តូរ type របស់វា បានផ្តល់សារទាំងនេះ៖
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>ការផ្លាស់ប្តូរ</th>
                <th>កំហុសពិត</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Column ត្រូវបានលុប</td>
                <td>Schema validation: missing column [published_on] in table [book]</td>
              </tr>
              <tr>
                <td>Column ជា <code>varchar</code></td>
                <td>Schema validation: wrong column type encountered in column [published_on] in table [book]; found [varchar (Types#VARCHAR)], but expecting [date (Types#DATE)]</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h3>ច្បាប់សម្រាប់ធ្វើការជាមួយ migrations</h3>
        <ul>
          <li>
            <strong>កុំកែ migration ដែលបានដំណើរការនៅកន្លែងណាមួយ។</strong> Flyway
            រក្សា checksum សម្រាប់ឯកសារនីមួយៗ ហើយបដិសេធមិន start បើវាផ្លាស់ប្តូរ។
            បន្ថែមឯកសារថ្មីសម្រាប់ការផ្លាស់ប្តូរនីមួយៗ។
          </li>
          <li>
            <strong>Database ដែលមានស្រាប់ត្រូវការ baseline។</strong> បើ schema
            មាន tables ហើយ តែគ្មាន table ប្រវត្តិ Flyway ឈប់។ កំណត់{' '}
            <code>spring.flyway.baseline-on-migrate=true</code> និង{' '}
            <code>spring.flyway.baseline-version</code> ម្តង ដើម្បីប្រាប់វាថា
            database ស្ថិតនៅ version ណារួចហើយ។
          </li>
          <li>
            <strong>ធ្វើការផ្លាស់ប្តូរឱ្យត្រូវគ្នានឹងកូដចាស់។</strong> ក្នុងអំឡុង rolling
            deployment កូដចាស់ និងថ្មីដំណើរការជាមួយគ្នា។ បន្ថែម column ក្នុង release មួយ
            ហើយដក column ចាស់ក្នុង release ក្រោយ។
          </li>
          <li>
            <strong>Commit migrations ជាមួយកូដដែលត្រូវការវា។</strong>{' '}
            ពួកវាជាផ្នែកមួយនៃ application។
          </li>
        </ul>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Property</th>
                <th>លំនាំដើម</th>
                <th>គោលបំណង</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>spring.flyway.enabled</code></td>
                <td><code>true</code></td>
                <td>បិទ Flyway ឧទាហរណ៍ពេល job ផ្សេងដំណើរការ migrations។</td>
              </tr>
              <tr>
                <td><code>spring.flyway.locations</code></td>
                <td><code>classpath:db/migration</code></td>
                <td>កន្លែងរក scripts។ <code>{'{vendor}'}</code> ជ្រើសថតតាម database។</td>
              </tr>
              <tr>
                <td><code>spring.flyway.url</code>, <code>spring.flyway.user</code>, <code>spring.flyway.password</code></td>
                <td>ពី <code>DataSource</code></td>
                <td>Connection ដាច់ដោយឡែក ដូចជាគណនីម្ចាស់ដែលមានសិទ្ធិ DDL។</td>
              </tr>
              <tr>
                <td><code>spring.flyway.validate-on-migrate</code></td>
                <td><code>true</code></td>
                <td>ពិនិត្យ checksums មុន migrate។</td>
              </tr>
              <tr>
                <td><code>spring.flyway.out-of-order</code></td>
                <td><code>false</code></td>
                <td>អនុញ្ញាតឱ្យអនុវត្ត versions ចាស់ក្រោយ versions ថ្មី។</td>
              </tr>
              <tr>
                <td><code>spring.flyway.clean-disabled</code></td>
                <td><code>true</code></td>
                <td>រក្សា command <code>clean</code> ដែលបំផ្លាញទិន្នន័យឱ្យបិទ។ ទុកវាឱ្យបើកដូច្នេះ។</td>
              </tr>
            </tbody>
          </table>
        </div>
        <h3>ទិន្នន័យដំបូងសម្រាប់ environment មួយ</h3>
        <p>
          បន្ថែមទីតាំងទីពីរតាមរយៈ profile ដូច្នេះ data migrations ដំណើរការតែនៅទីនោះ។
          Scripts សម្រាប់តែ test អាចដាក់ក្នុង <code>src/test/resources/db/migration</code>{' '}
          ដែលមិនដែលទៅដល់ jar របស់អ្នក។ ជាមួយការកំណត់ខាងក្រោម bookstore
          បានចាប់ផ្តើមជាមួយសៀវភៅបីក្បាល៖
        </p>
        <pre>
          <code>{FLYWAY_DEV_PROPS}</code>
        </pre>
        <pre>
          <code>{FLYWAY_SEED}</code>
        </pre>
        <h3>ការតេស្ត migrations លើ PostgreSQL ពិតដោយគ្មាន Docker</h3>
        <p>
          H2 ទទួល SQL ដែល PostgreSQL បដិសេធ ហើយផ្ទុយមកវិញក៏ដូច្នោះ។ Library Zonky
          ទាញយក binary PostgreSQL ពិតជា dependency Maven ហើយចាប់ផ្តើមវាពី test របស់អ្នក
          ដូច្នេះវាមិនត្រូវការ Docker ទេ។ វាមិនមែនជាផ្នែកនៃ Boot ទេ ដូច្នេះអ្នកគ្រប់គ្រង version របស់វាដោយខ្លួនឯង។
          POM របស់វានាំ binaries សម្រាប់ Windows, Linux និង macOS Intel ក្នុង PostgreSQL 14;
          បន្ថែម artifact binary ដែលត្រូវគ្នាលើ Apple silicon ឬដើម្បីជ្រើស version server ថ្មីជាង ដូចនៅទីនេះ៖
        </p>
        <pre>
          <code>{POM_EMBEDDED_PG}</code>
        </pre>
        <pre>
          <code>{FLYWAY_PG_TEST}</code>
        </pre>
        <p>
          តេស្តនេះបានជាប់ ហើយ Flyway logs ខាងលើមកពី library ដដែល។ បើមាន Docker
          Testcontainers ក្នុងផ្នែកទី 12 ជាជម្រើសទូទៅជាង ព្រោះវាក៏អាចដំណើរការ image production ពិតប្រាកដរបស់អ្នកបានដែរ។
        </p>

        <h2>11. Liquibase migrations</h2>
        <p>
          Liquibase ធ្វើការងារដូចគ្នាក្នុងទម្រង់ផ្សេង។ បន្ថែម{' '}
          <code>spring-boot-starter-liquibase</code> ហើយសរសេរ change log ជា YAML,
          XML, JSON ឬ SQL។ ឯកសារលំនាំដើមគឺ{' '}
          <code>classpath:/db/changelog/db.changelog-master.yaml</code>; ប្តូរវាដោយ{' '}
          <code>spring.liquibase.change-log</code>។{' '}
          <code>changeSet</code> នីមួយៗត្រូវបានសម្គាល់ដោយ <code>id</code>,{' '}
          <code>author</code> និងឯកសាររបស់វា៖
        </p>
        <pre>
          <code>{LIQUIBASE_CHANGELOG}</code>
        </pre>
        <p>ការដំណើរការដោយបិទ Flyway ជាមួយ change sets បី៖</p>
        <pre>
          <code>{LIQUIBASE_LOG}</code>
        </pre>
        <p>Rows តាមដានពី <code>DATABASECHANGELOG</code>៖</p>
        <pre>
          <code>{LIQUIBASE_ROWS}</code>
        </pre>
        <p>
          <code>spring.liquibase.contexts</code> និង{' '}
          <code>spring.liquibase.label-filter</code> ជ្រើស change sets ណាដែលដំណើរការក្នុង environment មួយ។
          ជ្រើស Flyway បើអ្នកចង់សរសេរ SQL ធម្មតា ហើយរក្សាឱ្យតូច ដែលសមនឹង projects ភាគច្រើន។
          ជ្រើស Liquibase បើអ្នកត្រូវការ change log តែមួយសម្រាប់ផលិតផល database ច្រើន
          ឬមុខងារដូចជានិយមន័យ rollback និង contexts។ កុំប្រើទាំងពីរលើ database តែមួយ។
        </p>

        <h2>12. សេវា database ពេលអភិវឌ្ឍន៍</h2>
        <p>
          Boot អាចចាប់ផ្តើម database ពិតរបស់អ្នកក្នុងម៉ាស៊ីនបាន។ ជម្រើសទាំងពីរត្រូវការ Docker daemon
          ដែលកំពុងដំណើរការ។ មិនមានជម្រើសណាត្រូវបានដំណើរការសម្រាប់ទំព័រនេះទេ ព្រោះគ្មាន Docker;
          កូដ និង POMs ខាងក្រោមត្រូវបាន compile ហើយឥរិយាបថដែលពិពណ៌នាគឺតាមឯកសារផ្លូវការ។
        </p>
        <h3>ការគាំទ្រ Docker Compose</h3>
        <p>
          បន្ថែម module រក្សាឯកសារ compose ក្នុងថតការងាររបស់អ្នក ហើយដំណើរការ application ធម្មតា៖
        </p>
        <pre>
          <code>{POM_COMPOSE}</code>
        </pre>
        <pre>
          <code>{GRADLE_COMPOSE}</code>
        </pre>
        <pre>
          <code>{COMPOSE_YAML}</code>
        </pre>
        <p>
          ពេល startup Boot រក <code>compose.yml</code> ឬឯកសារស្រដៀង ហៅ{' '}
          <code>docker compose up</code> ហើយបង្កើត service connection beans ពី container
          នីមួយៗដែលវាស្គាល់ តាមឈ្មោះ image។ អ្នកមិនកំណត់ properties{' '}
          <code>spring.datasource.*</code> ទេ ព្រោះព័ត៌មានទាំងនោះមានអាទិភាពជាង។
          វាប្រើ port ក្នុងម៉ាស៊ីនដែលបាន map ទោះបីវាចៃដន្យក៏ដោយ។ ពេល shutdown វាហៅ{' '}
          <code>docker compose stop</code>។ Containers ដែលកំពុងដំណើរការស្រាប់ត្រូវបានប្រើឡើងវិញ ហើយទុកឱ្យដំណើរការបន្ត។
        </p>
        <p>
          Module នេះត្រូវបានដកចេញពី jars ដែល repackage តាមលំនាំដើម ដូច្នេះវាមិនដែលទៅដល់ production ទេ។
          វាត្រូវការ Docker Compose 2.2.0 ឬថ្មីជាងនេះ។ វាត្រូវបានបិទក្នុង tests លុះត្រាតែ{' '}
          <code>spring.docker.compose.skip.in-tests=false</code>។ Properties មានប្រយោជន៍ផ្សេងទៀតគឺ{' '}
          <code>spring.docker.compose.file</code> និង{' '}
          <code>spring.docker.compose.lifecycle-management</code> ដែលទទួល{' '}
          <code>none</code>, <code>start-only</code> ឬ <code>start-and-stop</code>។
        </p>
        <h3>Testcontainers</h3>
        <p>
          Testcontainers ចាប់ផ្តើម containers ពីកូដ Java។{' '}
          <code>@ServiceConnection</code> ភ្ជាប់ container ទៅ auto-configuration
          ដោយគ្មាន properties។ សូមកត់សម្គាល់ package ក្នុង Testcontainers 2 ដែល{' '}
          <code>PostgreSQLContainer</code> ស្ថិតនៅក្នុង{' '}
          <code>org.testcontainers.postgresql</code>៖
        </p>
        <pre>
          <code>{POM_TESTCONTAINERS}</code>
        </pre>
        <pre>
          <code>{TC_TEST}</code>
        </pre>
        <p>
          ការរៀបចំដដែលអាចដំណើរការ application ផ្ទាល់ក្នុងពេលអភិវឌ្ឍន៍ ដោយមាន launcher class
          នៅក្រោម <code>src/test</code>។ Spring Initializr បង្កើតឯកសារទាំងពីរនេះ៖
        </p>
        <pre>
          <code>{TC_DEV_CONFIG}</code>
        </pre>
        <pre>
          <code>{TC_RUN}</code>
        </pre>
        <p>
          ប្តូរ image ដែលបានបង្កើតទៅ version ថេរ ដូចជា{' '}
          <code>postgres:18</code> ឱ្យត្រូវនឹង production ព្រោះ <code>latest</code>{' '}
          អាចផ្លាស់ប្តូរដោយអ្នកមិនដឹង។ ប្រើ Compose ពេលក្រុមរបស់អ្នកមានឯកសារ compose ស្រាប់
          ហើយប្រើ Testcontainers ពេលអ្នកចង់បាននិយមន័យតែមួយក្នុង tests និងពេលអភិវឌ្ឍន៍។ មើល{' '}
          <Link to="/docs/spring-boot-testing">ការធ្វើតេស្ត</Link> និង{' '}
          <Link to="/docs/docker-docs">មគ្គុទ្ទេសក៍ Docker</Link> បើអ្នកទើបស្គាល់ containers។
        </p>

        <h2>13. DataSources ច្រើន</h2>
        <p>
          ការបន្ថែម bean <code>DataSource</code> ជាធម្មតាធ្វើឱ្យ bean របស់ Boot ដកខ្លួនចេញ។
          ដើម្បីរក្សាវា និងបន្ថែមមួយទៀត ប្រកាសរបស់អ្នកជាមួយ{' '}
          <code>defaultCandidate = false</code> ហើយ inject វាតាម qualifier៖
        </p>
        <pre>
          <code>{MULTI_DS}</code>
        </pre>
        <pre>
          <code>{MULTI_PROPS}</code>
        </pre>
        <pre>
          <code>{MULTI_OUTPUT}</code>
        </pre>
        <p>
          Database នីមួយៗនៅដាច់ដោយឡែក ហើយ Flyway, JPA និង{' '}
          <code>JdbcClient</code> គ្មាន qualifier នៅតែប្រើ database ចម្បង។ អន្ទាក់ពីរ ដែលបានបង្កើតឡើងវិញទាំងពីរ៖
        </p>
        <ul>
          <li>
            <strong>ភ្លេច <code>defaultCandidate = false</code>។</strong> Application
            នៅតែ start ប៉ុន្តែមានតែ{' '}
            <code>[reportingDataSource]</code> ហើយវាត្រូវបានប្រើជា database ចម្បងដោយស្ងាត់។{' '}
            <code>spring.datasource.url</code> ត្រូវបានមិនអើពើ។
          </li>
          <li>
            <strong>ប្រើ <code>url</code> ជំនួស <code>jdbc-url</code>។</strong>{' '}
            Properties ទាំងនេះ bind ដោយផ្ទាល់ទៅ <code>HikariDataSource</code> ដែលគ្មាន
            property <code>url</code>; លទ្ធផលមានក្នុង Troubleshooting។ ដើម្បីរក្សា{' '}
            <code>url</code> ត្រូវ bind bean <code>DataSourceProperties</code> ហើយហៅ{' '}
            <code>initializeDataSourceBuilder()</code> ដូច how-to បង្ហាញ។
          </li>
        </ul>
        <p>
          JPA លើ database ទីពីរត្រូវការ{' '}
          <code>LocalContainerEntityManagerFactoryBean</code> ផ្ទាល់ខ្លួន{' '}
          <code>JpaTransactionManager</code> និង <code>@EnableJpaRepositories</code>{' '}
          លើ repository package នីមួយៗ;{' '}
          <Ext href={`${BOOT_DOCS}/how-to/data-access.html`}>how-to អំពីការចូលប្រើទិន្នន័យ</Ext>{' '}
          មានកូដពេញ ដែលមិនត្រូវបានដំណើរការសម្រាប់ទំព័រនេះទេ។ Transaction លើ database មួយ
          មិនគ្របដណ្តប់មួយទៀតទេ។ ដើម្បីដំណើរការ Flyway លើ database ផ្សេង សម្គាល់ bean របស់វាដោយ{' '}
          <code>@FlywayDataSource</code> ឬកំណត់{' '}
          <code>spring.flyway.url</code>។
        </p>

        <h2>14. Spring Data JDBC និង jOOQ</h2>
        <h3>Spring Data JDBC</h3>
        <p>
          Spring Data JDBC ផ្តល់ repositories ដោយគ្មានយន្តការរបស់ JPA។ <code>save</code>{' '}
          នីមួយៗដំណើរការ SQL នៅពេលនោះ។ គ្មាន lazy loading គ្មាន persistence context
          និងគ្មាន dirty checking ដូច្នេះអ្វីដែលអ្នកអាន គឺអ្វីដែលកើតឡើង។ បន្ថែម{' '}
          <code>spring-boot-starter-data-jdbc</code>៖
        </p>
        <pre>
          <code>{DATA_JDBC_ENTITY}</code>
        </pre>
        <pre>
          <code>{DATA_JDBC_REPO}</code>
        </pre>
        <pre>
          <code>{DATA_JDBC_OUTPUT}</code>
        </pre>
        <p>
          វាដាក់ quote លើឈ្មោះ។ <code>{'@Table("book")'}</code> លើ H2 បានបរាជ័យដោយ{' '}
          <code>{'Table "book" not found (candidates are: "BOOK")'}</code>{' '}
          ព្រោះឈ្មោះអក្សរតូចដែលមាន quote មិនត្រូវនឹងឈ្មោះអក្សរធំរបស់ H2។{' '}
          <code>@Table</code> ធម្មតា ដូចខាងលើ បានដំណើរការ។ បើអ្នកប្រើ ahead-of-time
          processing ត្រូវកំណត់ dialect bean ដូចជា <code>JdbcPostgresDialect</code> ដើម្បីកុំឱ្យត្រូវការ connection ពេល build។
        </p>
        <h3>jOOQ</h3>
        <p>
          jOOQ បង្កើត SQL តាមរយៈ fluent Java API។ បន្ថែម{' '}
          <code>spring-boot-starter-jooq</code> ហើយ Boot ផ្តល់{' '}
          <code>DSLContext</code> ដែលភ្ជាប់ទៅ <code>DataSource</code> របស់អ្នក ហើយរក
          dialect ដោយខ្លួនឯង។ jOOQ ត្រូវការ Java 21 ឬថ្មីជាងនេះ៖
        </p>
        <pre>
          <code>{JOOQ_QUERIES}</code>
        </pre>
        <p>
          វាបានដំណើរការលើ H2 ហើយត្រឡប់ <code>[Emma]</code> ជាមួយ dialect <code>H2</code>។
          ឧទាហរណ៍នេះប្រើឈ្មោះជា string ដូច្នេះមិនត្រូវការជំហាន build ទេ ប៉ុន្តែតម្លៃពិតរបស់
          jOOQ មកពី classes ដែលបង្កើតឡើង ដែលឱ្យ compiler ចាប់ column ដែលបានប្តូរឈ្មោះ។
          រៀបចំវាជាមួយ plugin <code>jooq-codegen-maven</code> ដែល Boot គ្រប់គ្រង version; ធ្វើតាម{' '}
          <Ext href="https://www.jooq.org/doc/latest/manual/">សៀវភៅណែនាំ jOOQ</Ext>។
          ការបង្កើតកូដមិនត្រូវបានដំណើរការសម្រាប់ទំព័រនេះទេ។ កំណត់ dialect ដោយខ្លួនឯងដោយ{' '}
          <code>spring.jooq.sql-dialect</code> បើការរកខុស ហើយប្តូរបន្ថែមជាមួយ bean{' '}
          <code>DefaultConfigurationCustomizer</code>។
        </p>

        <h2>15. R2DBC</h2>
        <p>
          R2DBC ជា database API មិន block ដែលត្រឡប់ <code>Mono</code> និង{' '}
          <code>Flux</code> ជំនួសការ block thread។ វាមានប្រយោជន៍តែពេលផ្លូវ request
          ទាំងមូលជា reactive ដូច្នេះជ្រើសវាជាមួយ WebFlux; មើល{' '}
          <Link to="/docs/spring-boot-web">កម្មវិធី Web</Link>។ បន្ថែម{' '}
          <code>spring-boot-starter-data-r2dbc</code> និង driver ដូចជា{' '}
          <code>io.r2dbc:r2dbc-h2</code>។ Server ពិតត្រូវបានកំណត់ដូចនេះ៖
        </p>
        <pre>
          <code>{R2DBC_PROPS}</code>
        </pre>
        <pre>
          <code>{R2DBC_CODE}</code>
        </pre>
        <pre>
          <code>{R2DBC_CLIENT}</code>
        </pre>
        <p>Application ដដែលលើ H2 embedded ជាមួយ schema ពី <code>schema.sql</code>៖</p>
        <pre>
          <code>{R2DBC_OUTPUT}</code>
        </pre>
        <p>
          បន្ទាត់ចុងក្រោយសំខាន់៖ ពេលមាន <code>ConnectionFactory</code>,{' '}
          <code>DataSource</code> របស់ JDBC ដកខ្លួនចេញ។ Flyway និង Liquibase ប្រើ JDBC
          ដូច្នេះជាមួយ R2DBC ពួកវាត្រូវការព័ត៌មាន connection ផ្ទាល់ខ្លួនតាមរយៈ{' '}
          <code>spring.flyway.url</code> ឬ <code>spring.liquibase.url</code> បូកនឹង JDBC
          driver។ R2DBC គ្មាន lazy loading ឬទំនាក់ទំនងទេ៖ អ្នក fetch rows ដែលពាក់ព័ន្ធដោយខ្លួនឯង។
        </p>

        <h2>16. NoSQL databases</h2>
        <p>
          Boot auto-configure clients និងការគាំទ្រ Spring Data សម្រាប់ store នីមួយៗខាងក្រោម។
          គំរូ repository ដូចក្នុង JPA៖ extend interface មួយ ហើយបង្កើត queries ពីឈ្មោះ methods។
          គ្មាន servers សម្រាប់ទំព័រនេះទេ ដូច្នេះកូដក្នុងផ្នែកនេះត្រូវបាន compile ជាមួយ Boot 4.1.2
          ប៉ុន្តែមិនបានដំណើរការទេ។ ឈ្មោះ property គ្រប់មួយត្រូវបានពិនិត្យធៀបនឹង metadata របស់ release។
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Store</th>
                <th>Starter</th>
                <th>Properties</th>
                <th>គោលដៅលំនាំដើម</th>
                <th>សមសម្រាប់</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Redis</td>
                <td><code>spring-boot-starter-data-redis</code></td>
                <td><code>spring.data.redis.*</code></td>
                <td><code>localhost:6379</code></td>
                <td>Caches, ចំនួនរាប់, sessions, ទិន្នន័យអាយុខ្លី។</td>
              </tr>
              <tr>
                <td>MongoDB</td>
                <td><code>spring-boot-starter-data-mongodb</code></td>
                <td><code>spring.mongodb.*</code></td>
                <td><code>mongodb://localhost/test</code></td>
                <td>Documents ដែលមានរូបរាងប្រែប្រួល ហើយអានទាំងមូល។</td>
              </tr>
              <tr>
                <td>Elasticsearch</td>
                <td><code>spring-boot-starter-data-elasticsearch</code></td>
                <td><code>spring.elasticsearch.*</code></td>
                <td><code>http://localhost:9200</code></td>
                <td>ការស្វែងរកពេញអត្ថបទ និងការវិភាគ logs។</td>
              </tr>
              <tr>
                <td>Cassandra</td>
                <td><code>spring-boot-starter-data-cassandra</code></td>
                <td><code>spring.cassandra.*</code></td>
                <td><code>127.0.0.1:9042</code></td>
                <td>បរិមាណសរសេរខ្ពស់ខ្លាំងឆ្លងកាត់ data centres។</td>
              </tr>
              <tr>
                <td>Neo4j</td>
                <td><code>spring-boot-starter-data-neo4j</code></td>
                <td><code>spring.neo4j.*</code></td>
                <td><code>bolt://localhost:7687</code></td>
                <td>ទិន្នន័យដែលភាគច្រើនជាទំនាក់ទំនង។</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          Couchbase (<code>spring-boot-starter-data-couchbase</code>) និង LDAP (
          <code>spring-boot-starter-data-ldap</code>) ក៏ត្រូវបានគាំទ្រផងដែរ។ Starters
          reactive ក៏មានដែរ ដូចជា <code>spring-boot-starter-data-mongodb-reactive</code> និង{' '}
          <code>spring-boot-starter-data-redis-reactive</code>។
        </p>
        <h3>Properties ដែលបានប្តូរឈ្មោះក្នុង Boot 4</h3>
        <p>
          មេរៀនចាស់ៗច្រើនតែប្រើឈ្មោះចាស់។ ការកំណត់ connection របស់ MongoDB បានផ្លាស់ចេញពី{' '}
          <code>spring.data</code> ចំណែក Redis នៅទីនោះដដែល។ ឈ្មោះ MongoDB ចាស់ត្រូវបាន deprecated៖
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>ឈ្មោះចាស់ (deprecated)</th>
                <th>ប្រើឥឡូវ</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>spring.data.mongodb.uri</code></td>
                <td><code>spring.mongodb.uri</code></td>
              </tr>
              <tr>
                <td><code>spring.data.mongodb.host</code>, <code>spring.data.mongodb.port</code>, <code>spring.data.mongodb.database</code></td>
                <td><code>spring.mongodb.host</code>, <code>spring.mongodb.port</code>, <code>spring.mongodb.database</code></td>
              </tr>
              <tr>
                <td><code>spring.data.mongodb.uuid-representation</code></td>
                <td><code>spring.mongodb.representation.uuid</code></td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          ការកំណត់ដែលជារបស់ Spring Data នៅក្រោម <code>spring.data.mongodb</code> ដដែល
          រួមទាំង <code>spring.data.mongodb.auto-index-creation</code> និង{' '}
          <code>spring.data.mongodb.gridfs.database</code>។
        </p>
        <h3>Redis</h3>
        <pre>
          <code>{REDIS_PROPS}</code>
        </pre>
        <pre>
          <code>{REDIS_CODE}</code>
        </pre>
        <p>
          <code>StringRedisTemplate</code> និង <code>RedisTemplate</code> ត្រូវបាន auto-configure
          ដោយប្រើ client Lettuce តាមលំនាំដើម។ Connection pool ត្រូវបានបន្ថែមបើ{' '}
          <code>commons-pool2</code> មាននៅលើ classpath។ Bean ណាក៏អាចទទួលសារ pub/sub បានជាមួយ{' '}
          <code>@RedisListener</code>៖
        </p>
        <pre>
          <code>{REDIS_LISTENER}</code>
        </pre>
        <p>
          ប្រើ Redis នៅពីក្រោយ <code>@Cacheable</code> ជាមួយការរៀបចំក្នុង{' '}
          <Link to="/docs/spring-boot-integration">HTTP Clients, Caching និង Messaging</Link>។{' '}
          <code>spring.data.redis.url</code> ជំនួស host, port និងព័ត៌មានផ្ទៀងផ្ទាត់។
        </p>
        <h3>MongoDB</h3>
        <pre>
          <code>{MONGO_PROPS}</code>
        </pre>
        <pre>
          <code>{MONGO_CODE}</code>
        </pre>
        <p>
          <code>MongoTemplate</code> ត្រូវបាន auto-configure សម្រាប់ queries ដែល repository
          មិនអាចបង្ហាញបាន។ បើអ្នកកំណត់ bean <code>MongoClientSettings</code> ផ្ទាល់ខ្លួន properties{' '}
          <code>spring.mongodb.*</code> ត្រូវបានមិនអើពើ; ប្រើ{' '}
          <code>MongoClientSettingsBuilderCustomizer</code> ដើម្បីរក្សាពួកវា។
        </p>
        <h3>Elasticsearch</h3>
        <pre>
          <code>{SEARCH_PROPS}</code>
        </pre>
        <pre>
          <code>{SEARCH_CODE}</code>
        </pre>
        <p>
          Connection timeout លំនាំដើម 1s ហើយ socket timeout 30s។ រក្សាប្រភពទិន្នន័យពិតក្នុង
          database ផ្សេង ហើយ index ទៅ Elasticsearch៖ search indexes ត្រូវបានបង្កើតឡើងវិញ
          មិនត្រូវបានចាត់ទុកជាច្បាប់ចម្លងតែមួយទេ។
        </p>
        <h3>Cassandra</h3>
        <pre>
          <code>{CASSANDRA_PROPS}</code>
        </pre>
        <pre>
          <code>{CASSANDRA_CODE}</code>
        </pre>
        <p>
          រចនា table មួយក្នុងមួយ query ដូចឈ្មោះ <code>books_by_author</code> បង្ហាញ
          ព្រោះ Cassandra គ្មាន joins។ ដាក់ឈ្មោះ data centre ក្នុងម៉ាស៊ីន ដូចខាងលើ
          ជាមួយ keyspace និង contact points។ Repositories គាំទ្រតិចជាង JPA
          ហើយពឹងលើ methods <code>@Query</code>។
        </p>
        <h3>Neo4j</h3>
        <pre>
          <code>{NEO4J_PROPS}</code>
        </pre>
        <pre>
          <code>{NEO4J_CODE}</code>
        </pre>
        <p>
          Starter ក៏បើកការគ្រប់គ្រង transaction ផងដែរ ហើយ{' '}
          <code>Driver</code> ដែលបាន auto-configure ផ្តល់ការចូលប្រើ Cypher ផ្ទាល់។ ក្នុង application reactive
          ត្រូវកំណត់ bean <code>ReactiveNeo4jTransactionManager</code> ដោយខ្លួនឯង
          ព្រោះវាមិនត្រូវបាន auto-configure ទេ។
        </p>

        <h2>17. ការដោះស្រាយបញ្ហា</h2>
        <ul>
          <li>
            <strong>Failed to configure a DataSource: &apos;url&apos; attribute is not
            specified and no embedded datasource could be configured.</strong> មាន JDBC starter
            ប៉ុន្តែគ្មាន URL និងគ្មាន embedded database។ កំណត់{' '}
            <code>spring.datasource.url</code> បន្ថែម H2 ឬពិនិត្យថា profile
            ដែលមានការកំណត់របស់អ្នកកំពុងសកម្ម។
          </li>
          <li>
            <strong>Connection to localhost:5432 refused. Check that the hostname and
            port are correct and that the postmaster is accepting TCP/IP
            connections.</strong> មិនអាចទៅដល់ database បានទេ។ ពេលបើក Flyway
            startup បរាជ័យក្នុង Flyway។ ពេលបិទ Flyway ការដាច់ដដែលបង្ហាញជាកំហុសបន្ទាប់
            ដែលធ្វើឱ្យច្រឡំ។
          </li>
          <li>
            <strong>Unable to determine Dialect without JDBC metadata (please set
            &apos;jakarta.persistence.jdbc.url&apos; for common cases or
            &apos;hibernate.dialect&apos; when a custom Dialect implementation must be
            provided).</strong> ជាធម្មតាមិនមែនបញ្ហា dialect ទេ៖ Hibernate មិនអាចភ្ជាប់បាន។
            រកមើលកំហុស connection ខាងលើក្នុង log មុនពេលកំណត់អ្វីមួយ។
          </li>
          <li>
            <strong>HikariPool-18 - Connection is not available, request timed out after
            1005ms (total=2, active=2, idle=0, waiting=0).</strong> Connection ទាំងអស់កំពុងប្រើ។{' '}
            <code>active</code> ស្មើនឹង <code>total</code> មានន័យថា transactions វែង
            ការលេចធ្លាយ ឬ pool តូចពេក។ បើក <code>leak-detection-threshold</code> ហើយ
            រកមើលការហៅ HTTP ក្នុង transactions មុនពេលបង្កើនទំហំ pool។
          </li>
          <li>
            <strong>Unsupported Database: PostgreSQL 18.6.</strong> Flyway ខ្វះ
            database module។ បន្ថែម <code>flyway-database-postgresql</code>។
          </li>
          <li>
            <strong>Migration checksum mismatch for migration version 1.</strong> ឯកសារ migration
            បានផ្លាស់ប្តូរក្រោយពីវាដំណើរការ។ ត្រឡប់ឯកសារវិញ ហើយបន្ថែម migration ថ្មី។ Command{' '}
            <code>repair</code> របស់ Flyway ធ្វើបច្ចុប្បន្នភាព checksum ដែលរក្សាទុក ប៉ុន្តែប្រើវាតែពេលអ្នក
            ប្រាកដថា database ត្រូវនឹងឯកសារដែលបានកែ។
          </li>
          <li>
            <strong>Found non-empty schema(s) &quot;public&quot; but no schema history table.
            Use baseline() or set baselineOnMigrate to true to initialize the schema history
            table.</strong> Flyway ជួប database ដែលមានស្រាប់។ ធ្វើ baseline វាដូចពិពណ៌នាក្នុង
            ផ្នែកទី 10 ហើយពិនិត្យថាអ្នកកំពុងចង្អុលទៅ database ត្រឹមត្រូវ។
          </li>
          <li>
            <strong>Schema validation: missing column [published_on] in table [book].</strong>{' '}
            Entity និង schema មិនស៊ីគ្នា។ បន្ថែម migration; កុំប្តូរ{' '}
            <code>ddl-auto</code> ទៅ <code>update</code> ដើម្បីឱ្យកំហុសបាត់។
          </li>
          <li>
            <strong>ERROR: relation &quot;book&quot; does not exist.</strong> គ្មានអ្វីបង្កើត
            table នោះទេ។ លើ database ពិត <code>ddl-auto</code> លំនាំដើមគឺ <code>none</code>
            {' '}ដូច្នេះបន្ថែម migrations។
          </li>
          <li>
            <strong>Table &quot;BOOK&quot; not found</strong> ពេលដំណើរការ{' '}
            <code>data.sql</code>។ Script ដំណើរការមុន Hibernate។ កំណត់{' '}
            <code>spring.jpa.defer-datasource-initialization=true</code> ឬប្តូរទៅ migrations។
          </li>
          <li>
            <strong>{'{"detail":"Failed to write request",...,"status":500}'}</strong> ដោយគ្មានអ្វី
            ក្នុង log។ ជាធម្មតាជាទំនាក់ទំនង lazy ដែលត្រូវបានអានពេលសរសេរ JSON។ ប្រើ DTO។
          </li>
          <li>
            <strong>Cannot lazily initialize collection of role ... (no session).</strong>{' '}
            ទិន្នន័យ lazy ត្រូវបានអានក្រោយ transaction ចប់។ Fetch វានៅក្នុង transaction
            ជាមួយ <code>@EntityGraph</code> ឬ <code>join fetch</code>។ កុំបើក open-in-view
            ឡើងវិញដើម្បីលាក់វា។
          </li>
          <li>
            <strong>ការផ្លាស់ប្តូរមិនត្រូវបានរក្សាទុក ឬ <code>@Transactional</code> ហាក់ដូចជាមិនដំណើរការ។</strong>{' '}
            ពិនិត្យ self-invocation, read-only transaction ឬ checked exception ដែលបាន
            commit ពេលអ្នករំពឹងថា rollback។
          </li>
          <li>
            <strong>dataSource or dataSourceClassName or jdbcUrl is required.</strong>{' '}
            <code>HikariDataSource</code> ផ្ទាល់ខ្លួនរបស់អ្នកទទួលបាន <code>url</code>។ ប្រើ{' '}
            <code>jdbc-url</code>។
          </li>
        </ul>

        <h2>បញ្ជីពិនិត្យ</h2>
        <ul>
          <li>Migrations ជាម្ចាស់ schema ហើយបានកំណត់ <code>spring.jpa.hibernate.ddl-auto=validate</code>។</li>
          <li><code>spring.jpa.open-in-view=false</code> ត្រូវបានកំណត់ឱ្យច្បាស់។</li>
          <li><code>@ManyToOne</code> គ្រប់កន្លែងជា <code>FetchType.LAZY</code>។</li>
          <li>Controllers ត្រឡប់ DTOs មិនមែន entities ទេ។</li>
          <li>បានអាន SQL logging លើអេក្រង់សំខាន់ៗ ដើម្បីរកមើល N+1។</li>
          <li>List endpoints មាន paging ជាមួយ <code>max-page-size</code> សមរម្យ។</li>
          <li><code>@Transactional</code> នៅលើ service methods មាន <code>readOnly = true</code> លើការអាន ហើយគ្មានការហៅពីចម្ងាយនៅខាងក្នុង។</li>
          <li>ទំហំ pool សមនឹងដែនកំណត់ connections របស់ database គ្រប់ instances។</li>
          <li>Migrations និង native queries ត្រូវបានតេស្តលើ database engine ពិតរបស់អ្នក។</li>
          <li>Passwords របស់ database មកពី environment មិនមែនពីឯកសារដែលបាន commit ទេ។</li>
          <li>H2 console បិទក្នុង production។</li>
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
