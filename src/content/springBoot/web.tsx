import { Link } from 'react-router-dom'
import type { Doc } from '../types'
import { Ext, SPRING_BOOT_VERSION } from './shared'

const BOOK_ENTITY = `package com.example.bookstore;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;

@Entity
public class Book {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String title;

    private String author;

    protected Book() {
    }

    public Book(String title, String author) {
        this.title = title;
        this.author = author;
    }

    public Long getId() {
        return id;
    }

    public String getTitle() {
        return title;
    }

    public String getAuthor() {
        return author;
    }
}`

const BOOK_REPOSITORY = `package com.example.bookstore;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

public interface BookRepository extends JpaRepository<Book, Long> {

    List<Book> findByAuthorIgnoreCase(String author);
}`

const NEW_BOOK = `package com.example.bookstore;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record NewBook(
        @NotBlank @Size(max = 200) String title,
        @NotBlank String author) {
}`

const BOOK_CONTROLLER = `package com.example.bookstore;

import java.net.URI;
import java.util.List;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/books")
public class BookController {

    private final BookRepository books;

    public BookController(BookRepository books) {
        this.books = books;
    }

    @GetMapping
    public List<Book> list() {
        return books.findAll();
    }

    @GetMapping("/{id}")
    public Book get(@PathVariable Long id) {
        return books.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    }

    @PostMapping
    public ResponseEntity<Book> create(@Valid @RequestBody NewBook body) {
        Book saved = books.save(new Book(body.title(), body.author()));
        return ResponseEntity.created(URI.create("/books/" + saved.getId())).body(saved);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        books.deleteById(id);
    }
}`

const WALKTHROUGH_OUTPUT = `$ curl -si -X POST localhost:8080/books -H 'Content-Type: application/json' \\
    -d '{"title":"Dune","author":"Frank Herbert"}'
HTTP/1.1 201
Location: /books/1
Content-Type: application/json
Transfer-Encoding: chunked

{"title":"Dune","author":"Frank Herbert","id":1}

$ curl -s localhost:8080/books
[{"title":"Dune","author":"Frank Herbert","id":1}]

$ curl -s localhost:8080/books/1
{"title":"Dune","author":"Frank Herbert","id":1}

$ curl -si -X POST localhost:8080/books -H 'Content-Type: application/json' \\
    -d '{"title":"","author":"Frank Herbert"}'
HTTP/1.1 400
Content-Type: application/problem+json

{"detail":"Invalid request content.","instance":"/books","status":400,"title":"Bad Request"}

$ curl -si localhost:8080/books/99
HTTP/1.1 404
Content-Type: application/problem+json

{"instance":"/books/99","status":404,"title":"Not Found"}

$ curl -s -o /dev/null -w '%{http_code}\\n' -X DELETE localhost:8080/books/1
204`

const SEARCH_CONTROLLER = `package com.example.bookstore;

import java.util.List;
import java.util.Map;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.CookieValue;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class BookSearchController {

    private final BookRepository books;

    public BookSearchController(BookRepository books) {
        this.books = books;
    }

    // GET /books/search?author=Frank%20Herbert&limit=5
    @GetMapping(path = "/books/search", produces = MediaType.APPLICATION_JSON_VALUE)
    public List<Book> search(@RequestParam String author,
            @RequestParam(defaultValue = "20") @Min(1) @Max(100) int limit) {
        return books.findByAuthorIgnoreCase(author).stream().limit(limit).toList();
    }

    // A record parameter with no annotation binds query parameters to its components.
    public record Filter(String author, Integer limit, List<String> tag) {
    }

    @GetMapping("/books/filter-echo")
    public Filter filter(Filter filter) {
        return filter;
    }

    @GetMapping("/echo")
    public Map<String, Object> echo(@RequestHeader("User-Agent") String agent,
            @RequestHeader(name = "X-Tenant", required = false) String tenant,
            @CookieValue(name = "theme", defaultValue = "light") String theme,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) java.time.LocalDate since) {
        return Map.of("agent", agent, "tenant", String.valueOf(tenant), "theme", theme, "since", String.valueOf(since));
    }

    @GetMapping(path = "/books/export", params = "format=csv", produces = "text/csv")
    public String exportCsv() {
        return "id,title\\n1,Dune\\n";
    }
}`

const BINDING_OUTPUT = `$ curl -s 'localhost:8080/books/search?author=frank%20herbert&limit=5'
[{"title":"Dune","author":"Frank Herbert","id":1}]

$ curl -s 'localhost:8080/books/filter-echo?author=Herbert&limit=3&tag=scifi&tag=classic'
{"author":"Herbert","limit":3,"tag":["scifi","classic"]}

$ curl -s -H 'X-Tenant: acme' --cookie 'theme=dark' -A 'curl-demo' 'localhost:8080/echo?since=2026-01-31'
{"agent":"curl-demo","since":"2026-01-31","tenant":"acme","theme":"dark"}`

const BINDING_ERRORS_OUTPUT = `# Required parameter left out
$ curl -s localhost:8080/books/search
{"detail":"Required parameter 'author' is not present.","instance":"/books/search","status":400,"title":"Bad Request"}

# Value of the wrong type
$ curl -s 'localhost:8080/books/search?author=x&limit=abc'
{"detail":"Failed to convert 'limit' with value: 'abc'","instance":"/books/search","status":400,"title":"Bad Request"}

# Date in the wrong format
$ curl -s 'localhost:8080/echo?since=31-01-2026'
{"detail":"Failed to convert 'since' with value: '31-01-2026'","instance":"/echo","status":400,"title":"Bad Request"}

# /books/export?format=csv matches the export method
$ curl -s 'localhost:8080/books/export?format=csv'
id,title
1,Dune

# Without format=csv that method does not match, so /books/{id} takes the request
$ curl -s localhost:8080/books/export
{"detail":"Failed to convert 'id' with value: 'export'","instance":"/books/export","status":400,"title":"Bad Request"}`

const ENTITY_DEMO = `@GetMapping("/entity-demo/{code}")
public ResponseEntity<String> entityDemo(@PathVariable int code) {
    return ResponseEntity.status(HttpStatus.valueOf(code))
            .header("X-Demo", "yes")
            .eTag("\\"v1\\"")
            .body("status " + code + " on " + LocalDate.of(2026, 11, 4) + "\\n");
}`

const ENTITY_OUTPUT = `$ curl -si localhost:8080/entity-demo/202
HTTP/1.1 202
X-Demo: yes
ETag: "v1"
Content-Type: text/plain;charset=UTF-8
Content-Length: 25

status 202 on 2026-11-04`

const NEW_ORDER = `package com.example.bookstore;

import java.util.List;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotEmpty;

public record NewOrder(@Email String customerEmail, @NotEmpty List<@Valid NewBook> books) {
}`

const ORDER_CONTROLLER = `package com.example.bookstore;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Size;

import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class OrderController {

    @PostMapping("/orders")
    public String create(@Valid @RequestBody NewOrder order) {
        return "accepted " + order.books().size() + " books\\n";
    }

    @PostMapping("/shelves/{code}")
    public String createShelf(@PathVariable @Size(min = 3, max = 8) String code) {
        return "created shelf " + code + "\\n";
    }
}`

const VALIDATION_OUTPUT = `$ curl -s -X POST localhost:8080/orders -H 'Content-Type: application/json' \\
    -d '{"customerEmail":"not-an-email","books":[{"title":"","author":"A"}]}'
{"detail":"Invalid request content.","instance":"/orders","status":400,"title":"Bad Request",
 "errors":[{"field":"books[0].title","message":"must not be blank"},
           {"field":"customerEmail","message":"must be a well-formed email address"}]}

$ curl -s -X POST localhost:8080/shelves/ab
{"detail":"Validation failure","instance":"/shelves/ab","status":400,"title":"Bad Request"}

$ curl -s -X POST localhost:8080/shelves/abc
created shelf abc`

const DEFAULT_ERROR_OUTPUT = `$ curl -s localhost:8080/books/99
{"timestamp":"2026-11-04T10:38:57.547Z","status":404,"error":"Not Found","path":"/books/99"}

$ curl -s -X POST localhost:8080/books -H 'Content-Type: application/json' -d '{"title":"","author":""}'
{"timestamp":"2026-11-04T10:38:57.709Z","status":400,"error":"Bad Request","path":"/books"}

$ curl -s localhost:8080/boom
{"timestamp":"2026-11-04T10:38:57.728Z","status":500,"error":"Internal Server Error","path":"/boom"}`

const INCLUDE_OUTPUT = `# --spring.web.error.include-message=always --spring.web.error.include-exception=true
$ curl -s localhost:8080/boom
{"timestamp":"2026-11-04T10:39:05.302Z","status":500,"error":"Internal Server Error","exception":"java.lang.IllegalStateException","message":"database password was wrong","path":"/boom"}

# --spring.web.error.include-message=on_param --spring.web.error.include-path=never
$ curl -s localhost:8080/boom
{"timestamp":"2026-11-04T10:39:13.675Z","status":500,"error":"Internal Server Error"}

$ curl -s 'localhost:8080/boom?message=true'
{"timestamp":"2026-11-04T10:39:13.731Z","status":500,"error":"Internal Server Error","message":"database password was wrong"}`

const PROBLEM_ONLY_OUTPUT = `# spring.mvc.problemdetails.enabled=true, with no advice of your own
$ curl -si -X POST localhost:8080/books -H 'Content-Type: application/json' -d '{"title":"","author":""}'
HTTP/1.1 400
Content-Type: application/problem+json

{"detail":"Invalid request content.","instance":"/books","status":400,"title":"Bad Request"}

$ curl -si localhost:8080/boom
HTTP/1.1 500
Content-Type: application/json

{"timestamp":"2026-11-04T10:39:22.056Z","status":500,"error":"Internal Server Error","path":"/boom"}`

const NOT_FOUND_EXCEPTION = `package com.example.bookstore;

public class BookNotFoundException extends RuntimeException {

    private final Long id;

    public BookNotFoundException(Long id) {
        super("No book with id " + id);
        this.id = id;
    }

    public Long getId() {
        return this.id;
    }
}`

const UNAVAILABLE_EXCEPTION = `package com.example.bookstore;

import java.net.URI;

import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.web.ErrorResponseException;

// An exception that already knows its own status and body.
public class BookUnavailableException extends ErrorResponseException {

    public BookUnavailableException(Long id) {
        super(HttpStatus.CONFLICT, problem(id), null);
    }

    private static ProblemDetail problem(Long id) {
        ProblemDetail problem = ProblemDetail.forStatusAndDetail(HttpStatus.CONFLICT,
                "Book " + id + " is reserved by another reader");
        problem.setType(URI.create("https://example.com/problems/book-unavailable"));
        problem.setTitle("Book unavailable");
        return problem;
    }
}`

const EXCEPTION_HANDLER = `package com.example.bookstore;

import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ProblemDetail;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.context.request.WebRequest;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;

@RestControllerAdvice
public class ApiExceptionHandler extends ResponseEntityExceptionHandler {

    private static final Logger log = LoggerFactory.getLogger(ApiExceptionHandler.class);

    public record FieldProblem(String field, String message) {
    }

    @ExceptionHandler(BookNotFoundException.class)
    public ProblemDetail handleNotFound(BookNotFoundException ex) {
        ProblemDetail problem = ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, ex.getMessage());
        problem.setTitle("Book not found");
        problem.setProperty("bookId", ex.getId());
        return problem;
    }

    // Anything not handled above. Log it, and never send the exception message to the client.
    @ExceptionHandler(Exception.class)
    public ProblemDetail handleUnexpected(Exception ex) {
        log.error("Unhandled exception", ex);
        return ProblemDetail.forStatus(HttpStatus.INTERNAL_SERVER_ERROR);
    }

    // Adds the field errors that the default "Invalid request content." body leaves out.
    @Override
    protected ResponseEntity<Object> handleMethodArgumentNotValid(MethodArgumentNotValidException ex,
            HttpHeaders headers, HttpStatusCode status, WebRequest request) {
        List<FieldProblem> errors = ex.getBindingResult().getFieldErrors().stream()
                .map((error) -> new FieldProblem(error.getField(), error.getDefaultMessage()))
                .toList();
        ProblemDetail problem = ex.getBody();
        problem.setProperty("errors", errors);
        return handleExceptionInternal(ex, problem, headers, status, request);
    }
}`

const HANDLER_OUTPUT = `$ curl -s -X POST localhost:8080/books/99/borrow
{"detail":"No book with id 99","instance":"/books/99/borrow","status":404,"title":"Book not found","bookId":99}

$ curl -s -X POST localhost:8080/books/2/borrow
{"detail":"Book 2 is reserved by another reader","instance":"/books/2/borrow","status":409,"title":"Book unavailable","type":"https://example.com/problems/book-unavailable"}

$ curl -s -X POST localhost:8080/books -H 'Content-Type: application/json' -d '{"title":"","author":""}'
{"detail":"Invalid request content.","instance":"/books","status":400,"title":"Bad Request","errors":[{"field":"title","message":"must not be blank"},{"field":"author","message":"must not be blank"}]}

$ curl -s -X POST localhost:8080/books -H 'Content-Type: text/plain' -d hello
{"detail":"Content-Type 'text/plain;charset=UTF-8' is not supported.","instance":"/books","status":415,"title":"Unsupported Media Type"}

$ curl -s -X PUT localhost:8080/books/1
{"detail":"Method 'PUT' is not supported.","instance":"/books/1","status":405,"title":"Method Not Allowed"}

$ curl -s localhost:8080/boom
{"instance":"/boom","status":500,"title":"Internal Server Error"}`

const ERROR_PAGE_TREE = `src/main/resources/
  public/error/404.html        static page for one status
  templates/error/5xx.html     template for a whole range (needs a template engine)`

const ERROR_PAGE_OUTPUT = `# spring.mvc.problemdetails.enabled=false and no advice
$ curl -s -H 'Accept: text/html' localhost:8080/nope
<!doctype html>
<html lang="en"><head><title>Not found</title></head><body><h1>We could not find that page.</h1></body></html>

$ curl -s -H 'Accept: text/html' localhost:8080/boom
<body><h1>Something went wrong</h1><p>Status 500</p></body>

# No page exists for 400, so the fallback appears
$ curl -s -H 'Accept: text/html' localhost:8080/books/abc
<html><body><h1>Whitelabel Error Page</h1><p>This application has no explicit mapping for /error, so you are seeing this as a fallback.</p>...

# Problem Details on: the same 404 is JSON even though the client asked for HTML
$ curl -si -H 'Accept: text/html' localhost:8080/nope
HTTP/1.1 404
Content-Type: application/problem+json

{"detail":"No static resource nope.","instance":"/nope","status":404,"title":"Not Found"}`

const VERSION_PROPS = `spring.mvc.apiversion.use.header=API-Version
spring.mvc.apiversion.default=1`

const VERSION_CONTROLLER = `// A mapping with no version attribute, such as GET /settings, serves every supported version.
@GetMapping(path = "/versioned", version = "1")
public String v1() {
    return "v1";
}

@GetMapping(path = "/versioned", version = "2")
public String v2() {
    return "v2";
}

// "3+" serves version 3 and any later supported version.
@GetMapping(path = "/versioned", version = "3+")
public String v3Plus() {
    return "v3 or later";
}`

const VERSION_OUTPUT = `$ curl -s localhost:8080/versioned
v1

$ curl -s -H 'API-Version: 2' localhost:8080/versioned
v2

$ curl -s -H 'API-Version: 3' localhost:8080/versioned
v3 or later

$ curl -si -H 'API-Version: 9' localhost:8080/versioned
HTTP/1.1 400
Content-Type: application/problem+json

{"detail":"Invalid API version: '9.0.0'.","instance":"/versioned","status":400,"title":"Bad Request"}

# Version 5 is only accepted once it is declared
$ curl -s -H 'API-Version: 5' localhost:8080/versioned
{"detail":"Invalid API version: '5.0.0'.","instance":"/versioned","status":400,"title":"Bad Request"}

# --spring.mvc.apiversion.supported=4,5
$ curl -s -H 'API-Version: 5' localhost:8080/versioned
v3 or later`

const VERSION_STRATEGIES_OUTPUT = `# spring.mvc.apiversion.use.query-parameter=v
$ curl -s 'localhost:8080/versioned?v=2'
v2

# spring.mvc.apiversion.use.path-segment=1, on @GetMapping(path = "/api/{version}/ping", version = "2")
$ curl -s localhost:8080/api/2/ping
ping v2

# With path-segment, a path that has no segment at that index fails too
$ curl -s localhost:8080/settings
{"detail":"Invalid API version: 'No path segment at index 1'.","instance":"/settings","status":400,"title":"Bad Request"}

# spring.mvc.apiversion.required=true, with no default
$ curl -s localhost:8080/versioned
{"detail":"API version is required.","instance":"/versioned","status":400,"title":"Bad Request"}`

const VERSION_DEPRECATION = `package com.example.bookstore;

import java.time.ZoneOffset;
import java.time.ZonedDateTime;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.accept.StandardApiVersionDeprecationHandler;
import org.springframework.web.accept.StandardApiVersionDeprecationHandler.VersionSpec;
import org.springframework.web.servlet.config.annotation.ApiVersionConfigurer;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration(proxyBeanMethods = false)
class ApiVersioningConfiguration implements WebMvcConfigurer {

    @Override
    public void configureApiVersioning(ApiVersionConfigurer configurer) {
        StandardApiVersionDeprecationHandler deprecations = new StandardApiVersionDeprecationHandler();
        VersionSpec v1 = deprecations.configureVersion("1");
        v1.setDeprecationDate(ZonedDateTime.of(2026, 6, 1, 0, 0, 0, 0, ZoneOffset.UTC));
        v1.setSunsetDate(ZonedDateTime.of(2027, 6, 1, 0, 0, 0, 0, ZoneOffset.UTC));
        configurer.setDeprecationHandler(deprecations);
    }
}`

const VERSION_DEPRECATION_OUTPUT = `$ curl -si localhost:8080/versioned
HTTP/1.1 200
Deprecation: @1780272000
Sunset: Tue, 1 Jun 2027 00:00:00 GMT
Content-Type: text/plain;charset=UTF-8
Content-Length: 2

v1`

const CORS_CONFIG = `@Override
public void addCorsMappings(CorsRegistry registry) {
    registry.addMapping("/books/**")
            .allowedOrigins("https://shop.example.com")
            .allowedMethods("GET", "POST", "DELETE")
            .allowedHeaders("Content-Type", "API-Version")
            .exposedHeaders("Location")
            .maxAge(3600);
}`

const CROSS_ORIGIN = `@CrossOrigin(origins = "*", maxAge = 600)
@GetMapping("/public/stats")
@ResponseBody
public Map<String, Long> stats() {
    return Map.of("books", books.count());
}`

const CORS_OUTPUT = `# Preflight from an allowed origin
$ curl -si -X OPTIONS localhost:8080/books -H 'Origin: https://shop.example.com' \\
    -H 'Access-Control-Request-Method: POST' -H 'Access-Control-Request-Headers: Content-Type'
HTTP/1.1 200
Vary: Origin
Vary: Access-Control-Request-Method
Vary: Access-Control-Request-Headers
Access-Control-Allow-Origin: https://shop.example.com
Access-Control-Allow-Methods: GET,POST,DELETE
Access-Control-Allow-Headers: Content-Type
Access-Control-Expose-Headers: Location
Access-Control-Max-Age: 3600

# A request from any other origin
$ curl -si localhost:8080/books/1 -H 'Origin: https://evil.example.net'
HTTP/1.1 403
Vary: Origin
Vary: Access-Control-Request-Method
Vary: Access-Control-Request-Headers
Transfer-Encoding: chunked

Invalid CORS request`

const STATIC_TREE = `src/main/resources/
  static/index.html       served at /  (the welcome page)
  static/favicon.ico      served at /favicon.ico`

const WEBJAR_POM = `<dependency>
    <groupId>org.webjars</groupId>
    <artifactId>webjars-locator-lite</artifactId>
</dependency>
<dependency>
    <groupId>org.webjars</groupId>
    <artifactId>jquery</artifactId>
    <version>3.7.1</version>
</dependency>`

const STATIC_OUTPUT = `$ curl -s -o /dev/null -w '%{http_code} %{content_type}\\n' localhost:8080/favicon.ico
200 image/x-icon

$ curl -s -o /dev/null -w '%{http_code} %{content_type}\\n' localhost:8080/webjars/jquery/3.7.1/jquery.min.js
200 text/javascript

# With webjars-locator-lite, the version can be left out of the URL
$ curl -s -o /dev/null -w '%{http_code} %{content_type}\\n' localhost:8080/webjars/jquery/jquery.min.js
200 text/javascript

# --spring.web.resources.cache.period=1d
$ curl -sI localhost:8080/index.html | grep -i cache-control
Cache-Control: max-age=86400

# --spring.mvc.static-path-pattern=/assets/**
index.html            404
assets/index.html     200
/ (welcome page)      404`

const CACHE_BUSTING = `spring.web.resources.chain.strategy.content.enabled=true
spring.web.resources.chain.strategy.content.paths=/**`

const THYMELEAF_POM = `<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-thymeleaf</artifactId>
</dependency>`

const THYMELEAF_CONTROLLER = `@Controller
public class MiscController {

    private final BookRepository books;

    public MiscController(BookRepository books) {
        this.books = books;
    }

    // Thymeleaf renders templates/books.html
    @GetMapping("/shelf")
    public String shelf(Model model) {
        model.addAttribute("books", books.findAll());
        return "books";
    }
}`

const THYMELEAF_TEMPLATE = `<!doctype html>
<html lang="en" xmlns:th="http://www.thymeleaf.org">
<head><title>Shelf</title></head>
<body>
<h1>Shelf</h1>
<ul>
  <li th:each="book : \${books}" th:text="\${book.title + ' by ' + book.author}">Title by Author</li>
</ul>
<p th:if="\${books.isEmpty()}">The shelf is empty.</p>
</body>
</html>`

const THYMELEAF_OUTPUT = `$ curl -s localhost:8080/shelf
<!doctype html>
<html lang="en">
<head><title>Shelf</title></head>
<body>
<h1>Shelf</h1>
<ul>
  <li>Dune by Frank Herbert</li>
  <li>Reserved: Neuromancer by William Gibson</li>
</ul>

</body>
</html>`

