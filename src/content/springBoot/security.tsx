import { Link } from 'react-router-dom'
import type { Doc } from '../types'
import { Ext } from './shared'

const STARTER_POM = `<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-security</artifactId>
</dependency>
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-security-test</artifactId>
    <scope>test</scope>
</dependency>`

const DEFAULT_LOG = `2026-11-04T17:27:30.135+07:00  WARN 93254 --- [bookstore] [           main] .s.a.UserDetailsServiceAutoConfiguration :

Using generated security password: 5ef2bb1b-a638-4700-b395-764af4f4091e

This generated password is for development use only. Your security configuration must be updated before running your application in production.`

const DEFAULT_RESPONSES = `$ curl -i localhost:8080/books
HTTP/1.1 401
Set-Cookie: JSESSIONID=B371A868E41BFFC41A7D8BFD91E038B2; Path=/; HttpOnly
WWW-Authenticate: Basic realm="Realm", charset="UTF-8"
X-Content-Type-Options: nosniff
X-XSS-Protection: 0
Cache-Control: no-cache, no-store, max-age=0, must-revalidate
Pragma: no-cache
Expires: 0
X-Frame-Options: DENY
Content-Length: 0

$ curl -i -H 'Accept: text/html' localhost:8080/books
HTTP/1.1 302
Location: http://localhost:8080/login

$ curl -u user:5ef2bb1b-a638-4700-b395-764af4f4091e localhost:8080/books
[]

$ curl localhost:8080/actuator/health
{"groups":["liveness","readiness"],"status":"UP"}

$ curl -s -o /dev/null -w '%{http_code}\\n' localhost:8080/actuator/metrics
401`

const USER_ARGS = `java -jar target/bookstore-0.0.1-SNAPSHOT.jar \\
  --spring.security.user.name=admin \\
  --spring.security.user.password=s3cret \\
  --spring.security.user.roles=ADMIN,OPS`

const HASHED_PROPERTY = `# Single quotes stop the shell from expanding $2a and $10
java -jar target/bookstore-0.0.1-SNAPSHOT.jar \\
  '--spring.security.user.password={bcrypt}$2a$10$urfmJGSiVid7dg5TQZkUD.m1mlLfsoPEtc/9f2fuweAosjgwGa3nO'`

const FILTER_LIST = `Will secure any request with filters: DisableEncodeUrlFilter, WebAsyncManagerIntegrationFilter,
SecurityContextHolderFilter, HeaderWriterFilter, CsrfFilter, LogoutFilter, BasicAuthenticationFilter,
RequestCacheAwareFilter, SecurityContextHolderAwareRequestFilter, AnonymousAuthenticationFilter,
ExceptionTranslationFilter, AuthorizationFilter`

const SECURITY_CONFIG = `package com.example.bookstore;

import org.springframework.boot.security.autoconfigure.actuate.web.servlet.EndpointRequest;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;

import static org.springframework.security.config.Customizer.withDefaults;

@Configuration(proxyBeanMethods = false)
public class SecurityConfig {

    @Bean
    SecurityFilterChain securityFilterChain(HttpSecurity http) {
        http
            .authorizeHttpRequests(requests -> requests
                .requestMatchers("/error").permitAll()
                .requestMatchers(EndpointRequest.to("health", "info")).permitAll()
                .requestMatchers(EndpointRequest.toAnyEndpoint()).hasRole("OPS")
                .requestMatchers(HttpMethod.GET, "/books", "/books/*", "/hello").permitAll()
                .requestMatchers(HttpMethod.DELETE, "/books/*").hasRole("ADMIN")
                .anyRequest().authenticated())
            .httpBasic(withDefaults());
        return http.build();
    }
}`

const CHAIN_RESPONSES = `$ curl localhost:8080/hello
Hello, World!

$ curl -i -X POST localhost:8080/books -H 'Content-Type: application/json' \\
    -d '{"title":"Dune","author":"Frank Herbert"}'
HTTP/1.1 403
{"timestamp":"2026-11-04T10:30:24.422Z","status":403,"error":"Forbidden","path":"/books"}

$ curl -i -u reader:wrong localhost:8080/books/1
HTTP/1.1 401
WWW-Authenticate: Basic realm="Realm", charset="UTF-8"
{"timestamp":"2026-11-04T10:30:24.687Z","status":401,"error":"Unauthorized","path":"/books/1"}

$ curl localhost:8080/actuator/health
{"groups":["liveness","readiness"],"status":"UP"}

$ curl -i -u reader:reader-pw localhost:8080/actuator/metrics
HTTP/1.1 403
{"timestamp":"2026-11-04T10:30:25.072Z","status":403,"error":"Forbidden","path":"/actuator/metrics"}

$ curl -s -o /dev/null -w '%{http_code}\\n' -u ops:ops-pw localhost:8080/actuator/metrics
200`

const MATCHERS = `http
    .authorizeHttpRequests(requests -> requests
        .dispatcherTypeMatchers(DispatcherType.ERROR, DispatcherType.FORWARD).permitAll()
        .requestMatchers(PathRequest.toStaticResources().atCommonLocations()
            .excluding(StaticResourceLocation.FAVICON)).permitAll()
        .requestMatchers(EndpointRequest.toLinks()).permitAll()
        .requestMatchers(EndpointRequest.toAnyEndpoint().excluding("health")).hasRole("OPS")
        .requestMatchers(HttpMethod.GET, "/hello").permitAll()
        .requestMatchers("/books/**").hasAnyRole("USER", "ADMIN")
        .requestMatchers("/settings").hasAuthority("ROLE_OPS")
        .requestMatchers("/internal/**").denyAll()
        .anyRequest().authenticated())
    .httpBasic(withDefaults());`

const MATCHER_IMPORTS = `// Servlet applications
org.springframework.boot.security.autoconfigure.actuate.web.servlet.EndpointRequest
org.springframework.boot.security.autoconfigure.web.servlet.PathRequest

// WebFlux applications
org.springframework.boot.security.autoconfigure.actuate.web.reactive.EndpointRequest
org.springframework.boot.security.autoconfigure.web.reactive.PathRequest

// Both
org.springframework.boot.security.autoconfigure.web.StaticResourceLocation`

const TWO_CHAINS = `@Configuration(proxyBeanMethods = false)
public class SecurityConfig {

    @Bean
    @Order(1)
    SecurityFilterChain actuatorChain(HttpSecurity http) {
        http
            .securityMatcher(EndpointRequest.toAnyEndpoint())
            .authorizeHttpRequests(requests -> requests
                .requestMatchers(EndpointRequest.to("health", "info")).permitAll()
                .anyRequest().hasRole("OPS"))
            .httpBasic(withDefaults());
        return http.build();
    }

    @Bean
    @Order(2)
    SecurityFilterChain apiChain(HttpSecurity http) {
        http
            .securityMatcher("/books/**")
            .authorizeHttpRequests(requests -> requests.anyRequest().authenticated())
            .httpBasic(withDefaults())
            .csrf(AbstractHttpConfigurer::disable)
            .sessionManagement(session -> session
                .sessionCreationPolicy(SessionCreationPolicy.STATELESS));
        return http.build();
    }

    @Bean
    @Order(3)
    SecurityFilterChain webChain(HttpSecurity http) {
        http
            .authorizeHttpRequests(requests -> requests
                .requestMatchers(PathRequest.toStaticResources().atCommonLocations()).permitAll()
                .requestMatchers("/error").permitAll()
                .anyRequest().authenticated())
            .formLogin(withDefaults());
        return http.build();
    }
}`

const TWO_CHAINS_RESPONSES = `$ curl -i localhost:8080/books
HTTP/1.1 401
WWW-Authenticate: Basic realm="Realm", charset="UTF-8"

$ curl -i localhost:8080/hello
HTTP/1.1 302
Location: http://localhost:8080/login

$ curl -i -u reader:reader-pw -X POST localhost:8080/books -H 'Content-Type: application/json' \\
    -d '{"title":"Dune","author":"Frank Herbert"}'
HTTP/1.1 201
Location: /books/1
{"title":"Dune","author":"Frank Herbert","id":1}`

const CSRF_TRACE = `o.s.security.web.FilterChainProxy        : Securing POST /books
o.s.security.web.csrf.CsrfFilter         : Invalid CSRF token found for http://localhost:8080/books
o.s.s.w.access.AccessDeniedHandlerImpl   : Responding with 403 status code
o.s.security.web.FilterChainProxy        : Securing GET /error`

const CSRF_SESSION = `# Signed in through the form login, with a session cookie but no CSRF token
$ curl -i -b cookies.txt -X POST localhost:8080/books -H 'Content-Type: application/json' \\
    -d '{"title":"Dune","author":"Frank Herbert"}'
HTTP/1.1 403
Content-Type: application/json
{"timestamp":"2026-11-04T10:28:08.587Z","status":403,"error":"Forbidden","path":"/books"}`

const CSRF_SPA = `http
    .authorizeHttpRequests(requests -> requests
        .requestMatchers("/error", "/public/**").permitAll()
        .anyRequest().authenticated())
    .httpBasic(withDefaults())
    .csrf(csrf -> csrf.spa());`

const CSRF_SPA_RESPONSES = `$ curl -i -c cookies.txt -u reader:reader-pw localhost:8080/settings
HTTP/1.1 200
Set-Cookie: XSRF-TOKEN=fc26fcef-068e-44b6-bf19-5ddae59aba77; Path=/

# POST without the header
403

# POST with -H "X-XSRF-TOKEN: $TOKEN" and the cookie
HTTP/1.1 201
Location: /books/1
{"title":"Dune","author":"Frank Herbert","id":1}`

const CSRF_IGNORE = `.csrf(csrf -> csrf.ignoringRequestMatchers("/webhooks/**"))`

const STATELESS_CHAIN = `http
    .authorizeHttpRequests(requests -> requests
        .requestMatchers("/error").permitAll()
        .requestMatchers(EndpointRequest.to("health", "info")).permitAll()
        .requestMatchers(EndpointRequest.toAnyEndpoint()).hasRole("OPS")
        .requestMatchers(HttpMethod.GET, "/books", "/books/*", "/hello").permitAll()
        .requestMatchers(HttpMethod.DELETE, "/books/*").hasRole("ADMIN")
        .anyRequest().authenticated())
    .httpBasic(withDefaults())
    .csrf(AbstractHttpConfigurer::disable)
    .sessionManagement(session -> session
        .sessionCreationPolicy(SessionCreationPolicy.STATELESS));`

const STATELESS_RESPONSES = `$ curl -i -X POST localhost:8080/books -H 'Content-Type: application/json' \\
    -d '{"title":"Dune","author":"Frank Herbert"}'
HTTP/1.1 401
WWW-Authenticate: Basic realm="Realm", charset="UTF-8"
{"timestamp":"2026-11-04T10:30:48.576Z","status":401,"error":"Unauthorized","path":"/books"}

$ curl -i -u reader:reader-pw -X POST localhost:8080/books -H 'Content-Type: application/json' \\
    -d '{"title":"Dune","author":"Frank Herbert"}'
HTTP/1.1 201
Location: /books/1
{"title":"Dune","author":"Frank Herbert","id":1}

$ curl -i -X DELETE -u reader:reader-pw localhost:8080/books/1
HTTP/1.1 403
{"timestamp":"2026-11-04T10:30:48.942Z","status":403,"error":"Forbidden","path":"/books/1"}

$ curl -i -X DELETE -u admin:admin-pw localhost:8080/books/1
HTTP/1.1 204`

const USERS_CONFIG = `package com.example.bookstore;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.factory.PasswordEncoderFactories;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.provisioning.InMemoryUserDetailsManager;

@Configuration(proxyBeanMethods = false)
public class UsersConfig {

    @Bean
    PasswordEncoder passwordEncoder() {
        return PasswordEncoderFactories.createDelegatingPasswordEncoder();
    }

    @Bean
    UserDetailsService userDetailsService(PasswordEncoder encoder) {
        UserDetails reader = User.withUsername("reader")
                .password(encoder.encode("reader-pw"))
                .roles("USER")
                .build();
        UserDetails admin = User.withUsername("admin")
                .password(encoder.encode("admin-pw"))
                .roles("USER", "ADMIN")
                .build();
        UserDetails ops = User.withUsername("ops")
                .password(encoder.encode("ops-pw"))
                .roles("OPS")
                .build();
        return new InMemoryUserDetailsManager(reader, admin, ops);
    }
}`

const DB_USERS = `package com.example.bookstore;

import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

@Service
public class DatabaseUserDetailsService implements UserDetailsService {

    private final AppUserRepository users;

    public DatabaseUserDetailsService(AppUserRepository users) {
        this.users = users;
    }

    @Override
    public UserDetails loadUserByUsername(String username) {
        AppUser user = users.findById(username)
                .orElseThrow(() -> new UsernameNotFoundException(username));
        return User.withUsername(user.getUsername())
                .password(user.getPassword())
                .roles(user.getRoles().split(","))
                .disabled(!user.isEnabled())
                .build();
    }
}`

const HASH_CODE = `PasswordEncoder encoder = PasswordEncoderFactories.createDelegatingPasswordEncoder();
String hash = encoder.encode("s3cret");
System.out.println(hash);
System.out.println(encoder.matches("s3cret", hash));
System.out.println(encoder.matches("wrong", hash));
System.out.println(encoder.upgradeEncoding(hash));
System.out.println(encoder.upgradeEncoding("{noop}s3cret"));`

const HASH_OUTPUT = `{bcrypt}$2a$10$urfmJGSiVid7dg5TQZkUD.m1mlLfsoPEtc/9f2fuweAosjgwGa3nO
true
false
false
true`

const CLI_ENCODE = `spring encodepassword mypassword
spring encodepassword -a pbkdf2 mypassword`

const METHOD_CONFIG = `@Configuration(proxyBeanMethods = false)
@EnableMethodSecurity
public class MethodSecurityConfig {
}`

const METHOD_SERVICE = `package com.example.bookstore;

import org.springframework.security.access.prepost.PostAuthorize;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;

@Service
public class BookAdminService {

    private final BookRepository books;

    public BookAdminService(BookRepository books) {
        this.books = books;
    }

    @PreAuthorize("hasRole('ADMIN')")
    public long purgeAll() {
        long count = books.count();
        books.deleteAll();
        return count;
    }

    @PreAuthorize("#username == authentication.name or hasRole('ADMIN')")
    public String profileOf(String username) {
        return "profile of " + username;
    }

    @PostAuthorize("returnObject.author() == authentication.name")
    public NewBook draftOf(String author) {
        return new NewBook("Draft", author);
    }

    // Trap: a call from inside the same class bypasses the proxy, so the rule above does not run.
    public long purgeViaSelfCall() {
        return purgeAll();
    }
}`

const METHOD_RESPONSES = `$ curl -i -u reader:reader-pw -X POST localhost:8080/admin/purge
HTTP/1.1 403
{"timestamp":"2026-11-04T10:36:53.275Z","status":403,"error":"Forbidden","path":"/admin/purge"}

$ curl -u admin:admin-pw -X POST localhost:8080/admin/purge
1

$ curl -u reader:reader-pw localhost:8080/profiles/reader
profile of reader

$ curl -i -u reader:reader-pw localhost:8080/profiles/admin
HTTP/1.1 403
{"timestamp":"2026-11-04T10:36:53.807Z","status":403,"error":"Forbidden","path":"/profiles/admin"}

# The same reader, through the method that calls purgeAll() on this
$ curl -u reader:reader-pw -X POST localhost:8080/admin/purge-self-call
1`

const CURRENT_USER = `@GetMapping("/me")
public String me(@AuthenticationPrincipal UserDetails user) {
    return user.getUsername() + " " + user.getAuthorities();
}

// $ curl -u reader:reader-pw localhost:8080/me
// reader [ROLE_USER]`

const CORS_CONFIG = `@Bean
CorsConfigurationSource corsConfigurationSource() {
    CorsConfiguration config = new CorsConfiguration();
    config.setAllowedOrigins(List.of("https://shop.example.com"));
    config.setAllowedMethods(List.of("GET", "POST", "DELETE"));
    config.setAllowedHeaders(List.of("Authorization", "Content-Type"));
    config.setAllowCredentials(true);
    config.setMaxAge(3600L);

    UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
    source.registerCorsConfiguration("/books/**", config);
    return source;
}

@Bean
SecurityFilterChain securityFilterChain(HttpSecurity http) {
    http
        .cors(withDefaults())
        .authorizeHttpRequests(requests -> requests.anyRequest().authenticated())
        .httpBasic(withDefaults())
        .csrf(AbstractHttpConfigurer::disable);
    return http.build();
}`

const CORS_RESPONSES = `$ curl -i -X OPTIONS localhost:8080/books -H 'Origin: https://shop.example.com' \\
    -H 'Access-Control-Request-Method: POST' -H 'Access-Control-Request-Headers: content-type'
HTTP/1.1 200
Access-Control-Allow-Origin: https://shop.example.com
Access-Control-Allow-Methods: GET,POST,DELETE
Access-Control-Allow-Headers: content-type
Access-Control-Allow-Credentials: true
Access-Control-Max-Age: 3600

$ curl -i -X OPTIONS localhost:8080/books -H 'Origin: https://evil.example.com' \\
    -H 'Access-Control-Request-Method: POST'
HTTP/1.1 403
Invalid CORS request`

const HEADERS_CONFIG = `http
    .authorizeHttpRequests(requests -> requests.anyRequest().permitAll())
    .headers(headers -> headers
        .contentSecurityPolicy(csp -> csp.policyDirectives("default-src 'self'"))
        .referrerPolicy(referrer -> referrer.policy(ReferrerPolicy.SAME_ORIGIN))
        .httpStrictTransportSecurity(hsts -> hsts
            .includeSubDomains(true)
            .maxAgeInSeconds(31536000)))
    .httpBasic(withDefaults());`

const HEADERS_RESPONSE = `$ curl -i localhost:8080/hello
HTTP/1.1 200
X-Content-Type-Options: nosniff
X-XSS-Protection: 0
Cache-Control: no-cache, no-store, max-age=0, must-revalidate
Pragma: no-cache
Expires: 0
X-Frame-Options: DENY
Content-Security-Policy: default-src 'self'
Referrer-Policy: same-origin
Content-Type: text/plain;charset=UTF-8`

const H2_CHAIN = `@Bean
@Order(1)
SecurityFilterChain h2ConsoleChain(HttpSecurity http) {
    http
        .securityMatcher(PathRequest.toH2Console())
        .authorizeHttpRequests(requests -> requests.anyRequest().permitAll())
        .csrf(csrf -> csrf.disable())
        .headers(headers -> headers.frameOptions(frame -> frame.sameOrigin()));
    return http.build();
}`

const HTTPS_CHAIN = `http
    .portMapper(ports -> ports.http(9080).mapsTo(9443))
    .redirectToHttps(withDefaults())
    .authorizeHttpRequests(requests -> requests
        .requestMatchers("/error").permitAll()
        .anyRequest().authenticated())
    .httpBasic(withDefaults());`

const HTTPS_RESPONSES = `# With the port mapping above
$ curl -i localhost:9080/hello
HTTP/1.1 302
Location: https://localhost:9443/hello

# Without a mapping, on a port Spring Security does not know
$ curl -i localhost:9080/hello
HTTP/1.1 500
# log: java.lang.IllegalStateException: HTTP Port '9080' does not have a corresponding HTTPS Port

# Behind a proxy, with server.forward-headers-strategy=native
$ curl -i -H 'X-Forwarded-Proto: https' -u reader:reader-pw localhost:8080/hello
HTTP/1.1 200
Strict-Transport-Security: max-age=31536000 ; includeSubDomains`

const HEALTH_DETAILS = `management.endpoint.health.show-details=when-authorized
management.endpoint.health.roles=OPS`

const HEALTH_RESPONSES = `$ curl localhost:8080/actuator/health
{"groups":["liveness","readiness"],"status":"UP"}

$ curl -u reader:reader-pw localhost:8080/actuator/health
{"groups":["liveness","readiness"],"status":"UP"}

# As ops, the response also has "components":
# db, diskSpace, livenessState, ping, readinessState, ssl
$ curl -u ops:ops-pw localhost:8080/actuator/health`

const RS_POM = `<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-security-oauth2-resource-server</artifactId>
</dependency>
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-security-oauth2-resource-server-test</artifactId>
    <scope>test</scope>
</dependency>`

const RS_PROPS = `spring.security.oauth2.resourceserver.jwt.issuer-uri=http://localhost:9000`

const RS_CHAIN = `http
    .authorizeHttpRequests(requests -> requests
        .requestMatchers("/error").permitAll()
        .requestMatchers(HttpMethod.GET, "/books/**").hasAuthority("SCOPE_books.read")
        .requestMatchers(HttpMethod.POST, "/books/**").hasAuthority("SCOPE_books.write")
        .requestMatchers("/admin/**").hasRole("ADMIN")
        .anyRequest().authenticated())
    .oauth2ResourceServer(oauth2 -> oauth2.jwt(withDefaults()))
    .csrf(AbstractHttpConfigurer::disable)
    .sessionManagement(session -> session
        .sessionCreationPolicy(SessionCreationPolicy.STATELESS));`

const RS_RESPONSES = `$ curl -i localhost:8080/books
HTTP/1.1 401
WWW-Authenticate: Bearer resource_metadata="http://localhost:8080/.well-known/oauth-protected-resource"

$ curl -i -H "Authorization: Bearer not-a-token" localhost:8080/books
HTTP/1.1 401
WWW-Authenticate: Bearer error="invalid_token", error_description="An error occurred while attempting to decode the Jwt: Malformed token", error_uri="https://tools.ietf.org/html/rfc6750#section-3.1", resource_metadata="http://localhost:8080/.well-known/oauth-protected-resource"

# Token with scope books.read
$ curl -H "Authorization: Bearer $TOKEN" localhost:8080/books
["Dune"]

$ curl -i -X POST -H "Authorization: Bearer $TOKEN" localhost:8080/books
HTTP/1.1 403
WWW-Authenticate: Bearer error="insufficient_scope", error_description="The request requires higher privileges than provided by the access token.", error_uri="https://tools.ietf.org/html/rfc6750#section-3.1"

# Token with scopes books.read and books.write
$ curl -X POST -H "Authorization: Bearer $TOKEN" localhost:8080/books
created`

const RS_CLAIMS = `{
 "sub": "bookstore-cli",
 "aud": "bookstore-cli",
 "nbf": 1793788744,
 "scope": [
  "books.read"
 ],
 "roles": [
  "ADMIN"
 ],
 "iss": "http://localhost:9000",
 "exp": 1793789044,
 "iat": 1793788744,
 "jti": "32853057-c842-490a-8fce-cb9046dded36"
}`

const RS_AUTHORITIES = `spring.security.oauth2.resourceserver.jwt.authorities-claim-name=roles
spring.security.oauth2.resourceserver.jwt.authority-prefix=ROLE_`

const RS_AUTHORITIES_RESULT = `# Same token as before: /admin/ping needs ROLE_ADMIN, /books needs SCOPE_books.read
GET /admin/ping  200
GET /books       403`

const RS_AUDIENCE = `# audiences[0]=bookstore-api, while the token has aud=bookstore-cli
HTTP/1.1 401
WWW-Authenticate: Bearer error="invalid_token", error_description="An error occurred while attempting to decode the Jwt: The aud claim is not valid", error_uri="https://tools.ietf.org/html/rfc6750#section-3.1", resource_metadata="http://localhost:8080/.well-known/oauth-protected-resource"`

const RS_PRINCIPAL = `@GetMapping("/whoami")
public String whoami(@AuthenticationPrincipal Jwt jwt) {
    return jwt.getSubject() + " " + jwt.getClaimAsStringList("scope");
}

// $ curl -H "Authorization: Bearer $TOKEN" localhost:8080/whoami
// bookstore-cli [books.read]`

const CLIENT_POM = `<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-security-oauth2-client</artifactId>
</dependency>`

const CLIENT_GOOGLE = `spring.security.oauth2.client.registration.google.client-id=abcd
spring.security.oauth2.client.registration.google.client-secret=password`

const CLIENT_CHAIN = `http
    .authorizeHttpRequests(requests -> requests
        .requestMatchers("/", "/error").permitAll()
        .anyRequest().authenticated())
    .oauth2Login(withDefaults());`

const CLIENT_REDIRECT = `$ curl -i localhost:8080/profile
HTTP/1.1 302
Location: http://localhost:8080/oauth2/authorization/google

$ curl -i localhost:8080/oauth2/authorization/google
HTTP/1.1 302
Location: https://accounts.google.com/o/oauth2/v2/auth?response_type=code&client_id=abcd&scope=openid%20profile%20email&state=...&redirect_uri=http://localhost:8080/login/oauth2/code/google&nonce=...&code_challenge=...&code_challenge_method=S256`

const CLIENT_ISSUER = `spring.security.oauth2.client.registration.my-idp.client-id=web-app
spring.security.oauth2.client.registration.my-idp.client-secret=web-secret
spring.security.oauth2.client.registration.my-idp.scope=openid,profile
spring.security.oauth2.client.provider.my-idp.issuer-uri=http://localhost:9000`

const CLIENT_FLOW = `1 GET http://127.0.0.1:8080/profile
    -> http://127.0.0.1:8080/oauth2/authorization/my-idp
2 -> http://localhost:9000/oauth2/authorize?response_type=code&client_id=web-app&scope=openid%20profile&...
3 authorization server, not signed in
    -> http://localhost:9000/login
4 POST /login with username, password and _csrf
    -> http://localhost:9000/oauth2/authorize?...&continue
5 authorization server, signed in
    -> http://127.0.0.1:8080/login/oauth2/code/my-idp?code=...&state=...
6 client exchanges the code for tokens
    -> http://127.0.0.1:8080/profile?continue
7 HTTP/1.1 200
  signed in as sokha`

const AS_POM = `<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-security-oauth2-authorization-server</artifactId>
</dependency>`

const AS_PROPS = `spring.security.oauth2.authorizationserver.issuer=http://localhost:9000

spring.security.oauth2.authorizationserver.client.bookstore-cli.registration.client-id=bookstore-cli
spring.security.oauth2.authorizationserver.client.bookstore-cli.registration.client-secret={noop}cli-secret
spring.security.oauth2.authorizationserver.client.bookstore-cli.registration.client-authentication-methods[0]=client_secret_basic
spring.security.oauth2.authorizationserver.client.bookstore-cli.registration.authorization-grant-types[0]=client_credentials
spring.security.oauth2.authorizationserver.client.bookstore-cli.registration.scopes[0]=books.read
spring.security.oauth2.authorizationserver.client.bookstore-cli.registration.scopes[1]=books.write

spring.security.oauth2.authorizationserver.client.web-app.registration.client-id=web-app
spring.security.oauth2.authorizationserver.client.web-app.registration.client-secret={noop}web-secret
spring.security.oauth2.authorizationserver.client.web-app.registration.client-authentication-methods[0]=client_secret_basic
spring.security.oauth2.authorizationserver.client.web-app.registration.authorization-grant-types[0]=authorization_code
spring.security.oauth2.authorizationserver.client.web-app.registration.redirect-uris[0]=http://127.0.0.1:8080/login/oauth2/code/my-idp
spring.security.oauth2.authorizationserver.client.web-app.registration.scopes[0]=openid
spring.security.oauth2.authorizationserver.client.web-app.registration.scopes[1]=profile

spring.security.user.name=sokha
spring.security.user.password=sokha-pw`

const AS_TOKEN = `$ curl -i -u bookstore-cli:cli-secret -d grant_type=client_credentials \\
    -d scope=books.read localhost:9000/oauth2/token
HTTP/1.1 200
Content-Type: application/json;charset=UTF-8

{"access_token":"eyJraWQiOiJmOTFmOTZk...","scope":"books.read","token_type":"Bearer","expires_in":299}`

const AS_CUSTOMIZER = `@Bean
OAuth2TokenCustomizer<JwtEncodingContext> rolesClaim() {
    return context -> context.getClaims().claim("roles", List.of("ADMIN"));
}`

const SAML_POM = `<dependencies>
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-security-saml2</artifactId>
    </dependency>
</dependencies>
<repositories>
    <repository>
        <id>shibboleth-releases</id>
        <name>Shibboleth Releases Repository</name>
        <url>https://build.shibboleth.net/maven/releases</url>
        <snapshots>
            <enabled>false</enabled>
        </snapshots>
    </repository>
</repositories>`

const SAML_PROPS = `spring.security.saml2.relyingparty.registration.my-idp.signing.credentials[0].private-key-location=classpath:sp.key
spring.security.saml2.relyingparty.registration.my-idp.signing.credentials[0].certificate-location=classpath:sp.crt
spring.security.saml2.relyingparty.registration.my-idp.assertingparty.verification.credentials[0].certificate-location=classpath:idp.crt
spring.security.saml2.relyingparty.registration.my-idp.assertingparty.entity-id=https://idp.example.com/metadata
spring.security.saml2.relyingparty.registration.my-idp.assertingparty.singlesignon.url=https://idp.example.com/sso`

const SAML_CHAIN = `http
    .authorizeHttpRequests(requests -> requests.anyRequest().authenticated())
    .saml2Login(withDefaults())
    .saml2Metadata(withDefaults())
    .saml2Logout(withDefaults());`

const SAML_RESPONSES = `$ curl -i -H 'Accept: text/html' localhost:8080/books
HTTP/1.1 302
Location: http://localhost:8080/saml2/authenticate?registrationId=my-idp

$ curl -i localhost:8080/saml2/authenticate/my-idp
HTTP/1.1 302
Location: https://idp.example.com/sso?SAMLRequest=...&RelayState=...&SigAlg=http%3A%2F%2Fwww.w3.org%2F2001%2F04%2Fxmldsig-more%23rsa-sha256&Signature=...

$ curl -i localhost:8080/saml2/metadata/my-idp
HTTP/1.1 200
Content-Disposition: attachment; filename="saml-my-idp-metadata.xml"; filename*=UTF-8''saml-my-idp-metadata.xml
Content-Type: application/samlmetadata+xml;charset=UTF-8`

const OLD_TESTS_FAIL = `[ERROR] com.example.bookstore.BookControllerTests.returnsABook <<< FAILURE!
[HTTP status code]
expected: 200
 but was: 401

[ERROR]   BookApiTests.createThenFetch:25 Status expected:<201 CREATED> but was:<403 FORBIDDEN>`

const SECURITY_TESTS = `package com.example.bookstore;

import java.util.Optional;

import org.junit.jupiter.api.Test;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithAnonymousUser;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.security.test.context.support.WithUserDetails;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.assertj.MockMvcTester;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.BDDMockito.given;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.httpBasic;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;

@WebMvcTest(BookController.class)
@Import({ SecurityConfig.class, UsersConfig.class })
class BookSecurityTests {

    private static final String DUNE = """
            {"title": "Dune", "author": "Frank Herbert"}
            """;

    @Autowired
    private MockMvcTester mvc;

    @MockitoBean
    private BookRepository books;

    @Test
    void anyoneCanRead() {
        given(books.findById(1L)).willReturn(Optional.of(new Book("Dune", "Frank Herbert")));

        assertThat(mvc.get().uri("/books/1")).hasStatusOk();
    }

    @Test
    @WithAnonymousUser
    void anonymousPostWithTokenIsUnauthorized() {
        assertThat(mvc.post().uri("/books").with(csrf())
                .contentType(MediaType.APPLICATION_JSON).content(DUNE))
                .hasStatus(HttpStatus.UNAUTHORIZED);
    }

    @Test
    @WithMockUser
    void postWithoutCsrfTokenIsForbidden() {
        assertThat(mvc.post().uri("/books")
                .contentType(MediaType.APPLICATION_JSON).content(DUNE))
                .hasStatus(HttpStatus.FORBIDDEN);
    }

    @Test
    @WithMockUser
    void postWithCsrfTokenIsCreated() {
        given(books.save(any())).willReturn(new Book("Dune", "Frank Herbert"));

        assertThat(mvc.post().uri("/books").with(csrf())
                .contentType(MediaType.APPLICATION_JSON).content(DUNE))
                .hasStatus(HttpStatus.CREATED);
    }

    @Test
    @WithMockUser(roles = "USER")
    void deleteNeedsTheAdminRole() {
        assertThat(mvc.delete().uri("/books/1").with(csrf()))
                .hasStatus(HttpStatus.FORBIDDEN);
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void adminCanDelete() {
        assertThat(mvc.delete().uri("/books/1").with(csrf()))
                .hasStatus(HttpStatus.NO_CONTENT);
    }

    @Test
    void perRequestUser() {
        assertThat(mvc.delete().uri("/books/1").with(csrf()).with(user("sokha").roles("ADMIN")))
                .hasStatus(HttpStatus.NO_CONTENT);
    }

    @Test
    void realBasicCredentialsAreChecked() {
        assertThat(mvc.delete().uri("/books/1").with(csrf()).with(httpBasic("admin", "admin-pw")))
                .hasStatus(HttpStatus.NO_CONTENT);
        assertThat(mvc.delete().uri("/books/1").with(csrf()).with(httpBasic("admin", "wrong")))
                .hasStatus(HttpStatus.UNAUTHORIZED);
    }

    @Test
    @WithUserDetails("admin")
    void loadsARealUserFromTheUserDetailsService() {
        assertThat(mvc.delete().uri("/books/1").with(csrf()))
                .hasStatus(HttpStatus.NO_CONTENT);
    }
}`

const FULL_STACK_TEST = `@SpringBootTest(webEnvironment = WebEnvironment.RANDOM_PORT)
@AutoConfigureRestTestClient
class FullStackSecurityTests {

    @Autowired
    private RestTestClient client;

    @Test
    void healthIsPublic() {
        client.get().uri("/actuator/health")
                .exchange()
                .expectStatus().isOk();
    }

    @Test
    void metricsNeedTheOpsRole() {
        client.get().uri("/actuator/metrics")
                .exchange()
                .expectStatus().isUnauthorized();

        client.get().uri("/actuator/metrics")
                .headers(headers -> headers.setBasicAuth("reader", "reader-pw"))
                .exchange()
                .expectStatus().isForbidden();

        client.get().uri("/actuator/metrics")
                .headers(headers -> headers.setBasicAuth("ops", "ops-pw"))
                .exchange()
                .expectStatus().isOk();
    }
}`

const METHOD_TEST = `@SpringBootTest
class BookAdminServiceTests {

    @Autowired
    private BookAdminService admin;

    @Test
    @WithMockUser(roles = "ADMIN")
    void adminCanPurge() {
        assertThat(admin.purgeAll()).isGreaterThanOrEqualTo(0);
    }

    @Test
    @WithMockUser(roles = "USER")
    void userCannotPurge() {
        assertThatExceptionOfType(AuthorizationDeniedException.class)
                .isThrownBy(admin::purgeAll);
    }

    @Test
    void noAuthenticationAtAll() {
        assertThatExceptionOfType(AuthenticationCredentialsNotFoundException.class)
                .isThrownBy(admin::purgeAll);
    }

    @Test
    @WithMockUser(username = "reader")
    void ownProfileOnly() {
        assertThat(admin.profileOf("reader")).isEqualTo("profile of reader");
        assertThatExceptionOfType(AuthorizationDeniedException.class)
                .isThrownBy(() -> admin.profileOf("admin"));
    }
}`

const JWT_TEST = `@WebMvcTest(ApiController.class)
@Import(SecurityConfig.class)
class ApiSecurityTests {

    @Autowired
    private MockMvcTester mvc;

    @Test
    void noTokenIsUnauthorized() {
        assertThat(mvc.get().uri("/books")).hasStatus(HttpStatus.UNAUTHORIZED);
    }

    @Test
    void readScopeCanRead() {
        assertThat(mvc.get().uri("/books")
                .with(jwt().authorities(new SimpleGrantedAuthority("SCOPE_books.read"))))
                .hasStatusOk();
    }

    @Test
    void readScopeCannotWrite() {
        assertThat(mvc.post().uri("/books")
                .with(jwt().authorities(new SimpleGrantedAuthority("SCOPE_books.read"))))
                .hasStatus(HttpStatus.FORBIDDEN);
    }

    @Test
    void customClaims() {
        assertThat(mvc.get().uri("/whoami")
                .with(jwt().jwt(token -> token.subject("sokha").claim("scope", "books.read"))))
                .hasStatusOk()
                .hasBodyTextEqualTo("sokha [books.read]");
    }
}`

const TEST_RESULTS = `Tests run: 9, Failures: 0, Errors: 0, Skipped: 0 -- in com.example.bookstore.BookSecurityTests
Tests run: 2, Failures: 0, Errors: 0, Skipped: 0 -- in com.example.bookstore.FullStackSecurityTests
Tests run: 4, Failures: 0, Errors: 0, Skipped: 0 -- in com.example.bookstore.BookAdminServiceTests
Tests run: 4, Failures: 0, Errors: 0, Skipped: 0 -- in com.example.bookstore.ApiSecurityTests`

const SECRET_ENV = `$ SPRING_SECURITY_USER_PASSWORD=from-env java -jar target/bookstore-0.0.1-SNAPSHOT.jar

$ curl -s -o /dev/null -w '%{http_code}\\n' -u user:from-env localhost:8080/settings
200
$ curl -s -o /dev/null -w '%{http_code}\\n' -u user:s3cret localhost:8080/settings
401`

const BOOT = 'https://docs.spring.io/spring-boot'
const SEC = 'https://docs.spring.io/spring-security/reference'

const references = [
  { href: `${BOOT}/reference/web/spring-security.html`, en: 'Spring Boot: web security', km: 'Spring Boot: សុវត្ថិភាព web' },
  { href: `${BOOT}/reference/security/oauth2.html`, en: 'Spring Boot: OAuth2', km: 'Spring Boot: OAuth2' },
  { href: `${BOOT}/reference/security/saml2.html`, en: 'Spring Boot: SAML 2.0', km: 'Spring Boot: SAML 2.0' },
  { href: `${BOOT}/how-to/security.html`, en: 'Spring Boot how-to: security', km: 'Spring Boot how-to: សុវត្ថិភាព' },
  { href: `${BOOT}/how-to/testing.html`, en: 'Spring Boot how-to: testing with Spring Security', km: 'Spring Boot how-to: ការតេស្តជាមួយ Spring Security' },
  { href: `${BOOT}/reference/actuator/endpoints.html`, en: 'Spring Boot: Actuator endpoints and their security', km: 'Spring Boot: Actuator endpoints និងសុវត្ថិភាពរបស់វា' },
  { href: `${BOOT}/cli/using-the-cli.html`, en: 'Spring Boot CLI', km: 'Spring Boot CLI' },
  { href: `${SEC}/index.html`, en: 'Spring Security reference', km: 'Spring Security reference' },
  { href: `${SEC}/servlet/architecture.html`, en: 'Servlet security architecture', km: 'ស្ថាបត្យកម្មសុវត្ថិភាព servlet' },
  { href: `${SEC}/servlet/authorization/authorize-http-requests.html`, en: 'Authorizing HTTP requests', km: 'ការផ្តល់សិទ្ធិលើ HTTP requests' },
  { href: `${SEC}/features/exploits/csrf.html`, en: 'CSRF: concepts and when to use it', km: 'CSRF: គោលគំនិត និងពេលត្រូវប្រើ' },
  { href: `${SEC}/servlet/exploits/csrf.html`, en: 'CSRF in servlet applications', km: 'CSRF ក្នុង application servlet' },
  { href: `${SEC}/servlet/authentication/session-management.html`, en: 'Session management', km: 'ការគ្រប់គ្រង session' },
  { href: `${SEC}/features/authentication/password-storage.html`, en: 'Password storage', km: 'ការរក្សាទុក password' },
  { href: `${SEC}/servlet/authorization/method-security.html`, en: 'Method security', km: 'Method security' },
  { href: `${SEC}/servlet/integrations/cors.html`, en: 'CORS', km: 'CORS' },
  { href: `${SEC}/features/exploits/headers.html`, en: 'Security HTTP response headers', km: 'HTTP response headers សម្រាប់សុវត្ថិភាព' },
  { href: `${SEC}/servlet/oauth2/resource-server/jwt.html`, en: 'OAuth2 resource server with JWT', km: 'OAuth2 resource server ជាមួយ JWT' },
  { href: `${SEC}/servlet/oauth2/login/core.html`, en: 'OAuth2 login', km: 'OAuth2 login' },
  { href: `${SEC}/servlet/oauth2/authorization-server/index.html`, en: 'Spring Authorization Server', km: 'Spring Authorization Server' },
  { href: `${SEC}/servlet/saml2/index.html`, en: 'SAML 2.0', km: 'SAML 2.0' },
  { href: `${SEC}/servlet/test/method.html`, en: 'Testing method security', km: 'ការតេស្ត method security' },
  { href: `${SEC}/servlet/test/mockmvc/oauth2.html`, en: 'Testing OAuth2 with MockMvc', km: 'ការតេស្ត OAuth2 ជាមួយ MockMvc' },
]