const MULTIPART_CONTROLLER = `@PostMapping(path = "/covers", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
@ResponseBody
public Map<String, Object> uploadCover(@RequestParam("file") MultipartFile file,
        @RequestParam String title) throws IOException {
    // A real application would store file.getInputStream() here.
    return Map.of("title", title, "name", file.getOriginalFilename(),
            "contentType", file.getContentType(), "bytes", file.getSize());
}`

const MULTIPART_OUTPUT = `$ curl -s -F 'file=@cover.bin;type=image/png;filename=cover.png' -F 'title=Dune' localhost:8080/covers
{"bytes":2048,"contentType":"image/png","name":"cover.png","title":"Dune"}

# A 2 MB file with the default 1 MB limit
$ curl -si -F 'file=@big.bin;type=image/png;filename=big.png' -F 'title=Dune' localhost:8080/covers
HTTP/1.1 413
Content-Type: application/problem+json

{"detail":"Maximum upload size exceeded","instance":"/covers","status":413,"title":"Content Too Large"}

# The same file with --spring.servlet.multipart.max-file-size=5MB --spring.servlet.multipart.max-request-size=6MB
{"title":"Dune","name":"big.png","contentType":"image/png","bytes":2097152}`

const REQUEST_ID_FILTER = `package com.example.bookstore;

import java.io.IOException;
import java.util.UUID;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.slf4j.MDC;

import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

@Component
@Order(Ordered.HIGHEST_PRECEDENCE + 10)
public class RequestIdFilter extends OncePerRequestFilter {

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        String id = UUID.randomUUID().toString().substring(0, 8);
        response.setHeader("X-Request-Id", id);
        MDC.put("requestId", id);
        try {
            chain.doFilter(request, response);
        }
        finally {
            MDC.remove("requestId");
        }
    }
}`

const FILTER_REGISTRATION = `package com.example.bookstore;

import org.springframework.boot.web.servlet.FilterRegistrationBean;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration(proxyBeanMethods = false)
class FilterConfiguration {

    // Only requests under /books/* pass through this filter.
    @Bean
    FilterRegistrationBean<AuditFilter> auditFilter() {
        FilterRegistrationBean<AuditFilter> registration = new FilterRegistrationBean<>(new AuditFilter());
        registration.addUrlPatterns("/books/*");
        registration.setOrder(1);
        return registration;
    }
}`

const FILTER_OUTPUT = `$ curl -si localhost:8080/books/1 | grep -E '^X-'
X-Request-Id: 98f86897
X-Audited: true

$ curl -si localhost:8080/settings | grep -E '^X-'
X-Request-Id: 68887948`

const FILTER_ORDER_OUTPUT = `# --logging.level.web=debug
Mapping filters: webMvcObservationFilter urls=[/*] order=-2147483647, auditFilter urls=[/books/*] order=1, resourceUrlEncodingFilter urls=[/*] order=2147483647, characterEncodingFilter urls=[/*] order=-2147483648, requestIdFilter urls=[/*] order=-2147483638, formContentFilter urls=[/*] order=-9900, requestContextFilter urls=[/*] order=-105`

const INTERCEPTOR = `package com.example.bookstore;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import org.springframework.web.method.HandlerMethod;
import org.springframework.web.servlet.HandlerInterceptor;

public class TimingInterceptor implements HandlerInterceptor {

    private static final Logger log = LoggerFactory.getLogger(TimingInterceptor.class);

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) {
        request.setAttribute("startNanos", System.nanoTime());
        return true;
    }

    @Override
    public void afterCompletion(HttpServletRequest request, HttpServletResponse response, Object handler,
            Exception ex) {
        if (handler instanceof HandlerMethod method) {
            long tookMs = (System.nanoTime() - (Long) request.getAttribute("startNanos")) / 1_000_000;
            log.info("{} {} -> {} in {} ms", request.getMethod(), method.getMethod().getName(),
                    response.getStatus(), tookMs);
        }
    }
}`

const INTERCEPTOR_OUTPUT = `c.example.bookstore.TimingInterceptor    : POST create -> 201 in 130 ms
c.example.bookstore.TimingInterceptor    : GET list -> 200 in 99 ms`

const WEB_CONFIGURATION = `package com.example.bookstore;

import org.springframework.context.annotation.Configuration;
import org.springframework.format.FormatterRegistry;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.ViewControllerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration(proxyBeanMethods = false)
public class WebConfiguration implements WebMvcConfigurer {

    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        registry.addInterceptor(new TimingInterceptor()).addPathPatterns("/books/**");
    }

    // Lets a controller take an Isbn parameter: /isbn/978-0-441-01359-3 gives 9780441013593.
    @Override
    public void addFormatters(FormatterRegistry registry) {
        registry.addFormatter(new IsbnFormatter());
    }

    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/books/**")
                .allowedOrigins("https://shop.example.com")
                .allowedMethods("GET", "POST", "DELETE")
                .allowedHeaders("Content-Type", "API-Version")
                .exposedHeaders("Location")
                .maxAge(3600);
    }

    // Serves a template at /about with no controller method.
    @Override
    public void addViewControllers(ViewControllerRegistry registry) {
        registry.addViewController("/about").setViewName("about");
    }
}`

const ENABLE_WEBMVC_OUTPUT = `# After adding @EnableWebMvc to a @Configuration class, the application no longer starts:
Caused by: java.lang.IllegalStateException: Invalid mapping on handler class [com.example.bookstore.InfoController]: public java.lang.String com.example.bookstore.InfoController.v3Plus()
Caused by: java.lang.IllegalStateException: API version specified, but no ApiVersionStrategy configured`

const CSV_CONVERTER = `package com.example.bookstore;

import java.io.IOException;
import java.nio.charset.StandardCharsets;

import org.springframework.http.HttpInputMessage;
import org.springframework.http.HttpOutputMessage;
import org.springframework.http.MediaType;
import org.springframework.http.converter.AbstractHttpMessageConverter;
import org.springframework.http.converter.HttpMessageNotReadableException;

// Writes a single Book as one CSV line when the client asks for text/csv.
public class BookCsvConverter extends AbstractHttpMessageConverter<Book> {

    public BookCsvConverter() {
        super(StandardCharsets.UTF_8, MediaType.parseMediaType("text/csv"));
    }

    @Override
    protected boolean supports(Class<?> type) {
        return Book.class.isAssignableFrom(type);
    }

    @Override
    protected Book readInternal(Class<? extends Book> type, HttpInputMessage input)
            throws HttpMessageNotReadableException {
        throw new HttpMessageNotReadableException("Reading CSV is not supported", input);
    }

    @Override
    protected void writeInternal(Book book, HttpOutputMessage output) throws IOException {
        String line = book.getId() + "," + book.getTitle() + "," + book.getAuthor() + "\\n";
        output.getBody().write(line.getBytes(StandardCharsets.UTF_8));
    }
}`

const CONVERTER_CONFIG = `package com.example.bookstore;

import org.springframework.boot.http.converter.autoconfigure.ServerHttpMessageConvertersCustomizer;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration(proxyBeanMethods = false)
class ConvertersConfiguration {

    @Bean
    ServerHttpMessageConvertersCustomizer bookCsv() {
        return (builder) -> builder.addCustomConverter(new BookCsvConverter());
    }
}`

const CONVERTER_OUTPUT = `# curl sends Accept: */* by default, and the custom converter comes first
$ curl -s localhost:8080/books/1
1,Dune,Frank Herbert

# --spring.mvc.contentnegotiation.default-content-types=application/json
$ curl -s localhost:8080/books/1
{"title":"Dune","author":"Frank Herbert","id":1}

$ curl -s -H 'Accept: text/csv' localhost:8080/books/1
1,Dune,Frank Herbert

# A format no converter can produce
$ curl -s -H 'Accept: application/xml' localhost:8080/books/1
{"detail":"Acceptable representations: [text/csv, application/json, application/*+json].","instance":"/books/1","status":406,"title":"Not Acceptable"}`

const SERVER_OUTPUT = `# --server.servlet.context-path=/shop --server.address=127.0.0.1
Tomcat started on port 8080 (http) with context path '/shop'

$ curl -s -o /dev/null -w '%{http_code}\\n' http://127.0.0.1:8080/settings
404

$ curl -s http://127.0.0.1:8080/shop/settings
{"pageSize":20,"supportEmail":"help@example.com"}

# --server.port=0 picks a free port; read it from the log
Tomcat started on port 53904 (http) with context path '/'`

const COMPRESSION_OUTPUT = `# --server.compression.enabled=true
$ curl -s -o /dev/null -D - -H 'Accept-Encoding: gzip' http://127.0.0.1:8080/shop/big | grep -iE 'HTTP|content-encoding'
HTTP/1.1 200
Content-Encoding: gzip

gzip bytes 133
plain bytes 19501

# A response under 2 KB is not compressed
$ curl -s -o /dev/null -D - -H 'Accept-Encoding: gzip' http://127.0.0.1:8080/shop/settings | grep -iE 'HTTP|content-encoding'
HTTP/1.1 200`

const HTTP2_OUTPUT = `# --server.http2.enabled=true, no SSL: h2c
$ curl -s --http2-prior-knowledge -o /dev/null -w 'version %{http_version}\\n' localhost:8080/settings
version 2

# --server.http2.enabled=true with SSL: h2
$ curl -sk -o /dev/null -w 'version %{http_version} status %{http_code}\\n' https://localhost:8443/settings
version 2 status 200`

const SSL_PROPS = `# A key store file
server.port=8443
server.ssl.key-store=file:/etc/bookstore/bookstore.p12
server.ssl.key-store-password=changeit
server.ssl.key-alias=bookstore

# Or, preferably, an SSL bundle defined under spring.ssl.bundle
server.ssl.bundle=web`

const ACCESS_LOG_PROPS = `server.tomcat.basedir=my-tomcat
server.tomcat.accesslog.enabled=true
server.tomcat.accesslog.pattern=%t %a "%r" %s (%D microseconds)`

const ACCESS_LOG_OUTPUT = `$ cat my-tomcat/logs/access_log.2026-11-04.log
[04/Nov/2026:22:00:14 +0700] 0:0:0:0:0:0:0:1 "GET /settings HTTP/1.1" 200 (65147 microseconds)
[04/Nov/2026:22:00:14 +0700] 0:0:0:0:0:0:0:1 "GET /books/99 HTTP/1.1" 404 (50441 microseconds)`

const TOMCAT_PROPS = `server.tomcat.threads.max=50
server.tomcat.threads.min-spare=5
server.tomcat.accept-count=50
server.tomcat.max-connections=2000
server.tomcat.connection-timeout=5s`

const TOMCAT_CUSTOMIZER = `package com.example.bookstore;

import java.time.Duration;

import org.springframework.boot.tomcat.servlet.TomcatServletWebServerFactory;
import org.springframework.boot.web.server.WebServerFactoryCustomizer;
import org.springframework.stereotype.Component;

@Component
public class TomcatCustomizer implements WebServerFactoryCustomizer<TomcatServletWebServerFactory> {

    @Override
    public void customize(TomcatServletWebServerFactory factory) {
        factory.addConnectorCustomizers((connector) -> connector.setAsyncTimeout(Duration.ofSeconds(20).toMillis()));
    }
}`

const WHEREAMI = `@GetMapping("/whereami")
@ResponseBody
public Map<String, String> whereAmI(jakarta.servlet.http.HttpServletRequest request) {
    return Map.of("self", ServletUriComponentsBuilder.fromCurrentRequest().toUriString(),
            "scheme", request.getScheme(), "remoteAddr", request.getRemoteAddr());
}`

const FORWARD_OUTPUT = `$ curl -s -H 'X-Forwarded-Proto: https' -H 'X-Forwarded-Host: shop.example.com' \\
    -H 'X-Forwarded-For: 203.0.113.7' localhost:8080/whereami

# Default: the headers are ignored
{"scheme":"http","remoteAddr":"0:0:0:0:0:0:0:1","self":"http://localhost:8080/whereami"}

# --server.forward-headers-strategy=native
{"self":"https://shop.example.com/whereami","scheme":"https","remoteAddr":"203.0.113.7"}

# --server.forward-headers-strategy=framework
{"self":"https://shop.example.com/whereami","remoteAddr":"203.0.113.7","scheme":"https"}`

const JETTY_POM = `<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-webmvc</artifactId>
    <exclusions>
        <exclusion>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-tomcat</artifactId>
        </exclusion>
    </exclusions>
</dependency>
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-jetty</artifactId>
</dependency>`

const JETTY_GRADLE = `dependencies {
    implementation('org.springframework.boot:spring-boot-starter-webmvc') {
        exclude group: 'org.springframework.boot', module: 'spring-boot-starter-tomcat'
    }
    implementation "org.springframework.boot:spring-boot-starter-jetty"
}`

const JETTY_OUTPUT = `Jetty started on port 8080 (http/1.1) with context path '/'

$ curl -si localhost:8080/settings
HTTP/1.1 200 OK
Content-Type: application/json
Content-Length: 49

{"pageSize":20,"supportEmail":"help@example.com"}

Commencing graceful shutdown. Waiting for active requests to complete
Graceful shutdown complete`

const SESSION_PROPS = `server.servlet.session.timeout=15m
server.servlet.session.cookie.name=BOOKSESSION
server.servlet.session.cookie.same-site=strict
server.servlet.session.cookie.secure=true
server.servlet.session.cookie.http-only=true`

const SESSION_OUTPUT = `# Defaults
Set-Cookie: JSESSIONID=4D6D8E9E626A850BACC2E9E9502DAF4B; Path=/; HttpOnly

# With the properties above
Set-Cookie: BOOKSESSION=929C344B37DD9C3475C5409881AEE44D; Path=/; Secure; HttpOnly; SameSite=Strict`

const GRACEFUL_OUTPUT = `# A 4-second request is running when the application receives SIGTERM
new request during shutdown: connection refused (curl exit 7)
finished after 4000 ms
in-flight status=200
app exit=143

GracefulShutdown : Commencing graceful shutdown. Waiting for active requests to complete
GracefulShutdown : Graceful shutdown complete

# An 8-second request with --spring.lifecycle.timeout-per-shutdown-phase=2s
in-flight status=000, empty reply from server (curl exit 52)

GracefulShutdown        : Commencing graceful shutdown. Waiting for active requests to complete
DefaultLifecycleProcessor : Shutdown phase 2147482623 ends with 1 bean still running after timeout of 2000ms: [webServerGracefulShutdown]
GracefulShutdown        : Graceful shutdown aborted with one or more requests still active`

const VIRTUAL_OUTPUT = `# Default
$ curl -s localhost:8080/thread
Thread[#46,http-nio-19210-exec-2,5,main]

# --spring.threads.virtual.enabled=true
$ curl -s localhost:8080/thread
VirtualThread[#50,tomcat-handler-0]/runnable@ForkJoinPool-1-worker-1`

const FUNCTIONAL = `package com.example.bookstore;

import java.util.Map;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.MediaType;
import org.springframework.web.servlet.function.RouterFunction;
import org.springframework.web.servlet.function.ServerRequest;
import org.springframework.web.servlet.function.ServerResponse;

import static org.springframework.web.servlet.function.RequestPredicates.accept;
import static org.springframework.web.servlet.function.RouterFunctions.route;

@Configuration(proxyBeanMethods = false)
class StatsRoutes {

    @Bean
    RouterFunction<ServerResponse> statsRouter(BookRepository books) {
        return route()
                .GET("/fn/books/count", accept(MediaType.APPLICATION_JSON),
                        (request) -> ServerResponse.ok().body(Map.of("count", books.count())))
                .GET("/fn/books/{id}", (request) -> findBook(books, request))
                .build();
    }

    private ServerResponse findBook(BookRepository books, ServerRequest request) {
        return books.findById(Long.valueOf(request.pathVariable("id")))
                .map((book) -> ServerResponse.ok().body(book))
                .orElseGet(() -> ServerResponse.notFound().build());
    }
}`

const FUNCTIONAL_OUTPUT = `$ curl -s -H 'Accept: application/json' localhost:8080/fn/books/count
{"count":2}

$ curl -si localhost:8080/fn/books/99
HTTP/1.1 404
Content-Length: 0`

const FLUX_POM = `<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-webflux</artifactId>
</dependency>
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-webflux-test</artifactId>
    <scope>test</scope>
</dependency>`

const FLUX_CONTROLLER = `package com.example.fluxbooks;

import java.time.Duration;

import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/books")
public class BookController {

    public record Book(Long id, String title) {
    }

    private final Flux<Book> books = Flux.just(new Book(1L, "Dune"), new Book(2L, "Neuromancer"));

    @GetMapping
    public Flux<Book> list() {
        return this.books;
    }

    @GetMapping("/{id}")
    public Mono<Book> get(@PathVariable Long id) {
        return this.books.filter((book) -> book.id().equals(id))
                .next()
                .switchIfEmpty(Mono.error(new ResponseStatusException(HttpStatus.NOT_FOUND)));
    }

    // Server-sent events: one element every 500 ms, without holding a thread in between.
    @GetMapping(path = "/stream", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public Flux<Book> stream() {
        return this.books.delayElements(Duration.ofMillis(500));
    }
}`

const FLUX_OUTPUT = `Netty started on port 8080 (http)

$ curl -s localhost:8080/books
[{"id":1,"title":"Dune"},{"id":2,"title":"Neuromancer"}]

$ curl -si localhost:8080/books/9
HTTP/1.1 404 Not Found
Content-Type: application/json
Content-Length: 116

{"timestamp":"2026-11-04T10:43:21.114Z","path":"/books/9","status":404,"error":"Not Found","requestId":"a172e2d5-3"}

$ curl -sN localhost:8080/books/stream
data:{"id":1,"title":"Dune"}

data:{"id":2,"title":"Neuromancer"}`

const DOCS = 'https://docs.spring.io/spring-boot'
const FRAMEWORK = 'https://docs.spring.io/spring-framework/reference'

const references = [
  { href: `${DOCS}/reference/web/servlet.html`, en: 'Servlet web applications', km: 'កម្មវិធី web ប្រភេទ servlet' },
  { href: `${DOCS}/reference/web/reactive.html`, en: 'Reactive web applications', km: 'កម្មវិធី web ប្រភេទ reactive' },
  { href: `${DOCS}/reference/web/graceful-shutdown.html`, en: 'Graceful shutdown', km: 'Graceful shutdown' },
  { href: `${DOCS}/how-to/spring-mvc.html`, en: 'How-to: Spring MVC', km: 'How-to៖ Spring MVC' },
  { href: `${DOCS}/how-to/webserver.html`, en: 'How-to: embedded web servers', km: 'How-to៖ embedded web servers' },
  { href: `${DOCS}/appendix/application-properties/index.html`, en: 'Common application properties', km: 'Application properties ទូទៅ' },
  { href: `${FRAMEWORK}/web/webmvc.html`, en: 'Spring Framework: Spring MVC', km: 'Spring Framework៖ Spring MVC' },
  { href: `${FRAMEWORK}/web/webmvc/mvc-controller/ann-methods.html`, en: 'Spring Framework: handler methods', km: 'Spring Framework៖ handler methods' },
  { href: `${FRAMEWORK}/web/webmvc/mvc-ann-rest-exceptions.html`, en: 'Spring Framework: error responses', km: 'Spring Framework៖ error responses' },
  { href: `${FRAMEWORK}/web/webmvc-versioning.html`, en: 'Spring Framework: API versioning', km: 'Spring Framework៖ API versioning' },
  { href: `${FRAMEWORK}/web/webmvc-cors.html`, en: 'Spring Framework: CORS', km: 'Spring Framework៖ CORS' },
  { href: `${FRAMEWORK}/web/webmvc-functional.html`, en: 'Spring Framework: functional endpoints', km: 'Spring Framework៖ functional endpoints' },
  { href: `${FRAMEWORK}/web/webmvc/mvc-config.html`, en: 'Spring Framework: MVC configuration', km: 'Spring Framework៖ ការកំណត់ MVC' },
  { href: `${FRAMEWORK}/web/webflux.html`, en: 'Spring Framework: WebFlux', km: 'Spring Framework៖ WebFlux' },
  { href: `${FRAMEWORK}/core/validation/beanvalidation.html`, en: 'Spring Framework: Bean Validation', km: 'Spring Framework៖ Bean Validation' },
  { href: 'https://www.rfc-editor.org/rfc/rfc9457', en: 'RFC 9457: Problem Details', km: 'RFC 9457៖ Problem Details' },
  { href: 'https://www.thymeleaf.org/documentation.html', en: 'Thymeleaf documentation', km: 'ឯកសារ Thymeleaf' },
  { href: `${DOCS}/reference/web/spring-graphql.html`, en: 'Spring for GraphQL', km: 'Spring for GraphQL' },
  { href: `${DOCS}/reference/web/spring-hateoas.html`, en: 'Spring HATEOAS', km: 'Spring HATEOAS' },
  { href: `${DOCS}/reference/web/spring-session.html`, en: 'Spring Session', km: 'Spring Session' },
  { href: `${DOCS}/reference/messaging/websockets.html`, en: 'WebSockets', km: 'WebSockets' },
]