export const securityDoc: Doc = {
  id: 'doc-spring-boot-security',
  slug: 'spring-boot-security',
  title: {
    en: 'Security',
    km: 'សុវត្ថិភាព',
  },
  categoryId: 'spring-boot',
  body: {
    en: (
      <>
        <p className="doc__lede">
          Add one dependency and every request to your application needs a
          password, including <code>/error</code> and all Actuator endpoints
          except health. This page starts from that default, replaces it with
          your own rules, and then covers CSRF, sessions, users and passwords,
          method security, CORS, response headers, OAuth2, SAML and how to test
          all of it. The responses shown come from real runs of the bookstore
          application on Spring Boot 4.1.2 and Spring Security 7.1.2.
        </p>

        <div className="doc__note">
          The first <code>SecurityFilterChain</code> bean you define turns off
          all of Boot&apos;s default web rules, including the protection on
          Actuator endpoints. Your chain then owns every path. Permit{' '}
          <code>/error</code> in it as well: when <code>/error</code> is
          protected, an unhandled exception on a public page reaches the client
          as a 401, and a rejected CSRF token can too, so the real cause is
          hidden.
        </div>

        <h2>1. The starter and what it does by default</h2>
        <pre>
          <code>{STARTER_POM}</code>
        </pre>
        <p>
          Gradle uses the same coordinates, with <code>implementation</code> and{' '}
          <code>testImplementation</code>. On the next start, the log contains a
          WARN entry with a generated password:
        </p>
        <pre>
          <code>{DEFAULT_LOG}</code>
        </pre>
        <p>
          The password changes on every start. The logger category is{' '}
          <code>org.springframework.boot.security.autoconfigure</code>; if you
          raise that category above WARN, the password is not printed. Nothing
          else has to change for the protection to apply:
        </p>
        <pre>
          <code>{DEFAULT_RESPONSES}</code>
        </pre>
        <p>
          The same URL answers differently depending on the client. A client
          that accepts <code>text/html</code> is redirected to a generated login
          page, and any other client gets a 401 with a{' '}
          <code>WWW-Authenticate: Basic</code> header. Spring Security decides
          through content negotiation on the <code>Accept</code> header.
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Default</th>
                <th>Detail</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Access rule</td>
                <td>
                  Every request must be authenticated, including{' '}
                  <code>/error</code>.
                </td>
              </tr>
              <tr>
                <td>Login methods</td>
                <td>Form login and HTTP Basic, chosen by the <code>Accept</code> header.</td>
              </tr>
              <tr>
                <td>User</td>
                <td>
                  One in-memory user named <code>user</code> with a random
                  password, held in an <code>InMemoryUserDetailsManager</code>.
                </td>
              </tr>
              <tr>
                <td>Actuator</td>
                <td>
                  <code>/actuator/health</code> and the paths below it are public.
                  Every other exposed endpoint needs a login.
                </td>
              </tr>
              <tr>
                <td>CSRF protection</td>
                <td>On, which affects POST, PUT, PATCH and DELETE. See section 6.</td>
              </tr>
              <tr>
                <td>Response headers</td>
                <td>The security headers shown above. See section 11.</td>
              </tr>
              <tr>
                <td>Authentication events</td>
                <td>
                  A <code>DefaultAuthenticationEventPublisher</code> publishes
                  login successes and failures.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <h3>What makes each default back off</h3>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>You add</th>
                <th>What Boot turns off</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>A <code>SecurityFilterChain</code> bean</td>
                <td>
                  All default web rules, including those for Actuator. The default
                  user stays.
                </td>
              </tr>
              <tr>
                <td>
                  A <code>UserDetailsService</code>,{' '}
                  <code>AuthenticationProvider</code> or{' '}
                  <code>AuthenticationManager</code> bean
                </td>
                <td>The default user and the generated password.</td>
              </tr>
              <tr>
                <td>
                  <code>spring-security-oauth2-client</code>,{' '}
                  <code>spring-security-oauth2-resource-server</code> or{' '}
                  <code>spring-security-saml2-service-provider</code> on the
                  classpath
                </td>
                <td>
                  The default user. To keep local users as well, define your own{' '}
                  <code>InMemoryUserDetailsManager</code>.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          WebFlux applications follow the same model with different types:{' '}
          <code>SecurityWebFilterChain</code> built from{' '}
          <code>ServerHttpSecurity</code>, and{' '}
          <code>ReactiveUserDetailsService</code>. The rest of this page uses the
          servlet types, because the bookstore runs on Spring MVC.
        </p>

        <h2>2. Changing the default user</h2>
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
                <td><code>spring.security.user.name</code></td>
                <td><code>user</code></td>
                <td>Username of the default user.</td>
              </tr>
              <tr>
                <td><code>spring.security.user.password</code></td>
                <td>Random, printed at startup</td>
                <td>Plain text, or an encoded value with an id prefix.</td>
              </tr>
              <tr>
                <td><code>spring.security.user.roles</code></td>
                <td>None</td>
                <td>Comma-separated roles, without the <code>ROLE_</code> prefix.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <pre>
          <code>{USER_ARGS}</code>
        </pre>
        <p>
          With a password set, the generated-password log entry disappears. The
          value can also be a hash with an id prefix, so the plain password
          never reaches your configuration:
        </p>
        <pre>
          <code>{HASHED_PROPERTY}</code>
        </pre>
        <p>
          <strong>Trap:</strong> once a <code>PasswordEncoder</code> bean exists,
          Boot treats this property as already encoded. In a test with a{' '}
          <code>BCryptPasswordEncoder</code> bean and{' '}
          <code>spring.security.user.password=plain-pw</code>, logging in with{' '}
          <code>plain-pw</code> returned 401. Without an encoder bean, Boot adds{' '}
          <code>{'{noop}'}</code> to any value that has no id prefix.
        </p>
        <p>
          These properties suit development and very small internal tools. For
          real accounts, use section 8.
        </p>

        <h2>3. How the filter chain works</h2>
        <p>
          Spring Security runs as servlet filters, before any controller. Boot
          registers one filter, named <code>springSecurityFilterChain</code>, at
          order <code>-100</code> (<code>spring.security.filter.order</code>) for
          the dispatcher types <code>async</code>, <code>error</code>,{' '}
          <code>forward</code>, <code>include</code> and <code>request</code> (
          <code>spring.security.filter.dispatcher-types</code>). That filter hands
          each request to the first <code>SecurityFilterChain</code> that matches
          it, and only to that one.
        </p>
        <p>
          Set <code>logging.level.org.springframework.security=TRACE</code> and the
          startup log lists the filters in each chain. This is the list for the
          chain in section 4:
        </p>
        <pre>
          <code>{FILTER_LIST}</code>
        </pre>
        <p>
          Two facts in that order explain most surprises. <code>CsrfFilter</code>{' '}
          runs before <code>BasicAuthenticationFilter</code>, so a request can be
          rejected for its CSRF token before its credentials are read.{' '}
          <code>AuthorizationFilter</code> is last, and{' '}
          <code>ExceptionTranslationFilter</code> immediately before it turns a
          denial into a response: 401 when the caller is anonymous, 403 when the
          caller is authenticated. Use that TRACE setting whenever a response
          surprises you, and turn it off afterwards because it is very verbose.
        </p>

        <h2>4. Writing a SecurityFilterChain</h2>
        <p>
          The bookstore rules: anyone may read books, deleting needs the{' '}
          <code>ADMIN</code> role, health and info are public, other Actuator
          endpoints need <code>OPS</code>, and everything else needs a login.
          Users come from section 8.
        </p>
        <pre>
          <code>{SECURITY_CONFIG}</code>
        </pre>
        <p>
          You do not need <code>@EnableWebSecurity</code>; Boot applies it. Real
          responses from this chain:
        </p>
        <pre>
          <code>{CHAIN_RESPONSES}</code>
        </pre>
        <p>
          The POST above ends in 403 because CSRF protection is still on and the
          request sends no token. Section 6 covers that.
        </p>
        <h3>Spring Security 7 style</h3>
        <p>
          Older tutorials fail to compile against this version. These were checked
          against the 7.1.2 jars:
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Old code</th>
                <th>Status in 7.1.2</th>
                <th>Use instead</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>WebSecurityConfigurerAdapter</code></td>
                <td>Removed</td>
                <td>A <code>SecurityFilterChain</code> bean</td>
              </tr>
              <tr>
                <td><code>authorizeRequests()</code></td>
                <td>Removed</td>
                <td><code>authorizeHttpRequests(...)</code></td>
              </tr>
              <tr>
                <td><code>.and()</code> chaining</td>
                <td>Removed</td>
                <td>Lambda configuration, as above</td>
              </tr>
              <tr>
                <td><code>AntPathRequestMatcher</code>, <code>MvcRequestMatcher</code></td>
                <td>Removed</td>
                <td><code>requestMatchers(String...)</code> or <code>PathPatternRequestMatcher</code></td>
              </tr>
              <tr>
                <td><code>throws Exception</code> on the bean method</td>
                <td>No longer needed; <code>build()</code> declares no checked exception</td>
                <td>Leave it out</td>
              </tr>
              <tr>
                <td><code>requiresChannel(...)</code></td>
                <td>Still present; the Boot how-to now uses the replacement</td>
                <td><code>redirectToHttps(...)</code></td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2>5. Request matchers and authorization rules</h2>
        <p>
          Rules are checked from top to bottom and the first match decides, so put
          specific rules first. <code>anyRequest()</code> must come last; anything
          after it fails at startup with{' '}
          <code>{"Can't configure requestMatchers after anyRequest"}</code>. Always
          end with <code>anyRequest()</code>, so a new path is denied unless you
          decide otherwise.
        </p>
        <pre>
          <code>{MATCHERS}</code>
        </pre>
        <p>The results from that chain:</p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Request</th>
                <th>Caller</th>
                <th>Status</th>
                <th>Why</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>GET /hello</code></td>
                <td>Anonymous</td>
                <td>200</td>
                <td>Permitted for GET.</td>
              </tr>
              <tr>
                <td><code>GET /actuator</code></td>
                <td>Anonymous</td>
                <td>200</td>
                <td><code>toLinks()</code> matches the discovery page.</td>
              </tr>
              <tr>
                <td><code>GET /actuator/health</code></td>
                <td>Anonymous</td>
                <td>401</td>
                <td>
                  <code>excluding(&quot;health&quot;)</code> skips the OPS rule but
                  grants nothing, so it falls through to{' '}
                  <code>anyRequest().authenticated()</code>.
                </td>
              </tr>
              <tr>
                <td><code>GET /actuator/metrics</code></td>
                <td><code>ops</code></td>
                <td>200</td>
                <td>Has the OPS role.</td>
              </tr>
              <tr>
                <td><code>GET /settings</code></td>
                <td><code>reader</code></td>
                <td>403</td>
                <td>Lacks the <code>ROLE_OPS</code> authority.</td>
              </tr>
              <tr>
                <td><code>GET /internal/x</code></td>
                <td><code>admin</code></td>
                <td>403</td>
                <td><code>denyAll()</code> refuses everyone.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <h3>The rule methods</h3>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Method</th>
                <th>Meaning</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>permitAll()</code></td>
                <td>No login needed. The security filters still run on the request.</td>
              </tr>
              <tr>
                <td><code>denyAll()</code></td>
                <td>Refuses everyone, including administrators.</td>
              </tr>
              <tr>
                <td><code>authenticated()</code></td>
                <td>Any logged-in user.</td>
              </tr>
              <tr>
                <td><code>hasRole(&quot;ADMIN&quot;)</code>, <code>hasAnyRole(...)</code></td>
                <td>
                  Checks for the authority <code>ROLE_ADMIN</code>. Write the role
                  without the prefix.
                </td>
              </tr>
              <tr>
                <td><code>hasAuthority(&quot;ROLE_OPS&quot;)</code>, <code>hasAnyAuthority(...)</code></td>
                <td>
                  Checks the exact string. Use this for non-role authorities such
                  as <code>SCOPE_books.read</code>.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <h3>Paths and patterns</h3>
        <p>
          String patterns follow Spring&apos;s path pattern syntax. <code>/books/*</code>{' '}
          matches one path segment and <code>/books/**</code> matches any depth.
          Patterns are relative to the servlet path: with{' '}
          <code>spring.mvc.servlet.path=/api</code>, the rule{' '}
          <code>requestMatchers(HttpMethod.GET, &quot;/hello&quot;)</code> made{' '}
          <code>/api/hello</code> public in a real run, and{' '}
          <code>/api/settings</code> still returned 401.
        </p>
        <h3>EndpointRequest and PathRequest</h3>
        <p>
          Boot provides two helpers that build matchers from your actual
          configuration, so they keep working if you change{' '}
          <code>management.endpoints.web.base-path</code>. Both live in Boot 4
          packages that older tutorials do not show:
        </p>
        <pre>
          <code>{MATCHER_IMPORTS}</code>
        </pre>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Call</th>
                <th>Matches</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>EndpointRequest.toAnyEndpoint()</code></td>
                <td>Every Actuator endpoint.</td>
              </tr>
              <tr>
                <td><code>EndpointRequest.to(&quot;health&quot;, &quot;info&quot;)</code></td>
                <td>
                  Those endpoints and all paths below them, so{' '}
                  <code>/actuator/health/liveness</code> is included.
                </td>
              </tr>
              <tr>
                <td><code>EndpointRequest.toAnyEndpoint().excluding(&quot;health&quot;)</code></td>
                <td>All endpoints except the ones named.</td>
              </tr>
              <tr>
                <td><code>EndpointRequest.toLinks()</code></td>
                <td>The <code>/actuator</code> discovery page.</td>
              </tr>
              <tr>
                <td><code>PathRequest.toStaticResources().atCommonLocations()</code></td>
                <td>
                  The usual static locations. The <code>StaticResourceLocation</code>{' '}
                  values are <code>CSS</code>, <code>JAVA_SCRIPT</code>,{' '}
                  <code>IMAGES</code>, <code>WEB_JARS</code>, <code>FAVICON</code>{' '}
                  and <code>FONTS</code>.
                </td>
              </tr>
              <tr>
                <td><code>PathRequest.toH2Console()</code></td>
                <td>The H2 console path, from your configuration.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <h3>Several chains</h3>
        <p>
          Use separate chains when parts of the application authenticate
          differently, typically a stateless API beside a browser interface.
          Every chain except the last needs <code>securityMatcher(...)</code>, and{' '}
          <code>@Order</code> sets which is tried first. A{' '}
          <code>securityMatcher</code> decides whether the chain handles the
          request at all; <code>requestMatchers</code> decides what is allowed
          inside it.
        </p>
        <pre>
          <code>{TWO_CHAINS}</code>
        </pre>
        <pre>
          <code>{TWO_CHAINS_RESPONSES}</code>
        </pre>
        <p>
          Two chains that both match any request fail at startup with{' '}
          <code>UnreachableFilterChainException</code>. Note also that{' '}
          <code>/hello</code> redirects even for curl here, because the web chain
          only has form login.
        </p>

        <h2>6. CSRF</h2>
        <p>
          Cross-site request forgery means another website makes the
          user&apos;s browser send a request to your application. The browser
          attaches the session cookie automatically, so the request looks genuine.
          The defence is a token the other site cannot read: every state-changing
          request must carry it, and <code>CsrfFilter</code> rejects the request
          otherwise.
        </p>
        <h3>Reading the failure</h3>
        <p>The debug log names the cause directly:</p>
        <pre>
          <code>{CSRF_TRACE}</code>
        </pre>
        <p>
          Note the last line. After the 403, the servlet container dispatches to{' '}
          <code>/error</code>, and that dispatch also goes through the security
          filters. What the client receives depends on that second pass:
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Situation</th>
                <th>Real result</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Default chain, HTTP Basic credentials, no token</td>
                <td>
                  <strong>401.</strong> The CSRF rejection comes before the Basic
                  filter, so the caller is still anonymous when <code>/error</code>{' '}
                  is checked, and <code>/error</code> is protected.
                </td>
              </tr>
              <tr>
                <td>Default chain, session from a form login, no token</td>
                <td><strong>403</strong> with a JSON body.</td>
              </tr>
              <tr>
                <td>Your chain with <code>/error</code> permitted, any caller, no token</td>
                <td><strong>403</strong> with a JSON body.</td>
              </tr>
              <tr>
                <td>Your chain without <code>/error</code> permitted, HTTP Basic credentials, no token</td>
                <td><strong>401</strong> with an empty body.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          The Actuator documentation says these requests get a 403 under the
          default configuration. In these runs the outcome depended on the
          situation, as in the table. If valid credentials return 401 on a POST
          but work on a GET, suspect CSRF first.
        </p>
        <pre>
          <code>{CSRF_SESSION}</code>
        </pre>
        <h3>When to disable it</h3>
        <p>
          The Spring Security recommendation: use CSRF protection for any request a
          browser could send on behalf of a normal user, and disable it only for a
          service used solely by non-browser clients. The deciding question is how
          the client proves who it is. If the browser sends the credential
          automatically, such as a session cookie, you need CSRF protection. If
          your code attaches it explicitly, such as an{' '}
          <code>Authorization: Bearer</code> header, a forged request from another
          site does not carry it. JSON APIs are not automatically safe, because a
          crafted form can submit a JSON-shaped body.
        </p>
        <h3>Single-page applications</h3>
        <p>
          For a browser application that uses session cookies, keep protection on
          and use <code>csrf.spa()</code>. The server stores the token in a cookie
          that JavaScript can read, and the application sends it back in a header.
        </p>
        <pre>
          <code>{CSRF_SPA}</code>
        </pre>
        <pre>
          <code>{CSRF_SPA_RESPONSES}</code>
        </pre>
        <h3>Exempting specific paths</h3>
        <p>
          For a webhook called by another system, exempt that path and keep the
          rest protected. In a real run, an authenticated POST to{' '}
          <code>/webhooks/x</code> got past CSRF and reached a 404, while the same
          POST to <code>/books</code> got 403.
        </p>
        <pre>
          <code>{CSRF_IGNORE}</code>
        </pre>

        <h2>7. Sessions and stateless APIs</h2>
        <p>
          By default, Spring Security can create an HTTP session to remember a
          login. Even an anonymous 401 can create one, as the{' '}
          <code>Set-Cookie: JSESSIONID</code> header in section 1 shows, because the
          original request is saved for replay after login. An API that
          authenticates every request does not need any of this.
        </p>
        <pre>
          <code>{STATELESS_CHAIN}</code>
        </pre>
        <pre>
          <code>{STATELESS_RESPONSES}</code>
        </pre>
        <p>
          With <code>STATELESS</code>, these responses carry no{' '}
          <code>Set-Cookie</code> header, and the role check now produces the 403
          on DELETE instead of CSRF. The authentication happens again on every
          request, so with HTTP Basic the password is checked with BCrypt each
          time, which is deliberately slow. Prefer tokens for high request rates.
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th><code>SessionCreationPolicy</code></th>
                <th>Behaviour</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>IF_REQUIRED</code></td>
                <td>Creates a session when needed. The default.</td>
              </tr>
              <tr>
                <td><code>ALWAYS</code></td>
                <td>Always creates one.</td>
              </tr>
              <tr>
                <td><code>NEVER</code></td>
                <td>Spring Security does not create one, but uses one that already exists.</td>
              </tr>
              <tr>
                <td><code>STATELESS</code></td>
                <td>Spring Security neither creates nor uses a session for the login.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          For session-based applications, set the cookie and lifetime through{' '}
          <code>server.servlet.session.timeout</code> (default <code>30m</code>),{' '}
          <code>server.servlet.session.cookie.secure</code> and{' '}
          <code>server.servlet.session.cookie.same-site</code>. Set{' '}
          <code>secure</code> to <code>true</code> in production so the cookie is
          sent only over HTTPS. A real form login returned a new{' '}
          <code>JSESSIONID</code>, which is the session fixation protection that is
          on by default. To share sessions between several instances, see Spring
          Session on the{' '}
          <Link to="/docs/spring-boot-web">web page</Link>.
        </p>

        <h2>8. Users and passwords</h2>
        <h3>In-memory users</h3>
        <p>
          <code>InMemoryUserDetailsManager</code> suits tests, demos and internal
          tools with a fixed list of users. The accounts disappear on restart and
          changes need a redeploy.
        </p>
        <pre>
          <code>{USERS_CONFIG}</code>
        </pre>
        <p>
          <code>roles(&quot;USER&quot;)</code> stores the authority{' '}
          <code>ROLE_USER</code>. Passing <code>ROLE_ADMIN</code> fails at startup
          with <code>ROLE_ADMIN cannot start with ROLE_ (it is automatically added)</code>.
        </p>
        <h3>Users from a database</h3>
        <p>
          Implement <code>UserDetailsService</code>. That is the only method Spring
          Security needs: it loads the user, compares the password through the{' '}
          <code>PasswordEncoder</code>, and checks flags such as disabled. Here{' '}
          <code>AppUser</code> is an ordinary JPA entity with{' '}
          <code>username</code> as its id plus <code>password</code>,{' '}
          <code>roles</code> and <code>enabled</code> columns.
        </p>
        <pre>
          <code>{DB_USERS}</code>
        </pre>
        <p>
          A real run with a seeded user <code>sokha</code> returned 200 for the
          correct password and 401 for a wrong password and for an unknown user.
          Both failures look the same to the client, so an attacker cannot use the
          response to find valid usernames. See{' '}
          <Link to="/docs/spring-boot-data">Data Access</Link> for the entity and
          repository side.
        </p>
        <h3>PasswordEncoder and the delegating encoder</h3>
        <p>
          Never store a password you can read back. Store the result of a slow,
          salted one-way function; Spring Security names bcrypt, PBKDF2, scrypt and
          Argon2 as suitable, and recommends tuning the work factor so that one
          check takes about a second on your hardware.
        </p>
        <p>
          <code>PasswordEncoderFactories.createDelegatingPasswordEncoder()</code>{' '}
          returns an encoder that writes the algorithm into the stored value. New
          hashes use bcrypt, and old hashes keep working when the default changes
          later, so you can migrate without resetting every password.
        </p>
        <pre>
          <code>{HASH_CODE}</code>
        </pre>
        <pre>
          <code>{HASH_OUTPUT}</code>
        </pre>
        <p>
          The last two lines are <code>upgradeEncoding</code>: a current bcrypt hash
          needs no upgrade, and a <code>{'{noop}'}</code> value does.{' '}
          <code>{'{noop}'}</code> means plain text and belongs only in tests. A
          stored value with no prefix at all fails at login with a 500, as listed
          under Troubleshooting.
        </p>
        <h3>Encoding a password from the command line</h3>
        <p>
          The Spring Boot CLI has a command for this. The default algorithm uses
          the delegating encoder, so its output is usable directly with a{' '}
          <code>{'{bcrypt}'}</code> prefix. <code>-a</code> accepts{' '}
          <code>default</code>, <code>bcrypt</code> and <code>pbkdf2</code>; the
          last two print a bare hash with no prefix. This description comes from the
          documentation and the source of the 4.1.2 CLI; the command was not run
          while writing this page.{' '}
          <Link to="/docs/spring-boot-getting-started">Getting Started</Link> covers
          installing the CLI.
        </p>
        <pre>
          <code>{CLI_ENCODE}</code>
        </pre>

        <h2>9. Method security</h2>
        <p>
          URL rules protect the web entrance. Method security protects a business
          operation however it is reached, from a controller, a scheduled job or
          another service. It is off until you turn it on:
        </p>
        <pre>
          <code>{METHOD_CONFIG}</code>
        </pre>
        <pre>
          <code>{METHOD_SERVICE}</code>
        </pre>
        <pre>
          <code>{METHOD_RESPONSES}</code>
        </pre>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Annotation</th>
                <th>When it runs</th>
                <th>Use it for</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>@PreAuthorize</code></td>
                <td>Before the method</td>
                <td>Most rules. Can read parameters by name, such as <code>#username</code>.</td>
              </tr>
              <tr>
                <td><code>@PostAuthorize</code></td>
                <td>After the method, with <code>returnObject</code> available</td>
                <td>Rules that depend on the result. The method has already run, so avoid it on methods that change data.</td>
              </tr>
              <tr>
                <td><code>@PreFilter</code>, <code>@PostFilter</code></td>
                <td>Before or after, on collections</td>
                <td>Removing items the caller may not see. Filtering in the query is more efficient.</td>
              </tr>
              <tr>
                <td><code>@Secured</code>, JSR-250 such as <code>@RolesAllowed</code></td>
                <td>Before the method</td>
                <td>Existing code. They need <code>securedEnabled</code> or <code>jsr250Enabled</code> on <code>@EnableMethodSecurity</code>.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          <strong>Self-invocation trap.</strong> Method security works through a
          proxy around the bean. A call from one method to another in the same
          class never passes through that proxy. The last response above is real: a
          plain <code>reader</code> purged all books through{' '}
          <code>purgeViaSelfCall()</code>. Put the annotation on the entry point the
          caller uses, or move the protected method to another bean. The same rule
          applies to <code>@Transactional</code>.
        </p>
        <p>
          Reading a parameter by name needs the <code>-parameters</code> compiler
          flag, which <code>spring-boot-starter-parent</code> sets for you. To get
          the current user in a controller, inject it:
        </p>
        <pre>
          <code>{CURRENT_USER}</code>
        </pre>

        <h2>10. CORS with Spring Security</h2>
        <p>
          A browser sends a preflight <code>OPTIONS</code> request with no
          credentials before many cross-origin calls. If the security filters see
          that request first, they reject it as anonymous and the browser reports a
          CORS error, even though your CORS configuration is correct. Real result
          with CORS configured only in Spring MVC through{' '}
          <code>addCorsMappings</code> and no <code>http.cors(...)</code>: the
          preflight returned 401, while the same call with credentials returned 200
          with CORS headers. That is why it can look fine in curl and still fail in
          a browser.
        </p>
        <pre>
          <code>{CORS_CONFIG}</code>
        </pre>
        <pre>
          <code>{CORS_RESPONSES}</code>
        </pre>
        <ul>
          <li>
            <code>http.cors(withDefaults())</code> also picks up Spring MVC
            configuration when no <code>CorsConfigurationSource</code> bean exists. A
            real preflight then returned 200.
          </li>
          <li>
            In these runs a <code>UrlBasedCorsConfigurationSource</code> bean took
            effect even without <code>http.cors(...)</code>. Write the call anyway,
            so a reader of the chain can see that CORS is on.
          </li>
          <li>
            <code>setAllowCredentials(true)</code> cannot be combined with an allowed
            origin of <code>*</code>. List the origins you trust.
          </li>
          <li>
            Actuator has its own settings under{' '}
            <code>management.endpoints.web.cors.*</code>.
          </li>
        </ul>

        <h2>11. Security headers and HTTPS</h2>
        <p>Spring Security adds these to every response by default:</p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Header</th>
                <th>Value</th>
                <th>Purpose</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>Cache-Control</code>, <code>Pragma</code>, <code>Expires</code></td>
                <td><code>no-cache, no-store, max-age=0, must-revalidate</code>, <code>no-cache</code>, <code>0</code></td>
                <td>Stops browsers and proxies storing private pages.</td>
              </tr>
              <tr>
                <td><code>X-Content-Type-Options</code></td>
                <td><code>nosniff</code></td>
                <td>Stops browsers guessing a different content type.</td>
              </tr>
              <tr>
                <td><code>X-Frame-Options</code></td>
                <td><code>DENY</code></td>
                <td>Stops other sites framing your pages, which prevents clickjacking.</td>
              </tr>
              <tr>
                <td><code>X-XSS-Protection</code></td>
                <td><code>0</code></td>
                <td>Turns off an obsolete browser filter that caused its own problems.</td>
              </tr>
              <tr>
                <td><code>Strict-Transport-Security</code></td>
                <td><code>max-age=31536000 ; includeSubDomains</code></td>
                <td>Tells browsers to use HTTPS only. Added only on HTTPS requests.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          The defaults do not include a <code>Content-Security-Policy</code>, because
          the right policy depends on your pages. Add one for anything serving HTML:
        </p>
        <pre>
          <code>{HEADERS_CONFIG}</code>
        </pre>
        <pre>
          <code>{HEADERS_RESPONSE}</code>
        </pre>
        <h3>The H2 console</h3>
        <p>
          The H2 console uses frames and its own forms, so the defaults break it.
          For local development only, give it a chain of its own. With{' '}
          <code>spring.h2.console.enabled=true</code>, a real request to{' '}
          <code>/h2-console/</code> returned 200 with{' '}
          <code>X-Frame-Options: SAMEORIGIN</code>, and other paths kept{' '}
          <code>DENY</code>. Never enable this in production.
        </p>
        <pre>
          <code>{H2_CHAIN}</code>
        </pre>
        <h3>Requiring HTTPS</h3>
        <pre>
          <code>{HTTPS_CHAIN}</code>
        </pre>
        <pre>
          <code>{HTTPS_RESPONSES}</code>
        </pre>
        <p>
          The redirect needs to know the HTTPS port. On any HTTP port with no known
          mapping, every request fails with 500, so configure{' '}
          <code>portMapper</code> for non-standard ports.
        </p>
        <p>
          When a proxy or load balancer terminates TLS, the application sees plain
          HTTP unless told otherwise. Set{' '}
          <code>server.forward-headers-strategy=native</code>. In a real run, a request
          with <code>X-Forwarded-Proto: https</code> was still treated as plain HTTP
          without that property, and returned 200 with the HSTS header once it was
          set. Tomcat only trusts these headers from the addresses in{' '}
          <code>server.tomcat.remoteip.internal-proxies</code>, whose default covers
          private ranges and localhost. Make sure clients cannot reach the application
          without going through the proxy.
        </p>

        <h2>12. Actuator security</h2>
        <p>
          Actuator endpoints can expose configuration, environment details and heap
          contents. Under the default chain, only health is public. The moment you
          add a <code>SecurityFilterChain</code>, that protection is gone unless you
          write it, so every custom chain needs an explicit Actuator rule. The
          sections above show the two usual forms: rules inside one chain (section 4)
          and a dedicated chain (section 5).
        </p>
        <p>
          Exposure and access are separate.{' '}
          <code>management.endpoints.web.exposure.include</code> decides which
          endpoints exist over HTTP; Spring Security decides who may call them. Decide
          both. The <Link to="/docs/spring-boot-production">Production page</Link> covers
          exposure in full.
        </p>
        <p>Health can show more to authorised callers:</p>
        <pre>
          <code>{HEALTH_DETAILS}</code>
        </pre>
        <pre>
          <code>{HEALTH_RESPONSES}</code>
        </pre>
        <p>
          The <code>env</code> and <code>configprops</code> endpoints hide values by
          default: <code>management.endpoint.env.show-values</code> and{' '}
          <code>management.endpoint.configprops.show-values</code> both default to{' '}
          <code>never</code>. Change them to <code>when-authorized</code> at most, not{' '}
          <code>always</code>. Actuator endpoints that change state, such as{' '}
          <code>shutdown</code> and <code>loggers</code>, are POST requests and are
          subject to CSRF like any other.
        </p>

        <h2>13. OAuth2 resource server and JWT</h2>
        <p>
          A resource server is an API that accepts access tokens issued by someone
          else. It never sees user passwords. A JSON Web Token (JWT) is a signed token
          that the API can verify using the issuer&apos;s public key, without calling
          the issuer on each request. This setup suits APIs called by single-page
          applications, mobile apps and other services.
        </p>
        <pre>
          <code>{RS_POM}</code>
        </pre>
        <pre>
          <code>{RS_PROPS}</code>
        </pre>
        <p>
          Spring Security fetches the OpenID configuration from the issuer, finds the
          signing keys, and checks each token&apos;s signature, expiry and{' '}
          <code>iss</code> claim. With only this property Boot provides a chain where
          every request needs a valid token. Your own chain usually adds scope rules:
        </p>
        <pre>
          <code>{RS_CHAIN}</code>
        </pre>
        <p>
          The tokens for these runs came from the authorization server in section 15,
          with the real resource server checking them:
        </p>
        <pre>
          <code>{RS_RESPONSES}</code>
        </pre>
        <h3>Authorities from claims</h3>
        <p>
          By default, each value in the token&apos;s <code>scope</code> or{' '}
          <code>scp</code> claim becomes an authority with the prefix{' '}
          <code>SCOPE_</code>, which is why the rules above use{' '}
          <code>hasAuthority(&quot;SCOPE_books.read&quot;)</code>. This is a real
          decoded token:
        </p>
        <pre>
          <code>{RS_CLAIMS}</code>
        </pre>
        <p>To read roles from a different claim, set two properties:</p>
        <pre>
          <code>{RS_AUTHORITIES}</code>
        </pre>
        <pre>
          <code>{RS_AUTHORITIES_RESULT}</code>
        </pre>
        <p>
          These replace the default mapping rather than adding to it, as the second
          line shows: <code>SCOPE_books.read</code> no longer exists. If you need both,
          define a <code>JwtAuthenticationConverter</code> bean.
        </p>
        <h3>The other resource server properties</h3>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Property under <code>spring.security.oauth2.resourceserver</code></th>
                <th>Use</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>jwt.issuer-uri</code></td>
                <td>Discovers the keys and validates <code>iss</code>. Use this when the issuer supports discovery.</td>
              </tr>
              <tr>
                <td><code>jwt.jwk-set-uri</code></td>
                <td>Goes straight to the keys, with no discovery call at first use.</td>
              </tr>
              <tr>
                <td><code>jwt.public-key-location</code></td>
                <td>A PEM-encoded public key file, for issuers with no key endpoint.</td>
              </tr>
              <tr>
                <td><code>jwt.audiences</code></td>
                <td>Required values of the <code>aud</code> claim. Set it so a token issued for another API is refused.</td>
              </tr>
              <tr>
                <td><code>jwt.jws-algorithms</code></td>
                <td>Accepted signature algorithms. Default <code>RS256</code>.</td>
              </tr>
              <tr>
                <td><code>jwt.principal-claim-name</code></td>
                <td>The claim used as the principal name.</td>
              </tr>
              <tr>
                <td><code>opaquetoken.introspection-uri</code>, <code>opaquetoken.client-id</code>, <code>opaquetoken.client-secret</code></td>
                <td>For opaque tokens, which are checked by calling the issuer. Not exercised for this page.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          An audience mismatch produces a clear response. Set{' '}
          <code>jwt.audiences</code> in production: without it, any valid token from the
          same issuer is accepted, including one meant for a different API.
        </p>
        <pre>
          <code>{RS_AUDIENCE}</code>
        </pre>
        <p>
          The application starts even if the issuer is down, because the decoder is
          created on first use. A real run against a closed port started normally, and
          the first request carrying a token returned 500 with{' '}
          <code>Unable to resolve the Configuration with the provided Issuer</code> in
          the log. So a passing health check does not prove the issuer is reachable.
        </p>
        <p>The verified token is available as the principal:</p>
        <pre>
          <code>{RS_PRINCIPAL}</code>
        </pre>

        <h2>14. OAuth2 login</h2>
        <p>
          OAuth2 login lets people sign in to your web application with an account at
          another provider, such as Google or your company&apos;s identity provider.
          Your application is the <em>client</em> here. Use it for server-rendered web
          applications. Boot knows the provider details for <code>google</code>,{' '}
          <code>github</code>, <code>facebook</code>, <code>x</code> and{' '}
          <code>okta</code>, so a registration with one of those IDs needs only the
          credentials.
        </p>
        <pre>
          <code>{CLIENT_POM}</code>
        </pre>
        <pre>
          <code>{CLIENT_GOOGLE}</code>
        </pre>
        <pre>
          <code>{CLIENT_CHAIN}</code>
        </pre>
        <pre>
          <code>{CLIENT_REDIRECT}</code>
        </pre>
        <p>
          With placeholder credentials, this run confirms the redirect but not a Google
          sign-in. Register the redirect URI{' '}
          <code>{'{baseUrl}/login/oauth2/code/{registrationId}'}</code> with the
          provider, using your real base URL; the provider refuses the sign-in if it
          does not match. Any other OpenID Connect provider needs an{' '}
          <code>issuer-uri</code>:
        </p>
        <pre>
          <code>{CLIENT_ISSUER}</code>
        </pre>
        <p>
          That configuration completed a full sign-in against the authorization server
          from section 15, driven by curl with cookies:
        </p>
        <pre>
          <code>{CLIENT_FLOW}</code>
        </pre>
        <p>
          The client uses <code>127.0.0.1</code> and the server uses{' '}
          <code>localhost</code> on purpose. Cookies are not separated by port, so in one
          browser two applications on <code>localhost</code> overwrite each other&apos;s
          session cookie.
        </p>
        <p>
          Boot registers an <code>InMemoryOAuth2AuthorizedClientService</code>, which the
          documentation recommends only for development. In production, use{' '}
          <code>JdbcOAuth2AuthorizedClientService</code> or your own implementation.
        </p>

        <h2>15. Authorization Server</h2>
        <p>
          Spring Authorization Server issues tokens. Run it when you must own the login
          and token service yourself. If a hosted identity provider meets your needs,
          use that, because operating an identity service is a serious responsibility.
        </p>
        <pre>
          <code>{AS_POM}</code>
        </pre>
        <pre>
          <code>{AS_PROPS}</code>
        </pre>
        <pre>
          <code>{AS_TOKEN}</code>
        </pre>
        <p>
          This server also publishes <code>/.well-known/openid-configuration</code>, which
          is what <code>issuer-uri</code> reads. The real document listed the grant types{' '}
          <code>authorization_code</code>, <code>client_credentials</code>,{' '}
          <code>refresh_token</code> and{' '}
          <code>urn:ietf:params:oauth:grant-type:token-exchange</code>. To add claims, such
          as the <code>roles</code> claim used in section 13, define a customizer:
        </p>
        <pre>
          <code>{AS_CUSTOMIZER}</code>
        </pre>
        <p>Before production, replace three development defaults:</p>
        <ul>
          <li>
            <strong>Signing key.</strong> With no <code>JWKSource</code> bean, a new key is
            generated at each start. Two real starts produced different <code>kid</code>{' '}
            values, so every token issued before a restart stops validating. Define a{' '}
            <code>JWKSource</code> bean that loads a stable key.
          </li>
          <li>
            <strong>Clients.</strong> <code>InMemoryRegisteredClientRepository</code> is for
            development; use <code>JdbcRegisteredClientRepository</code> or your own.
          </li>
          <li>
            <strong>Client secrets.</strong> <code>client-secret</code> must suit the configured{' '}
            <code>PasswordEncoder</code>. <code>{'{noop}'}</code> above is for local use only.
          </li>
        </ul>
        <p>
          You can also replace <code>AuthorizationServerSettings</code>,{' '}
          <code>SecurityFilterChain</code> and <code>JwtDecoder</code> with your own beans.
        </p>

        <h2>16. SAML 2.0</h2>
        <p>
          SAML is an older XML-based single sign-on standard that many enterprise identity
          providers still use. Choose it when the provider requires it, and prefer OpenID
          Connect otherwise. Your application is the <em>relying party</em> and the
          provider is the <em>asserting party</em>. The underlying OpenSAML library needs
          an extra repository in your build.
        </p>
        <pre>
          <code>{SAML_POM}</code>
        </pre>
        <pre>
          <code>{SAML_PROPS}</code>
        </pre>
        <pre>
          <code>{SAML_CHAIN}</code>
        </pre>
        <pre>
          <code>{SAML_RESPONSES}</code>
        </pre>
        <p>
          These runs used a self-signed certificate and a placeholder identity provider, so
          they confirm the redirect, the signed request and the metadata, but not a completed
          sign-in with a real provider. Give the metadata from{' '}
          <code>/saml2/metadata/my-idp</code> to your identity provider administrator.
        </p>
        <p>
          <strong>Documentation mismatch.</strong> The 4.1.2 SAML page writes the sign-on URL
          as <code>assertingparty.sso-url</code>. With that key the application failed to start
          with <code>singleSignOnServiceLocation cannot be null</code>. The property class has{' '}
          <code>assertingparty.singlesignon.url</code>, which is what the configuration above
          uses, and it worked. If the provider publishes metadata, the class also has{' '}
          <code>assertingparty.metadata-uri</code>, which replaces the individual values.
        </p>

        <h2>17. Testing security</h2>
        <p>
          Adding the starter breaks existing web tests, and the failures tell you why. The
          bookstore&apos;s own tests failed like this straight after adding it:
        </p>
        <pre>
          <code>{OLD_TESTS_FAIL}</code>
        </pre>
        <p>
          The first is a <code>@WebMvcTest</code> running under the default chain with no user;
          the second is a real POST with no CSRF token. Fix them by declaring who the caller is,
          not by turning security off in tests.
        </p>
        <p>
          <code>@WebMvcTest</code> does not scan <code>@Configuration</code> classes, so your{' '}
          <code>SecurityFilterChain</code> is not loaded unless you import it. Without the{' '}
          <code>@Import</code>, you test Boot&apos;s default rules instead of yours, and a passing
          test proves nothing about them. Keep security in its own configuration class so that the
          import brings in only security beans.
        </p>
        <pre>
          <code>{SECURITY_TESTS}</code>
        </pre>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Tool</th>
                <th>What it does</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>@WithMockUser</code></td>
                <td>
                  Runs as a made-up user: username <code>user</code>, role <code>USER</code>{' '}
                  unless you set <code>username</code> or <code>roles</code>. The user does not
                  have to exist.
                </td>
              </tr>
              <tr>
                <td><code>@WithUserDetails(&quot;admin&quot;)</code></td>
                <td>Loads a real user from your <code>UserDetailsService</code>.</td>
              </tr>
              <tr>
                <td><code>@WithAnonymousUser</code></td>
                <td>Runs as anonymous, useful to override a class-level annotation.</td>
              </tr>
              <tr>
                <td><code>csrf()</code></td>
                <td>Adds a valid CSRF token to the request.</td>
              </tr>
              <tr>
                <td><code>user(&quot;sokha&quot;).roles(&quot;ADMIN&quot;)</code></td>
                <td>Sets the user for one request.</td>
              </tr>
              <tr>
                <td><code>httpBasic(&quot;admin&quot;, &quot;admin-pw&quot;)</code></td>
                <td>Sends real credentials, which go through your real <code>UserDetailsService</code>.</td>
              </tr>
              <tr>
                <td><code>jwt()</code></td>
                <td>Supplies a ready-made JWT authentication, with no real token.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>Test the public rules and the full chain with a running server too:</p>
        <pre>
          <code>{FULL_STACK_TEST}</code>
        </pre>
        <p>Method security is tested on the bean directly:</p>
        <pre>
          <code>{METHOD_TEST}</code>
        </pre>
        <p>
          An authenticated caller without the right role gets{' '}
          <code>AuthorizationDeniedException</code>. With no authentication at all, the exception
          is <code>AuthenticationCredentialsNotFoundException</code>. For a resource server, use{' '}
          <code>jwt()</code>. The slice loads the resource server auto-configuration, and with{' '}
          <code>issuer-uri</code> set the decoder is created lazily, so this test made no call to
          an issuer:
        </p>
        <pre>
          <code>{JWT_TEST}</code>
        </pre>
        <p>All of these pass on Spring Boot 4.1.2:</p>
        <pre>
          <code>{TEST_RESULTS}</code>
        </pre>
        <p>
          See <Link to="/docs/spring-boot-testing">Testing</Link> for{' '}
          <code>MockMvcTester</code>, <code>RestTestClient</code> and slices in general.
        </p>

        <h2>18. Secrets</h2>
        <ul>
          <li>
            <strong>Keep secrets out of source control.</strong> That includes{' '}
            <code>application.properties</code>, test files and build scripts. Once committed,
            treat a secret as leaked and replace it.
          </li>
          <li>
            <strong>Supply them from outside the jar,</strong> through environment variables or
            mounted files. Relaxed binding maps the property name, as the real run below shows. The{' '}
            <Link to="/docs/spring-boot-configuration">Configuration page</Link> covers{' '}
            <code>configtree:</code> and <code>spring.config.import</code>.
          </li>
          <li>
            <strong>Do not put secrets on the command line in production.</strong> Other users of
            the machine can read process arguments. The commands on this page do so only for
            local demonstration.
          </li>
          <li>
            <strong>Do not log them.</strong> Keep the value hiding on the <code>env</code> and{' '}
            <code>configprops</code> endpoints, and avoid logging request headers such as{' '}
            <code>Authorization</code>.
          </li>
          <li>
            <strong>Plan rotation.</strong> Signing keys, client secrets and database passwords
            all need replacing eventually, so make sure you can do it without a code change.
          </li>
        </ul>
        <pre>
          <code>{SECRET_ENV}</code>
        </pre>

        <h2>19. Troubleshooting and common mistakes</h2>
        <h3>Error messages</h3>
        <ul>
          <li>
            <strong>Valid credentials get 401 on POST but GET works.</strong> A rejected CSRF token
            masked by a protected <code>/error</code>. Permit <code>/error</code>, then fix the token
            or disable CSRF for a non-browser API. Section 6 has the details.
          </li>
          <li>
            <strong>A public page returns 401 when it fails.</strong> An unhandled exception on a{' '}
            <code>permitAll()</code> path dispatches to a protected <code>/error</code>. In a real run{' '}
            <code>/public/boom</code> returned 401 with an empty body, and 500 once{' '}
            <code>/error</code> was permitted.
          </li>
          <li>
            <strong>Using generated security password</strong> still appears. No{' '}
            <code>UserDetailsService</code>, <code>AuthenticationProvider</code> or{' '}
            <code>AuthenticationManager</code> bean was found, usually because the class is outside
            the scanned packages or its profile is inactive.
          </li>
          <li>
            <strong>Can&apos;t configure requestMatchers after anyRequest.</strong> Move{' '}
            <code>anyRequest()</code> to the end of the rules.
          </li>
          <li>
            <strong>ROLE_ADMIN cannot start with ROLE_ (it is automatically added).</strong> Pass{' '}
            <code>roles(&quot;ADMIN&quot;)</code>, or use <code>authorities(...)</code> for the full name.
          </li>
          <li>
            <strong>
              Given that there is no default password encoder configured, each password must have a
              password encoding prefix.
            </strong>{' '}
            A stored password has no <code>{'{id}'}</code> prefix, and the client sees a 500. Add the
            prefix to stored values. Older guides quote a different message for this problem.
          </li>
          <li>
            <strong>A filter chain that matches any request ... has already been configured</strong>{' '}
            (<code>UnreachableFilterChainException</code>). Two chains have no{' '}
            <code>securityMatcher</code>. Add one to each chain except the last, and check{' '}
            <code>@Order</code>.
          </li>
          <li>
            <strong>HTTP Port &apos;9080&apos; does not have a corresponding HTTPS Port.</strong>{' '}
            <code>redirectToHttps</code> on a port it cannot map. Add <code>portMapper</code>.
          </li>
          <li>
            <strong>Invalid CORS request.</strong> The origin, method or a requested header is not
            allowed. In a real run, a preflight asking for <code>content-type</code> failed until{' '}
            <code>setAllowedHeaders</code> included it.
          </li>
          <li>
            <strong>Unable to resolve the Configuration with the provided Issuer.</strong> The
            application cannot reach <code>issuer-uri</code>. Check the network path, and check that
            the value matches the issuer exactly, because the <code>iss</code> claim is compared with
            it.
          </li>
          <li>
            <strong>The aud claim is not valid.</strong> The token was issued for another audience.
            Correct the client&apos;s request or <code>jwt.audiences</code>.
          </li>
          <li>
            <strong>singleSignOnServiceLocation cannot be null.</strong> Use{' '}
            <code>assertingparty.singlesignon.url</code> or <code>assertingparty.metadata-uri</code>; see
            section 16.
          </li>
          <li>
            <strong>You are asking Spring Security to ignore PathPattern [/public/**].</strong> A warning
            from <code>WebSecurityCustomizer.ignoring()</code>. Ignored paths skip every security filter:
            in a real run <code>/public/ok</code> came back with no security headers at all. Use{' '}
            <code>permitAll()</code> instead.
          </li>
        </ul>
        <h3>Common mistakes</h3>
        <ul>
          <li>
            <strong>Disabling CSRF because a tutorial did.</strong> That is right for a token-based API
            and wrong for an application using session cookies.
          </li>
          <li>
            <strong>Forgetting Actuator after adding a chain.</strong> Your chain now decides. A{' '}
            <code>permitAll()</code> catch-all exposes everything you have exposed through{' '}
            <code>management.endpoints.web.exposure.include</code>.
          </li>
          <li>
            <strong>Ending the rules with <code>anyRequest().permitAll()</code>.</strong> Every new
            controller is then public by default. End with <code>authenticated()</code> or{' '}
            <code>denyAll()</code>.
          </li>
          <li>
            <strong>Protecting only the URL.</strong> A second route to the same operation may have no
            rule. Add method security on sensitive operations.
          </li>
          <li>
            <strong>Mixing up <code>hasRole</code> and <code>hasAuthority</code>.</strong>{' '}
            <code>hasRole(&quot;ADMIN&quot;)</code> looks for <code>ROLE_ADMIN</code>. A JWT scope is{' '}
            <code>SCOPE_...</code>, so <code>hasRole</code> will not find it.
          </li>
          <li>
            <strong>Skipping <code>jwt.audiences</code>.</strong> Any token from the issuer then works
            on your API.
          </li>
          <li>
            <strong>Testing without importing the chain.</strong> The tests run against the default rules
            and never touch yours.
          </li>
          <li>
            <strong>Sending Basic credentials over plain HTTP.</strong> They are only encoded, not
            encrypted. Use HTTPS outside local development.
          </li>
        </ul>

        <h2>Checklist</h2>
        <ul>
          <li>The generated password no longer appears in the production log.</li>
          <li>Your chain ends with <code>anyRequest().authenticated()</code> or <code>denyAll()</code>.</li>
          <li><code>/error</code> is permitted, so errors report their real status.</li>
          <li>Actuator has an explicit rule, and exposure lists only what you need.</li>
          <li>CSRF stays on for anything using cookies; it is off only for non-browser APIs.</li>
          <li>Passwords use the delegating encoder, and no <code>{'{noop}'}</code> value reaches production.</li>
          <li>Sensitive operations have method security, with no self-invocation around them.</li>
          <li>A JWT API sets <code>issuer-uri</code> and <code>audiences</code>.</li>
          <li>An authorization server has a stable signing key and a persistent client store.</li>
          <li>HTTPS is enforced, <code>server.forward-headers-strategy</code> is set behind a proxy, and session cookies are secure.</li>
          <li>Tests import your chain and cover 401, 403 and CSRF for real.</li>
          <li>Secrets come from outside the jar and can be rotated.</li>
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
          បន្ថែម dependency តែមួយ នោះគ្រប់ request ទៅកាន់ application របស់អ្នកត្រូវការ password
          រួមទាំង <code>/error</code> និង Actuator endpoints ទាំងអស់ លើកលែងតែ health។
          ទំព័រនេះចាប់ផ្តើមពីលំនាំដើមនោះ ជំនួសវាដោយច្បាប់ផ្ទាល់ខ្លួនរបស់អ្នក រួចពន្យល់អំពី CSRF, sessions,
          users និង passwords, method security, CORS, response headers, OAuth2, SAML
          និងរបៀបតេស្តអ្វីៗទាំងអស់នេះ។ Responses ដែលបង្ហាញនៅទីនេះមកពីការដំណើរការពិតរបស់ application
          bookstore លើ Spring Boot 4.1.2 និង Spring Security 7.1.2។
        </p>

        <div className="doc__note">
          Bean <code>SecurityFilterChain</code> ដំបូងដែលអ្នកកំណត់ បិទច្បាប់ web លំនាំដើមទាំងអស់របស់ Boot
          រួមទាំងការការពារលើ Actuator endpoints។ ពេលនោះ chain របស់អ្នកគ្រប់គ្រងគ្រប់ path។ ត្រូវអនុញ្ញាត{' '}
          <code>/error</code> ក្នុងវាផងដែរ៖ ពេល <code>/error</code> ត្រូវបានការពារ exception
          ដែលគ្មានអ្នកដោះស្រាយលើទំព័រសាធារណៈនឹងទៅដល់ client ជា 401 ហើយ CSRF token
          ដែលត្រូវបានបដិសេធក៏អាចដូច្នោះដែរ ដូច្នេះមូលហេតុពិតត្រូវបានលាក់។
        </div>

        <h2>1. Starter និងអ្វីដែលវាធ្វើតាមលំនាំដើម</h2>
        <pre>
          <code>{STARTER_POM}</code>
        </pre>
        <p>
          Gradle ប្រើ coordinates ដូចគ្នា ជាមួយ <code>implementation</code> និង{' '}
          <code>testImplementation</code>។ នៅការចាប់ផ្តើមបន្ទាប់ log មានកំណត់ត្រា WARN ជាមួយ password
          ដែលបង្កើតដោយស្វ័យប្រវត្តិ៖
        </p>
        <pre>
          <code>{DEFAULT_LOG}</code>
        </pre>
        <p>
          Password ផ្លាស់ប្តូររាល់ការចាប់ផ្តើម។ Logger category គឺ{' '}
          <code>org.springframework.boot.security.autoconfigure</code>; បើអ្នកដំឡើង category នោះលើសពី WARN
          password នឹងមិនត្រូវបានបោះពុម្ពទេ។ មិនចាំបាច់ផ្លាស់ប្តូរអ្វីផ្សេងទៀតដើម្បីឱ្យការការពារមានប្រសិទ្ធភាពទេ៖
        </p>
        <pre>
          <code>{DEFAULT_RESPONSES}</code>
        </pre>
        <p>
          URL តែមួយឆ្លើយខុសគ្នាអាស្រ័យលើ client។ Client ដែលទទួល <code>text/html</code>
          ត្រូវបញ្ជូនបន្តទៅទំព័រ login ដែលបង្កើតដោយស្វ័យប្រវត្តិ ហើយ client ផ្សេងទៀតទទួលបាន 401 ជាមួយ header{' '}
          <code>WWW-Authenticate: Basic</code>។ Spring Security សម្រេចតាមរយៈ content negotiation លើ header{' '}
          <code>Accept</code>។
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>លំនាំដើម</th>
                <th>ព័ត៌មានលម្អិត</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>ច្បាប់ចូលប្រើ</td>
                <td>
                  គ្រប់ request ត្រូវតែផ្ទៀងផ្ទាត់អត្តសញ្ញាណ រួមទាំង{' '}
                  <code>/error</code>។
                </td>
              </tr>
              <tr>
                <td>វិធី login</td>
                <td>Form login និង HTTP Basic ដែលជ្រើសតាម header <code>Accept</code>។</td>
              </tr>
              <tr>
                <td>User</td>
                <td>
                  User ក្នុង memory មួយឈ្មោះ <code>user</code> ជាមួយ password ចៃដន្យ រក្សាទុកក្នុង{' '}
                  <code>InMemoryUserDetailsManager</code>។
                </td>
              </tr>
              <tr>
                <td>Actuator</td>
                <td>
                  <code>/actuator/health</code> និង paths នៅក្រោមវាជាសាធារណៈ។
                  Endpoint ផ្សេងទៀតដែលបានបង្ហាញត្រូវការ login។
                </td>
              </tr>
              <tr>
                <td>ការការពារ CSRF</td>
                <td>បើក ដែលប៉ះពាល់ដល់ POST, PUT, PATCH និង DELETE។ សូមមើលផ្នែកទី 6។</td>
              </tr>
              <tr>
                <td>Response headers</td>
                <td>Security headers ដែលបង្ហាញខាងលើ។ សូមមើលផ្នែកទី 11។</td>
              </tr>
              <tr>
                <td>Authentication events</td>
                <td>
                  <code>DefaultAuthenticationEventPublisher</code> ផ្សាយការ login
                  ជោគជ័យ និងបរាជ័យ។
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <h3>អ្វីដែលធ្វើឱ្យលំនាំដើមនីមួយៗដកខ្លួនចេញ</h3>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>អ្នកបន្ថែម</th>
                <th>អ្វីដែល Boot បិទ</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Bean <code>SecurityFilterChain</code></td>
                <td>
                  ច្បាប់ web លំនាំដើមទាំងអស់ រួមទាំងច្បាប់សម្រាប់ Actuator។ User លំនាំដើមនៅដដែល។
                </td>
              </tr>
              <tr>
                <td>
                  Bean <code>UserDetailsService</code>,{' '}
                  <code>AuthenticationProvider</code> ឬ{' '}
                  <code>AuthenticationManager</code>
                </td>
                <td>User លំនាំដើម និង password ដែលបង្កើតដោយស្វ័យប្រវត្តិ។</td>
              </tr>
              <tr>
                <td>
                  <code>spring-security-oauth2-client</code>,{' '}
                  <code>spring-security-oauth2-resource-server</code> ឬ{' '}
                  <code>spring-security-saml2-service-provider</code> នៅលើ classpath
                </td>
                <td>
                  User លំនាំដើម។ ដើម្បីរក្សា users ក្នុងស្រុកផងដែរ ត្រូវកំណត់{' '}
                  <code>InMemoryUserDetailsManager</code> ផ្ទាល់ខ្លួន។
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          Application WebFlux ដើរតាមគំរូដូចគ្នា ដោយប្រើប្រភេទផ្សេង៖{' '}
          <code>SecurityWebFilterChain</code> ដែលបង្កើតពី{' '}
          <code>ServerHttpSecurity</code> និង{' '}
          <code>ReactiveUserDetailsService</code>។ ផ្នែកដែលនៅសល់នៃទំព័រនេះប្រើប្រភេទ servlet
          ព្រោះ bookstore ដំណើរការលើ Spring MVC។
        </p>

        <h2>2. ការផ្លាស់ប្តូរ user លំនាំដើម</h2>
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
                <td><code>spring.security.user.name</code></td>
                <td><code>user</code></td>
                <td>ឈ្មោះ user លំនាំដើម។</td>
              </tr>
              <tr>
                <td><code>spring.security.user.password</code></td>
                <td>ចៃដន្យ បោះពុម្ពពេលចាប់ផ្តើម</td>
                <td>អក្សរធម្មតា ឬតម្លៃដែល encode រួចជាមួយ id prefix។</td>
              </tr>
              <tr>
                <td><code>spring.security.user.roles</code></td>
                <td>គ្មាន</td>
                <td>Roles ដែលបំបែកដោយក្បៀស ដោយគ្មាន prefix <code>ROLE_</code>។</td>
              </tr>
            </tbody>
          </table>
        </div>
        <pre>
          <code>{USER_ARGS}</code>
        </pre>
        <p>
          ពេលកំណត់ password រួច កំណត់ត្រា log នៃ password ដែលបង្កើតដោយស្វ័យប្រវត្តិបាត់ទៅ។
          តម្លៃនេះក៏អាចជា hash ជាមួយ id prefix ដូច្នេះ password ធម្មតាមិនដែលទៅដល់ការកំណត់របស់អ្នកទេ៖
        </p>
        <pre>
          <code>{HASHED_PROPERTY}</code>
        </pre>
        <p>
          <strong>អន្ទាក់៖</strong> ពេលមាន bean <code>PasswordEncoder</code> រួច
          Boot ចាត់ទុក property នេះថា encode រួចហើយ។ ក្នុងការតេស្តមួយជាមួយ bean{' '}
          <code>BCryptPasswordEncoder</code> និង{' '}
          <code>spring.security.user.password=plain-pw</code> ការ login ដោយ{' '}
          <code>plain-pw</code> ត្រឡប់ 401។ បើគ្មាន bean encoder ទេ Boot បន្ថែម{' '}
          <code>{'{noop}'}</code> ទៅតម្លៃណាដែលគ្មាន id prefix។
        </p>
        <p>
          Properties ទាំងនេះសមស្របសម្រាប់ការអភិវឌ្ឍ និងឧបករណ៍ផ្ទៃក្នុងតូចៗបំផុត។ សម្រាប់គណនីពិត
          សូមប្រើផ្នែកទី 8។
        </p>

        <h2>3. របៀបដែល filter chain ដំណើរការ</h2>
        <p>
          Spring Security ដំណើរការជា servlet filters មុន controller ណាមួយ។ Boot ចុះឈ្មោះ filter មួយឈ្មោះ{' '}
          <code>springSecurityFilterChain</code> នៅលំដាប់{' '}
          <code>-100</code> (<code>spring.security.filter.order</code>) សម្រាប់ dispatcher types{' '}
          <code>async</code>, <code>error</code>,{' '}
          <code>forward</code>, <code>include</code> និង <code>request</code> (
          <code>spring.security.filter.dispatcher-types</code>)។ Filter នោះបញ្ជូន request នីមួយៗទៅ{' '}
          <code>SecurityFilterChain</code> ដំបូងដែលត្រូវនឹងវា ហើយទៅតែមួយនោះប៉ុណ្ណោះ។
        </p>
        <p>
          កំណត់ <code>logging.level.org.springframework.security=TRACE</code> នោះ log ពេលចាប់ផ្តើមរាយ filters
          ក្នុង chain នីមួយៗ។ នេះជាបញ្ជីសម្រាប់ chain ក្នុងផ្នែកទី 4៖
        </p>
        <pre>
          <code>{FILTER_LIST}</code>
        </pre>
        <p>
          អង្គហេតុពីរក្នុងលំដាប់នោះពន្យល់រឿងគួរឱ្យភ្ញាក់ផ្អើលភាគច្រើន។ <code>CsrfFilter</code>{' '}
          ដំណើរការមុន <code>BasicAuthenticationFilter</code> ដូច្នេះ request
          អាចត្រូវបានបដិសេធដោយសារ CSRF token មុនពេលអាន credentials របស់វា។{' '}
          <code>AuthorizationFilter</code> នៅចុងក្រោយ ហើយ{' '}
          <code>ExceptionTranslationFilter</code> ដែលនៅមុនវាភ្លាម បំប្លែងការបដិសេធទៅជា response៖
          401 ពេលអ្នកហៅជា anonymous និង 403 ពេលអ្នកហៅបានផ្ទៀងផ្ទាត់អត្តសញ្ញាណរួច។ ប្រើការកំណត់ TRACE
          នោះរាល់ពេល response ធ្វើឱ្យអ្នកភ្ញាក់ផ្អើល ហើយបិទវាវិញបន្ទាប់ពីនោះ ព្រោះវាបោះពុម្ពច្រើនណាស់។
        </p>

        <h2>4. ការសរសេរ SecurityFilterChain</h2>
        <p>
          ច្បាប់របស់ bookstore៖ អ្នកណាក៏អាចអានសៀវភៅបាន ការលុបត្រូវការ role{' '}
          <code>ADMIN</code>, health និង info ជាសាធារណៈ Actuator endpoints ផ្សេងទៀតត្រូវការ{' '}
          <code>OPS</code> ហើយអ្វីៗផ្សេងទៀតត្រូវការ login។ Users មកពីផ្នែកទី 8។
        </p>
        <pre>
          <code>{SECURITY_CONFIG}</code>
        </pre>
        <p>
          អ្នកមិនត្រូវការ <code>@EnableWebSecurity</code> ទេ; Boot អនុវត្តវាឱ្យ។ Responses ពិតពី chain នេះ៖
        </p>
        <pre>
          <code>{CHAIN_RESPONSES}</code>
        </pre>
        <p>
          POST ខាងលើបញ្ចប់ដោយ 403 ព្រោះការការពារ CSRF នៅតែបើក ហើយ request មិនបានផ្ញើ token ទេ។
          ផ្នែកទី 6 ពន្យល់រឿងនោះ។
        </p>
        <h3>រចនាប័ទ្ម Spring Security 7</h3>
        <p>
          មេរៀនចាស់ៗ compile មិនជាប់ជាមួយ version នេះទេ។ ចំណុចទាំងនេះត្រូវបានពិនិត្យជាមួយ jars របស់ 7.1.2៖
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>កូដចាស់</th>
                <th>ស្ថានភាពក្នុង 7.1.2</th>
                <th>ប្រើជំនួសវិញ</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>WebSecurityConfigurerAdapter</code></td>
                <td>ត្រូវបានដកចេញ</td>
                <td>Bean <code>SecurityFilterChain</code></td>
              </tr>
              <tr>
                <td><code>authorizeRequests()</code></td>
                <td>ត្រូវបានដកចេញ</td>
                <td><code>authorizeHttpRequests(...)</code></td>
              </tr>
              <tr>
                <td>ការតភ្ជាប់ដោយ <code>.and()</code></td>
                <td>ត្រូវបានដកចេញ</td>
                <td>ការកំណត់ដោយ lambda ដូចខាងលើ</td>
              </tr>
              <tr>
                <td><code>AntPathRequestMatcher</code>, <code>MvcRequestMatcher</code></td>
                <td>ត្រូវបានដកចេញ</td>
                <td><code>requestMatchers(String...)</code> ឬ <code>PathPatternRequestMatcher</code></td>
              </tr>
              <tr>
                <td><code>throws Exception</code> លើ bean method</td>
                <td>លែងត្រូវការ; <code>build()</code> មិនប្រកាស checked exception ទេ</td>
                <td>កុំសរសេរវា</td>
              </tr>
              <tr>
                <td><code>requiresChannel(...)</code></td>
                <td>នៅមាន; how-to របស់ Boot ឥឡូវប្រើវិធីជំនួស</td>
                <td><code>redirectToHttps(...)</code></td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2>5. Request matchers និងច្បាប់ផ្តល់សិទ្ធិ</h2>
        <p>
          ច្បាប់ត្រូវបានពិនិត្យពីលើចុះក្រោម ហើយច្បាប់ដំបូងដែលត្រូវជាអ្នកសម្រេច ដូច្នេះត្រូវដាក់ច្បាប់ជាក់លាក់នៅមុន។{' '}
          <code>anyRequest()</code> ត្រូវតែនៅចុងក្រោយ; អ្វីដែលនៅក្រោយវាបរាជ័យពេលចាប់ផ្តើមជាមួយ{' '}
          <code>{"Can't configure requestMatchers after anyRequest"}</code>។ ត្រូវបញ្ចប់ដោយ{' '}
          <code>anyRequest()</code> ជានិច្ច ដូច្នេះ path ថ្មីត្រូវបានបដិសេធ លុះត្រាតែអ្នកសម្រេចផ្សេង។
        </p>
        <pre>
          <code>{MATCHERS}</code>
        </pre>
        <p>លទ្ធផលពី chain នោះ៖</p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Request</th>
                <th>អ្នកហៅ</th>
                <th>Status</th>
                <th>មូលហេតុ</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>GET /hello</code></td>
                <td>Anonymous</td>
                <td>200</td>
                <td>អនុញ្ញាតសម្រាប់ GET។</td>
              </tr>
              <tr>
                <td><code>GET /actuator</code></td>
                <td>Anonymous</td>
                <td>200</td>
                <td><code>toLinks()</code> ត្រូវនឹងទំព័រ discovery។</td>
              </tr>
              <tr>
                <td><code>GET /actuator/health</code></td>
                <td>Anonymous</td>
                <td>401</td>
                <td>
                  <code>excluding(&quot;health&quot;)</code> រំលងច្បាប់ OPS ប៉ុន្តែមិនផ្តល់សិទ្ធិអ្វីទេ
                  ដូច្នេះវាធ្លាក់ទៅ{' '}
                  <code>anyRequest().authenticated()</code>។
                </td>
              </tr>
              <tr>
                <td><code>GET /actuator/metrics</code></td>
                <td><code>ops</code></td>
                <td>200</td>
                <td>មាន role OPS។</td>
              </tr>
              <tr>
                <td><code>GET /settings</code></td>
                <td><code>reader</code></td>
                <td>403</td>
                <td>ខ្វះ authority <code>ROLE_OPS</code>។</td>
              </tr>
              <tr>
                <td><code>GET /internal/x</code></td>
                <td><code>admin</code></td>
                <td>403</td>
                <td><code>denyAll()</code> បដិសេធគ្រប់គ្នា។</td>
              </tr>
            </tbody>
          </table>
        </div>
        <h3>Methods នៃច្បាប់</h3>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Method</th>
                <th>អត្ថន័យ</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>permitAll()</code></td>
                <td>មិនត្រូវការ login។ Security filters នៅតែដំណើរការលើ request។</td>
              </tr>
              <tr>
                <td><code>denyAll()</code></td>
                <td>បដិសេធគ្រប់គ្នា រួមទាំង administrators។</td>
              </tr>
              <tr>
                <td><code>authenticated()</code></td>
                <td>User ណាក៏បានដែល login រួច។</td>
              </tr>
              <tr>
                <td><code>hasRole(&quot;ADMIN&quot;)</code>, <code>hasAnyRole(...)</code></td>
                <td>
                  ពិនិត្យ authority <code>ROLE_ADMIN</code>។ សរសេរ role ដោយគ្មាន prefix។
                </td>
              </tr>
              <tr>
                <td><code>hasAuthority(&quot;ROLE_OPS&quot;)</code>, <code>hasAnyAuthority(...)</code></td>
                <td>
                  ពិនិត្យ string ឱ្យត្រូវបេះបិទ។ ប្រើវាសម្រាប់ authorities ដែលមិនមែនជា role ដូចជា{' '}
                  <code>SCOPE_books.read</code>។
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <h3>Paths និង patterns</h3>
        <p>
          String patterns ដើរតាម syntax path pattern របស់ Spring។ <code>/books/*</code>{' '}
          ត្រូវនឹង path segment មួយ ហើយ <code>/books/**</code> ត្រូវនឹងជម្រៅណាក៏បាន។
          Patterns គិតធៀបនឹង servlet path៖ ជាមួយ{' '}
          <code>spring.mvc.servlet.path=/api</code> ច្បាប់{' '}
          <code>requestMatchers(HttpMethod.GET, &quot;/hello&quot;)</code> ធ្វើឱ្យ{' '}
          <code>/api/hello</code> ជាសាធារណៈក្នុងការដំណើរការពិត ហើយ{' '}
          <code>/api/settings</code> នៅតែត្រឡប់ 401។
        </p>
        <h3>EndpointRequest និង PathRequest</h3>
        <p>
          Boot ផ្តល់ helpers ពីរដែលបង្កើត matchers ពីការកំណត់ពិតរបស់អ្នក ដូច្នេះវានៅតែដំណើរការបើអ្នកប្តូរ{' '}
          <code>management.endpoints.web.base-path</code>។ ទាំងពីរស្ថិតក្នុង packages របស់ Boot 4
          ដែលមេរៀនចាស់ៗមិនបង្ហាញ៖
        </p>
        <pre>
          <code>{MATCHER_IMPORTS}</code>
        </pre>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>ការហៅ</th>
                <th>ត្រូវនឹង</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>EndpointRequest.toAnyEndpoint()</code></td>
                <td>គ្រប់ Actuator endpoint។</td>
              </tr>
              <tr>
                <td><code>EndpointRequest.to(&quot;health&quot;, &quot;info&quot;)</code></td>
                <td>
                  Endpoints ទាំងនោះ និងគ្រប់ path នៅក្រោមវា ដូច្នេះ{' '}
                  <code>/actuator/health/liveness</code> ត្រូវបានរួមបញ្ចូល។
                </td>
              </tr>
              <tr>
                <td><code>EndpointRequest.toAnyEndpoint().excluding(&quot;health&quot;)</code></td>
                <td>Endpoints ទាំងអស់ លើកលែងតែឈ្មោះដែលបានដាក់។</td>
              </tr>
              <tr>
                <td><code>EndpointRequest.toLinks()</code></td>
                <td>ទំព័រ discovery <code>/actuator</code>។</td>
              </tr>
              <tr>
                <td><code>PathRequest.toStaticResources().atCommonLocations()</code></td>
                <td>
                  ទីតាំង static ធម្មតា។ តម្លៃរបស់ <code>StaticResourceLocation</code>{' '}
                  គឺ <code>CSS</code>, <code>JAVA_SCRIPT</code>,{' '}
                  <code>IMAGES</code>, <code>WEB_JARS</code>, <code>FAVICON</code>{' '}
                  និង <code>FONTS</code>។
                </td>
              </tr>
              <tr>
                <td><code>PathRequest.toH2Console()</code></td>
                <td>Path របស់ H2 console ពីការកំណត់របស់អ្នក។</td>
              </tr>
            </tbody>
          </table>
        </div>
        <h3>Chains ច្រើន</h3>
        <p>
          ប្រើ chains ដាច់ដោយឡែកពេលផ្នែកនានានៃ application ផ្ទៀងផ្ទាត់អត្តសញ្ញាណខុសគ្នា
          ជាធម្មតា API ដែល stateless នៅក្បែរ interface សម្រាប់ browser។ គ្រប់ chain លើកលែងតែចុងក្រោយត្រូវការ{' '}
          <code>securityMatcher(...)</code> ហើយ <code>@Order</code> កំណត់ថាមួយណាត្រូវសាកមុន។{' '}
          <code>securityMatcher</code> សម្រេចថា chain ដោះស្រាយ request នោះឬអត់; <code>requestMatchers</code>{' '}
          សម្រេចថាអ្វីត្រូវបានអនុញ្ញាតនៅក្នុងវា។
        </p>
        <pre>
          <code>{TWO_CHAINS}</code>
        </pre>
        <pre>
          <code>{TWO_CHAINS_RESPONSES}</code>
        </pre>
        <p>
          Chains ពីរដែលទាំងពីរត្រូវនឹង request ណាក៏បាន បរាជ័យពេលចាប់ផ្តើមជាមួយ{' '}
          <code>UnreachableFilterChainException</code>។ សូមកត់សម្គាល់ផងដែរថា{' '}
          <code>/hello</code> បញ្ជូនបន្តសូម្បីតែសម្រាប់ curl នៅទីនេះ ព្រោះ web chain មានតែ form login។
        </p>

        <h2>6. CSRF</h2>
        <p>
          Cross-site request forgery មានន័យថាគេហទំព័រផ្សេងធ្វើឱ្យ browser របស់ user ផ្ញើ request ទៅ application
          របស់អ្នក។ Browser ភ្ជាប់ session cookie ដោយស្វ័យប្រវត្តិ ដូច្នេះ request មើលទៅដូចពិត។
          វិធីការពារគឺ token ដែលគេហទំព័រផ្សេងអានមិនបាន៖ គ្រប់ request ដែលផ្លាស់ប្តូរទិន្នន័យត្រូវតែភ្ជាប់វា
          បើមិនដូច្នោះទេ <code>CsrfFilter</code> បដិសេធ request នោះ។
        </p>
        <h3>ការអានកំហុស</h3>
        <p>Debug log បង្ហាញមូលហេតុដោយផ្ទាល់៖</p>
        <pre>
          <code>{CSRF_TRACE}</code>
        </pre>
        <p>
          សូមកត់សម្គាល់បន្ទាត់ចុងក្រោយ។ បន្ទាប់ពី 403 servlet container បញ្ជូនបន្តទៅ{' '}
          <code>/error</code> ហើយការបញ្ជូននោះក៏ឆ្លងកាត់ security filters ដែរ។
          អ្វីដែល client ទទួលបានអាស្រ័យលើការឆ្លងកាត់លើកទីពីរនោះ៖
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>ស្ថានភាព</th>
                <th>លទ្ធផលពិត</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Chain លំនាំដើម, HTTP Basic credentials, គ្មាន token</td>
                <td>
                  <strong>401។</strong> ការបដិសេធ CSRF កើតឡើងមុន Basic filter ដូច្នេះអ្នកហៅនៅតែជា anonymous
                  ពេលពិនិត្យ <code>/error</code>{' '}
                  ហើយ <code>/error</code> ត្រូវបានការពារ។
                </td>
              </tr>
              <tr>
                <td>Chain លំនាំដើម, session ពី form login, គ្មាន token</td>
                <td><strong>403</strong> ជាមួយ JSON body។</td>
              </tr>
              <tr>
                <td>Chain របស់អ្នកដែលអនុញ្ញាត <code>/error</code>, អ្នកហៅណាក៏បាន, គ្មាន token</td>
                <td><strong>403</strong> ជាមួយ JSON body។</td>
              </tr>
              <tr>
                <td>Chain របស់អ្នកដែលមិនអនុញ្ញាត <code>/error</code>, HTTP Basic credentials, គ្មាន token</td>
                <td><strong>401</strong> ជាមួយ body ទទេ។</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          ឯកសារ Actuator និយាយថា requests ទាំងនេះទទួលបាន 403 ក្រោមការកំណត់លំនាំដើម។
          ក្នុងការដំណើរការទាំងនេះ លទ្ធផលអាស្រ័យលើស្ថានភាព ដូចក្នុងតារាង។ បើ credentials ត្រឹមត្រូវត្រឡប់ 401 លើ POST
          ប៉ុន្តែដំណើរការលើ GET សូមសង្ស័យ CSRF មុនគេ។
        </p>
        <pre>
          <code>{CSRF_SESSION}</code>
        </pre>
        <h3>ពេលណាត្រូវបិទវា</h3>
        <p>
          អនុសាសន៍របស់ Spring Security៖ ប្រើការការពារ CSRF សម្រាប់ request ណាដែល browser អាចផ្ញើជំនួស user ធម្មតា
          ហើយបិទវាតែសម្រាប់ service ដែលប្រើដោយ clients មិនមែន browser ប៉ុណ្ណោះ។
          សំណួរសម្រេចគឺ client បញ្ជាក់អត្តសញ្ញាណដោយរបៀបណា។ បើ browser ផ្ញើ credential ដោយស្វ័យប្រវត្តិ ដូចជា session cookie
          អ្នកត្រូវការការការពារ CSRF។ បើកូដរបស់អ្នកភ្ជាប់វាដោយខ្លួនឯង ដូចជា header{' '}
          <code>Authorization: Bearer</code> request ក្លែងក្លាយពីគេហទំព័រផ្សេងមិនមានវាទេ។
          JSON APIs មិនមានសុវត្ថិភាពដោយស្វ័យប្រវត្តិទេ ព្រោះ form ដែលរៀបចំពិសេសអាចផ្ញើ body ដែលមានរាង JSON។
        </p>
        <h3>Single-page applications</h3>
        <p>
          សម្រាប់ application ក្នុង browser ដែលប្រើ session cookies ត្រូវរក្សាការការពារឱ្យបើក ហើយប្រើ{' '}
          <code>csrf.spa()</code>។ Server រក្សា token ក្នុង cookie ដែល JavaScript អាចអានបាន
          ហើយ application ផ្ញើវាត្រឡប់មកវិញក្នុង header។
        </p>
        <pre>
          <code>{CSRF_SPA}</code>
        </pre>
        <pre>
          <code>{CSRF_SPA_RESPONSES}</code>
        </pre>
        <h3>ការលើកលែង paths ជាក់លាក់</h3>
        <p>
          សម្រាប់ webhook ដែលហៅដោយប្រព័ន្ធផ្សេង ត្រូវលើកលែង path នោះ ហើយរក្សាផ្នែកផ្សេងឱ្យការពារ។
          ក្នុងការដំណើរការពិត POST ដែលបានផ្ទៀងផ្ទាត់អត្តសញ្ញាណទៅ{' '}
          <code>/webhooks/x</code> ឆ្លងផុត CSRF ហើយទៅដល់ 404 ខណៈ POST ដូចគ្នាទៅ <code>/books</code> ទទួលបាន 403។
        </p>
        <pre>
          <code>{CSRF_IGNORE}</code>
        </pre>

        <h2>7. Sessions និង APIs ដែល stateless</h2>
        <p>
          តាមលំនាំដើម Spring Security អាចបង្កើត HTTP session ដើម្បីចងចាំការ login។
          សូម្បីតែ 401 របស់ anonymous ក៏អាចបង្កើតមួយបាន ដូចដែល header{' '}
          <code>Set-Cookie: JSESSIONID</code> ក្នុងផ្នែកទី 1 បង្ហាញ ព្រោះ request ដើមត្រូវបានរក្សាទុកដើម្បីដំណើរការឡើងវិញក្រោយ login។
          API ដែលផ្ទៀងផ្ទាត់អត្តសញ្ញាណរាល់ request មិនត្រូវការរឿងទាំងនេះទេ។
        </p>
        <pre>
          <code>{STATELESS_CHAIN}</code>
        </pre>
        <pre>
          <code>{STATELESS_RESPONSES}</code>
        </pre>
        <p>
          ជាមួយ <code>STATELESS</code> responses ទាំងនេះគ្មាន header{' '}
          <code>Set-Cookie</code> ទេ ហើយឥឡូវការពិនិត្យ role ជាអ្នកបង្កើត 403 លើ DELETE ជំនួសឱ្យ CSRF។
          ការផ្ទៀងផ្ទាត់អត្តសញ្ញាណកើតឡើងម្តងទៀតរាល់ request ដូច្នេះជាមួយ HTTP Basic password ត្រូវបានពិនិត្យដោយ BCrypt រាល់ពេល
          ដែលយឺតដោយចេតនា។ សម្រាប់ចំនួន request ខ្ពស់ គួរប្រើ tokens។
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th><code>SessionCreationPolicy</code></th>
                <th>ឥរិយាបថ</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>IF_REQUIRED</code></td>
                <td>បង្កើត session ពេលត្រូវការ។ ជាលំនាំដើម។</td>
              </tr>
              <tr>
                <td><code>ALWAYS</code></td>
                <td>បង្កើតមួយជានិច្ច។</td>
              </tr>
              <tr>
                <td><code>NEVER</code></td>
                <td>Spring Security មិនបង្កើតទេ ប៉ុន្តែប្រើមួយដែលមានស្រាប់។</td>
              </tr>
              <tr>
                <td><code>STATELESS</code></td>
                <td>Spring Security មិនបង្កើត និងមិនប្រើ session សម្រាប់ការ login ទេ។</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          សម្រាប់ applications ដែលប្រើ session ត្រូវកំណត់ cookie និងរយៈពេលតាមរយៈ{' '}
          <code>server.servlet.session.timeout</code> (លំនាំដើម <code>30m</code>),{' '}
          <code>server.servlet.session.cookie.secure</code> និង{' '}
          <code>server.servlet.session.cookie.same-site</code>។ កំណត់{' '}
          <code>secure</code> ជា <code>true</code> ក្នុង production ដើម្បីឱ្យ cookie ត្រូវផ្ញើតែតាម HTTPS។
          Form login ពិតបានត្រឡប់ <code>JSESSIONID</code> ថ្មី ដែលជាការការពារ session fixation ដែលបើកតាមលំនាំដើម។
          ដើម្បីចែករំលែក sessions រវាង instances ច្រើន សូមមើល Spring Session នៅលើ{' '}
          <Link to="/docs/spring-boot-web">ទំព័រ web</Link>។
        </p>

        <h2>8. Users និង passwords</h2>
        <h3>Users ក្នុង memory</h3>
        <p>
          <code>InMemoryUserDetailsManager</code> សមស្របសម្រាប់ tests, demos និងឧបករណ៍ផ្ទៃក្នុងដែលមានបញ្ជី users ថេរ។
          គណនីបាត់ទៅពេល restart ហើយការផ្លាស់ប្តូរត្រូវការ deploy ឡើងវិញ។
        </p>
        <pre>
          <code>{USERS_CONFIG}</code>
        </pre>
        <p>
          <code>roles(&quot;USER&quot;)</code> រក្សាទុក authority{' '}
          <code>ROLE_USER</code>។ ការបញ្ជូន <code>ROLE_ADMIN</code> បរាជ័យពេលចាប់ផ្តើមជាមួយ{' '}
          <code>ROLE_ADMIN cannot start with ROLE_ (it is automatically added)</code>។
        </p>
        <h3>Users ពី database</h3>
        <p>
          អនុវត្ត <code>UserDetailsService</code>។ នោះជា method តែមួយគត់ដែល Spring Security ត្រូវការ៖
          វាផ្ទុក user ប្រៀបធៀប password តាមរយៈ{' '}
          <code>PasswordEncoder</code> ហើយពិនិត្យ flags ដូចជា disabled។ នៅទីនេះ{' '}
          <code>AppUser</code> ជា JPA entity ធម្មតាដែលមាន{' '}
          <code>username</code> ជា id បូកនឹង columns <code>password</code>,{' '}
          <code>roles</code> និង <code>enabled</code>។
        </p>
        <pre>
          <code>{DB_USERS}</code>
        </pre>
        <p>
          ការដំណើរការពិតជាមួយ user <code>sokha</code> ដែលបានបញ្ចូលទុក ត្រឡប់ 200 សម្រាប់ password ត្រឹមត្រូវ
          និង 401 សម្រាប់ password ខុស និងសម្រាប់ user ដែលមិនស្គាល់។
          កំហុសទាំងពីរមើលទៅដូចគ្នាចំពោះ client ដូច្នេះអ្នកវាយប្រហារមិនអាចប្រើ response ដើម្បីរកឈ្មោះ user ដែលមានពិតទេ។ សូមមើល{' '}
          <Link to="/docs/spring-boot-data">ការចូលប្រើទិន្នន័យ</Link> សម្រាប់ផ្នែក entity និង repository។
        </p>
        <h3>PasswordEncoder និង delegating encoder</h3>
        <p>
          កុំរក្សាទុក password ដែលអ្នកអាចអានត្រឡប់មកវិញបាន។ ត្រូវរក្សាទុកលទ្ធផលនៃ one-way function ដែលយឺត និងមាន salt;
          Spring Security ដាក់ឈ្មោះ bcrypt, PBKDF2, scrypt និង Argon2 ថាសមស្រប ហើយណែនាំឱ្យកែ work factor
          ដើម្បីឱ្យការពិនិត្យមួយចំណាយពេលប្រហែលមួយវិនាទីលើ hardware របស់អ្នក។
        </p>
        <p>
          <code>PasswordEncoderFactories.createDelegatingPasswordEncoder()</code>{' '}
          ត្រឡប់ encoder ដែលសរសេរ algorithm ទៅក្នុងតម្លៃដែលរក្សាទុក។ Hashes ថ្មីប្រើ bcrypt ហើយ hashes ចាស់នៅតែដំណើរការ
          ពេលលំនាំដើមផ្លាស់ប្តូរនៅពេលក្រោយ ដូច្នេះអ្នកអាច migrate ដោយមិនចាំបាច់ reset គ្រប់ password។
        </p>
        <pre>
          <code>{HASH_CODE}</code>
        </pre>
        <pre>
          <code>{HASH_OUTPUT}</code>
        </pre>
        <p>
          បន្ទាត់ពីរចុងក្រោយគឺ <code>upgradeEncoding</code>៖ bcrypt hash បច្ចុប្បន្នមិនត្រូវការ upgrade ទេ
          ប៉ុន្តែតម្លៃ <code>{'{noop}'}</code> ត្រូវការ។{' '}
          <code>{'{noop}'}</code> មានន័យថាអក្សរធម្មតា ហើយសមស្របតែក្នុង tests ប៉ុណ្ណោះ។
          តម្លៃដែលរក្សាទុកដោយគ្មាន prefix សោះ បរាជ័យពេល login ជាមួយ 500 ដូចដែលរាយក្នុងការដោះស្រាយបញ្ហា។
        </p>
        <h3>ការ encode password ពី command line</h3>
        <p>
          Spring Boot CLI មាន command សម្រាប់រឿងនេះ។ Algorithm លំនាំដើមប្រើ delegating encoder
          ដូច្នេះលទ្ធផលរបស់វាអាចប្រើបានផ្ទាល់ជាមួយ prefix{' '}
          <code>{'{bcrypt}'}</code>។ <code>-a</code> ទទួល{' '}
          <code>default</code>, <code>bcrypt</code> និង <code>pbkdf2</code>;
          ពីរចុងក្រោយបោះពុម្ព hash សុទ្ធដោយគ្មាន prefix។ ការពិពណ៌នានេះមកពីឯកសារ និងកូដប្រភពរបស់ CLI 4.1.2;
          command នេះមិនត្រូវបានដំណើរការពេលសរសេរទំព័រនេះទេ។{' '}
          <Link to="/docs/spring-boot-getting-started">ចាប់ផ្តើមជាមួយ Spring Boot</Link> ពន្យល់ការដំឡើង CLI។
        </p>
        <pre>
          <code>{CLI_ENCODE}</code>
        </pre>

        <h2>9. Method security</h2>
        <p>
          ច្បាប់ URL ការពារច្រកចូល web។ Method security ការពារប្រតិបត្តិការអាជីវកម្ម មិនថាវាត្រូវបានហៅពីណាទេ
          ពី controller, scheduled job ឬ service ផ្សេង។ វាបិទរហូតដល់អ្នកបើកវា៖
        </p>
        <pre>
          <code>{METHOD_CONFIG}</code>
        </pre>
        <pre>
          <code>{METHOD_SERVICE}</code>
        </pre>
        <pre>
          <code>{METHOD_RESPONSES}</code>
        </pre>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Annotation</th>
                <th>ដំណើរការពេលណា</th>
                <th>ប្រើសម្រាប់</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>@PreAuthorize</code></td>
                <td>មុន method</td>
                <td>ច្បាប់ភាគច្រើន។ អាចអាន parameters តាមឈ្មោះ ដូចជា <code>#username</code>។</td>
              </tr>
              <tr>
                <td><code>@PostAuthorize</code></td>
                <td>ក្រោយ method ដោយមាន <code>returnObject</code></td>
                <td>ច្បាប់ដែលអាស្រ័យលើលទ្ធផល។ Method បានដំណើរការរួចហើយ ដូច្នេះកុំប្រើវាលើ methods ដែលផ្លាស់ប្តូរទិន្នន័យ។</td>
              </tr>
              <tr>
                <td><code>@PreFilter</code>, <code>@PostFilter</code></td>
                <td>មុន ឬក្រោយ លើ collections</td>
                <td>ដកធាតុដែលអ្នកហៅមិនអាចមើលបាន។ ការ filter ក្នុង query មានប្រសិទ្ធភាពជាង។</td>
              </tr>
              <tr>
                <td><code>@Secured</code>, JSR-250 ដូចជា <code>@RolesAllowed</code></td>
                <td>មុន method</td>
                <td>កូដដែលមានស្រាប់។ វាត្រូវការ <code>securedEnabled</code> ឬ <code>jsr250Enabled</code> លើ <code>@EnableMethodSecurity</code>។</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          <strong>អន្ទាក់ self-invocation។</strong> Method security ដំណើរការតាមរយៈ proxy ជុំវិញ bean។
          ការហៅពី method មួយទៅ method មួយទៀតក្នុង class ដូចគ្នាមិនឆ្លងកាត់ proxy នោះទេ។ Response ចុងក្រោយខាងលើជារបស់ពិត៖{' '}
          <code>reader</code> ធម្មតាបានលុបសៀវភៅទាំងអស់តាមរយៈ{' '}
          <code>purgeViaSelfCall()</code>។ ត្រូវដាក់ annotation លើចំណុចចូលដែលអ្នកហៅប្រើ
          ឬផ្លាស់ method ដែលការពារទៅ bean ផ្សេង។ ច្បាប់ដូចគ្នានេះអនុវត្តចំពោះ <code>@Transactional</code>។
        </p>
        <p>
          ការអាន parameter តាមឈ្មោះត្រូវការ compiler flag <code>-parameters</code>
          ដែល <code>spring-boot-starter-parent</code> កំណត់ឱ្យអ្នក។ ដើម្បីទទួលបាន user បច្ចុប្បន្នក្នុង controller ត្រូវ inject វា៖
        </p>
        <pre>
          <code>{CURRENT_USER}</code>
        </pre>

        <h2>10. CORS ជាមួយ Spring Security</h2>
        <p>
          Browser ផ្ញើ request preflight <code>OPTIONS</code> ដោយគ្មាន credentials
          មុនការហៅឆ្លង origin ជាច្រើន។ បើ security filters ឃើញ request នោះមុន វាបដិសេធវាថាជា anonymous
          ហើយ browser រាយការណ៍កំហុស CORS ទោះបីការកំណត់ CORS របស់អ្នកត្រឹមត្រូវក៏ដោយ។
          លទ្ធផលពិតពេលកំណត់ CORS តែក្នុង Spring MVC តាមរយៈ{' '}
          <code>addCorsMappings</code> ហើយគ្មាន <code>http.cors(...)</code>៖ preflight ត្រឡប់ 401
          ខណៈការហៅដូចគ្នាជាមួយ credentials ត្រឡប់ 200 ជាមួយ CORS headers។
          នោះហើយជាមូលហេតុដែលវាអាចមើលទៅល្អក្នុង curl ប៉ុន្តែនៅតែបរាជ័យក្នុង browser។
        </p>
        <pre>
          <code>{CORS_CONFIG}</code>
        </pre>
        <pre>
          <code>{CORS_RESPONSES}</code>
        </pre>
        <ul>
          <li>
            <code>http.cors(withDefaults())</code> ក៏ប្រើការកំណត់ Spring MVC ដែរ ពេលគ្មាន bean{' '}
            <code>CorsConfigurationSource</code>។ ពេលនោះ preflight ពិតបានត្រឡប់ 200។
          </li>
          <li>
            ក្នុងការដំណើរការទាំងនេះ bean <code>UrlBasedCorsConfigurationSource</code>{' '}
            មានប្រសិទ្ធភាពសូម្បីតែគ្មាន <code>http.cors(...)</code>។ ទោះយ៉ាងណាក៏ត្រូវសរសេរការហៅនោះ
            ដើម្បីឱ្យអ្នកអាន chain ឃើញថា CORS បើក។
          </li>
          <li>
            <code>setAllowCredentials(true)</code> មិនអាចរួមជាមួយ allowed origin{' '}
            <code>*</code> បានទេ។ ត្រូវរាយ origins ដែលអ្នកទុកចិត្ត។
          </li>
          <li>
            Actuator មានការកំណត់ផ្ទាល់ខ្លួននៅក្រោម{' '}
            <code>management.endpoints.web.cors.*</code>។
          </li>
        </ul>

        <h2>11. Security headers និង HTTPS</h2>
        <p>Spring Security បន្ថែម headers ទាំងនេះទៅគ្រប់ response តាមលំនាំដើម៖</p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Header</th>
                <th>តម្លៃ</th>
                <th>គោលបំណង</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>Cache-Control</code>, <code>Pragma</code>, <code>Expires</code></td>
                <td><code>no-cache, no-store, max-age=0, must-revalidate</code>, <code>no-cache</code>, <code>0</code></td>
                <td>រារាំង browsers និង proxies មិនឱ្យរក្សាទំព័រឯកជន។</td>
              </tr>
              <tr>
                <td><code>X-Content-Type-Options</code></td>
                <td><code>nosniff</code></td>
                <td>រារាំង browsers មិនឱ្យទាយ content type ផ្សេង។</td>
              </tr>
              <tr>
                <td><code>X-Frame-Options</code></td>
                <td><code>DENY</code></td>
                <td>រារាំងគេហទំព័រផ្សេងមិនឱ្យដាក់ទំព័ររបស់អ្នកក្នុង frame ដែលការពារ clickjacking។</td>
              </tr>
              <tr>
                <td><code>X-XSS-Protection</code></td>
                <td><code>0</code></td>
                <td>បិទ filter ចាស់របស់ browser ដែលបង្កបញ្ហាដោយខ្លួនវា។</td>
              </tr>
              <tr>
                <td><code>Strict-Transport-Security</code></td>
                <td><code>max-age=31536000 ; includeSubDomains</code></td>
                <td>ប្រាប់ browsers ឱ្យប្រើតែ HTTPS។ បន្ថែមតែលើ requests HTTPS ប៉ុណ្ណោះ។</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          លំនាំដើមមិនរួមបញ្ចូល <code>Content-Security-Policy</code> ទេ
          ព្រោះ policy ដែលត្រឹមត្រូវអាស្រ័យលើទំព័ររបស់អ្នក។ ត្រូវបន្ថែមមួយសម្រាប់អ្វីដែលបម្រើ HTML៖
        </p>
        <pre>
          <code>{HEADERS_CONFIG}</code>
        </pre>
        <pre>
          <code>{HEADERS_RESPONSE}</code>
        </pre>
        <h3>H2 console</h3>
        <p>
          H2 console ប្រើ frames និង forms ផ្ទាល់ខ្លួន ដូច្នេះលំនាំដើមធ្វើឱ្យវាខូច។
          សម្រាប់តែការអភិវឌ្ឍក្នុងម៉ាស៊ីន ត្រូវផ្តល់ chain ផ្ទាល់ខ្លួនឱ្យវា។ ជាមួយ{' '}
          <code>spring.h2.console.enabled=true</code> request ពិតទៅ{' '}
          <code>/h2-console/</code> ត្រឡប់ 200 ជាមួយ{' '}
          <code>X-Frame-Options: SAMEORIGIN</code> ហើយ paths ផ្សេងទៀតរក្សា{' '}
          <code>DENY</code>។ កុំបើកវាក្នុង production ឡើយ។
        </p>
        <pre>
          <code>{H2_CHAIN}</code>
        </pre>
        <h3>ការតម្រូវឱ្យប្រើ HTTPS</h3>
        <pre>
          <code>{HTTPS_CHAIN}</code>
        </pre>
        <pre>
          <code>{HTTPS_RESPONSES}</code>
        </pre>
        <p>
          ការបញ្ជូនបន្តត្រូវដឹង HTTPS port។ លើ HTTP port ណាដែលគ្មានការផ្គូផ្គងស្គាល់
          គ្រប់ request បរាជ័យជាមួយ 500 ដូច្នេះត្រូវកំណត់{' '}
          <code>portMapper</code> សម្រាប់ ports មិនស្តង់ដារ។
        </p>
        <p>
          ពេល proxy ឬ load balancer បញ្ចប់ TLS application ឃើញ HTTP ធម្មតា លុះត្រាតែត្រូវបានប្រាប់ផ្សេង។ កំណត់{' '}
          <code>server.forward-headers-strategy=native</code>។ ក្នុងការដំណើរការពិត request ដែលមាន{' '}
          <code>X-Forwarded-Proto: https</code> នៅតែត្រូវចាត់ទុកជា HTTP ធម្មតាពេលគ្មាន property នោះ
          ហើយត្រឡប់ 200 ជាមួយ HSTS header ពេលកំណត់វា។ Tomcat ទុកចិត្ត headers ទាំងនេះតែពី addresses ក្នុង{' '}
          <code>server.tomcat.remoteip.internal-proxies</code> ដែលលំនាំដើមគ្របដណ្តប់ private ranges និង localhost។
          ត្រូវប្រាកដថា clients មិនអាចទៅដល់ application ដោយមិនឆ្លងកាត់ proxy។
        </p>

        <h2>12. សុវត្ថិភាព Actuator</h2>
        <p>
          Actuator endpoints អាចបង្ហាញការកំណត់ ព័ត៌មាន environment និងខ្លឹមសារ heap។
          ក្រោម chain លំនាំដើម មានតែ health ប៉ុណ្ណោះជាសាធារណៈ។ ពេលអ្នកបន្ថែម <code>SecurityFilterChain</code>{' '}
          ការការពារនោះបាត់ទៅ លុះត្រាតែអ្នកសរសេរវា ដូច្នេះ chain ផ្ទាល់ខ្លួនគ្រប់មួយត្រូវការច្បាប់ Actuator ច្បាស់លាស់។
          ផ្នែកខាងលើបង្ហាញទម្រង់ធម្មតាពីរ៖ ច្បាប់ក្នុង chain តែមួយ (ផ្នែកទី 4) និង chain ដាច់ដោយឡែក (ផ្នែកទី 5)។
        </p>
        <p>
          ការបង្ហាញ និងការចូលប្រើគឺដាច់ពីគ្នា។{' '}
          <code>management.endpoints.web.exposure.include</code> សម្រេចថា endpoints ណាមានតាម HTTP;
          Spring Security សម្រេចថាអ្នកណាអាចហៅវាបាន។ ត្រូវសម្រេចទាំងពីរ។{' '}
          <Link to="/docs/spring-boot-production">ទំព័រ Production</Link> ពន្យល់ការបង្ហាញឱ្យពេញលេញ។
        </p>
        <p>Health អាចបង្ហាញច្រើនជាងនេះដល់អ្នកហៅដែលមានសិទ្ធិ៖</p>
        <pre>
          <code>{HEALTH_DETAILS}</code>
        </pre>
        <pre>
          <code>{HEALTH_RESPONSES}</code>
        </pre>
        <p>
          Endpoints <code>env</code> និង <code>configprops</code> លាក់តម្លៃតាមលំនាំដើម៖{' '}
          <code>management.endpoint.env.show-values</code> និង{' '}
          <code>management.endpoint.configprops.show-values</code> ទាំងពីរមានលំនាំដើម{' '}
          <code>never</code>។ ប្តូរវាត្រឹម <code>when-authorized</code> យ៉ាងច្រើន មិនមែន{' '}
          <code>always</code> ទេ។ Actuator endpoints ដែលផ្លាស់ប្តូរស្ថានភាព ដូចជា{' '}
          <code>shutdown</code> និង <code>loggers</code> គឺជា requests POST ហើយរងនូវ CSRF ដូចផ្សេងទៀតដែរ។
        </p>

        <h2>13. OAuth2 resource server និង JWT</h2>
        <p>
          Resource server គឺជា API ដែលទទួល access tokens ដែលចេញដោយអ្នកផ្សេង។ វាមិនដែលឃើញ password របស់ user ទេ។
          JSON Web Token (JWT) ជា token ដែលមានហត្ថលេខា ហើយ API អាចផ្ទៀងផ្ទាត់ដោយប្រើ public key របស់ issuer
          ដោយមិនចាំបាច់ហៅ issuer រាល់ request។ ការរៀបចំនេះសមស្របសម្រាប់ APIs ដែលហៅដោយ single-page applications,
          mobile apps និង services ផ្សេងទៀត។
        </p>
        <pre>
          <code>{RS_POM}</code>
        </pre>
        <pre>
          <code>{RS_PROPS}</code>
        </pre>
        <p>
          Spring Security ទាញយកការកំណត់ OpenID ពី issuer រក signing keys
          ហើយពិនិត្យហត្ថលេខា ពេលផុតកំណត់ និង claim{' '}
          <code>iss</code> របស់ token នីមួយៗ។ ដោយមានតែ property នេះ Boot ផ្តល់ chain ដែលគ្រប់ request ត្រូវការ token ត្រឹមត្រូវ។
          Chain ផ្ទាល់ខ្លួនរបស់អ្នកជាធម្មតាបន្ថែមច្បាប់ scope៖
        </p>
        <pre>
          <code>{RS_CHAIN}</code>
        </pre>
        <p>
          Tokens សម្រាប់ការដំណើរការទាំងនេះមកពី authorization server ក្នុងផ្នែកទី 15
          ដោយ resource server ពិតជាអ្នកពិនិត្យវា៖
        </p>
        <pre>
          <code>{RS_RESPONSES}</code>
        </pre>
        <h3>Authorities ពី claims</h3>
        <p>
          តាមលំនាំដើម តម្លៃនីមួយៗក្នុង claim <code>scope</code> ឬ{' '}
          <code>scp</code> របស់ token ក្លាយជា authority ជាមួយ prefix{' '}
          <code>SCOPE_</code> នោះហើយជាមូលហេតុដែលច្បាប់ខាងលើប្រើ{' '}
          <code>hasAuthority(&quot;SCOPE_books.read&quot;)</code>។ នេះជា token ពិតដែលបាន decode៖
        </p>
        <pre>
          <code>{RS_CLAIMS}</code>
        </pre>
        <p>ដើម្បីអាន roles ពី claim ផ្សេង ត្រូវកំណត់ properties ពីរ៖</p>
        <pre>
          <code>{RS_AUTHORITIES}</code>
        </pre>
        <pre>
          <code>{RS_AUTHORITIES_RESULT}</code>
        </pre>
        <p>
          Properties ទាំងនេះជំនួសការផ្គូផ្គងលំនាំដើម មិនមែនបន្ថែមលើវាទេ ដូចដែលបន្ទាត់ទីពីរបង្ហាញ៖{' '}
          <code>SCOPE_books.read</code> លែងមានទៀតហើយ។ បើអ្នកត្រូវការទាំងពីរ ត្រូវកំណត់ bean{' '}
          <code>JwtAuthenticationConverter</code>។
        </p>
        <h3>Properties ផ្សេងទៀតរបស់ resource server</h3>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Property នៅក្រោម <code>spring.security.oauth2.resourceserver</code></th>
                <th>ការប្រើ</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>jwt.issuer-uri</code></td>
                <td>រក keys និងពិនិត្យ <code>iss</code>។ ប្រើវាពេល issuer គាំទ្រ discovery។</td>
              </tr>
              <tr>
                <td><code>jwt.jwk-set-uri</code></td>
                <td>ទៅកាន់ keys ដោយផ្ទាល់ ដោយគ្មានការហៅ discovery ពេលប្រើលើកដំបូង។</td>
              </tr>
              <tr>
                <td><code>jwt.public-key-location</code></td>
                <td>ឯកសារ public key ដែល encode ជា PEM សម្រាប់ issuers ដែលគ្មាន key endpoint។</td>
              </tr>
              <tr>
                <td><code>jwt.audiences</code></td>
                <td>តម្លៃដែលតម្រូវរបស់ claim <code>aud</code>។ កំណត់វាដើម្បីឱ្យ token ដែលចេញសម្រាប់ API ផ្សេងត្រូវបដិសេធ។</td>
              </tr>
              <tr>
                <td><code>jwt.jws-algorithms</code></td>
                <td>Signature algorithms ដែលទទួល។ លំនាំដើម <code>RS256</code>។</td>
              </tr>
              <tr>
                <td><code>jwt.principal-claim-name</code></td>
                <td>Claim ដែលប្រើជាឈ្មោះ principal។</td>
              </tr>
              <tr>
                <td><code>opaquetoken.introspection-uri</code>, <code>opaquetoken.client-id</code>, <code>opaquetoken.client-secret</code></td>
                <td>សម្រាប់ opaque tokens ដែលត្រូវពិនិត្យដោយហៅ issuer។ មិនបានសាកល្បងសម្រាប់ទំព័រនេះទេ។</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          ការមិនត្រូវគ្នានៃ audience ផ្តល់ response ច្បាស់លាស់។ ត្រូវកំណត់{' '}
          <code>jwt.audiences</code> ក្នុង production៖ បើគ្មានវា token ត្រឹមត្រូវណាពី issuer ដូចគ្នាត្រូវបានទទួល
          រួមទាំង token ដែលគ្រោងសម្រាប់ API ផ្សេង។
        </p>
        <pre>
          <code>{RS_AUDIENCE}</code>
        </pre>
        <p>
          Application ចាប់ផ្តើមបានសូម្បីតែ issuer ដាច់ ព្រោះ decoder ត្រូវបានបង្កើតពេលប្រើលើកដំបូង។
          ការដំណើរការពិតទៅកាន់ port ដែលបិទបានចាប់ផ្តើមធម្មតា ហើយ request ដំបូងដែលមាន token ត្រឡប់ 500 ជាមួយ{' '}
          <code>Unable to resolve the Configuration with the provided Issuer</code> ក្នុង log។
          ដូច្នេះ health check ដែលឆ្លងកាត់ មិនបញ្ជាក់ថាអាចទៅដល់ issuer ទេ។
        </p>
        <p>Token ដែលបានផ្ទៀងផ្ទាត់អាចប្រើបានជា principal៖</p>
        <pre>
          <code>{RS_PRINCIPAL}</code>
        </pre>

        <h2>14. OAuth2 login</h2>
        <p>
          OAuth2 login អនុញ្ញាតឱ្យមនុស្ស sign in ទៅ web application របស់អ្នកដោយប្រើគណនីនៅ provider ផ្សេង
          ដូចជា Google ឬ identity provider របស់ក្រុមហ៊ុនអ្នក។ នៅទីនេះ application របស់អ្នកគឺជា <em>client</em>។
          ប្រើវាសម្រាប់ web applications ដែល render នៅ server។ Boot ស្គាល់ព័ត៌មាន provider សម្រាប់ <code>google</code>,{' '}
          <code>github</code>, <code>facebook</code>, <code>x</code> និង{' '}
          <code>okta</code> ដូច្នេះ registration ដែលមាន ID មួយក្នុងចំណោមនោះត្រូវការតែ credentials ប៉ុណ្ណោះ។
        </p>
        <pre>
          <code>{CLIENT_POM}</code>
        </pre>
        <pre>
          <code>{CLIENT_GOOGLE}</code>
        </pre>
        <pre>
          <code>{CLIENT_CHAIN}</code>
        </pre>
        <pre>
          <code>{CLIENT_REDIRECT}</code>
        </pre>
        <p>
          ដោយប្រើ credentials សាកល្បង ការដំណើរការនេះបញ្ជាក់ការបញ្ជូនបន្ត ប៉ុន្តែមិនបញ្ជាក់ការ sign in ជាមួយ Google ទេ។ ត្រូវចុះឈ្មោះ redirect URI{' '}
          <code>{'{baseUrl}/login/oauth2/code/{registrationId}'}</code> ជាមួយ provider ដោយប្រើ base URL ពិតរបស់អ្នក;
          provider បដិសេធការ sign in បើវាមិនត្រូវគ្នា។ OpenID Connect provider ផ្សេងទៀតត្រូវការ{' '}
          <code>issuer-uri</code>៖
        </p>
        <pre>
          <code>{CLIENT_ISSUER}</code>
        </pre>
        <p>
          ការកំណត់នោះបានបញ្ចប់ការ sign in ពេញលេញជាមួយ authorization server
          ក្នុងផ្នែកទី 15 ដោយប្រើ curl ជាមួយ cookies៖
        </p>
        <pre>
          <code>{CLIENT_FLOW}</code>
        </pre>
        <p>
          Client ប្រើ <code>127.0.0.1</code> ហើយ server ប្រើ{' '}
          <code>localhost</code> ដោយចេតនា។ Cookies មិនត្រូវបានបំបែកតាម port ទេ ដូច្នេះក្នុង browser តែមួយ
          applications ពីរនៅលើ <code>localhost</code> សរសេរជាន់ session cookie របស់គ្នាទៅវិញទៅមក។
        </p>
        <p>
          Boot ចុះឈ្មោះ <code>InMemoryOAuth2AuthorizedClientService</code> ដែលឯកសារណែនាំសម្រាប់តែការអភិវឌ្ឍ។
          ក្នុង production សូមប្រើ{' '}
          <code>JdbcOAuth2AuthorizedClientService</code> ឬ implementation ផ្ទាល់ខ្លួន។
        </p>

        <h2>15. Authorization Server</h2>
        <p>
          Spring Authorization Server ចេញ tokens។ ដំណើរការវាពេលអ្នកត្រូវតែគ្រប់គ្រង service login និង token ដោយខ្លួនឯង។
          បើ hosted identity provider បំពេញតម្រូវការរបស់អ្នក ត្រូវប្រើវា ព្រោះការដំណើរការ identity service ជាទំនួលខុសត្រូវធ្ងន់ធ្ងរ។
        </p>
        <pre>
          <code>{AS_POM}</code>
        </pre>
        <pre>
          <code>{AS_PROPS}</code>
        </pre>
        <pre>
          <code>{AS_TOKEN}</code>
        </pre>
        <p>
          Server នេះក៏ផ្សាយ <code>/.well-known/openid-configuration</code> ដែរ
          ដែលជាអ្វីដែល <code>issuer-uri</code> អាន។ ឯកសារពិតបានរាយ grant types{' '}
          <code>authorization_code</code>, <code>client_credentials</code>,{' '}
          <code>refresh_token</code> និង{' '}
          <code>urn:ietf:params:oauth:grant-type:token-exchange</code>។ ដើម្បីបន្ថែម claims ដូចជា claim{' '}
          <code>roles</code> ដែលប្រើក្នុងផ្នែកទី 13 ត្រូវកំណត់ customizer៖
        </p>
        <pre>
          <code>{AS_CUSTOMIZER}</code>
        </pre>
        <p>មុន production ត្រូវជំនួសលំនាំដើមសម្រាប់ការអភិវឌ្ឍចំនួនបី៖</p>
        <ul>
          <li>
            <strong>Signing key។</strong> បើគ្មាន bean <code>JWKSource</code> ទេ key ថ្មីត្រូវបានបង្កើតរាល់ការចាប់ផ្តើម។
            ការចាប់ផ្តើមពិតពីរដងបានបង្កើតតម្លៃ <code>kid</code>{' '}
            ខុសគ្នា ដូច្នេះគ្រប់ token ដែលចេញមុន restart លែងផ្ទៀងផ្ទាត់បាន។ ត្រូវកំណត់ bean{' '}
            <code>JWKSource</code> ដែលផ្ទុក key ថេរ។
          </li>
          <li>
            <strong>Clients។</strong> <code>InMemoryRegisteredClientRepository</code> សម្រាប់ការអភិវឌ្ឍ;
            ត្រូវប្រើ <code>JdbcRegisteredClientRepository</code> ឬ implementation ផ្ទាល់ខ្លួន។
          </li>
          <li>
            <strong>Client secrets។</strong> <code>client-secret</code> ត្រូវតែស៊ីនឹង{' '}
            <code>PasswordEncoder</code> ដែលបានកំណត់។ <code>{'{noop}'}</code> ខាងលើសម្រាប់តែការប្រើក្នុងម៉ាស៊ីន។
          </li>
        </ul>
        <p>
          អ្នកក៏អាចជំនួស <code>AuthorizationServerSettings</code>,{' '}
          <code>SecurityFilterChain</code> និង <code>JwtDecoder</code> ដោយ beans ផ្ទាល់ខ្លួនបានដែរ។
        </p>

        <h2>16. SAML 2.0</h2>
        <p>
          SAML ជាស្តង់ដារ single sign-on ចាស់ដែលផ្អែកលើ XML ហើយ enterprise identity providers ជាច្រើននៅតែប្រើ។
          ជ្រើសវាពេល provider តម្រូវ បើមិនដូច្នោះទេគួរប្រើ OpenID Connect។ Application របស់អ្នកគឺជា{' '}
          <em>relying party</em> ហើយ provider គឺជា <em>asserting party</em>។ Library OpenSAML
          ដែលនៅពីក្រោមត្រូវការ repository បន្ថែមក្នុង build របស់អ្នក។
        </p>
        <pre>
          <code>{SAML_POM}</code>
        </pre>
        <pre>
          <code>{SAML_PROPS}</code>
        </pre>
        <pre>
          <code>{SAML_CHAIN}</code>
        </pre>
        <pre>
          <code>{SAML_RESPONSES}</code>
        </pre>
        <p>
          ការដំណើរការទាំងនេះប្រើវិញ្ញាបនបត្រ self-signed និង identity provider សាកល្បង ដូច្នេះវាបញ្ជាក់ការបញ្ជូនបន្ត
          request ដែលមានហត្ថលេខា និង metadata ប៉ុន្តែមិនបញ្ជាក់ការ sign in ពេញលេញជាមួយ provider ពិតទេ។ ត្រូវផ្តល់ metadata ពី{' '}
          <code>/saml2/metadata/my-idp</code> ទៅអ្នកគ្រប់គ្រង identity provider របស់អ្នក។
        </p>
        <p>
          <strong>ឯកសារមិនត្រូវនឹងការពិត។</strong> ទំព័រ SAML របស់ 4.1.2 សរសេរ sign-on URL ជា{' '}
          <code>assertingparty.sso-url</code>។ ជាមួយ key នោះ application ចាប់ផ្តើមមិនបាន ដោយបង្ហាញ{' '}
          <code>singleSignOnServiceLocation cannot be null</code>។ Property class មាន{' '}
          <code>assertingparty.singlesignon.url</code> ដែលជាអ្វីដែលការកំណត់ខាងលើប្រើ ហើយវាដំណើរការ។
          បើ provider ផ្សាយ metadata, class នោះក៏មាន{' '}
          <code>assertingparty.metadata-uri</code> ដែលជំនួសតម្លៃនីមួយៗបាន។
        </p>

        <h2>17. ការតេស្តសុវត្ថិភាព</h2>
        <p>
          ការបន្ថែម starter ធ្វើឱ្យ web tests ដែលមានស្រាប់បរាជ័យ ហើយកំហុសប្រាប់អ្នកពីមូលហេតុ។
          Tests របស់ bookstore ផ្ទាល់បរាជ័យបែបនេះភ្លាមៗក្រោយបន្ថែមវា៖
        </p>
        <pre>
          <code>{OLD_TESTS_FAIL}</code>
        </pre>
        <p>
          ទីមួយគឺ <code>@WebMvcTest</code> ដែលដំណើរការក្រោម chain លំនាំដើមដោយគ្មាន user;
          ទីពីរគឺ POST ពិតដែលគ្មាន CSRF token។ ត្រូវជួសជុលដោយប្រកាសថាអ្នកហៅជានរណា
          មិនមែនដោយបិទសុវត្ថិភាពក្នុង tests ទេ។
        </p>
        <p>
          <code>@WebMvcTest</code> មិន scan classes <code>@Configuration</code> ទេ ដូច្នេះ{' '}
          <code>SecurityFilterChain</code> របស់អ្នកមិនត្រូវបានផ្ទុក លុះត្រាតែអ្នក import វា។ បើគ្មាន{' '}
          <code>@Import</code> អ្នកកំពុងតេស្តច្បាប់លំនាំដើមរបស់ Boot មិនមែនរបស់អ្នកទេ
          ហើយ test ដែលឆ្លងកាត់មិនបញ្ជាក់អ្វីអំពីច្បាប់របស់អ្នកឡើយ។ ត្រូវរក្សាសុវត្ថិភាពក្នុង configuration class ផ្ទាល់ខ្លួន
          ដើម្បីឱ្យការ import នាំមកតែ security beans។
        </p>
        <pre>
          <code>{SECURITY_TESTS}</code>
        </pre>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>ឧបករណ៍</th>
                <th>វាធ្វើអ្វី</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>@WithMockUser</code></td>
                <td>
                  ដំណើរការជា user សមមត៖ ឈ្មោះ <code>user</code>, role <code>USER</code>{' '}
                  លុះត្រាតែអ្នកកំណត់ <code>username</code> ឬ <code>roles</code>។ User មិនចាំបាច់មានពិតទេ។
                </td>
              </tr>
              <tr>
                <td><code>@WithUserDetails(&quot;admin&quot;)</code></td>
                <td>ផ្ទុក user ពិតពី <code>UserDetailsService</code> របស់អ្នក។</td>
              </tr>
              <tr>
                <td><code>@WithAnonymousUser</code></td>
                <td>ដំណើរការជា anonymous មានប្រយោជន៍ដើម្បីជំនួស annotation កម្រិត class។</td>
              </tr>
              <tr>
                <td><code>csrf()</code></td>
                <td>បន្ថែម CSRF token ត្រឹមត្រូវទៅ request។</td>
              </tr>
              <tr>
                <td><code>user(&quot;sokha&quot;).roles(&quot;ADMIN&quot;)</code></td>
                <td>កំណត់ user សម្រាប់ request មួយ។</td>
              </tr>
              <tr>
                <td><code>httpBasic(&quot;admin&quot;, &quot;admin-pw&quot;)</code></td>
                <td>ផ្ញើ credentials ពិត ដែលឆ្លងកាត់ <code>UserDetailsService</code> ពិតរបស់អ្នក។</td>
              </tr>
              <tr>
                <td><code>jwt()</code></td>
                <td>ផ្តល់ JWT authentication ដែលរៀបចំស្រាប់ ដោយគ្មាន token ពិត។</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>ត្រូវតេស្តច្បាប់សាធារណៈ និង chain ពេញលេញជាមួយ server ដែលកំពុងដំណើរការផងដែរ៖</p>
        <pre>
          <code>{FULL_STACK_TEST}</code>
        </pre>
        <p>Method security ត្រូវតេស្តលើ bean ដោយផ្ទាល់៖</p>
        <pre>
          <code>{METHOD_TEST}</code>
        </pre>
        <p>
          អ្នកហៅដែលបានផ្ទៀងផ្ទាត់អត្តសញ្ញាណ ប៉ុន្តែគ្មាន role ត្រឹមត្រូវ ទទួលបាន{' '}
          <code>AuthorizationDeniedException</code>។ បើគ្មានការផ្ទៀងផ្ទាត់សោះ exception គឺ{' '}
          <code>AuthenticationCredentialsNotFoundException</code>។ សម្រាប់ resource server ត្រូវប្រើ{' '}
          <code>jwt()</code>។ Slice នេះផ្ទុក auto-configuration របស់ resource server ហើយពេលកំណត់{' '}
          <code>issuer-uri</code> decoder ត្រូវបានបង្កើតពេលត្រូវការ ដូច្នេះ test នេះមិនបានហៅ issuer ទេ៖
        </p>
        <pre>
          <code>{JWT_TEST}</code>
        </pre>
        <p>Tests ទាំងអស់នេះឆ្លងកាត់លើ Spring Boot 4.1.2៖</p>
        <pre>
          <code>{TEST_RESULTS}</code>
        </pre>
        <p>
          សូមមើល <Link to="/docs/spring-boot-testing">ការធ្វើតេស្ត</Link> សម្រាប់{' '}
          <code>MockMvcTester</code>, <code>RestTestClient</code> និង slices ជាទូទៅ។
        </p>

        <h2>18. Secrets</h2>
        <ul>
          <li>
            <strong>កុំដាក់ secrets ក្នុង source control។</strong> នោះរួមទាំង{' '}
            <code>application.properties</code>, ឯកសារ test និង build scripts។ ពេល commit រួច
            ត្រូវចាត់ទុក secret នោះថាបានលេចធ្លាយ ហើយជំនួសវា។
          </li>
          <li>
            <strong>ផ្តល់វាពីខាងក្រៅ jar</strong> តាមរយៈអថេរ environment ឬឯកសារដែល mount។
            Relaxed binding ផ្គូផ្គងឈ្មោះ property ដូចដែលការដំណើរការពិតខាងក្រោមបង្ហាញ។{' '}
            <Link to="/docs/spring-boot-configuration">ទំព័រការកំណត់រចនាសម្ព័ន្ធ</Link> ពន្យល់{' '}
            <code>configtree:</code> និង <code>spring.config.import</code>។
          </li>
          <li>
            <strong>កុំដាក់ secrets លើ command line ក្នុង production។</strong> Users ផ្សេងលើម៉ាស៊ីនអាចអាន process arguments បាន។
            Commands ក្នុងទំព័រនេះធ្វើដូច្នោះតែសម្រាប់ការបង្ហាញក្នុងម៉ាស៊ីនប៉ុណ្ណោះ។
          </li>
          <li>
            <strong>កុំ log វា។</strong> ត្រូវរក្សាការលាក់តម្លៃលើ endpoints <code>env</code> និង{' '}
            <code>configprops</code> ហើយជៀសវាង log request headers ដូចជា{' '}
            <code>Authorization</code>។
          </li>
          <li>
            <strong>គ្រោងការផ្លាស់ប្តូរ secrets។</strong> Signing keys, client secrets និង database passwords
            សុទ្ធតែត្រូវជំនួសនៅថ្ងៃណាមួយ ដូច្នេះត្រូវប្រាកដថាអ្នកអាចធ្វើវាដោយមិនចាំបាច់ផ្លាស់ប្តូរកូដ។
          </li>
        </ul>
        <pre>
          <code>{SECRET_ENV}</code>
        </pre>

        <h2>19. ការដោះស្រាយបញ្ហា និងកំហុសទូទៅ</h2>
        <h3>សារកំហុស</h3>
        <ul>
          <li>
            <strong>Credentials ត្រឹមត្រូវទទួលបាន 401 លើ POST ប៉ុន្តែ GET ដំណើរការ។</strong> CSRF token ដែលត្រូវបដិសេធ
            ត្រូវបានបិទបាំងដោយ <code>/error</code> ដែលការពារ។ អនុញ្ញាត <code>/error</code> រួចជួសជុល token
            ឬបិទ CSRF សម្រាប់ API មិនមែន browser។ ផ្នែកទី 6 មានព័ត៌មានលម្អិត។
          </li>
          <li>
            <strong>ទំព័រសាធារណៈត្រឡប់ 401 ពេលវាបរាជ័យ។</strong> Exception ដែលគ្មានអ្នកដោះស្រាយលើ path{' '}
            <code>permitAll()</code> បញ្ជូនបន្តទៅ <code>/error</code> ដែលការពារ។ ក្នុងការដំណើរការពិត{' '}
            <code>/public/boom</code> ត្រឡប់ 401 ជាមួយ body ទទេ ហើយ 500 ពេលអនុញ្ញាត{' '}
            <code>/error</code>។
          </li>
          <li>
            <strong>Using generated security password</strong> នៅតែលេចឡើង។ រកមិនឃើញ bean{' '}
            <code>UserDetailsService</code>, <code>AuthenticationProvider</code> ឬ{' '}
            <code>AuthenticationManager</code> ជាធម្មតាព្រោះ class នៅក្រៅ packages ដែល scan ឬ profile របស់វាមិនសកម្ម។
          </li>
          <li>
            <strong>Can&apos;t configure requestMatchers after anyRequest។</strong> ផ្លាស់{' '}
            <code>anyRequest()</code> ទៅចុងបញ្ចប់នៃច្បាប់។
          </li>
          <li>
            <strong>ROLE_ADMIN cannot start with ROLE_ (it is automatically added)។</strong> ប្រើ{' '}
            <code>roles(&quot;ADMIN&quot;)</code> ឬប្រើ <code>authorities(...)</code> សម្រាប់ឈ្មោះពេញ។
          </li>
          <li>
            <strong>
              Given that there is no default password encoder configured, each password must have a
              password encoding prefix។
            </strong>{' '}
            Password ដែលរក្សាទុកគ្មាន prefix <code>{'{id}'}</code> ហើយ client ឃើញ 500។
            ត្រូវបន្ថែម prefix ទៅតម្លៃដែលរក្សាទុក។ មគ្គុទ្ទេសក៍ចាស់ៗដកស្រង់សារផ្សេងសម្រាប់បញ្ហានេះ។
          </li>
          <li>
            <strong>A filter chain that matches any request ... has already been configured</strong>{' '}
            (<code>UnreachableFilterChainException</code>)។ Chains ពីរគ្មាន{' '}
            <code>securityMatcher</code>។ ត្រូវបន្ថែមមួយទៅគ្រប់ chain លើកលែងតែចុងក្រោយ ហើយពិនិត្យ{' '}
            <code>@Order</code>។
          </li>
          <li>
            <strong>HTTP Port &apos;9080&apos; does not have a corresponding HTTPS Port។</strong>{' '}
            <code>redirectToHttps</code> លើ port ដែលវាផ្គូផ្គងមិនបាន។ ត្រូវបន្ថែម <code>portMapper</code>។
          </li>
          <li>
            <strong>Invalid CORS request។</strong> Origin, method ឬ header ដែលស្នើមិនត្រូវបានអនុញ្ញាត។
            ក្នុងការដំណើរការពិត preflight ដែលស្នើ <code>content-type</code> បរាជ័យរហូតដល់{' '}
            <code>setAllowedHeaders</code> រួមបញ្ចូលវា។
          </li>
          <li>
            <strong>Unable to resolve the Configuration with the provided Issuer។</strong>{' '}
            Application មិនអាចទៅដល់ <code>issuer-uri</code>។ ពិនិត្យផ្លូវបណ្តាញ
            ហើយពិនិត្យថាតម្លៃត្រូវនឹង issuer បេះបិទ ព្រោះ claim <code>iss</code> ត្រូវប្រៀបធៀបជាមួយវា។
          </li>
          <li>
            <strong>The aud claim is not valid។</strong> Token ត្រូវបានចេញសម្រាប់ audience ផ្សេង។
            ត្រូវកែ request របស់ client ឬ <code>jwt.audiences</code>។
          </li>
          <li>
            <strong>singleSignOnServiceLocation cannot be null។</strong> ត្រូវប្រើ{' '}
            <code>assertingparty.singlesignon.url</code> ឬ <code>assertingparty.metadata-uri</code>; សូមមើលផ្នែកទី 16។
          </li>
          <li>
            <strong>You are asking Spring Security to ignore PathPattern [/public/**]។</strong> ការព្រមានពី{' '}
            <code>WebSecurityCustomizer.ignoring()</code>។ Paths ដែលត្រូវ ignore រំលងគ្រប់ security filter៖
            ក្នុងការដំណើរការពិត <code>/public/ok</code> ត្រឡប់មកវិញដោយគ្មាន security headers សោះ។ ត្រូវប្រើ{' '}
            <code>permitAll()</code> ជំនួសវិញ។
          </li>
        </ul>
        <h3>កំហុសទូទៅ</h3>
        <ul>
          <li>
            <strong>បិទ CSRF ព្រោះមេរៀនមួយធ្វើដូច្នោះ។</strong> នោះត្រឹមត្រូវសម្រាប់ API ដែលប្រើ token
            ប៉ុន្តែខុសសម្រាប់ application ដែលប្រើ session cookies។
          </li>
          <li>
            <strong>ភ្លេច Actuator ក្រោយបន្ថែម chain។</strong> ឥឡូវ chain របស់អ្នកជាអ្នកសម្រេច។{' '}
            <code>permitAll()</code> ដែលគ្របដណ្តប់ទាំងអស់ បង្ហាញអ្វីៗដែលអ្នកបានបង្ហាញតាមរយៈ{' '}
            <code>management.endpoints.web.exposure.include</code>។
          </li>
          <li>
            <strong>បញ្ចប់ច្បាប់ដោយ <code>anyRequest().permitAll()</code>។</strong> ពេលនោះ controller ថ្មីគ្រប់មួយជាសាធារណៈតាមលំនាំដើម។
            ត្រូវបញ្ចប់ដោយ <code>authenticated()</code> ឬ{' '}
            <code>denyAll()</code>។
          </li>
          <li>
            <strong>ការពារតែ URL។</strong> ផ្លូវទីពីរទៅប្រតិបត្តិការដូចគ្នាប្រហែលគ្មានច្បាប់។
            ត្រូវបន្ថែម method security លើប្រតិបត្តិការរសើប។
          </li>
          <li>
            <strong>ច្រឡំ <code>hasRole</code> និង <code>hasAuthority</code>។</strong>{' '}
            <code>hasRole(&quot;ADMIN&quot;)</code> រក <code>ROLE_ADMIN</code>។ JWT scope គឺ{' '}
            <code>SCOPE_...</code> ដូច្នេះ <code>hasRole</code> រកវាមិនឃើញទេ។
          </li>
          <li>
            <strong>រំលង <code>jwt.audiences</code>។</strong> ពេលនោះ token ណាពី issuer ក៏ដំណើរការលើ API របស់អ្នក។
          </li>
          <li>
            <strong>តេស្តដោយមិន import chain។</strong> Tests ដំណើរការជាមួយច្បាប់លំនាំដើម ហើយមិនប៉ះពាល់ច្បាប់របស់អ្នកទេ។
          </li>
          <li>
            <strong>ផ្ញើ Basic credentials តាម HTTP ធម្មតា។</strong> វាត្រឹមតែ encode ប៉ុណ្ណោះ មិនមែន encrypt ទេ។
            ត្រូវប្រើ HTTPS ក្រៅពីការអភិវឌ្ឍក្នុងម៉ាស៊ីន។
          </li>
        </ul>

        <h2>បញ្ជីពិនិត្យ</h2>
        <ul>
          <li>Password ដែលបង្កើតដោយស្វ័យប្រវត្តិលែងលេចក្នុង log របស់ production។</li>
          <li>Chain របស់អ្នកបញ្ចប់ដោយ <code>anyRequest().authenticated()</code> ឬ <code>denyAll()</code>។</li>
          <li><code>/error</code> ត្រូវបានអនុញ្ញាត ដូច្នេះកំហុសរាយការណ៍ status ពិតរបស់វា។</li>
          <li>Actuator មានច្បាប់ច្បាស់លាស់ ហើយការបង្ហាញរាយតែអ្វីដែលអ្នកត្រូវការ។</li>
          <li>CSRF នៅបើកសម្រាប់អ្វីដែលប្រើ cookies; វាបិទតែសម្រាប់ APIs មិនមែន browser។</li>
          <li>Passwords ប្រើ delegating encoder ហើយគ្មានតម្លៃ <code>{'{noop}'}</code> ទៅដល់ production។</li>
          <li>ប្រតិបត្តិការរសើបមាន method security ដោយគ្មាន self-invocation នៅជុំវិញវា។</li>
          <li>JWT API កំណត់ <code>issuer-uri</code> និង <code>audiences</code>។</li>
          <li>Authorization server មាន signing key ថេរ និងកន្លែងរក្សា clients ជាអចិន្ត្រៃយ៍។</li>
          <li>HTTPS ត្រូវបានតម្រូវ, <code>server.forward-headers-strategy</code> ត្រូវបានកំណត់ពេលនៅក្រោយ proxy ហើយ session cookies មានសុវត្ថិភាព។</li>
          <li>Tests import chain របស់អ្នក ហើយគ្របដណ្តប់ 401, 403 និង CSRF យ៉ាងពិតប្រាកដ។</li>
          <li>Secrets មកពីខាងក្រៅ jar ហើយអាចផ្លាស់ប្តូរបាន។</li>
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