export const webDoc: Doc = {
  id: 'doc-spring-boot-web',
  slug: 'spring-boot-web',
  title: {
    en: 'Web Applications and REST APIs',
    km: 'កម្មវិធី Web និង REST APIs',
  },
  categoryId: 'spring-boot',
  body: {
    en: (
      <>
        <p className="doc__lede">
          This page builds the <code>bookstore</code> REST API with Spring MVC, then
          goes through what surrounds it: request binding, validation, error
          responses, API versioning, CORS, static files, uploads, filters and the
          embedded server. It ends with WebFlux and pointers to WebSockets, GraphQL,
          HATEOAS and Spring Session. Everything targets Spring Boot{' '}
          {SPRING_BOOT_VERSION}, and every output comes from a real run.
        </p>

        <div className="doc__note">
          Turn on Problem Details from the start with{' '}
          <code>spring.mvc.problemdetails.enabled=true</code>, then add one{' '}
          <code>@RestControllerAdvice</code> that extends{' '}
          <code>ResponseEntityExceptionHandler</code>. The default is off, and the
          property alone leaves gaps: a validation failure does not say which field
          is wrong, and an unexpected exception still returns a different JSON shape.
          Section 6 shows both gaps and the advice class that closes them. Clients
          then see one error format everywhere, which is hard to change later.
        </div>

        <h2>1. The Spring MVC stack</h2>
        <p>
          Add <code>spring-boot-starter-webmvc</code>. It brings Spring MVC, Jackson
          and embedded Tomcat. The older name <code>spring-boot-starter-web</code> is
          deprecated in Spring Boot 4. Validation is separate, in{' '}
          <code>spring-boot-starter-validation</code>. For how a request travels
          through the application, see{' '}
          <Link to="/docs/spring-boot-docs">the guide</Link>.
        </p>
        <p>
          Boot&apos;s auto-configuration of Spring MVC adds static file serving,
          automatic registration of <code>Converter</code> and{' '}
          <code>Formatter</code> beans, JSON through message converters, the welcome
          page and the <code>/error</code> mapping. Choose Spring MVC for most
          applications; section 19 explains when WebFlux is the better fit.
        </p>

        <h2>2. The bookstore REST API</h2>
        <p>
          The application stores books in a database and exposes create, read and
          delete operations. <Link to="/docs/spring-boot-data">Data Access</Link> covers
          the persistence side in depth. There are four pieces.
        </p>
        <h3>The entity</h3>
        <p>
          <code>Book</code> maps to a database table. JPA requires a no-argument
          constructor, which can be <code>protected</code>.
        </p>
        <pre>
          <code>{BOOK_ENTITY}</code>
        </pre>
        <h3>The repository</h3>
        <p>
          Spring Data implements this interface at runtime, including{' '}
          <code>findByAuthorIgnoreCase</code>, whose query it derives from the method
          name.
        </p>
        <pre>
          <code>{BOOK_REPOSITORY}</code>
        </pre>
        <h3>The request body</h3>
        <p>
          <code>NewBook</code> is a record that describes what a client may send. Using
          it rather than the entity stops a client from setting <code>id</code> or any
          field you add later. Apply the same thinking to responses before going to
          production: returning the entity is short, as here, but it ties your public
          JSON to your table design.
        </p>
        <pre>
          <code>{NEW_BOOK}</code>
        </pre>
        <h3>The controller</h3>
        <pre>
          <code>{BOOK_CONTROLLER}</code>
        </pre>
        <p>
          <code>@RestController</code> means return values become the response body
          instead of naming a view. Constructor injection supplies the repository.
          Larger applications put a <code>@Service</code> between the controller and
          the repository for business rules and transactions.
        </p>
        <h3>Trying it</h3>
        <pre>
          <code>{WALKTHROUGH_OUTPUT}</code>
        </pre>

        <h2>3. Request mapping</h2>
        <p>
          <code>@RequestMapping</code> on the class sets a path prefix, and{' '}
          <code>@GetMapping</code>, <code>@PostMapping</code>,{' '}
          <code>@PutMapping</code>, <code>@PatchMapping</code> and{' '}
          <code>@DeleteMapping</code> on methods add the HTTP method and the rest of
          the path. Spring MVC picks the method using all of these conditions:
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Attribute</th>
                <th>Matches on</th>
                <th>If nothing matches</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>path</code></td>
                <td>The URL, with variables such as <code>{'/books/{id}'}</code></td>
                <td>404</td>
              </tr>
              <tr>
                <td>The HTTP method</td>
                <td><code>GET</code>, <code>POST</code> and so on</td>
                <td>405, with an <code>Allow</code> header</td>
              </tr>
              <tr>
                <td><code>consumes</code></td>
                <td>The request <code>Content-Type</code></td>
                <td>415</td>
              </tr>
              <tr>
                <td><code>produces</code></td>
                <td>The request <code>Accept</code> header</td>
                <td>406</td>
              </tr>
              <tr>
                <td><code>params</code>, <code>headers</code></td>
                <td>A parameter or header is present or has a value</td>
                <td>The method does not match, and another may</td>
              </tr>
              <tr>
                <td><code>version</code></td>
                <td>The API version; see section 8</td>
                <td>400</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          A literal path beats a path with a variable, so{' '}
          <code>/books/search</code> wins over <code>{'/books/{id}'}</code>. But if the
          literal method fails another condition, the variable path takes the request,
          which produces a confusing error, as the last example in section 4 shows.
          Suffix matching is off, so <code>/books/1.json</code> does not match{' '}
          <code>{'/books/{id}'}</code> as the number 1. Boot uses the{' '}
          <code>PathPatternParser</code> strategy by default (
          <code>spring.mvc.pathmatch.matching-strategy</code>).
        </p>

        <h2>4. Argument binding</h2>
        <p>
          Spring MVC fills each method parameter from the request, converting text to
          the declared type.
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Parameter</th>
                <th>Reads</th>
                <th>Notes</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>@PathVariable</code></td>
                <td>A <code>{'{name}'}</code> in the URL</td>
                <td>Required.</td>
              </tr>
              <tr>
                <td><code>@RequestParam</code></td>
                <td>A query or form parameter</td>
                <td>Required unless you set <code>required = false</code> or <code>defaultValue</code>.</td>
              </tr>
              <tr>
                <td><code>@RequestHeader</code></td>
                <td>A request header</td>
                <td>Same rules as <code>@RequestParam</code>.</td>
              </tr>
              <tr>
                <td><code>@CookieValue</code></td>
                <td>A cookie</td>
                <td>Same rules as <code>@RequestParam</code>.</td>
              </tr>
              <tr>
                <td><code>@RequestBody</code></td>
                <td>The body, through a message converter</td>
                <td>Usually JSON. Add <code>@Valid</code> to validate it.</td>
              </tr>
              <tr>
                <td>A record or class with no annotation</td>
                <td>Query parameters, matched to components by name</td>
                <td>Good for search forms with many optional parameters.</td>
              </tr>
              <tr>
                <td><code>MultipartFile</code></td>
                <td>An uploaded file</td>
                <td>See section 12.</td>
              </tr>
              <tr>
                <td><code>Locale</code>, <code>HttpServletRequest</code>, <code>HttpSession</code></td>
                <td>The request context</td>
                <td>Injected with no annotation.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <pre>
          <code>{SEARCH_CONTROLLER}</code>
        </pre>
        <pre>
          <code>{BINDING_OUTPUT}</code>
        </pre>
        <p>
          When binding fails, your method never runs and the client gets a 400. Each of
          these is real output with Problem Details on:
        </p>
        <pre>
          <code>{BINDING_ERRORS_OUTPUT}</code>
        </pre>
        <p>
          Dates in query parameters need an agreed format. Use{' '}
          <code>@DateTimeFormat</code> on the parameter as above, or set{' '}
          <code>spring.mvc.format.date</code>, <code>spring.mvc.format.time</code> and{' '}
          <code>spring.mvc.format.date-time</code> for the whole application. Spring MVC
          has its own conversion service, separate from the one for configuration
          properties, so <code>Duration</code> formats such as <code>10s</code> do not
          work in request parameters unless you register a converter. To support your
          own type, register a <code>Formatter</code>, as section 13 shows.
        </p>

        <h2>5. Response status and ResponseEntity</h2>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>You write</th>
                <th>Status</th>
                <th>Use it for</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Return an object</td>
                <td>200</td>
                <td>Normal reads.</td>
              </tr>
              <tr>
                <td><code>@ResponseStatus(HttpStatus.NO_CONTENT)</code> on a <code>void</code> method</td>
                <td>204</td>
                <td>A fixed status other than 200.</td>
              </tr>
              <tr>
                <td><code>ResponseEntity</code></td>
                <td>Whatever you set</td>
                <td>A status decided at runtime, or custom headers, such as <code>Location</code> after a create.</td>
              </tr>
              <tr>
                <td>Throw <code>ResponseStatusException</code></td>
                <td>Whatever you pass</td>
                <td>A quick error with no custom exception class.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <pre>
          <code>{ENTITY_DEMO}</code>
        </pre>
        <pre>
          <code>{ENTITY_OUTPUT}</code>
        </pre>
        <p>
          Return 201 with a <code>Location</code> header after a create, and 204 after a
          delete. Use 404 for a missing resource and 409 for a conflict with its current
          state. Do not return 200 with an error inside the body, because clients and
          monitoring read the status first.
        </p>

        <h3>Validation</h3>
        <p>
          With <code>spring-boot-starter-validation</code>, constraints such as{' '}
          <code>@NotBlank</code>, <code>@Size</code>, <code>@Email</code>,{' '}
          <code>@Min</code> and <code>@NotEmpty</code> become active. There are two
          kinds of failure, and they produce different errors:
        </p>
        <ul>
          <li>
            <strong>An object parameter marked <code>@Valid</code></strong>, usually a{' '}
            <code>@RequestBody</code>, throws{' '}
            <code>MethodArgumentNotValidException</code>, which lists the fields. Without{' '}
            <code>@Valid</code>, constraints on the object are silently skipped. To check
            nested objects or list items, put <code>@Valid</code> on them as well.
          </li>
          <li>
            <strong>A constraint directly on a parameter</strong>, such as{' '}
            <code>@Size</code> on a <code>@PathVariable</code>, is checked by Spring MVC
            without any class-level annotation and throws{' '}
            <code>HandlerMethodValidationException</code>.
          </li>
        </ul>
        <pre>
          <code>{NEW_ORDER}</code>
        </pre>
        <pre>
          <code>{ORDER_CONTROLLER}</code>
        </pre>
        <p>This output includes the field list added by the advice class in section 6:</p>
        <pre>
          <code>{VALIDATION_OUTPUT}</code>
        </pre>
        <p>
          Validation in services and other non-web beans is covered under{' '}
          <Link to="/docs/spring-boot-integration">method validation</Link>. For messages
          in several languages, see{' '}
          <Link to="/docs/spring-boot-core-features">internationalization</Link>.
        </p>

        <h2>6. Error handling</h2>
        <p>An exception in a controller goes through these steps:</p>
        <ol>
          <li>Spring MVC looks for a matching <code>@ExceptionHandler</code> in the controller, then in <code>@ControllerAdvice</code> classes.</li>
          <li>It checks for <code>ErrorResponse</code> types, <code>ResponseStatusException</code> and <code>@ResponseStatus</code> on the exception.</li>
          <li>If nothing has written a response, the servlet container forwards to <code>/error</code>, which Boot&apos;s <code>BasicErrorController</code> handles. It returns JSON to machines and an HTML page to browsers.</li>
        </ol>

        <h3>The default /error response</h3>
        <p>With Problem Details off and no advice class, errors look like this:</p>
        <pre>
          <code>{DEFAULT_ERROR_OUTPUT}</code>
        </pre>
        <p>
          The defaults reveal little on purpose. Note that a validation failure does not
          say which field failed. These properties change what is included:
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Property</th>
                <th>Default</th>
                <th>Values and effect</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>spring.web.error.include-message</code></td>
                <td><code>never</code></td>
                <td><code>never</code>, <code>always</code>, <code>on_param</code>. Includes the exception message.</td>
              </tr>
              <tr>
                <td><code>spring.web.error.include-binding-errors</code></td>
                <td><code>never</code></td>
                <td>Same values. Includes validation errors.</td>
              </tr>
              <tr>
                <td><code>spring.web.error.include-stacktrace</code></td>
                <td><code>never</code></td>
                <td>Same values. Includes the stack trace.</td>
              </tr>
              <tr>
                <td><code>spring.web.error.include-path</code></td>
                <td><code>always</code></td>
                <td><code>never</code>, <code>always</code>, <code>on_param</code>. Includes the request path.</td>
              </tr>
              <tr>
                <td><code>spring.web.error.include-exception</code></td>
                <td><code>false</code></td>
                <td>Includes the exception class name.</td>
              </tr>
              <tr>
                <td><code>spring.web.error.path</code></td>
                <td><code>/error</code></td>
                <td>The path of the error controller.</td>
              </tr>
              <tr>
                <td><code>spring.web.error.whitelabel.enabled</code></td>
                <td><code>true</code></td>
                <td>Set <code>false</code> to get the servlet container&apos;s own HTML page instead.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          In Spring Boot 4 these replaced the <code>server.error.*</code> names.
        </p>
        <pre>
          <code>{INCLUDE_OUTPUT}</code>
        </pre>
        <p>
          <strong>Do not use <code>include-message=always</code> in production.</strong>{' '}
          As the output shows, exception messages can contain internal details. With{' '}
          <code>on_param</code>, anyone can add <code>?message=true</code> to the URL and
          see the same thing.
        </p>

        <h3>Problem Details</h3>
        <p>
          RFC 9457 defines a standard JSON error format, sent as{' '}
          <code>application/problem+json</code>, with the fields <code>type</code>,{' '}
          <code>title</code>, <code>status</code>, <code>detail</code> and{' '}
          <code>instance</code>. Setting <code>spring.mvc.problemdetails.enabled=true</code>{' '}
          applies it to exceptions that Spring MVC itself raises. Two gaps remain:
        </p>
        <pre>
          <code>{PROBLEM_ONLY_OUTPUT}</code>
        </pre>
        <p>
          The validation error still has no field list, and an unexpected exception
          still goes to <code>/error</code>, with a different shape and content type.
        </p>

        <h3>A complete handler with @RestControllerAdvice</h3>
        <p>
          <code>@RestControllerAdvice</code> applies its <code>@ExceptionHandler</code>{' '}
          methods to all controllers. Extending{' '}
          <code>ResponseEntityExceptionHandler</code> gives you Problem Details for every
          Spring MVC exception, and methods you can override. We confirmed that with this
          class in place, responses stay in Problem Details format even with the property
          set to <code>false</code>.
        </p>
        <pre>
          <code>{EXCEPTION_HANDLER}</code>
        </pre>
        <p>Define your own exceptions in the business layer:</p>
        <pre>
          <code>{NOT_FOUND_EXCEPTION}</code>
        </pre>
        <p>
          An exception can also carry its own response by extending{' '}
          <code>ErrorResponseException</code>, with no handler method needed:
        </p>
        <pre>
          <code>{UNAVAILABLE_EXCEPTION}</code>
        </pre>
        <pre>
          <code>{HANDLER_OUTPUT}</code>
        </pre>
        <p>
          <code>setProperty</code> adds extra members such as <code>bookId</code>. Set{' '}
          <code>type</code> to a URL that documents the error if clients need to
          distinguish errors programmatically. A catch-all handler like{' '}
          <code>handleUnexpected</code> must log, because otherwise the exception
          disappears. It also takes over from <code>/error</code>: with it in place, a
          browser asking for <code>/boom</code> received JSON rather than the HTML error
          page.
        </p>
        <p>
          To change the default error JSON without replacing the mechanism, define an{' '}
          <code>ErrorAttributes</code> bean (package{' '}
          <code>org.springframework.boot.webmvc.error</code>). To replace it, implement{' '}
          <code>ErrorController</code>.
        </p>

        <h3>HTML error pages</h3>
        <p>
          For browser clients, add files named after the status code or a range such as{' '}
          <code>5xx</code> to an <code>error</code> directory:
        </p>
        <pre>
          <code>{ERROR_PAGE_TREE}</code>
        </pre>
        <pre>
          <code>{ERROR_PAGE_OUTPUT}</code>
        </pre>
        <p>
          The last example is a real trap for applications that mix pages and an API.
          Once Problem Details handles an exception, the response is JSON whatever the{' '}
          <code>Accept</code> header says, and your <code>404.html</code> is never used.
          For a mixed application, limit the advice to API controllers with{' '}
          <code>basePackageClasses</code>, and leave Problem Details off. For more complex
          rules, implement <code>ErrorViewResolver</code> (package{' '}
          <code>org.springframework.boot.webmvc.autoconfigure.error</code>).
        </p>

        <h2>7. JSON rendering</h2>
        <p>
          Jackson 3 turns return values into JSON and <code>@RequestBody</code> JSON into
          objects. All JSON topics, including the <code>spring.jackson.*</code> properties,
          custom serializers and the field order you see in these outputs, are on the{' '}
          <Link to="/docs/spring-boot-core-features">Core Features</Link> page.
        </p>

        <h2>8. API versioning</h2>
        <p>
          Spring Framework 7 lets the same path map to different methods by API version.
          Configure where the version comes from, then add <code>version</code> to the
          mappings:
        </p>
        <pre>
          <code>{VERSION_PROPS}</code>
        </pre>
        <pre>
          <code>{VERSION_CONTROLLER}</code>
        </pre>
        <pre>
          <code>{VERSION_OUTPUT}</code>
        </pre>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Property</th>
                <th>Meaning</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>spring.mvc.apiversion.use.header</code></td>
                <td>Read the version from this header.</td>
              </tr>
              <tr>
                <td><code>spring.mvc.apiversion.use.query-parameter</code></td>
                <td>Read it from this query parameter.</td>
              </tr>
              <tr>
                <td><code>spring.mvc.apiversion.use.path-segment</code></td>
                <td>Read it from the path segment at this index, starting at 0.</td>
              </tr>
              <tr>
                <td><code>{'spring.mvc.apiversion.use.media-type-parameter.<media-type>'}</code></td>
                <td>Read it from this parameter of the media type.</td>
              </tr>
              <tr>
                <td><code>spring.mvc.apiversion.default</code></td>
                <td>The version when a request has none.</td>
              </tr>
              <tr>
                <td><code>spring.mvc.apiversion.required</code></td>
                <td>Reject requests with no version. Cannot be combined with a default: startup fails with <code>versionRequired cannot be set to true if a defaultVersion is also configured</code>.</td>
              </tr>
              <tr>
                <td><code>spring.mvc.apiversion.supported</code></td>
                <td>Extra accepted versions, on top of those detected from mappings.</td>
              </tr>
              <tr>
                <td><code>spring.mvc.apiversion.detect-supported</code></td>
                <td>Whether to detect supported versions from mappings.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <pre>
          <code>{VERSION_STRATEGIES_OUTPUT}</code>
        </pre>
        <p>
          Three behaviours to plan for. A version that no mapping declares is rejected,
          so <code>3+</code> does not accept 5 until 5 is listed in{' '}
          <code>supported</code>. A mapping with no <code>version</code> still rejects an
          unsupported version: <code>GET /settings</code> with <code>API-Version: 9</code>{' '}
          returned the same 400. And the path-segment strategy applies to every request,
          so a path outside the versioned structure, such as <code>/settings</code>, fails.
          Use the header strategy unless you have a reason not to, because it keeps URLs
          stable and affects unversioned paths least.
        </p>
        <p>
          To announce the end of a version, configure a deprecation handler. Clients then
          receive standard headers on each response for that version. Our handler below
          marks version 1, which is also the default, so every unversioned request gets
          them too.
        </p>
        <pre>
          <code>{VERSION_DEPRECATION}</code>
        </pre>
        <pre>
          <code>{VERSION_DEPRECATION_OUTPUT}</code>
        </pre>
        <p>
          For more control, define <code>ApiVersionResolver</code>,{' '}
          <code>ApiVersionParser</code> or <code>ApiVersionDeprecationHandler</code> beans,
          which Boot injects into the Spring MVC configuration. The output above also
          shows that versions are parsed as semantic versions, which is why 9 appears as{' '}
          <code>9.0.0</code>. WebFlux has the same properties under{' '}
          <code>spring.webflux.apiversion.*</code>.
        </p>

        <h2>9. CORS</h2>
        <p>
          Browsers block JavaScript from reading a response from a different origin
          (scheme, host and port) unless the server allows it. This is Cross-Origin
          Resource Sharing. For requests that are not simple, the browser first sends an{' '}
          <code>OPTIONS</code> request, called a preflight. CORS only concerns browsers:
          curl and other servers ignore it, so it is not an access control mechanism.
        </p>
        <p>Configure it globally on a <code>WebMvcConfigurer</code>:</p>
        <pre>
          <code>{CORS_CONFIG}</code>
        </pre>
        <p>Or on one controller or method:</p>
        <pre>
          <code>{CROSS_ORIGIN}</code>
        </pre>
        <pre>
          <code>{CORS_OUTPUT}</code>
        </pre>
        <p>
          Name exact origins. Use <code>*</code> only for public, read-only data, and never
          together with credentials. A response header that JavaScript needs to read, such
          as <code>Location</code>, must be listed in <code>exposedHeaders</code>. If you
          use Spring Security, it must also know about CORS, or its filter rejects the
          preflight first; see <Link to="/docs/spring-boot-security">Security</Link>.
        </p>

        <h2>10. Static content, welcome page and WebJars</h2>
        <p>
          Boot serves files from <code>/static</code>, <code>/public</code>,{' '}
          <code>/resources</code> and <code>/META-INF/resources</code> on the classpath. Do
          not use <code>src/main/webapp</code> with jar packaging, because most build tools
          silently leave it out. <code>index.html</code> becomes the page at <code>/</code>{' '}
          unless a controller maps that path, and <code>favicon.ico</code> is picked up
          automatically.
        </p>
        <pre>
          <code>{STATIC_TREE}</code>
        </pre>
        <p>
          WebJars package front-end libraries as jars, served under{' '}
          <code>/webjars/**</code>. Adding <code>webjars-locator-lite</code> lets you leave
          the version out of the URL, so upgrading a library does not change your HTML.
        </p>
        <pre>
          <code>{WEBJAR_POM}</code>
        </pre>
        <pre>
          <code>{STATIC_OUTPUT}</code>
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
                <td><code>spring.mvc.static-path-pattern</code></td>
                <td><code>/**</code></td>
                <td>The URL under which files are served. Changing it also removes the welcome page at <code>/</code>, as the output shows.</td>
              </tr>
              <tr>
                <td><code>spring.web.resources.static-locations</code></td>
                <td>The four directories above</td>
                <td>Replaces the list of locations.</td>
              </tr>
              <tr>
                <td><code>spring.web.resources.cache.period</code></td>
                <td>None</td>
                <td>Sets <code>Cache-Control: max-age</code>.</td>
              </tr>
              <tr>
                <td><code>spring.web.resources.add-mappings</code></td>
                <td><code>true</code></td>
                <td>Set <code>false</code> to serve no static files.</td>
              </tr>
              <tr>
                <td><code>spring.mvc.webjars-path-pattern</code></td>
                <td><code>/webjars/**</code></td>
                <td>The URL for WebJars.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          To use long cache periods safely, enable content hashing, which puts a hash of
          each file in its URL. Thymeleaf and FreeMarker rewrite the links automatically.
          We ran this configuration and confirmed the application serves files with it,
          but did not exercise link rewriting.
        </p>
        <pre>
          <code>{CACHE_BUSTING}</code>
        </pre>

        <h2>11. Template engines</h2>
        <p>
          For server-rendered HTML, add a template engine. Boot auto-configures Thymeleaf,
          FreeMarker, Mustache and Groovy templates, and reads templates from{' '}
          <code>src/main/resources/templates</code>. Choose Thymeleaf unless you have a
          reason not to, because its templates are valid HTML and it has the widest Spring
          integration. Avoid JSP: it does not work from an executable jar and has other
          limits with embedded servers.
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Engine</th>
                <th>Starter</th>
                <th>File extension</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Thymeleaf</td>
                <td><code>spring-boot-starter-thymeleaf</code></td>
                <td><code>.html</code></td>
              </tr>
              <tr>
                <td>FreeMarker</td>
                <td><code>spring-boot-starter-freemarker</code></td>
                <td><code>.ftlh</code></td>
              </tr>
              <tr>
                <td>Mustache</td>
                <td><code>spring-boot-starter-mustache</code></td>
                <td><code>.mustache</code></td>
              </tr>
              <tr>
                <td>Groovy templates</td>
                <td><code>spring-boot-starter-groovy-templates</code></td>
                <td><code>.tpl</code></td>
              </tr>
            </tbody>
          </table>
        </div>
        <pre>
          <code>{THYMELEAF_POM}</code>
        </pre>
        <p>
          Use <code>@Controller</code>, not <code>@RestController</code>, so the returned
          string is a view name rather than the response body.
        </p>
        <pre>
          <code>{THYMELEAF_CONTROLLER}</code>
        </pre>
        <pre>
          <code>{THYMELEAF_TEMPLATE}</code>
        </pre>
        <pre>
          <code>{THYMELEAF_OUTPUT}</code>
        </pre>
        <p>
          Thymeleaf caches templates by default (<code>spring.thymeleaf.cache=true</code>),
          and <Link to="/docs/spring-boot-getting-started">DevTools</Link> turns that off in
          development so edits appear on refresh.
        </p>

        <h2>12. Multipart uploads</h2>
        <p>
          Boot enables servlet multipart support, so a <code>MultipartFile</code> parameter
          works without extra dependencies. Check the size and type yourself, never trust{' '}
          <code>getOriginalFilename()</code> as a path, and copy large files from the input
          stream rather than reading them into memory.
        </p>
        <pre>
          <code>{MULTIPART_CONTROLLER}</code>
        </pre>
        <pre>
          <code>{MULTIPART_OUTPUT}</code>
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
                <td><code>spring.servlet.multipart.max-file-size</code></td>
                <td><code>1MB</code></td>
                <td>Limit per file. <code>-1</code> means no limit.</td>
              </tr>
              <tr>
                <td><code>spring.servlet.multipart.max-request-size</code></td>
                <td><code>10MB</code></td>
                <td>Limit for the whole request.</td>
              </tr>
              <tr>
                <td><code>spring.servlet.multipart.file-size-threshold</code></td>
                <td><code>0B</code></td>
                <td>Size above which a file is written to disk.</td>
              </tr>
              <tr>
                <td><code>spring.servlet.multipart.location</code></td>
                <td>The server&apos;s temporary directory</td>
                <td>Where those files go.</td>
              </tr>
              <tr>
                <td><code>spring.servlet.multipart.resolve-lazily</code></td>
                <td><code>false</code></td>
                <td>Parse the upload on first access rather than up front.</td>
              </tr>
              <tr>
                <td><code>server.tomcat.max-part-count</code></td>
                <td><code>50</code></td>
                <td>Tomcat&apos;s limit on the number of parts in a request.</td>
              </tr>
              <tr>
                <td><code>server.tomcat.max-swallow-size</code></td>
                <td><code>2MB</code></td>
                <td>How much of a rejected body Tomcat reads before closing the connection.</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2>13. Filters, interceptors and WebMvcConfigurer</h2>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th></th>
                <th>Filter</th>
                <th>Interceptor</th>
                <th>Aspect</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Belongs to</td>
                <td>The servlet container</td>
                <td>Spring MVC</td>
                <td>Spring beans</td>
              </tr>
              <tr>
                <td>Runs</td>
                <td>Around everything, including static files and errors</td>
                <td>Around the chosen handler</td>
                <td>Around selected bean methods</td>
              </tr>
              <tr>
                <td>Knows the handler method</td>
                <td>No</td>
                <td>Yes</td>
                <td>Yes</td>
              </tr>
              <tr>
                <td>Can wrap the request or response</td>
                <td>Yes</td>
                <td>No</td>
                <td>No</td>
              </tr>
              <tr>
                <td>Choose it for</td>
                <td>Security, request IDs, CORS, compression, body wrapping</td>
                <td>Logging or checks tied to controllers</td>
                <td>Rules on services, not HTTP</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h3>Filters</h3>
        <p>
          Any <code>Filter</code> bean is registered for all URLs. Extend{' '}
          <code>OncePerRequestFilter</code> so it does not run twice when a request is
          forwarded internally. Control the order with <code>@Order</code> on the class;{' '}
          <code>@Order</code> on a <code>@Bean</code> method has no effect on filters.
        </p>
        <pre>
          <code>{REQUEST_ID_FILTER}</code>
        </pre>
        <p>
          Use <code>FilterRegistrationBean</code> to limit a filter to certain URLs or set
          its order from outside the class. <code>@FilterRegistration</code> is an annotation
          form of the same thing.
        </p>
        <pre>
          <code>{FILTER_REGISTRATION}</code>
        </pre>
        <pre>
          <code>{FILTER_OUTPUT}</code>
        </pre>
        <p>To see every filter and its order, set <code>logging.level.web=debug</code>:</p>
        <pre>
          <code>{FILTER_ORDER_OUTPUT}</code>
        </pre>
        <p>
          Filters start very early. Do not make one depend on your <code>DataSource</code>{' '}
          or JPA beans, because that forces them to initialize too soon. To add a servlet or
          listener, declare it as a bean in the same way, with{' '}
          <code>ServletRegistrationBean</code> if you need its mapping. Classes annotated
          with <code>@WebServlet</code>, <code>@WebFilter</code> or <code>@WebListener</code>{' '}
          need <code>@ServletComponentScan</code>.
        </p>

        <h3>Interceptors</h3>
        <pre>
          <code>{INTERCEPTOR}</code>
        </pre>
        <pre>
          <code>{INTERCEPTOR_OUTPUT}</code>
        </pre>
        <p>
          Return <code>false</code> from <code>preHandle</code> to stop the request. Unlike
          a filter, an interceptor knows which controller method will run.
        </p>

        <h3>WebMvcConfigurer, and why not @EnableWebMvc</h3>
        <p>
          A <code>@Configuration</code> class that implements{' '}
          <code>WebMvcConfigurer</code> adds to Boot&apos;s setup. It is the place for
          interceptors, formatters, CORS and view controllers:
        </p>
        <pre>
          <code>{WEB_CONFIGURATION}</code>
        </pre>
        <p>
          <strong>Do not add <code>@EnableWebMvc</code>.</strong> Many older tutorials do,
          but it switches off Boot&apos;s Spring MVC auto-configuration completely: the{' '}
          <code>spring.mvc.*</code> properties, static file handling and the rest. On our
          application, the effect was immediate:
        </p>
        <pre>
          <code>{ENABLE_WEBMVC_OUTPUT}</code>
        </pre>
        <p>
          The <code>spring.mvc.apiversion.*</code> properties were no longer read, so the{' '}
          <code>version</code> mappings had nothing to work with. Use{' '}
          <code>@EnableWebMvc</code> only if you truly want to configure all of Spring MVC by
          hand. To replace <code>RequestMappingHandlerMapping</code> and similar core objects
          while keeping everything else, declare a <code>WebMvcRegistrations</code> bean.
        </p>

        <h2>14. Message converters</h2>
        <p>
          An <code>HttpMessageConverter</code> turns a request body into an object and an
          object into a response body. The <code>Accept</code> and{' '}
          <code>Content-Type</code> headers decide which one is used. Boot registers JSON and
          string converters, among others. To add your own, declare a{' '}
          <code>ServerHttpMessageConvertersCustomizer</code>. Use{' '}
          <code>ClientHttpMessageConvertersCustomizer</code> for HTTP clients.
        </p>
        <pre>
          <code>{CSV_CONVERTER}</code>
        </pre>
        <pre>
          <code>{CONVERTER_CONFIG}</code>
        </pre>
        <pre>
          <code>{CONVERTER_OUTPUT}</code>
        </pre>
        <p>
          <strong>A custom converter can take over your default format.</strong>{' '}
          <code>addCustomConverter</code> puts it before the defaults. Most HTTP clients send{' '}
          <code>{'Accept: */*'}</code>, so the first converter that can write the type wins.
          After we added this converter, a plain <code>GET /books/1</code> and even the
          response to a <code>POST</code> became CSV, with no error. Fix it by setting{' '}
          <code>spring.mvc.contentnegotiation.default-content-types=application/json</code>,
          as in the output above, so JSON stays the default and CSV is used only when asked
          for.
        </p>
        <p>
          To change how JSON itself is written, prefer a{' '}
          <Link to="/docs/spring-boot-core-features">JsonMapperBuilderCustomizer</Link>. For
          XML responses, add <code>tools.jackson.dataformat:jackson-dataformat-xml</code>, per
          the how-to guide; we did not run that.
        </p>

        <h2>15. Embedded server configuration</h2>
        <p>
          Most settings are properties under <code>server.*</code>. They are the same for
          Tomcat and Jetty unless the name says otherwise.
        </p>
        <h3>Port, address and context path</h3>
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
                <td><code>server.port</code></td>
                <td><code>8080</code></td>
                <td><code>0</code> picks a free port; <code>-1</code> disables HTTP while still creating the web context.</td>
              </tr>
              <tr>
                <td><code>server.address</code></td>
                <td>All interfaces</td>
                <td><code>127.0.0.1</code> accepts only local connections.</td>
              </tr>
              <tr>
                <td><code>server.servlet.context-path</code></td>
                <td>None</td>
                <td>A prefix for the whole application.</td>
              </tr>
              <tr>
                <td><code>spring.mvc.servlet.path</code></td>
                <td><code>/</code></td>
                <td>A prefix for <code>DispatcherServlet</code> only. Controllers, static files and Actuator endpoints all moved under it in our run; other servlets do not.</td>
              </tr>
              <tr>
                <td><code>server.max-http-request-header-size</code></td>
                <td><code>8KB</code></td>
                <td>Limit on request headers. With <code>1KB</code>, a 2,000-byte header got a 400 from us.</td>
              </tr>
              <tr>
                <td><code>spring.main.web-application-type</code></td>
                <td>Detected</td>
                <td><code>none</code> starts no server.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <pre>
          <code>{SERVER_OUTPUT}</code>
        </pre>

        <h3>Compression</h3>
        <p>
          Off by default. <code>server.compression.enabled=true</code> compresses responses
          of at least <code>server.compression.min-response-size</code> (default{' '}
          <code>2KB</code>) whose type is in <code>server.compression.mime-types</code>, which
          includes HTML, CSS, JavaScript, plain text, XML and JSON. Use{' '}
          <code>server.compression.additional-mime-types</code> to add to that list. If a
          reverse proxy already compresses, leave this off.
        </p>
        <pre>
          <code>{COMPRESSION_OUTPUT}</code>
        </pre>

        <h3>HTTP/2</h3>
        <p>
          Set <code>server.http2.enabled=true</code>. With SSL, clients use{' '}
          <code>h2</code>; without it, <code>h2c</code>, which is useful behind a proxy that
          terminates TLS. Tomcat supports both with no extra dependency. Jetty needs{' '}
          <code>org.eclipse.jetty.http2:jetty-http2-server</code>, plus{' '}
          <code>org.eclipse.jetty:jetty-alpn-java-server</code> for <code>h2</code>.
          Browsers only speak HTTP/2 over TLS.
        </p>
        <pre>
          <code>{HTTP2_OUTPUT}</code>
        </pre>

        <h3>SSL</h3>
        <p>
          Define certificates as an SSL bundle and apply it with{' '}
          <code>server.ssl.bundle</code>; the{' '}
          <Link to="/docs/spring-boot-core-features">Core Features</Link> page covers bundles,
          PEM files and reloading certificates with no restart. Discrete{' '}
          <code>server.ssl.*</code> properties also work, but cannot be combined with a
          bundle. With a bundle, <code>server.ssl.ciphers</code>,{' '}
          <code>server.ssl.enabled-protocols</code> and <code>server.ssl.protocol</code> are
          ignored; use the bundle&apos;s <code>options</code> instead.
        </p>
        <pre>
          <code>{SSL_PROPS}</code>
        </pre>
        <p>
          Enabling SSL removes plain HTTP on that port. Boot cannot configure both an HTTP and
          an HTTPS connector through properties. If you need both, set up HTTPS with properties
          and add an HTTP connector in code. Many deployments terminate TLS at a proxy instead;
          see Proxies below.
        </p>

        <h3>Access logs</h3>
        <p>
          Off by default. Tomcat writes to a <code>logs</code> directory under its base
          directory, which by default is a temporary folder, so set{' '}
          <code>server.tomcat.basedir</code> or <code>server.tomcat.accesslog.directory</code>{' '}
          to keep the files. <code>%D</code> is the processing time in microseconds. For Jetty,
          use <code>server.jetty.accesslog.enabled</code> and{' '}
          <code>server.jetty.accesslog.filename</code>.
        </p>
        <pre>
          <code>{ACCESS_LOG_PROPS}</code>
        </pre>
        <pre>
          <code>{ACCESS_LOG_OUTPUT}</code>
        </pre>

        <h3>Tomcat threads and connections</h3>
        <p>
          Tomcat assigns one worker thread to each request being processed. Beyond the thread
          limit, connections wait; beyond the connection limit and the accept queue, the
          operating system refuses or delays them.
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
                <td><code>server.tomcat.threads.max</code></td>
                <td><code>200</code></td>
                <td>Maximum worker threads. No effect with virtual threads.</td>
              </tr>
              <tr>
                <td><code>server.tomcat.threads.min-spare</code></td>
                <td><code>10</code></td>
                <td>Worker threads kept ready. No effect with virtual threads.</td>
              </tr>
              <tr>
                <td><code>server.tomcat.max-connections</code></td>
                <td><code>8192</code></td>
                <td>Connections accepted and processed at once.</td>
              </tr>
              <tr>
                <td><code>server.tomcat.accept-count</code></td>
                <td><code>100</code></td>
                <td>Queue for connection requests when all threads are in use.</td>
              </tr>
              <tr>
                <td><code>server.tomcat.connection-timeout</code></td>
                <td>Tomcat&apos;s own</td>
                <td>How long to wait for the request line after accepting a connection.</td>
              </tr>
              <tr>
                <td><code>server.tomcat.keep-alive-timeout</code></td>
                <td>The connection timeout</td>
                <td>How long to hold an idle connection for another request.</td>
              </tr>
              <tr>
                <td><code>server.tomcat.max-keep-alive-requests</code></td>
                <td><code>100</code></td>
                <td>Requests per connection before it closes.</td>
              </tr>
              <tr>
                <td><code>server.tomcat.max-http-form-post-size</code></td>
                <td><code>2MB</code></td>
                <td>Limit on a form body.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <pre>
          <code>{TOMCAT_PROPS}</code>
        </pre>
        <p>
          Leave these alone until a load test shows a need. Raising{' '}
          <code>threads.max</code> rarely helps if requests are waiting on the database: size
          the connection pool together with it, or the threads only queue for connections. When
          no property exists, use a customizer, which runs after Boot&apos;s own:
        </p>
        <pre>
          <code>{TOMCAT_CUSTOMIZER}</code>
        </pre>

        <h3>Proxies and forwarded headers</h3>
        <p>
          Behind a load balancer, the application sees the proxy&apos;s address and often{' '}
          <code>http</code>, so generated links and redirects come out wrong. Proxies pass the
          original values in <code>X-Forwarded-*</code> or <code>Forwarded</code> headers. Set{' '}
          <code>server.forward-headers-strategy</code> so the application reads them:
        </p>
        <pre>
          <code>{WHEREAMI}</code>
        </pre>
        <pre>
          <code>{FORWARD_OUTPUT}</code>
        </pre>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Value</th>
                <th>Who reads the headers</th>
                <th>Choose it when</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>native</code></td>
                <td>The web server. Default on supported cloud platforms.</td>
                <td>The proxy sends <code>X-Forwarded-For</code> and <code>X-Forwarded-Proto</code>. Start here.</td>
              </tr>
              <tr>
                <td><code>framework</code></td>
                <td>Spring&apos;s <code>ForwardedHeaderFilter</code></td>
                <td>You need the <code>Forwarded</code> header or <code>X-Forwarded-Prefix</code>.</td>
              </tr>
              <tr>
                <td><code>none</code></td>
                <td>Nobody. The default elsewhere.</td>
                <td>There is no proxy.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          <strong>Enable this only behind a proxy you control</strong>, and make that proxy set
          or strip these headers. Otherwise any client can send them and fake its IP address
          and scheme, as curl did here. With <code>native</code> on Tomcat, only proxies matching{' '}
          <code>server.tomcat.remoteip.internal-proxies</code> are trusted; the default covers
          private address ranges, so a proxy on a public address needs this set. If TLS ends at
          the proxy on Tomcat, also set <code>server.tomcat.redirect-context-root=false</code>.
        </p>

        <h3>Switching to Jetty</h3>
        <p>
          Exclude the Tomcat starter and add the Jetty one. Undertow is no longer available.
          There is little reason to switch unless you already run Jetty.
        </p>
        <pre>
          <code>{JETTY_POM}</code>
        </pre>
        <pre>
          <code>{JETTY_GRADLE}</code>
        </pre>
        <pre>
          <code>{JETTY_OUTPUT}</code>
        </pre>
        <p>
          <code>tomcat-embed-el</code> stayed in our jar. That is expected: the validation starter
          needs it for message expressions, and it is not the Tomcat server. Replace{' '}
          <code>server.tomcat.*</code> settings with their <code>server.jetty.*</code> equivalents.
        </p>

        <h3>Sessions</h3>
        <p>
          A servlet session stores data for one client on the server, identified by a cookie.
          A REST API with token authentication should not need one. If you use sessions, each
          instance holds its own unless you add Spring Session (section 20).
        </p>
        <pre>
          <code>{SESSION_PROPS}</code>
        </pre>
        <pre>
          <code>{SESSION_OUTPUT}</code>
        </pre>
        <p>
          The timeout default is <code>30m</code>. Set <code>secure=true</code> for HTTPS sites.
          Other properties include <code>server.servlet.session.persistent</code>,{' '}
          <code>server.servlet.session.store-dir</code> and{' '}
          <code>server.servlet.session.cookie.max-age</code>.
        </p>

        <h2>16. Graceful shutdown</h2>
        <p>
          On by default (<code>server.shutdown=graceful</code>) for Tomcat, Jetty and Reactor
          Netty. When the application receives <code>SIGTERM</code>, the server stops accepting
          new connections and lets running requests finish, up to{' '}
          <code>spring.lifecycle.timeout-per-shutdown-phase</code> (default <code>30s</code>). We
          tested all the cases:
        </p>
        <pre>
          <code>{GRACEFUL_OUTPUT}</code>
        </pre>
        <p>
          When the timeout passes, remaining requests are cut off. With{' '}
          <code>server.shutdown=immediate</code>, the in-flight request was cut off at once, with
          the same empty reply. Set the timeout longer than your slowest normal request, and make
          the platform&apos;s kill timeout longer than that. In Kubernetes that is{' '}
          <code>terminationGracePeriodSeconds</code>; see{' '}
          <Link to="/docs/spring-boot-packaging">Packaging and Deployment</Link>. An IDE stop button
          may kill the process with no <code>SIGTERM</code>, so test this from a terminal.
        </p>

        <h2>17. Virtual threads</h2>
        <p>
          With <code>spring.threads.virtual.enabled=true</code>, on Java 21 or later, Tomcat handles
          each request on a new virtual thread:
        </p>
        <pre>
          <code>{VIRTUAL_OUTPUT}</code>
        </pre>
        <p>
          This suits applications that spend most of their time waiting on databases and other
          services. You keep plain blocking code and can hold many more requests at once. It does
          not speed up CPU-heavy work. Thread limits stop applying, so 10,000 requests can now wait
          at once for a connection pool of 10: keep timeouts and limits on what is behind them. See{' '}
          <Link to="/docs/spring-boot-core-features">Core Features</Link> for the executor, the
          scheduler and the daemon-thread trap.
        </p>

        <h2>18. Functional endpoints</h2>
        <p>
          WebMvc.fn is an alternative to annotations: routes are ordinary code in a{' '}
          <code>RouterFunction</code> bean. It suits routes built dynamically or kept in one place.
          Otherwise stay with annotations, which the rest of the ecosystem expects. Router functions
          are checked before <code>@Controller</code> mappings, and routes within one are tried in
          order. A request for <code>/fn/books/count</code> with a different{' '}
          <code>Accept</code> header would fall through to <code>{'/fn/books/{id}'}</code>, so watch
          for overlaps.
        </p>
        <pre>
          <code>{FUNCTIONAL}</code>
        </pre>
        <pre>
          <code>{FUNCTIONAL_OUTPUT}</code>
        </pre>

        <h2>19. WebFlux</h2>
        <p>
          Spring WebFlux is the non-blocking alternative to Spring MVC. A small number of threads
          handle many connections, on Reactor Netty by default, and methods return{' '}
          <code>Mono</code> (zero or one value) or <code>Flux</code> (a stream) rather than plain
          objects.
        </p>
        <p>
          <strong>Use it when</strong> you need streaming, long-lived connections or heavy fan-out to
          other services, and everything along the way is non-blocking. <strong>Stay on Spring MVC
          when</strong> you use JPA or JDBC, because a blocking call on an event-loop thread stalls
          every other request on it. Reactive code is also harder to debug, and virtual threads now
          offer much of the scaling benefit with ordinary code. If you only want the reactive{' '}
          <code>WebClient</code> in a Spring MVC application, add{' '}
          <code>spring-boot-starter-webclient</code>, not WebFlux;{' '}
          <Link to="/docs/spring-boot-integration">HTTP Clients</Link> covers it.
        </p>
        <pre>
          <code>{FLUX_POM}</code>
        </pre>
        <pre>
          <code>{FLUX_CONTROLLER}</code>
        </pre>
        <pre>
          <code>{FLUX_OUTPUT}</code>
        </pre>
        <p>
          Annotations look the same as in Spring MVC, and <code>RouterFunction</code> is available
          too, from a different package. The equivalents are <code>WebFluxConfigurer</code> for{' '}
          <code>WebMvcConfigurer</code>, <code>WebFilter</code> for <code>Filter</code>,{' '}
          <code>spring.webflux.*</code> for <code>spring.mvc.*</code>, and{' '}
          <code>spring.webflux.problemdetails.enabled</code> for Problem Details. Test with{' '}
          <code>@WebFluxTest</code> and <code>WebTestClient</code>; a test of this controller passed.
        </p>

        <h2>20. WebSockets, GraphQL, HATEOAS and Spring Session</h2>
        <p>
          These were not run for this page. Starter and property names were checked against the{' '}
          {SPRING_BOOT_VERSION} dependency list and configuration metadata.
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Technology</th>
                <th>What it is for</th>
                <th>Starter</th>
                <th>Start with</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>WebSockets</td>
                <td>Two-way messages over one long-lived connection, such as chat or live updates</td>
                <td><code>spring-boot-starter-websocket</code></td>
                <td><Ext href={`${DOCS}/reference/messaging/websockets.html`}>WebSockets</Ext> and <Link to="/docs/spring-boot-integration">HTTP Clients, Caching and Messaging</Link></td>
              </tr>
              <tr>
                <td>GraphQL</td>
                <td>Clients choose the fields they need from one endpoint</td>
                <td><code>spring-boot-starter-graphql</code>, plus a transport such as <code>spring-boot-starter-webmvc</code></td>
                <td>Schema files in <code>src/main/resources/graphql</code>; endpoint path <code>spring.graphql.http.path</code>, default <code>/graphql</code>. <Ext href={`${DOCS}/reference/web/spring-graphql.html`}>Reference</Ext></td>
              </tr>
              <tr>
                <td>HATEOAS</td>
                <td>Responses include links to related actions</td>
                <td><code>spring-boot-starter-hateoas</code>, for Spring MVC only</td>
                <td>Requests accepting JSON get <code>application/hal+json</code>; change with <code>spring.hateoas.use-hal-as-default-json-media-type</code>. <Ext href={`${DOCS}/reference/web/spring-hateoas.html`}>Reference</Ext></td>
              </tr>
              <tr>
                <td>Spring Session</td>
                <td>Keeps sessions in a shared store so any instance can serve a user</td>
                <td><code>spring-boot-starter-session-jdbc</code> or <code>spring-boot-starter-session-data-redis</code></td>
                <td><code>spring.session.timeout</code>, <code>spring.session.jdbc.table-name</code>. <Ext href={`${DOCS}/reference/web/spring-session.html`}>Reference</Ext></td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2>21. Troubleshooting</h2>
        <ol>
          <li>
            <strong><code>Web server failed to start. Port 8080 was already in use.</code></strong>{' '}
            Stop the other process, or set <code>server.port</code>.
          </li>
          <li>
            <strong>Validation does nothing and invalid data is saved.</strong> Add{' '}
            <code>@Valid</code> to the <code>@RequestBody</code>, and check that{' '}
            <code>spring-boot-starter-validation</code> is present. For nested objects, put{' '}
            <code>@Valid</code> on them too.
          </li>
          <li>
            <strong><code>{'{"detail":"Invalid request content.",...}'}</code> with no field names.</strong>{' '}
            Override <code>handleMethodArgumentNotValid</code> as in section 6.
          </li>
          <li>
            <strong><code>{'{"detail":"Validation failure",...}'}</code> with no details.</strong>{' '}
            This is <code>HandlerMethodValidationException</code>, from a constraint directly on a
            parameter. Override <code>handleHandlerMethodValidationException</code> in your advice to
            add details.
          </li>
          <li>
            <strong><code>{"Failed to convert 'id' with value: 'export'"}</code>.</strong> A request
            you meant for a literal path reached <code>{'/books/{id}'}</code>, because the literal
            mapping&apos;s <code>params</code>, <code>consumes</code> or <code>produces</code> did not
            match.
          </li>
          <li>
            <strong><code>{"Content-Type 'text/plain;charset=UTF-8' is not supported."}</code> (415).</strong>{' '}
            The client must send <code>Content-Type: application/json</code>.
          </li>
          <li>
            <strong><code>{'Acceptable representations: [...]'}</code> (406).</strong> No converter can
            produce the type in the <code>Accept</code> header. Change the header or add the converter.
          </li>
          <li>
            <strong>Responses suddenly come back in another format.</strong> A custom converter is first
            in the list and matches <code>{'Accept: */*'}</code>. Set{' '}
            <code>spring.mvc.contentnegotiation.default-content-types</code>.
          </li>
          <li>
            <strong><code>Maximum upload size exceeded</code> (413).</strong> Raise{' '}
            <code>spring.servlet.multipart.max-file-size</code> and{' '}
            <code>spring.servlet.multipart.max-request-size</code>.
          </li>
          <li>
            <strong><code>{"No static resource nope."}</code> (404).</strong> No controller matched, so
            the static file handler tried and found nothing. Check the path and any context path.
          </li>
          <li>
            <strong><code>{'Whitelabel Error Page'}</code> in a browser.</strong> No error page exists for
            that status. Add one under <code>error/</code>, or fix the underlying error.
          </li>
          <li>
            <strong>Your <code>404.html</code> is ignored and the browser shows JSON.</strong> Problem
            Details handled the error. Limit your advice to API controllers and leave the property off.
          </li>
          <li>
            <strong><code>Invalid API version: &apos;9.0.0&apos;.</code></strong> That version is not
            declared. Add a mapping, or list it in <code>spring.mvc.apiversion.supported</code>.
          </li>
          <li>
            <strong><code>API version specified, but no ApiVersionStrategy configured</code>.</strong> Set{' '}
            a <code>spring.mvc.apiversion.use.*</code> property, and remove any{' '}
            <code>@EnableWebMvc</code>.
          </li>
          <li>
            <strong><code>Invalid CORS request</code> (403).</strong> The <code>Origin</code> is not
            allowed. The scheme and port count, so add the exact value to{' '}
            <code>allowedOrigins</code>.
          </li>
          <li>
            <strong><code>spring.mvc.*</code> properties or static files stopped working.</strong>{' '}
            Search for <code>@EnableWebMvc</code> and remove it.
          </li>
          <li>
            <strong>Links and redirects use <code>http</code> or an internal host behind a proxy.</strong>{' '}
            Set <code>server.forward-headers-strategy=native</code>.
          </li>
          <li>
            <strong><code>Graceful shutdown aborted with one or more requests still active</code>.</strong>{' '}
            A request outlasted the timeout. Raise{' '}
            <code>spring.lifecycle.timeout-per-shutdown-phase</code>, or find out why it is slow.
          </li>
        </ol>

        <h2>Checklist</h2>
        <ul>
          <li>The build uses <code>spring-boot-starter-webmvc</code>, not the deprecated <code>spring-boot-starter-web</code>.</li>
          <li>Request bodies are records with constraints, marked <code>@Valid</code>, not entities.</li>
          <li>Creates return 201 with <code>Location</code>, deletes return 204, and errors never return 200.</li>
          <li>One <code>@RestControllerAdvice</code> gives a single error format, including field errors and unexpected exceptions.</li>
          <li>Exception messages, stack traces and internal details do not reach clients.</li>
          <li>API versions and their retirement are planned, with a strategy chosen before the first client.</li>
          <li>CORS allows exact origins, and is also configured in Spring Security if you use it.</li>
          <li>No <code>@EnableWebMvc</code>; customization is in a <code>WebMvcConfigurer</code>.</li>
          <li>Any custom converter is tested with no <code>Accept</code> header.</li>
          <li>Upload limits fit real files, and file names from clients are not trusted.</li>
          <li><code>server.forward-headers-strategy</code> is set behind a proxy, and that proxy sets or strips the headers.</li>
          <li>The shutdown timeout is longer than your slowest request and shorter than the platform&apos;s kill timeout.</li>
          <li>Thread and pool settings come from a load test, not from guesses.</li>
          <li>Session cookies are <code>Secure</code>, <code>HttpOnly</code> and have a <code>SameSite</code> value, if you use sessions.</li>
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
          ទំព័រនេះបង្កើត REST API <code>bookstore</code> ដោយ Spring MVC រួចដើរកាត់អ្វីដែលនៅជុំវិញវា៖ request binding,
          validation, error responses, API versioning, CORS, ឯកសារ static, uploads, filters និង embedded server។
          វាបញ្ចប់ដោយ WebFlux និងការចង្អុលទៅ WebSockets, GraphQL, HATEOAS និង Spring Session។
          អ្វីៗទាំងអស់សម្រាប់ Spring Boot {SPRING_BOOT_VERSION} ហើយលទ្ធផលគ្រប់យ៉ាងមកពីការដំណើរការពិត។
        </p>

        <div className="doc__note">
          បើក Problem Details តាំងពីដំបូងដោយ <code>spring.mvc.problemdetails.enabled=true</code> រួចបន្ថែម{' '}
          <code>@RestControllerAdvice</code> មួយដែល extends <code>ResponseEntityExceptionHandler</code>។ លំនាំដើមគឺបិទ
          ហើយ property តែឯងនៅមានចន្លោះខ្វះ៖ ការបរាជ័យ validation មិនប្រាប់ថា field ណាខុស ហើយ exception ដែលមិនរំពឹងទុក
          នៅតែត្រឡប់ JSON ទម្រង់ផ្សេង។ ផ្នែកទី 6 បង្ហាញចន្លោះខ្វះទាំងពីរ និង class advice ដែលបិទវា។ បន្ទាប់មក clients
          ឃើញទម្រង់កំហុសតែមួយគ្រប់ទីកន្លែង ដែលជារឿងពិបាកផ្លាស់ប្តូរនៅពេលក្រោយ។
        </div>

        <h2>1. Stack របស់ Spring MVC</h2>
        <p>
          បន្ថែម <code>spring-boot-starter-webmvc</code>។ វានាំមកនូវ Spring MVC, Jackson និង embedded Tomcat។
          ឈ្មោះចាស់ <code>spring-boot-starter-web</code> ត្រូវបាន deprecated ក្នុង Spring Boot 4។ Validation
          នៅដាច់ដោយឡែកក្នុង <code>spring-boot-starter-validation</code>។ សម្រាប់របៀបដែល request ធ្វើដំណើរកាត់ application
          សូមមើល <Link to="/docs/spring-boot-docs">មគ្គុទ្ទេសក៍</Link>។
        </p>
        <p>
          Auto-configuration របស់ Boot សម្រាប់ Spring MVC បន្ថែមការបម្រើឯកសារ static ការចុះឈ្មោះ beans{' '}
          <code>Converter</code> និង <code>Formatter</code> ដោយស្វ័យប្រវត្តិ JSON តាម message converters ទំព័រស្វាគមន៍
          និង mapping <code>/error</code>។ ជ្រើស Spring MVC សម្រាប់ applications ភាគច្រើន។ ផ្នែកទី 19 ពន្យល់ពីពេលដែល WebFlux
          សមជាង។
        </p>

        <h2>2. REST API របស់ bookstore</h2>
        <p>
          Application រក្សាសៀវភៅក្នុង database ហើយបង្ហាញប្រតិបត្តិការបង្កើត អាន និងលុប។{' '}
          <Link to="/docs/spring-boot-data">ការចូលប្រើទិន្នន័យ</Link> និយាយលម្អិតអំពីផ្នែក persistence។ មានបួនផ្នែក។
        </p>
        <h3>Entity</h3>
        <p>
          <code>Book</code> ភ្ជាប់ទៅតារាង database។ JPA ទាមទារ constructor គ្មាន argument ដែលអាចជា{' '}
          <code>protected</code>។
        </p>
        <pre>
          <code>{BOOK_ENTITY}</code>
        </pre>
        <h3>Repository</h3>
        <p>
          Spring Data implement interface នេះពេលដំណើរការ រួមទាំង <code>findByAuthorIgnoreCase</code>{' '}
          ដែល query របស់វាបង្កើតចេញពីឈ្មោះ method។
        </p>
        <pre>
          <code>{BOOK_REPOSITORY}</code>
        </pre>
        <h3>Request body</h3>
        <p>
          <code>NewBook</code> គឺជា record ដែលពិពណ៌នាអ្វីដែល client អាចផ្ញើបាន។ ការប្រើវាជំនួស entity រារាំង client
          មិនឱ្យកំណត់ <code>id</code> ឬ field ណាដែលអ្នកបន្ថែមនៅពេលក្រោយ។ អនុវត្តគំនិតដូចគ្នាចំពោះ responses មុនចូល
          production៖ ការត្រឡប់ entity គឺខ្លី ដូចនៅទីនេះ ប៉ុន្តែវាចង JSON សាធារណៈរបស់អ្នកទៅនឹងការរចនាតារាង។
        </p>
        <pre>
          <code>{NEW_BOOK}</code>
        </pre>
        <h3>Controller</h3>
        <pre>
          <code>{BOOK_CONTROLLER}</code>
        </pre>
        <p>
          <code>@RestController</code> មានន័យថាតម្លៃត្រឡប់ក្លាយជា response body ជំនួសឱ្យការដាក់ឈ្មោះ view។ Constructor
          injection ផ្តល់ repository។ Applications ធំៗដាក់ <code>@Service</code> នៅចន្លោះ controller និង repository
          សម្រាប់ច្បាប់អាជីវកម្ម និង transactions។
        </p>
        <h3>ការសាកល្បង</h3>
        <pre>
          <code>{WALKTHROUGH_OUTPUT}</code>
        </pre>

        <h2>3. Request mapping</h2>
        <p>
          <code>@RequestMapping</code> នៅលើ class កំណត់ prefix ផ្លូវ ហើយ <code>@GetMapping</code>,{' '}
          <code>@PostMapping</code>, <code>@PutMapping</code>, <code>@PatchMapping</code> និង{' '}
          <code>@DeleteMapping</code> នៅលើ methods បន្ថែម HTTP method និងផ្លូវដែលនៅសល់។ Spring MVC ជ្រើស method
          ដោយប្រើលក្ខខណ្ឌទាំងអស់នេះ៖
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Attribute</th>
                <th>ផ្ទៀងផ្ទាត់លើ</th>
                <th>បើគ្មានអ្វីត្រូវ</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>path</code></td>
                <td>URL ដោយមានអថេរដូចជា <code>{'/books/{id}'}</code></td>
                <td>404</td>
              </tr>
              <tr>
                <td>HTTP method</td>
                <td><code>GET</code>, <code>POST</code> ជាដើម</td>
                <td>405 ជាមួយ header <code>Allow</code></td>
              </tr>
              <tr>
                <td><code>consumes</code></td>
                <td><code>Content-Type</code> របស់ request</td>
                <td>415</td>
              </tr>
              <tr>
                <td><code>produces</code></td>
                <td>Header <code>Accept</code> របស់ request</td>
                <td>406</td>
              </tr>
              <tr>
                <td><code>params</code>, <code>headers</code></td>
                <td>Parameter ឬ header មាន ឬមានតម្លៃជាក់លាក់</td>
                <td>Method នោះមិនត្រូវ ហើយ method ផ្សេងអាចត្រូវ</td>
              </tr>
              <tr>
                <td><code>version</code></td>
                <td>API version សូមមើលផ្នែកទី 8</td>
                <td>400</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          ផ្លូវអក្សរថេរឈ្នះលើផ្លូវដែលមានអថេរ ដូច្នេះ <code>/books/search</code> ឈ្នះលើ{' '}
          <code>{'/books/{id}'}</code>។ ប៉ុន្តែបើ method អក្សរថេរមិនត្រូវលក្ខខណ្ឌផ្សេង ផ្លូវមានអថេរនឹងទទួល request
          ដែលបង្កើតកំហុសគួរឱ្យច្រឡំ ដូចឧទាហរណ៍ចុងក្រោយក្នុងផ្នែកទី 4 បង្ហាញ។ Suffix matching បិទ ដូច្នេះ{' '}
          <code>/books/1.json</code> មិនត្រូវ <code>{'/books/{id}'}</code> ជាលេខ 1 ទេ។ Boot ប្រើ strategy{' '}
          <code>PathPatternParser</code> តាមលំនាំដើម (<code>spring.mvc.pathmatch.matching-strategy</code>)។
        </p>

        <h2>4. Argument binding</h2>
        <p>Spring MVC បំពេញ parameter នីមួយៗរបស់ method ពី request ដោយបំប្លែងអក្សរទៅប្រភេទដែលបានប្រកាស។</p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Parameter</th>
                <th>អានពី</th>
                <th>កំណត់សម្គាល់</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>@PathVariable</code></td>
                <td><code>{'{name}'}</code> ក្នុង URL</td>
                <td>ចាំបាច់។</td>
              </tr>
              <tr>
                <td><code>@RequestParam</code></td>
                <td>Parameter query ឬ form</td>
                <td>ចាំបាច់ លុះត្រាតែអ្នកកំណត់ <code>required = false</code> ឬ <code>defaultValue</code>។</td>
              </tr>
              <tr>
                <td><code>@RequestHeader</code></td>
                <td>Header របស់ request</td>
                <td>ច្បាប់ដូច <code>@RequestParam</code>។</td>
              </tr>
              <tr>
                <td><code>@CookieValue</code></td>
                <td>Cookie</td>
                <td>ច្បាប់ដូច <code>@RequestParam</code>។</td>
              </tr>
              <tr>
                <td><code>@RequestBody</code></td>
                <td>Body តាម message converter</td>
                <td>ជាធម្មតា JSON។ បន្ថែម <code>@Valid</code> ដើម្បី validate វា។</td>
              </tr>
              <tr>
                <td>Record ឬ class គ្មាន annotation</td>
                <td>Parameters query ផ្គូផ្គងទៅ components តាមឈ្មោះ</td>
                <td>ល្អសម្រាប់ទម្រង់ស្វែងរកដែលមាន parameters ជាជម្រើសច្រើន។</td>
              </tr>
              <tr>
                <td><code>MultipartFile</code></td>
                <td>ឯកសារដែល upload</td>
                <td>សូមមើលផ្នែកទី 12។</td>
              </tr>
              <tr>
                <td><code>Locale</code>, <code>HttpServletRequest</code>, <code>HttpSession</code></td>
                <td>បរិបទ request</td>
                <td>Inject ដោយគ្មាន annotation។</td>
              </tr>
            </tbody>
          </table>
        </div>
        <pre>
          <code>{SEARCH_CONTROLLER}</code>
        </pre>
        <pre>
          <code>{BINDING_OUTPUT}</code>
        </pre>
        <p>
          ពេល binding បរាជ័យ method របស់អ្នកមិនដំណើរការទេ ហើយ client ទទួល 400។ នីមួយៗខាងក្រោមជាលទ្ធផលពិត
          ពេលបើក Problem Details៖
        </p>
        <pre>
          <code>{BINDING_ERRORS_OUTPUT}</code>
        </pre>
        <p>
          កាលបរិច្ឆេទក្នុង parameters query ត្រូវការទម្រង់ដែលបានព្រមព្រៀង។ ប្រើ <code>@DateTimeFormat</code> លើ parameter
          ដូចខាងលើ ឬកំណត់ <code>spring.mvc.format.date</code>, <code>spring.mvc.format.time</code> និង{' '}
          <code>spring.mvc.format.date-time</code> សម្រាប់ application ទាំងមូល។ Spring MVC មាន conversion service
          ផ្ទាល់ខ្លួន ដាច់ពីអ្វីដែលប្រើសម្រាប់ configuration properties ដូច្នេះទម្រង់ <code>Duration</code> ដូចជា{' '}
          <code>10s</code> មិនដំណើរការក្នុង parameters របស់ request ទេ លុះត្រាតែអ្នកចុះឈ្មោះ converter។
          ដើម្បីគាំទ្រប្រភេទផ្ទាល់ខ្លួន សូមចុះឈ្មោះ <code>Formatter</code> ដូចផ្នែកទី 13 បង្ហាញ។
        </p>

        <h2>5. Response status និង ResponseEntity</h2>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>អ្នកសរសេរ</th>
                <th>Status</th>
                <th>ប្រើវាសម្រាប់</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>ត្រឡប់ object</td>
                <td>200</td>
                <td>ការអានធម្មតា។</td>
              </tr>
              <tr>
                <td><code>@ResponseStatus(HttpStatus.NO_CONTENT)</code> លើ method <code>void</code></td>
                <td>204</td>
                <td>Status ថេរផ្សេងពី 200។</td>
              </tr>
              <tr>
                <td><code>ResponseEntity</code></td>
                <td>អ្វីដែលអ្នកកំណត់</td>
                <td>Status ដែលសម្រេចពេលដំណើរការ ឬ headers ផ្ទាល់ខ្លួន ដូចជា <code>Location</code> បន្ទាប់ពីបង្កើត។</td>
              </tr>
              <tr>
                <td>បោះ <code>ResponseStatusException</code></td>
                <td>អ្វីដែលអ្នកបញ្ជូន</td>
                <td>កំហុសរហ័សដោយគ្មាន class exception ផ្ទាល់ខ្លួន។</td>
              </tr>
            </tbody>
          </table>
        </div>
        <pre>
          <code>{ENTITY_DEMO}</code>
        </pre>
        <pre>
          <code>{ENTITY_OUTPUT}</code>
        </pre>
        <p>
          ត្រឡប់ 201 ជាមួយ header <code>Location</code> បន្ទាប់ពីបង្កើត ហើយ 204 បន្ទាប់ពីលុប។ ប្រើ 404 សម្រាប់ resource
          ដែលគ្មាន និង 409 សម្រាប់ការប៉ះទង្គិចជាមួយស្ថានភាពបច្ចុប្បន្នរបស់វា។ កុំត្រឡប់ 200 ជាមួយកំហុសក្នុង body
          ព្រោះ clients និង monitoring អាន status មុនគេ។
        </p>

        <h3>Validation</h3>
        <p>
          ជាមួយ <code>spring-boot-starter-validation</code> constraints ដូចជា <code>@NotBlank</code>,{' '}
          <code>@Size</code>, <code>@Email</code>, <code>@Min</code> និង <code>@NotEmpty</code> ក្លាយជាសកម្ម។
          ការបរាជ័យមានពីរប្រភេទ ហើយវាបង្កើតកំហុសខុសគ្នា៖
        </p>
        <ul>
          <li>
            <strong>Parameter ប្រភេទ object ដែលមាន <code>@Valid</code></strong> ជាធម្មតា{' '}
            <code>@RequestBody</code> បោះ <code>MethodArgumentNotValidException</code> ដែលរាយ fields។ បើគ្មាន{' '}
            <code>@Valid</code> constraints លើ object ត្រូវបានរំលងដោយស្ងាត់។ ដើម្បីពិនិត្យ nested objects
            ឬធាតុក្នុងបញ្ជី សូមដាក់ <code>@Valid</code> លើពួកវាផងដែរ។
          </li>
          <li>
            <strong>Constraint ផ្ទាល់លើ parameter</strong> ដូចជា <code>@Size</code> លើ{' '}
            <code>@PathVariable</code> ត្រូវបាន Spring MVC ពិនិត្យដោយគ្មាន annotation កម្រិត class ហើយបោះ{' '}
            <code>HandlerMethodValidationException</code>។
          </li>
        </ul>
        <pre>
          <code>{NEW_ORDER}</code>
        </pre>
        <pre>
          <code>{ORDER_CONTROLLER}</code>
        </pre>
        <p>លទ្ធផលនេះរួមបញ្ចូលបញ្ជី fields ដែលបន្ថែមដោយ class advice ក្នុងផ្នែកទី 6៖</p>
        <pre>
          <code>{VALIDATION_OUTPUT}</code>
        </pre>
        <p>
          Validation ក្នុង services និង beans ក្រៅ web មាននៅក្រោម{' '}
          <Link to="/docs/spring-boot-integration">method validation</Link>។ សម្រាប់សារជាច្រើនភាសា សូមមើល{' '}
          <Link to="/docs/spring-boot-core-features">internationalization</Link>។
        </p>

        <h2>6. ការដោះស្រាយកំហុស</h2>
        <p>Exception ក្នុង controller ឆ្លងកាត់ជំហានទាំងនេះ៖</p>
        <ol>
          <li>Spring MVC រក <code>@ExceptionHandler</code> ដែលត្រូវគ្នាក្នុង controller បន្ទាប់មកក្នុង classes <code>@ControllerAdvice</code>។</li>
          <li>វាពិនិត្យប្រភេទ <code>ErrorResponse</code>, <code>ResponseStatusException</code> និង <code>@ResponseStatus</code> លើ exception។</li>
          <li>បើគ្មានអ្វីសរសេរ response ទេ servlet container បញ្ជូនបន្តទៅ <code>/error</code> ដែល <code>BasicErrorController</code> របស់ Boot ដោះស្រាយ។ វាត្រឡប់ JSON ទៅម៉ាស៊ីន និងទំព័រ HTML ទៅ browsers។</li>
        </ol>

        <h3>Response លំនាំដើមរបស់ /error</h3>
        <p>ពេលបិទ Problem Details ហើយគ្មាន class advice កំហុសមើលទៅដូចនេះ៖</p>
        <pre>
          <code>{DEFAULT_ERROR_OUTPUT}</code>
        </pre>
        <p>
          លំនាំដើមបង្ហាញតិចតួចដោយចេតនា។ សូមកត់សម្គាល់ថា ការបរាជ័យ validation មិនប្រាប់ថា field ណាបរាជ័យទេ។
          Properties ទាំងនេះផ្លាស់ប្តូរអ្វីដែលដាក់បញ្ចូល៖
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Property</th>
                <th>លំនាំដើម</th>
                <th>តម្លៃ និងឥទ្ធិពល</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>spring.web.error.include-message</code></td>
                <td><code>never</code></td>
                <td><code>never</code>, <code>always</code>, <code>on_param</code>។ ដាក់បញ្ចូលសារ exception។</td>
              </tr>
              <tr>
                <td><code>spring.web.error.include-binding-errors</code></td>
                <td><code>never</code></td>
                <td>តម្លៃដូចគ្នា។ ដាក់បញ្ចូលកំហុស validation។</td>
              </tr>
              <tr>
                <td><code>spring.web.error.include-stacktrace</code></td>
                <td><code>never</code></td>
                <td>តម្លៃដូចគ្នា។ ដាក់បញ្ចូល stack trace។</td>
              </tr>
              <tr>
                <td><code>spring.web.error.include-path</code></td>
                <td><code>always</code></td>
                <td><code>never</code>, <code>always</code>, <code>on_param</code>។ ដាក់បញ្ចូលផ្លូវ request។</td>
              </tr>
              <tr>
                <td><code>spring.web.error.include-exception</code></td>
                <td><code>false</code></td>
                <td>ដាក់បញ្ចូលឈ្មោះ class exception។</td>
              </tr>
              <tr>
                <td><code>spring.web.error.path</code></td>
                <td><code>/error</code></td>
                <td>ផ្លូវរបស់ error controller។</td>
              </tr>
              <tr>
                <td><code>spring.web.error.whitelabel.enabled</code></td>
                <td><code>true</code></td>
                <td>កំណត់ <code>false</code> ដើម្បីទទួលទំព័រ HTML របស់ servlet container ជំនួសវិញ។</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>ក្នុង Spring Boot 4 ទាំងនេះបានជំនួសឈ្មោះ <code>server.error.*</code>។</p>
        <pre>
          <code>{INCLUDE_OUTPUT}</code>
        </pre>
        <p>
          <strong>កុំប្រើ <code>include-message=always</code> ក្នុង production។</strong>{' '}
          ដូចលទ្ធផលបង្ហាញ សារ exception អាចមានព័ត៌មានខាងក្នុង។ ជាមួយ <code>on_param</code> នរណាក៏អាចបន្ថែម{' '}
          <code>?message=true</code> ទៅ URL ហើយឃើញរឿងដដែលបាន។
        </p>

        <h3>Problem Details</h3>
        <p>
          RFC 9457 កំណត់ទម្រង់កំហុស JSON ស្តង់ដារ ផ្ញើជា <code>application/problem+json</code> ជាមួយ fields{' '}
          <code>type</code>, <code>title</code>, <code>status</code>, <code>detail</code> និង{' '}
          <code>instance</code>។ ការកំណត់ <code>spring.mvc.problemdetails.enabled=true</code> អនុវត្តវាចំពោះ exceptions
          ដែល Spring MVC ខ្លួនឯងបង្កើត។ ចន្លោះខ្វះពីរនៅសល់៖
        </p>
        <pre>
          <code>{PROBLEM_ONLY_OUTPUT}</code>
        </pre>
        <p>
          កំហុស validation នៅតែគ្មានបញ្ជី fields ហើយ exception ដែលមិនរំពឹងទុកនៅតែទៅ <code>/error</code>{' '}
          ជាមួយទម្រង់ និង content type ខុសគ្នា។
        </p>

        <h3>Handler ពេញលេញដោយ @RestControllerAdvice</h3>
        <p>
          <code>@RestControllerAdvice</code> អនុវត្ត methods <code>@ExceptionHandler</code> របស់វាចំពោះ controllers ទាំងអស់។
          ការ extend <code>ResponseEntityExceptionHandler</code> ផ្តល់ Problem Details សម្រាប់គ្រប់ exception របស់ Spring
          MVC និង methods ដែលអ្នកអាច override។ យើងបានបញ្ជាក់ថា ពេលមាន class នេះ responses នៅតែជាទម្រង់ Problem Details
          ទោះបី property ត្រូវបានកំណត់ជា <code>false</code> ក៏ដោយ។
        </p>
        <pre>
          <code>{EXCEPTION_HANDLER}</code>
        </pre>
        <p>កំណត់ exceptions ផ្ទាល់ខ្លួនក្នុងស្រទាប់អាជីវកម្ម៖</p>
        <pre>
          <code>{NOT_FOUND_EXCEPTION}</code>
        </pre>
        <p>
          Exception ក៏អាចផ្ទុក response ផ្ទាល់ខ្លួនបានដោយ extend <code>ErrorResponseException</code>{' '}
          ដោយមិនត្រូវការ method handler៖
        </p>
        <pre>
          <code>{UNAVAILABLE_EXCEPTION}</code>
        </pre>
        <pre>
          <code>{HANDLER_OUTPUT}</code>
        </pre>
        <p>
          <code>setProperty</code> បន្ថែម members ដូចជា <code>bookId</code>។ កំណត់ <code>type</code> ទៅ URL
          ដែលពិពណ៌នាកំហុស បើ clients ត្រូវបែងចែកកំហុសតាមកម្មវិធី។ Handler ចាប់គ្រប់យ៉ាងដូច{' '}
          <code>handleUnexpected</code> ត្រូវតែ log ព្រោះបើមិនដូច្នោះទេ exception បាត់បង់។ វាក៏ជំនួស{' '}
          <code>/error</code> ដែរ៖ ពេលមានវា browser ដែលស្នើសុំ <code>/boom</code> បានទទួល JSON ជំនួសទំព័រកំហុស HTML។
        </p>
        <p>
          ដើម្បីផ្លាស់ប្តូរ JSON កំហុសលំនាំដើមដោយមិនជំនួសយន្តការ សូមកំណត់ bean <code>ErrorAttributes</code> (package{' '}
          <code>org.springframework.boot.webmvc.error</code>)។ ដើម្បីជំនួសវា សូម implement{' '}
          <code>ErrorController</code>។
        </p>

        <h3>ទំព័រកំហុស HTML</h3>
        <p>
          សម្រាប់ browser clients សូមបន្ថែមឯកសារដាក់ឈ្មោះតាម status code ឬចន្លោះដូចជា <code>5xx</code> ទៅថត{' '}
          <code>error</code>៖
        </p>
        <pre>
          <code>{ERROR_PAGE_TREE}</code>
        </pre>
        <pre>
          <code>{ERROR_PAGE_OUTPUT}</code>
        </pre>
        <p>
          ឧទាហរណ៍ចុងក្រោយជាអន្ទាក់ពិតសម្រាប់ applications ដែលលាយទំព័រ និង API។ ពេល Problem Details ដោះស្រាយ exception
          response គឺជា JSON ទោះបី header <code>Accept</code> និយាយអ្វីក៏ដោយ ហើយ <code>404.html</code> របស់អ្នកមិនដែលត្រូវបានប្រើ។
          សម្រាប់ application លាយ សូមកំណត់ advice ត្រឹម API controllers ដោយ <code>basePackageClasses</code>{' '}
          ហើយទុក Problem Details ឱ្យបិទ។ សម្រាប់ច្បាប់ស្មុគស្មាញជាង សូម implement <code>ErrorViewResolver</code> (package{' '}
          <code>org.springframework.boot.webmvc.autoconfigure.error</code>)។
        </p>

        <h2>7. ការបង្ហាញ JSON</h2>
        <p>
          Jackson 3 បំប្លែងតម្លៃត្រឡប់ទៅ JSON និង JSON របស់ <code>@RequestBody</code> ទៅ objects។ ប្រធានបទ JSON ទាំងអស់
          រួមទាំង properties <code>spring.jackson.*</code>, serializers ផ្ទាល់ខ្លួន និងលំដាប់ field ដែលអ្នកឃើញក្នុងលទ្ធផលទាំងនេះ
          មាននៅទំព័រ <Link to="/docs/spring-boot-core-features">មុខងារស្នូល</Link>។
        </p>

        <h2>8. API versioning</h2>
        <p>
          Spring Framework 7 អនុញ្ញាតឱ្យផ្លូវដូចគ្នាភ្ជាប់ទៅ methods ខុសគ្នាតាម API version។ កំណត់ថា version មកពីទីណា
          រួចបន្ថែម <code>version</code> ទៅ mappings៖
        </p>
        <pre>
          <code>{VERSION_PROPS}</code>
        </pre>
        <pre>
          <code>{VERSION_CONTROLLER}</code>
        </pre>
        <pre>
          <code>{VERSION_OUTPUT}</code>
        </pre>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Property</th>
                <th>អត្ថន័យ</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>spring.mvc.apiversion.use.header</code></td>
                <td>អាន version ពី header នេះ។</td>
              </tr>
              <tr>
                <td><code>spring.mvc.apiversion.use.query-parameter</code></td>
                <td>អានវាពី parameter query នេះ។</td>
              </tr>
              <tr>
                <td><code>spring.mvc.apiversion.use.path-segment</code></td>
                <td>អានវាពីផ្នែកផ្លូវនៅ index នេះ ដោយចាប់ផ្តើមពី 0។</td>
              </tr>
              <tr>
                <td><code>{'spring.mvc.apiversion.use.media-type-parameter.<media-type>'}</code></td>
                <td>អានវាពី parameter នេះរបស់ media type។</td>
              </tr>
              <tr>
                <td><code>spring.mvc.apiversion.default</code></td>
                <td>Version ពេល request គ្មាន។</td>
              </tr>
              <tr>
                <td><code>spring.mvc.apiversion.required</code></td>
                <td>បដិសេធ requests ដែលគ្មាន version។ មិនអាចផ្សំជាមួយ default បានទេ៖ ការចាប់ផ្តើមបរាជ័យដោយ <code>versionRequired cannot be set to true if a defaultVersion is also configured</code>។</td>
              </tr>
              <tr>
                <td><code>spring.mvc.apiversion.supported</code></td>
                <td>Versions បន្ថែមដែលទទួល លើសពីអ្វីដែលរកឃើញពី mappings។</td>
              </tr>
              <tr>
                <td><code>spring.mvc.apiversion.detect-supported</code></td>
                <td>ថាតើត្រូវរក versions ដែលគាំទ្រពី mappings ឬទេ។</td>
              </tr>
            </tbody>
          </table>
        </div>
        <pre>
          <code>{VERSION_STRATEGIES_OUTPUT}</code>
        </pre>
        <p>
          ឥរិយាបថបីដែលត្រូវគ្រោងទុក។ Version ដែលគ្មាន mapping ប្រកាស ត្រូវបានបដិសេធ ដូច្នេះ <code>3+</code> មិនទទួល 5
          រហូតដល់ 5 ត្រូវបានរាយក្នុង <code>supported</code>។ Mapping គ្មាន <code>version</code> នៅតែបដិសេធ version
          ដែលមិនគាំទ្រ៖ <code>GET /settings</code> ជាមួយ <code>API-Version: 9</code> បានត្រឡប់ 400 ដូចគ្នា។ ហើយ strategy
          path-segment អនុវត្តចំពោះគ្រប់ request ដូច្នេះផ្លូវក្រៅរចនាសម្ព័ន្ធ version ដូចជា <code>/settings</code> បរាជ័យ។
          ប្រើ strategy header លុះត្រាតែអ្នកមានមូលហេតុផ្ទុយ ព្រោះវារក្សា URLs ឱ្យថេរ ហើយប៉ះពាល់ផ្លូវគ្មាន version តិចបំផុត។
        </p>
        <p>
          ដើម្បីប្រកាសការបញ្ចប់ version មួយ សូមកំណត់ deprecation handler។ បន្ទាប់មក clients ទទួល headers ស្តង់ដារលើ
          response នីមួយៗសម្រាប់ version នោះ។ Handler របស់យើងខាងក្រោមសម្គាល់ version 1 ដែលជាលំនាំដើមផងដែរ ដូច្នេះ
          request គ្មាន version គ្រប់ខ្លួនក៏ទទួលវាដែរ។
        </p>
        <pre>
          <code>{VERSION_DEPRECATION}</code>
        </pre>
        <pre>
          <code>{VERSION_DEPRECATION_OUTPUT}</code>
        </pre>
        <p>
          សម្រាប់ការគ្រប់គ្រងបន្ថែម សូមកំណត់ beans <code>ApiVersionResolver</code>, <code>ApiVersionParser</code> ឬ{' '}
          <code>ApiVersionDeprecationHandler</code> ដែល Boot inject ទៅក្នុងការកំណត់ Spring MVC។ លទ្ធផលខាងលើក៏បង្ហាញថា
          versions ត្រូវបានញែកជា semantic versions ដែលជាមូលហេតុដែល 9 បង្ហាញជា <code>9.0.0</code>។ WebFlux មាន properties
          ដូចគ្នានៅក្រោម <code>spring.webflux.apiversion.*</code>។
        </p>

        <h2>9. CORS</h2>
        <p>
          Browsers រារាំង JavaScript មិនឱ្យអាន response ពី origin ផ្សេង (scheme, host និង port) លុះត្រាតែ server អនុញ្ញាត។
          នេះគឺ Cross-Origin Resource Sharing។ សម្រាប់ requests ដែលមិនសាមញ្ញ browser ផ្ញើ request <code>OPTIONS</code>{' '}
          មុន ដែលហៅថា preflight។ CORS ទាក់ទងតែ browsers ប៉ុណ្ណោះ៖ curl និង servers ផ្សេងមិនអើពើវាទេ ដូច្នេះវាមិនមែនជាយន្តការគ្រប់គ្រងការចូលប្រើទេ។
        </p>
        <p>កំណត់វាជាសកលនៅលើ <code>WebMvcConfigurer</code>៖</p>
        <pre>
          <code>{CORS_CONFIG}</code>
        </pre>
        <p>ឬនៅលើ controller ឬ method មួយ៖</p>
        <pre>
          <code>{CROSS_ORIGIN}</code>
        </pre>
        <pre>
          <code>{CORS_OUTPUT}</code>
        </pre>
        <p>
          ដាក់ឈ្មោះ origins ឱ្យច្បាស់។ ប្រើ <code>*</code> តែសម្រាប់ទិន្នន័យសាធារណៈ អានតែប៉ុណ្ណោះ ហើយកុំប្រើជាមួយ credentials។
          Header របស់ response ដែល JavaScript ត្រូវអាន ដូចជា <code>Location</code> ត្រូវតែរាយក្នុង{' '}
          <code>exposedHeaders</code>។ បើអ្នកប្រើ Spring Security វាក៏ត្រូវដឹងអំពី CORS ដែរ បើមិនដូច្នោះទេ filter
          របស់វាបដិសេធ preflight មុន។ សូមមើល <Link to="/docs/spring-boot-security">សុវត្ថិភាព</Link>។
        </p>

        <h2>10. ខ្លឹមសារ static, ទំព័រស្វាគមន៍ និង WebJars</h2>
        <p>
          Boot បម្រើឯកសារពី <code>/static</code>, <code>/public</code>, <code>/resources</code> និង{' '}
          <code>/META-INF/resources</code> នៅលើ classpath។ កុំប្រើ <code>src/main/webapp</code> ជាមួយការវេចខ្ចប់ jar
          ព្រោះ build tools ភាគច្រើនទុកវាចោលដោយស្ងាត់។ <code>index.html</code> ក្លាយជាទំព័រនៅ <code>/</code>{' '}
          លុះត្រាតែ controller ភ្ជាប់ផ្លូវនោះ ហើយ <code>favicon.ico</code> ត្រូវបានរកឃើញដោយស្វ័យប្រវត្តិ។
        </p>
        <pre>
          <code>{STATIC_TREE}</code>
        </pre>
        <p>
          WebJars វេចខ្ចប់ libraries front-end ជា jars ដែលបម្រើនៅក្រោម <code>/webjars/**</code>។ ការបន្ថែម{' '}
          <code>webjars-locator-lite</code> អនុញ្ញាតឱ្យអ្នកលុប version ចេញពី URL ដូច្នេះការ upgrade library
          មិនផ្លាស់ប្តូរ HTML របស់អ្នកទេ។
        </p>
        <pre>
          <code>{WEBJAR_POM}</code>
        </pre>
        <pre>
          <code>{STATIC_OUTPUT}</code>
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
                <td><code>spring.mvc.static-path-pattern</code></td>
                <td><code>/**</code></td>
                <td>URL ដែលឯកសារត្រូវបានបម្រើ។ ការផ្លាស់ប្តូរវាក៏ដកទំព័រស្វាគមន៍នៅ <code>/</code> ដែរ ដូចលទ្ធផលបង្ហាញ។</td>
              </tr>
              <tr>
                <td><code>spring.web.resources.static-locations</code></td>
                <td>ថតទាំងបួនខាងលើ</td>
                <td>ជំនួសបញ្ជីទីតាំង។</td>
              </tr>
              <tr>
                <td><code>spring.web.resources.cache.period</code></td>
                <td>គ្មាន</td>
                <td>កំណត់ <code>Cache-Control: max-age</code>។</td>
              </tr>
              <tr>
                <td><code>spring.web.resources.add-mappings</code></td>
                <td><code>true</code></td>
                <td>កំណត់ <code>false</code> ដើម្បីមិនបម្រើឯកសារ static។</td>
              </tr>
              <tr>
                <td><code>spring.mvc.webjars-path-pattern</code></td>
                <td><code>/webjars/**</code></td>
                <td>URL សម្រាប់ WebJars។</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          ដើម្បីប្រើរយៈពេល cache វែងដោយសុវត្ថិភាព សូមបើក content hashing ដែលដាក់ hash របស់ឯកសារនីមួយៗក្នុង URL។
          Thymeleaf និង FreeMarker សរសេរ links ឡើងវិញដោយស្វ័យប្រវត្តិ។ យើងបានដំណើរការការកំណត់នេះ ហើយបញ្ជាក់ថា
          application បម្រើឯកសារជាមួយវា ប៉ុន្តែមិនបានសាកការសរសេរ links ឡើងវិញទេ។
        </p>
        <pre>
          <code>{CACHE_BUSTING}</code>
        </pre>

        <h2>11. Template engines</h2>
        <p>
          សម្រាប់ HTML ដែលបង្កើតនៅ server សូមបន្ថែម template engine។ Boot auto-configure Thymeleaf, FreeMarker, Mustache
          និង Groovy templates ហើយអាន templates ពី <code>src/main/resources/templates</code>។ ជ្រើស Thymeleaf
          លុះត្រាតែអ្នកមានមូលហេតុផ្ទុយ ព្រោះ templates របស់វាជា HTML ត្រឹមត្រូវ ហើយវាមានការភ្ជាប់ជាមួយ Spring ទូលាយបំផុត។
          ជៀសវាង JSP៖ វាមិនដំណើរការពី executable jar ហើយមានដែនកំណត់ផ្សេងទៀតជាមួយ embedded servers។
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Engine</th>
                <th>Starter</th>
                <th>បច្ច័យឯកសារ</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Thymeleaf</td>
                <td><code>spring-boot-starter-thymeleaf</code></td>
                <td><code>.html</code></td>
              </tr>
              <tr>
                <td>FreeMarker</td>
                <td><code>spring-boot-starter-freemarker</code></td>
                <td><code>.ftlh</code></td>
              </tr>
              <tr>
                <td>Mustache</td>
                <td><code>spring-boot-starter-mustache</code></td>
                <td><code>.mustache</code></td>
              </tr>
              <tr>
                <td>Groovy templates</td>
                <td><code>spring-boot-starter-groovy-templates</code></td>
                <td><code>.tpl</code></td>
              </tr>
            </tbody>
          </table>
        </div>
        <pre>
          <code>{THYMELEAF_POM}</code>
        </pre>
        <p>
          ប្រើ <code>@Controller</code> មិនមែន <code>@RestController</code> ទេ ដើម្បីឱ្យ string ដែលត្រឡប់ជាឈ្មោះ view
          មិនមែនជា response body។
        </p>
        <pre>
          <code>{THYMELEAF_CONTROLLER}</code>
        </pre>
        <pre>
          <code>{THYMELEAF_TEMPLATE}</code>
        </pre>
        <pre>
          <code>{THYMELEAF_OUTPUT}</code>
        </pre>
        <p>
          Thymeleaf cache templates តាមលំនាំដើម (<code>spring.thymeleaf.cache=true</code>) ហើយ{' '}
          <Link to="/docs/spring-boot-getting-started">DevTools</Link> បិទវាក្នុង development
          ដើម្បីឱ្យការកែសម្រួលបង្ហាញពេល refresh។
        </p>

        <h2>12. Multipart uploads</h2>
        <p>
          Boot បើកការគាំទ្រ servlet multipart ដូច្នេះ parameter <code>MultipartFile</code> ដំណើរការដោយគ្មាន dependencies បន្ថែម។
          ពិនិត្យទំហំ និងប្រភេទដោយខ្លួនឯង កុំទុកចិត្ត <code>getOriginalFilename()</code> ជាផ្លូវ ហើយចម្លងឯកសារធំពី input
          stream ជំនួសឱ្យការអានវាទៅក្នុង memory។
        </p>
        <pre>
          <code>{MULTIPART_CONTROLLER}</code>
        </pre>
        <pre>
          <code>{MULTIPART_OUTPUT}</code>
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
                <td><code>spring.servlet.multipart.max-file-size</code></td>
                <td><code>1MB</code></td>
                <td>ដែនកំណត់ក្នុងមួយឯកសារ។ <code>-1</code> មានន័យថាគ្មានដែនកំណត់។</td>
              </tr>
              <tr>
                <td><code>spring.servlet.multipart.max-request-size</code></td>
                <td><code>10MB</code></td>
                <td>ដែនកំណត់សម្រាប់ request ទាំងមូល។</td>
              </tr>
              <tr>
                <td><code>spring.servlet.multipart.file-size-threshold</code></td>
                <td><code>0B</code></td>
                <td>ទំហំដែលលើសពីនេះ ឯកសារត្រូវបានសរសេរទៅ disk។</td>
              </tr>
              <tr>
                <td><code>spring.servlet.multipart.location</code></td>
                <td>ថតបណ្តោះអាសន្នរបស់ server</td>
                <td>កន្លែងដែលឯកសារទាំងនោះទៅ។</td>
              </tr>
              <tr>
                <td><code>spring.servlet.multipart.resolve-lazily</code></td>
                <td><code>false</code></td>
                <td>ញែក upload ពេលចូលប្រើលើកដំបូង ជំនួសឱ្យពេលមុន។</td>
              </tr>
              <tr>
                <td><code>server.tomcat.max-part-count</code></td>
                <td><code>50</code></td>
                <td>ដែនកំណត់របស់ Tomcat លើចំនួន parts ក្នុង request។</td>
              </tr>
              <tr>
                <td><code>server.tomcat.max-swallow-size</code></td>
                <td><code>2MB</code></td>
                <td>ចំនួន body ដែលត្រូវបដិសេធ ដែល Tomcat អានមុនបិទការតភ្ជាប់។</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2>13. Filters, interceptors និង WebMvcConfigurer</h2>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th></th>
                <th>Filter</th>
                <th>Interceptor</th>
                <th>Aspect</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>ជារបស់</td>
                <td>Servlet container</td>
                <td>Spring MVC</td>
                <td>Spring beans</td>
              </tr>
              <tr>
                <td>ដំណើរការ</td>
                <td>ជុំវិញអ្វីៗទាំងអស់ រួមទាំងឯកសារ static និងកំហុស</td>
                <td>ជុំវិញ handler ដែលបានជ្រើស</td>
                <td>ជុំវិញ methods របស់ bean ដែលបានជ្រើស</td>
              </tr>
              <tr>
                <td>ដឹង method handler</td>
                <td>ទេ</td>
                <td>បាទ/ចាស</td>
                <td>បាទ/ចាស</td>
              </tr>
              <tr>
                <td>អាចរុំ request ឬ response</td>
                <td>បាទ/ចាស</td>
                <td>ទេ</td>
                <td>ទេ</td>
              </tr>
              <tr>
                <td>ជ្រើសវាសម្រាប់</td>
                <td>សុវត្ថិភាព, request IDs, CORS, ការបង្រួម, ការរុំ body</td>
                <td>Logging ឬការពិនិត្យដែលជាប់នឹង controllers</td>
                <td>ច្បាប់លើ services មិនមែន HTTP</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h3>Filters</h3>
        <p>
          Bean <code>Filter</code> ណាមួយត្រូវបានចុះឈ្មោះសម្រាប់ URLs ទាំងអស់។ Extend <code>OncePerRequestFilter</code>{' '}
          ដើម្បីកុំឱ្យវាដំណើរការពីរដង ពេល request ត្រូវបានបញ្ជូនបន្តខាងក្នុង។ គ្រប់គ្រងលំដាប់ដោយ <code>@Order</code>{' '}
          លើ class។ <code>@Order</code> លើ method <code>@Bean</code> គ្មានឥទ្ធិពលលើ filters ទេ។
        </p>
        <pre>
          <code>{REQUEST_ID_FILTER}</code>
        </pre>
        <p>
          ប្រើ <code>FilterRegistrationBean</code> ដើម្បីកំណត់ filter ត្រឹម URLs ជាក់លាក់ ឬកំណត់លំដាប់របស់វាពីក្រៅ class។{' '}
          <code>@FilterRegistration</code> គឺជាទម្រង់ annotation នៃរឿងដូចគ្នា។
        </p>
        <pre>
          <code>{FILTER_REGISTRATION}</code>
        </pre>
        <pre>
          <code>{FILTER_OUTPUT}</code>
        </pre>
        <p>ដើម្បីមើល filter នីមួយៗ និងលំដាប់របស់វា សូមកំណត់ <code>logging.level.web=debug</code>៖</p>
        <pre>
          <code>{FILTER_ORDER_OUTPUT}</code>
        </pre>
        <p>
          Filters ចាប់ផ្តើមលឿនណាស់។ កុំឱ្យវាពឹងផ្អែកលើ <code>DataSource</code> ឬ beans JPA របស់អ្នក ព្រោះនោះបង្ខំឱ្យវាចាប់ផ្តើមលឿនពេក។
          ដើម្បីបន្ថែម servlet ឬ listener សូមប្រកាសវាជា bean តាមរបៀបដូចគ្នា ជាមួយ <code>ServletRegistrationBean</code>{' '}
          បើអ្នកត្រូវការ mapping របស់វា។ Classes ដែលមាន <code>@WebServlet</code>, <code>@WebFilter</code> ឬ{' '}
          <code>@WebListener</code> ត្រូវការ <code>@ServletComponentScan</code>។
        </p>

        <h3>Interceptors</h3>
        <pre>
          <code>{INTERCEPTOR}</code>
        </pre>
        <pre>
          <code>{INTERCEPTOR_OUTPUT}</code>
        </pre>
        <p>
          ត្រឡប់ <code>false</code> ពី <code>preHandle</code> ដើម្បីបញ្ឈប់ request។ ខុសពី filter interceptor ដឹងថា method
          controller ណានឹងដំណើរការ។
        </p>

        <h3>WebMvcConfigurer និងមូលហេតុដែលមិនគួរប្រើ @EnableWebMvc</h3>
        <p>
          Class <code>@Configuration</code> ដែល implement <code>WebMvcConfigurer</code> បន្ថែមលើការរៀបចំរបស់ Boot។
          វាជាកន្លែងសម្រាប់ interceptors, formatters, CORS និង view controllers៖
        </p>
        <pre>
          <code>{WEB_CONFIGURATION}</code>
        </pre>
        <p>
          <strong>កុំបន្ថែម <code>@EnableWebMvc</code>។</strong> មេរៀនចាស់ៗជាច្រើនធ្វើដូច្នេះ ប៉ុន្តែវាបិទ auto-configuration
          Spring MVC របស់ Boot ទាំងស្រុង៖ properties <code>spring.mvc.*</code> ការដោះស្រាយឯកសារ static និងផ្សេងៗទៀត។
          នៅលើ application របស់យើង ឥទ្ធិពលកើតឡើងភ្លាមៗ៖
        </p>
        <pre>
          <code>{ENABLE_WEBMVC_OUTPUT}</code>
        </pre>
        <p>
          Properties <code>spring.mvc.apiversion.*</code> លែងត្រូវបានអាន ដូច្នេះ mappings <code>version</code>{' '}
          គ្មានអ្វីត្រូវធ្វើការជាមួយ។ ប្រើ <code>@EnableWebMvc</code> តែពេលអ្នកពិតជាចង់កំណត់ Spring MVC ទាំងអស់ដោយដៃ។
          ដើម្បីជំនួស <code>RequestMappingHandlerMapping</code> និង objects ស្នូលស្រដៀងគ្នា ដោយរក្សាអ្វីៗផ្សេងទៀត សូមប្រកាស
          bean <code>WebMvcRegistrations</code>។
        </p>

        <h2>14. Message converters</h2>
        <p>
          <code>HttpMessageConverter</code> បំប្លែង request body ទៅ object និង object ទៅ response body។ Headers{' '}
          <code>Accept</code> និង <code>Content-Type</code> សម្រេចថាមួយណាត្រូវប្រើ។ Boot ចុះឈ្មោះ converters JSON និង string
          ក្នុងចំណោមផ្សេងទៀត។ ដើម្បីបន្ថែមរបស់អ្នក សូមប្រកាស <code>ServerHttpMessageConvertersCustomizer</code>។ ប្រើ{' '}
          <code>ClientHttpMessageConvertersCustomizer</code> សម្រាប់ HTTP clients។
        </p>
        <pre>
          <code>{CSV_CONVERTER}</code>
        </pre>
        <pre>
          <code>{CONVERTER_CONFIG}</code>
        </pre>
        <pre>
          <code>{CONVERTER_OUTPUT}</code>
        </pre>
        <p>
          <strong>Converter ផ្ទាល់ខ្លួនអាចដណ្តើមទម្រង់លំនាំដើមរបស់អ្នក។</strong>{' '}
          <code>addCustomConverter</code> ដាក់វានៅមុខលំនាំដើម។ HTTP clients ភាគច្រើនផ្ញើ{' '}
          <code>{'Accept: */*'}</code> ដូច្នេះ converter ដំបូងដែលអាចសរសេរប្រភេទនោះឈ្នះ។ បន្ទាប់ពីយើងបន្ថែម converter នេះ{' '}
          <code>GET /books/1</code> ធម្មតា និងសូម្បីតែ response នៃ <code>POST</code> បានក្លាយជា CSV ដោយគ្មានកំហុស។ ជួសជុលដោយកំណត់{' '}
          <code>spring.mvc.contentnegotiation.default-content-types=application/json</code> ដូចក្នុងលទ្ធផលខាងលើ
          ដើម្បីឱ្យ JSON នៅជាលំនាំដើម ហើយ CSV ត្រូវបានប្រើតែពេលស្នើសុំ។
        </p>
        <p>
          ដើម្បីផ្លាស់ប្តូររបៀបសរសេរ JSON គួរប្រើ{' '}
          <Link to="/docs/spring-boot-core-features">JsonMapperBuilderCustomizer</Link>។ សម្រាប់ responses XML សូមបន្ថែម{' '}
          <code>tools.jackson.dataformat:jackson-dataformat-xml</code> តាមមគ្គុទ្ទេសក៍ how-to។ យើងមិនបានដំណើរការរឿងនោះទេ។
        </p>

        <h2>15. ការកំណត់ embedded server</h2>
        <p>
          ការកំណត់ភាគច្រើនជា properties នៅក្រោម <code>server.*</code>។ វាដូចគ្នាសម្រាប់ Tomcat និង Jetty
          លុះត្រាតែឈ្មោះនិយាយផ្សេង។
        </p>
        <h3>Port, address និង context path</h3>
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
                <td><code>server.port</code></td>
                <td><code>8080</code></td>
                <td><code>0</code> ជ្រើស port ទំនេរ។ <code>-1</code> បិទ HTTP ខណៈនៅបង្កើត web context។</td>
              </tr>
              <tr>
                <td><code>server.address</code></td>
                <td>Interfaces ទាំងអស់</td>
                <td><code>127.0.0.1</code> ទទួលតែការតភ្ជាប់ក្នុងម៉ាស៊ីន។</td>
              </tr>
              <tr>
                <td><code>server.servlet.context-path</code></td>
                <td>គ្មាន</td>
                <td>Prefix សម្រាប់ application ទាំងមូល។</td>
              </tr>
              <tr>
                <td><code>spring.mvc.servlet.path</code></td>
                <td><code>/</code></td>
                <td>Prefix សម្រាប់តែ <code>DispatcherServlet</code>។ Controllers, ឯកសារ static និង Actuator endpoints ទាំងអស់បានផ្លាស់ទីទៅក្រោមវាក្នុងការដំណើរការរបស់យើង ចំណែក servlets ផ្សេងមិនផ្លាស់ទីទេ។</td>
              </tr>
              <tr>
                <td><code>server.max-http-request-header-size</code></td>
                <td><code>8KB</code></td>
                <td>ដែនកំណត់លើ headers របស់ request។ ជាមួយ <code>1KB</code> header 2,000 bytes បានទទួល 400 ពីយើង។</td>
              </tr>
              <tr>
                <td><code>spring.main.web-application-type</code></td>
                <td>រកឃើញស្វ័យប្រវត្តិ</td>
                <td><code>none</code> មិនចាប់ផ្តើម server ទេ។</td>
              </tr>
            </tbody>
          </table>
        </div>
        <pre>
          <code>{SERVER_OUTPUT}</code>
        </pre>

        <h3>ការបង្រួម</h3>
        <p>
          បិទតាមលំនាំដើម។ <code>server.compression.enabled=true</code> បង្រួម responses យ៉ាងតិច{' '}
          <code>server.compression.min-response-size</code> (លំនាំដើម <code>2KB</code>) ដែលប្រភេទនៅក្នុង{' '}
          <code>server.compression.mime-types</code> ដែលរួមមាន HTML, CSS, JavaScript, អក្សរធម្មតា, XML និង JSON។ ប្រើ{' '}
          <code>server.compression.additional-mime-types</code> ដើម្បីបន្ថែមទៅបញ្ជីនោះ។ បើ reverse proxy បង្រួមរួចហើយ
          សូមទុកវាឱ្យបិទ។
        </p>
        <pre>
          <code>{COMPRESSION_OUTPUT}</code>
        </pre>

        <h3>HTTP/2</h3>
        <p>
          កំណត់ <code>server.http2.enabled=true</code>។ ជាមួយ SSL clients ប្រើ <code>h2</code>។ បើគ្មានវា ប្រើ{' '}
          <code>h2c</code> ដែលមានប្រយោជន៍នៅក្រោយ proxy ដែលបញ្ចប់ TLS។ Tomcat គាំទ្រទាំងពីរដោយគ្មាន dependency បន្ថែម។ Jetty ត្រូវការ{' '}
          <code>org.eclipse.jetty.http2:jetty-http2-server</code> បូកនឹង{' '}
          <code>org.eclipse.jetty:jetty-alpn-java-server</code> សម្រាប់ <code>h2</code>។ Browsers និយាយ HTTP/2 តែតាម TLS ប៉ុណ្ណោះ។
        </p>
        <pre>
          <code>{HTTP2_OUTPUT}</code>
        </pre>

        <h3>SSL</h3>
        <p>
          កំណត់វិញ្ញាបនបត្រជា SSL bundle ហើយអនុវត្តវាដោយ <code>server.ssl.bundle</code>។ ទំព័រ{' '}
          <Link to="/docs/spring-boot-core-features">មុខងារស្នូល</Link> និយាយអំពី bundles, ឯកសារ PEM
          និងការផ្ទុកវិញ្ញាបនបត្រឡើងវិញដោយមិន restart។ Properties <code>server.ssl.*</code> ដាច់ដោយឡែកក៏ដំណើរការដែរ
          ប៉ុន្តែមិនអាចផ្សំជាមួយ bundle បានទេ។ ជាមួយ bundle <code>server.ssl.ciphers</code>,{' '}
          <code>server.ssl.enabled-protocols</code> និង <code>server.ssl.protocol</code> ត្រូវបានមិនអើពើ។ សូមប្រើ{' '}
          <code>options</code> របស់ bundle ជំនួសវិញ។
        </p>
        <pre>
          <code>{SSL_PROPS}</code>
        </pre>
        <p>
          ការបើក SSL ដក HTTP ធម្មតានៅលើ port នោះ។ Boot មិនអាចកំណត់ connector ទាំង HTTP និង HTTPS តាម properties បានទេ។
          បើអ្នកត្រូវការទាំងពីរ សូមរៀបចំ HTTPS ដោយ properties ហើយបន្ថែម connector HTTP ក្នុងកូដ។ ការ deploy ជាច្រើនបញ្ចប់ TLS
          នៅ proxy ជំនួសវិញ។ សូមមើល Proxies ខាងក្រោម។
        </p>

        <h3>Access logs</h3>
        <p>
          បិទតាមលំនាំដើម។ Tomcat សរសេរទៅថត <code>logs</code> នៅក្រោមថតមូលដ្ឋានរបស់វា ដែលតាមលំនាំដើមជាថតបណ្តោះអាសន្ន
          ដូច្នេះសូមកំណត់ <code>server.tomcat.basedir</code> ឬ <code>server.tomcat.accesslog.directory</code>{' '}
          ដើម្បីរក្សាឯកសារ។ <code>%D</code> គឺជាពេលដំណើរការគិតជាមីក្រូវិនាទី។ សម្រាប់ Jetty សូមប្រើ{' '}
          <code>server.jetty.accesslog.enabled</code> និង <code>server.jetty.accesslog.filename</code>។
        </p>
        <pre>
          <code>{ACCESS_LOG_PROPS}</code>
        </pre>
        <pre>
          <code>{ACCESS_LOG_OUTPUT}</code>
        </pre>

        <h3>Threads និងការតភ្ជាប់របស់ Tomcat</h3>
        <p>
          Tomcat ផ្តល់ worker thread មួយដល់ request នីមួយៗដែលកំពុងដំណើរការ។ លើសដែនកំណត់ thread ការតភ្ជាប់រង់ចាំ។
          លើសដែនកំណត់ការតភ្ជាប់ និង accept queue ប្រព័ន្ធប្រតិបត្តិការបដិសេធ ឬពន្យារពួកវា។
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
                <td><code>server.tomcat.threads.max</code></td>
                <td><code>200</code></td>
                <td>Worker threads អតិបរមា។ គ្មានឥទ្ធិពលជាមួយ virtual threads។</td>
              </tr>
              <tr>
                <td><code>server.tomcat.threads.min-spare</code></td>
                <td><code>10</code></td>
                <td>Worker threads ដែលរក្សាឱ្យរួចរាល់។ គ្មានឥទ្ធិពលជាមួយ virtual threads។</td>
              </tr>
              <tr>
                <td><code>server.tomcat.max-connections</code></td>
                <td><code>8192</code></td>
                <td>ការតភ្ជាប់ដែលទទួល និងដំណើរការក្នុងពេលតែមួយ។</td>
              </tr>
              <tr>
                <td><code>server.tomcat.accept-count</code></td>
                <td><code>100</code></td>
                <td>Queue សម្រាប់សំណើតភ្ជាប់ ពេល threads ទាំងអស់កំពុងប្រើ។</td>
              </tr>
              <tr>
                <td><code>server.tomcat.connection-timeout</code></td>
                <td>របស់ Tomcat ផ្ទាល់</td>
                <td>រយៈពេលរង់ចាំបន្ទាត់ request បន្ទាប់ពីទទួលការតភ្ជាប់។</td>
              </tr>
              <tr>
                <td><code>server.tomcat.keep-alive-timeout</code></td>
                <td>Connection timeout</td>
                <td>រយៈពេលរក្សាការតភ្ជាប់ទំនេរសម្រាប់ request បន្ទាប់។</td>
              </tr>
              <tr>
                <td><code>server.tomcat.max-keep-alive-requests</code></td>
                <td><code>100</code></td>
                <td>Requests ក្នុងមួយការតភ្ជាប់មុនពេលវាបិទ។</td>
              </tr>
              <tr>
                <td><code>server.tomcat.max-http-form-post-size</code></td>
                <td><code>2MB</code></td>
                <td>ដែនកំណត់លើ body របស់ form។</td>
              </tr>
            </tbody>
          </table>
        </div>
        <pre>
          <code>{TOMCAT_PROPS}</code>
        </pre>
        <p>
          ទុកវាចោលរហូតដល់ load test បង្ហាញតម្រូវការ។ ការតម្លើង <code>threads.max</code> កម្រជួយ បើ requests កំពុងរង់ចាំ database៖
          សូមកំណត់ទំហំ connection pool ជាមួយវា បើមិនដូច្នោះទេ threads គ្រាន់តែតម្រង់ជួររង់ចាំការតភ្ជាប់។ ពេលគ្មាន property
          សូមប្រើ customizer ដែលដំណើរការក្រោយរបស់ Boot៖
        </p>
        <pre>
          <code>{TOMCAT_CUSTOMIZER}</code>
        </pre>

        <h3>Proxies និង forwarded headers</h3>
        <p>
          នៅក្រោយ load balancer application ឃើញអាសយដ្ឋានរបស់ proxy ហើយច្រើនតែ <code>http</code> ដូច្នេះ links និង redirects
          ដែលបង្កើតចេញខុស។ Proxies បញ្ជូនតម្លៃដើមក្នុង headers <code>X-Forwarded-*</code> ឬ <code>Forwarded</code>។ កំណត់{' '}
          <code>server.forward-headers-strategy</code> ដើម្បីឱ្យ application អានវា៖
        </p>
        <pre>
          <code>{WHEREAMI}</code>
        </pre>
        <pre>
          <code>{FORWARD_OUTPUT}</code>
        </pre>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>តម្លៃ</th>
                <th>អ្នកអាន headers</th>
                <th>ជ្រើសវាពេល</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>native</code></td>
                <td>Web server។ លំនាំដើមលើ cloud platforms ដែលគាំទ្រ។</td>
                <td>Proxy ផ្ញើ <code>X-Forwarded-For</code> និង <code>X-Forwarded-Proto</code>។ ចាប់ផ្តើមពីទីនេះ។</td>
              </tr>
              <tr>
                <td><code>framework</code></td>
                <td><code>ForwardedHeaderFilter</code> របស់ Spring</td>
                <td>អ្នកត្រូវការ header <code>Forwarded</code> ឬ <code>X-Forwarded-Prefix</code>។</td>
              </tr>
              <tr>
                <td><code>none</code></td>
                <td>គ្មាននរណា។ លំនាំដើមនៅកន្លែងផ្សេង។</td>
                <td>គ្មាន proxy។</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          <strong>បើកវាតែនៅក្រោយ proxy ដែលអ្នកគ្រប់គ្រង</strong> ហើយធ្វើឱ្យ proxy នោះកំណត់ ឬដក headers ទាំងនេះ។
          បើមិនដូច្នោះទេ client ណាក៏អាចផ្ញើវា ហើយក្លែង IP address និង scheme របស់ខ្លួន ដូច curl បានធ្វើនៅទីនេះ។ ជាមួយ{' '}
          <code>native</code> លើ Tomcat មានតែ proxies ដែលត្រូវនឹង <code>server.tomcat.remoteip.internal-proxies</code>{' '}
          ប៉ុណ្ណោះដែលត្រូវបានទុកចិត្ត។ លំនាំដើមគ្របដណ្តប់ចន្លោះអាសយដ្ឋានឯកជន ដូច្នេះ proxy នៅលើអាសយដ្ឋានសាធារណៈត្រូវកំណត់វា។
          បើ TLS បញ្ចប់នៅ proxy លើ Tomcat សូមកំណត់ <code>server.tomcat.redirect-context-root=false</code> ផងដែរ។
        </p>

        <h3>ការប្តូរទៅ Jetty</h3>
        <p>
          Exclude starter Tomcat ហើយបន្ថែម starter Jetty។ Undertow លែងមានហើយ។ មានមូលហេតុតិចតួចក្នុងការប្តូរ
          លុះត្រាតែអ្នកដំណើរការ Jetty រួចហើយ។
        </p>
        <pre>
          <code>{JETTY_POM}</code>
        </pre>
        <pre>
          <code>{JETTY_GRADLE}</code>
        </pre>
        <pre>
          <code>{JETTY_OUTPUT}</code>
        </pre>
        <p>
          <code>tomcat-embed-el</code> នៅតែមានក្នុង jar របស់យើង។ នោះជារឿងធម្មតា៖ starter validation ត្រូវការវាសម្រាប់កន្សោមក្នុងសារ
          ហើយវាមិនមែនជា server Tomcat ទេ។ ជំនួសការកំណត់ <code>server.tomcat.*</code> ដោយសមមូល <code>server.jetty.*</code>។
        </p>

        <h3>Sessions</h3>
        <p>
          Servlet session រក្សាទិន្នន័យសម្រាប់ client មួយនៅលើ server ដោយសម្គាល់តាម cookie។ REST API ដែលប្រើ token authentication
          មិនគួរត្រូវការវាទេ។ បើអ្នកប្រើ sessions instance នីមួយៗរក្សារបស់ខ្លួន លុះត្រាតែអ្នកបន្ថែម Spring Session (ផ្នែកទី 20)។
        </p>
        <pre>
          <code>{SESSION_PROPS}</code>
        </pre>
        <pre>
          <code>{SESSION_OUTPUT}</code>
        </pre>
        <p>
          Timeout លំនាំដើមគឺ <code>30m</code>។ កំណត់ <code>secure=true</code> សម្រាប់គេហទំព័រ HTTPS។ Properties ផ្សេងទៀតរួមមាន{' '}
          <code>server.servlet.session.persistent</code>, <code>server.servlet.session.store-dir</code> និង{' '}
          <code>server.servlet.session.cookie.max-age</code>។
        </p>

        <h2>16. Graceful shutdown</h2>
        <p>
          បើកតាមលំនាំដើម (<code>server.shutdown=graceful</code>) សម្រាប់ Tomcat, Jetty និង Reactor Netty។ ពេល application ទទួល{' '}
          <code>SIGTERM</code> server ឈប់ទទួលការតភ្ជាប់ថ្មី ហើយអនុញ្ញាតឱ្យ requests ដែលកំពុងដំណើរការបញ្ចប់ រហូតដល់{' '}
          <code>spring.lifecycle.timeout-per-shutdown-phase</code> (លំនាំដើម <code>30s</code>)។ យើងបានតេស្តករណីទាំងអស់៖
        </p>
        <pre>
          <code>{GRACEFUL_OUTPUT}</code>
        </pre>
        <p>
          ពេល timeout កន្លងផុត requests ដែលនៅសល់ត្រូវបានកាត់ផ្តាច់។ ជាមួយ <code>server.shutdown=immediate</code> request
          ដែលកំពុងដំណើរការត្រូវបានកាត់ផ្តាច់ភ្លាមៗ ជាមួយចម្លើយទទេដូចគ្នា។ កំណត់ timeout ឱ្យវែងជាង request ធម្មតាដែលយឺតបំផុត
          ហើយធ្វើឱ្យ kill timeout របស់ platform វែងជាងនោះ។ ក្នុង Kubernetes នោះគឺ{' '}
          <code>terminationGracePeriodSeconds</code>។ សូមមើល{' '}
          <Link to="/docs/spring-boot-packaging">ការវេចខ្ចប់ និងការ Deploy</Link>។ ប៊ូតុង stop របស់ IDE អាចសម្លាប់ process
          ដោយគ្មាន <code>SIGTERM</code> ដូច្នេះសូមតេស្តរឿងនេះពី terminal។
        </p>

        <h2>17. Virtual threads</h2>
        <p>
          ជាមួយ <code>spring.threads.virtual.enabled=true</code> នៅលើ Java 21 ឬថ្មីជាងនេះ Tomcat ដោះស្រាយ request
          នីមួយៗលើ virtual thread ថ្មី៖
        </p>
        <pre>
          <code>{VIRTUAL_OUTPUT}</code>
        </pre>
        <p>
          នេះសមនឹង applications ដែលចំណាយពេលភាគច្រើនរង់ចាំ databases និងសេវាផ្សេងទៀត។ អ្នករក្សាកូដ blocking ធម្មតា
          ហើយអាចកាន់ requests ច្រើនជាងមុនក្នុងពេលតែមួយ។ វាមិនបង្កើនល្បឿនការងារដែលប្រើ CPU ខ្លាំងទេ។ ដែនកំណត់ thread
          លែងអនុវត្ត ដូច្នេះ requests 10,000 អាចរង់ចាំក្នុងពេលតែមួយសម្រាប់ connection pool ទំហំ 10៖ សូមរក្សា timeouts
          និងដែនកំណត់លើអ្វីដែលនៅពីក្រោយវា។ សូមមើល <Link to="/docs/spring-boot-core-features">មុខងារស្នូល</Link>{' '}
          សម្រាប់ executor, scheduler និងអន្ទាក់ daemon thread។
        </p>

        <h2>18. Functional endpoints</h2>
        <p>
          WebMvc.fn គឺជាជម្រើសជំនួស annotations៖ routes គឺជាកូដធម្មតាក្នុង bean <code>RouterFunction</code>។ វាសមនឹង routes
          ដែលបង្កើតតាមស្ថានភាព ឬដែលរក្សាទុកនៅកន្លែងតែមួយ។ បើមិនដូច្នោះទេ សូមនៅជាមួយ annotations ដែល ecosystem ដែលនៅសល់រំពឹងទុក។
          Router functions ត្រូវបានពិនិត្យមុន mappings <code>@Controller</code> ហើយ routes ក្នុងមួយ function ត្រូវបានសាកតាមលំដាប់។
          Request សម្រាប់ <code>/fn/books/count</code> ជាមួយ header <code>Accept</code> ផ្សេង នឹងធ្លាក់ទៅ{' '}
          <code>{'/fn/books/{id}'}</code> ដូច្នេះត្រូវប្រយ័ត្នការត្រួតគ្នា។
        </p>
        <pre>
          <code>{FUNCTIONAL}</code>
        </pre>
        <pre>
          <code>{FUNCTIONAL_OUTPUT}</code>
        </pre>

        <h2>19. WebFlux</h2>
        <p>
          Spring WebFlux គឺជាជម្រើស non-blocking ជំនួស Spring MVC។ Threads ចំនួនតិចដោះស្រាយការតភ្ជាប់ច្រើន នៅលើ Reactor Netty
          តាមលំនាំដើម ហើយ methods ត្រឡប់ <code>Mono</code> (តម្លៃសូន្យ ឬមួយ) ឬ <code>Flux</code> (stream) ជំនួសឱ្យ objects ធម្មតា។
        </p>
        <p>
          <strong>ប្រើវាពេល</strong> អ្នកត្រូវការ streaming ការតភ្ជាប់យូរ ឬការហៅទៅសេវាជាច្រើនក្នុងពេលតែមួយ ហើយអ្វីៗនៅតាមផ្លូវជា
          non-blocking។ <strong>នៅជាមួយ Spring MVC ពេល</strong> អ្នកប្រើ JPA ឬ JDBC ព្រោះការហៅ blocking នៅលើ event-loop thread
          រារាំង requests ផ្សេងទៀតទាំងអស់នៅលើវា។ កូដ reactive ក៏ពិបាក debug ជាងដែរ ហើយ virtual threads ឥឡូវផ្តល់អត្ថប្រយោជន៍ការពង្រីកច្រើន
          ជាមួយកូដធម្មតា។ បើអ្នកចង់បានតែ <code>WebClient</code> reactive ក្នុង application Spring MVC សូមបន្ថែម{' '}
          <code>spring-boot-starter-webclient</code> មិនមែន WebFlux ទេ។{' '}
          <Link to="/docs/spring-boot-integration">HTTP Clients</Link> និយាយអំពីវា។
        </p>
        <pre>
          <code>{FLUX_POM}</code>
        </pre>
        <pre>
          <code>{FLUX_CONTROLLER}</code>
        </pre>
        <pre>
          <code>{FLUX_OUTPUT}</code>
        </pre>
        <p>
          Annotations មើលទៅដូច Spring MVC ហើយ <code>RouterFunction</code> ក៏មានដែរ ពី package ផ្សេង។ សមមូលគឺ{' '}
          <code>WebFluxConfigurer</code> សម្រាប់ <code>WebMvcConfigurer</code>, <code>WebFilter</code> សម្រាប់{' '}
          <code>Filter</code>, <code>spring.webflux.*</code> សម្រាប់ <code>spring.mvc.*</code> និង{' '}
          <code>spring.webflux.problemdetails.enabled</code> សម្រាប់ Problem Details។ តេស្តដោយ <code>@WebFluxTest</code> និង{' '}
          <code>WebTestClient</code>។ តេស្តមួយនៃ controller នេះបានជាប់។
        </p>

        <h2>20. WebSockets, GraphQL, HATEOAS និង Spring Session</h2>
        <p>
          ទាំងនេះមិនបានដំណើរការសម្រាប់ទំព័រនេះទេ។ ឈ្មោះ starters និង properties ត្រូវបានពិនិត្យជាមួយបញ្ជី dependencies និង
          configuration metadata របស់ {SPRING_BOOT_VERSION}។
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>បច្ចេកវិទ្យា</th>
                <th>វាសម្រាប់អ្វី</th>
                <th>Starter</th>
                <th>ចាប់ផ្តើមជាមួយ</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>WebSockets</td>
                <td>សារពីរទិសតាមការតភ្ជាប់យូរតែមួយ ដូចជា chat ឬការធ្វើបច្ចុប្បន្នភាពផ្ទាល់</td>
                <td><code>spring-boot-starter-websocket</code></td>
                <td><Ext href={`${DOCS}/reference/messaging/websockets.html`}>WebSockets</Ext> និង <Link to="/docs/spring-boot-integration">HTTP Clients, Caching និង Messaging</Link></td>
              </tr>
              <tr>
                <td>GraphQL</td>
                <td>Clients ជ្រើស fields ដែលត្រូវការពី endpoint តែមួយ</td>
                <td><code>spring-boot-starter-graphql</code> បូកនឹង transport ដូចជា <code>spring-boot-starter-webmvc</code></td>
                <td>ឯកសារ schema ក្នុង <code>src/main/resources/graphql</code>; ផ្លូវ endpoint <code>spring.graphql.http.path</code> លំនាំដើម <code>/graphql</code>។ <Ext href={`${DOCS}/reference/web/spring-graphql.html`}>Reference</Ext></td>
              </tr>
              <tr>
                <td>HATEOAS</td>
                <td>Responses មាន links ទៅសកម្មភាពពាក់ព័ន្ធ</td>
                <td><code>spring-boot-starter-hateoas</code> សម្រាប់តែ Spring MVC</td>
                <td>Requests ដែលទទួល JSON បាន <code>application/hal+json</code>; ផ្លាស់ប្តូរដោយ <code>spring.hateoas.use-hal-as-default-json-media-type</code>។ <Ext href={`${DOCS}/reference/web/spring-hateoas.html`}>Reference</Ext></td>
              </tr>
              <tr>
                <td>Spring Session</td>
                <td>រក្សា sessions ក្នុងឃ្លាំងរួម ដើម្បីឱ្យ instance ណាក៏អាចបម្រើអ្នកប្រើបាន</td>
                <td><code>spring-boot-starter-session-jdbc</code> ឬ <code>spring-boot-starter-session-data-redis</code></td>
                <td><code>spring.session.timeout</code>, <code>spring.session.jdbc.table-name</code>។ <Ext href={`${DOCS}/reference/web/spring-session.html`}>Reference</Ext></td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2>21. ការដោះស្រាយបញ្ហា</h2>
        <ol>
          <li>
            <strong><code>Web server failed to start. Port 8080 was already in use.</code></strong>{' '}
            បញ្ឈប់ process ផ្សេង ឬកំណត់ <code>server.port</code>។
          </li>
          <li>
            <strong>Validation មិនធ្វើអ្វីទេ ហើយទិន្នន័យមិនត្រឹមត្រូវត្រូវបានរក្សាទុក។</strong> បន្ថែម{' '}
            <code>@Valid</code> ទៅ <code>@RequestBody</code> ហើយពិនិត្យថា <code>spring-boot-starter-validation</code>{' '}
            មាន។ សម្រាប់ nested objects សូមដាក់ <code>@Valid</code> លើវាផងដែរ។
          </li>
          <li>
            <strong><code>{'{"detail":"Invalid request content.",...}'}</code> គ្មានឈ្មោះ field។</strong>{' '}
            Override <code>handleMethodArgumentNotValid</code> ដូចក្នុងផ្នែកទី 6។
          </li>
          <li>
            <strong><code>{'{"detail":"Validation failure",...}'}</code> គ្មានព័ត៌មានលម្អិត។</strong>{' '}
            នេះគឺ <code>HandlerMethodValidationException</code> ពី constraint ផ្ទាល់លើ parameter។ Override{' '}
            <code>handleHandlerMethodValidationException</code> ក្នុង advice របស់អ្នក ដើម្បីបន្ថែមព័ត៌មានលម្អិត។
          </li>
          <li>
            <strong><code>{"Failed to convert 'id' with value: 'export'"}</code>។</strong> Request ដែលអ្នកចង់ឱ្យទៅផ្លូវអក្សរថេរ
            បានទៅដល់ <code>{'/books/{id}'}</code> ព្រោះ <code>params</code>, <code>consumes</code> ឬ <code>produces</code>{' '}
            របស់ mapping អក្សរថេរមិនត្រូវ។
          </li>
          <li>
            <strong><code>{"Content-Type 'text/plain;charset=UTF-8' is not supported."}</code> (415)។</strong>{' '}
            Client ត្រូវផ្ញើ <code>Content-Type: application/json</code>។
          </li>
          <li>
            <strong><code>{'Acceptable representations: [...]'}</code> (406)។</strong> គ្មាន converter អាចបង្កើតប្រភេទក្នុង header{' '}
            <code>Accept</code> ទេ។ ផ្លាស់ប្តូរ header ឬបន្ថែម converter។
          </li>
          <li>
            <strong>Responses ស្រាប់តែមកជាទម្រង់ផ្សេង។</strong> Converter ផ្ទាល់ខ្លួននៅមុខគេក្នុងបញ្ជី ហើយត្រូវនឹង{' '}
            <code>{'Accept: */*'}</code>។ កំណត់ <code>spring.mvc.contentnegotiation.default-content-types</code>។
          </li>
          <li>
            <strong><code>Maximum upload size exceeded</code> (413)។</strong> តម្លើង{' '}
            <code>spring.servlet.multipart.max-file-size</code> និង{' '}
            <code>spring.servlet.multipart.max-request-size</code>។
          </li>
          <li>
            <strong><code>{"No static resource nope."}</code> (404)។</strong> គ្មាន controller ត្រូវ ដូច្នេះ handler
            ឯកសារ static បានសាក ហើយរកមិនឃើញអ្វីសោះ។ ពិនិត្យផ្លូវ និង context path។
          </li>
          <li>
            <strong><code>{'Whitelabel Error Page'}</code> ក្នុង browser។</strong> គ្មានទំព័រកំហុសសម្រាប់ status នោះទេ។
            បន្ថែមមួយក្រោម <code>error/</code> ឬជួសជុលកំហុសខាងក្រោម។
          </li>
          <li>
            <strong><code>404.html</code> របស់អ្នកត្រូវបានមិនអើពើ ហើយ browser បង្ហាញ JSON។</strong> Problem Details
            បានដោះស្រាយកំហុស។ កំណត់ advice របស់អ្នកត្រឹម API controllers ហើយទុក property ឱ្យបិទ។
          </li>
          <li>
            <strong><code>Invalid API version: &apos;9.0.0&apos;.</code></strong> Version នោះមិនត្រូវបានប្រកាសទេ។ បន្ថែម
            mapping ឬរាយវាក្នុង <code>spring.mvc.apiversion.supported</code>។
          </li>
          <li>
            <strong><code>API version specified, but no ApiVersionStrategy configured</code>។</strong> កំណត់{' '}
            property <code>spring.mvc.apiversion.use.*</code> ហើយដក <code>@EnableWebMvc</code> ចេញ។
          </li>
          <li>
            <strong><code>Invalid CORS request</code> (403)។</strong> <code>Origin</code> មិនត្រូវបានអនុញ្ញាតទេ។ Scheme និង
            port ក៏គិតដែរ ដូច្នេះសូមបន្ថែមតម្លៃពិតប្រាកដទៅ <code>allowedOrigins</code>។
          </li>
          <li>
            <strong>Properties <code>spring.mvc.*</code> ឬឯកសារ static ឈប់ដំណើរការ។</strong>{' '}
            ស្វែងរក <code>@EnableWebMvc</code> ហើយដកវាចេញ។
          </li>
          <li>
            <strong>Links និង redirects ប្រើ <code>http</code> ឬ host ខាងក្នុង នៅក្រោយ proxy។</strong>{' '}
            កំណត់ <code>server.forward-headers-strategy=native</code>។
          </li>
          <li>
            <strong><code>Graceful shutdown aborted with one or more requests still active</code>។</strong>{' '}
            Request មួយយូរជាង timeout។ តម្លើង <code>spring.lifecycle.timeout-per-shutdown-phase</code>{' '}
            ឬស្វែងរកមូលហេតុដែលវាយឺត។
          </li>
        </ol>

        <h2>បញ្ជីពិនិត្យ</h2>
        <ul>
          <li>Build ប្រើ <code>spring-boot-starter-webmvc</code> មិនមែន <code>spring-boot-starter-web</code> ដែល deprecated ទេ។</li>
          <li>Request bodies ជា records ដែលមាន constraints និងសម្គាល់ <code>@Valid</code> មិនមែន entities ទេ។</li>
          <li>ការបង្កើតត្រឡប់ 201 ជាមួយ <code>Location</code> ការលុបត្រឡប់ 204 ហើយកំហុសមិនដែលត្រឡប់ 200 ទេ។</li>
          <li><code>@RestControllerAdvice</code> មួយផ្តល់ទម្រង់កំហុសតែមួយ រួមទាំងកំហុស field និង exceptions ដែលមិនរំពឹងទុក។</li>
          <li>សារ exception, stack traces និងព័ត៌មានខាងក្នុង មិនទៅដល់ clients ទេ។</li>
          <li>API versions និងការបញ្ឈប់ប្រើរបស់វាត្រូវបានគ្រោងទុក ជាមួយ strategy ដែលជ្រើសមុន client ដំបូង។</li>
          <li>CORS អនុញ្ញាត origins ពិតប្រាកដ ហើយក៏ត្រូវបានកំណត់ក្នុង Spring Security ដែរ បើអ្នកប្រើវា។</li>
          <li>គ្មាន <code>@EnableWebMvc</code>; ការកែតម្រូវនៅក្នុង <code>WebMvcConfigurer</code>។</li>
          <li>Converter ផ្ទាល់ខ្លួនណាមួយត្រូវបានតេស្តដោយគ្មាន header <code>Accept</code>។</li>
          <li>ដែនកំណត់ upload សមនឹងឯកសារពិត ហើយឈ្មោះឯកសារពី clients មិនត្រូវបានទុកចិត្តទេ។</li>
          <li><code>server.forward-headers-strategy</code> ត្រូវបានកំណត់នៅក្រោយ proxy ហើយ proxy នោះកំណត់ ឬដក headers។</li>
          <li>Shutdown timeout វែងជាង request យឺតបំផុតរបស់អ្នក ហើយខ្លីជាង kill timeout របស់ platform។</li>
          <li>ការកំណត់ thread និង pool មកពី load test មិនមែនពីការទាយទេ។</li>
          <li>Session cookies មាន <code>Secure</code>, <code>HttpOnly</code> និងតម្លៃ <code>SameSite</code> បើអ្នកប្រើ sessions។</li>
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
