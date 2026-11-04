import { Link } from 'react-router-dom'
import type { Doc } from '../types'
import { Ext } from './shared'

const BUILD_COMMANDS = `# Maven: the jar goes to target/
./mvnw clean package

# Gradle: the jar goes to build/libs/
./gradlew bootJar

java -jar target/bookstore-0.0.1-SNAPSHOT.jar`

const JAR_LISTING = `$ unzip -l target/bookstore-0.0.1-SNAPSHOT.jar   # shortened
  Length      Date    Time    Name
---------  ---------- -----   ----
        0  02-01-1980 00:00   META-INF/
      493  02-01-1980 00:00   META-INF/MANIFEST.MF
      855  02-01-1980 00:00   org/springframework/boot/loader/launch/JarLauncher.class
       23  02-01-1980 00:00   BOOT-INF/classes/application-prod.properties
      399  02-01-1980 00:00   BOOT-INF/classes/application.properties
      985  02-01-1980 00:00   BOOT-INF/classes/com/example/bookstore/BookstoreApplication.class
  1392971  02-01-1980 00:00   BOOT-INF/lib/spring-boot-4.1.2.jar
    54008  02-01-1980 00:00   BOOT-INF/lib/spring-boot-jarmode-tools-4.1.2.jar
  3656521  02-01-1980 00:00   BOOT-INF/lib/tomcat-embed-core-11.0.27.jar
     3669  02-01-1980 00:00   BOOT-INF/classpath.idx
      212  02-01-1980 00:00   BOOT-INF/layers.idx
---------                     -------
 56753271                     226 files`

const JAR_MANIFEST = `$ unzip -p target/bookstore-0.0.1-SNAPSHOT.jar META-INF/MANIFEST.MF
Manifest-Version: 1.0
Created-By: Maven JAR Plugin 3.5.1
Java-Version: 25
Build-Jdk-Spec: 25
Implementation-Title: bookstore
Implementation-Version: 0.0.1-SNAPSHOT
Main-Class: org.springframework.boot.loader.launch.JarLauncher
Start-Class: com.example.bookstore.BookstoreApplication
Spring-Boot-Version: 4.1.2
Spring-Boot-Classes: BOOT-INF/classes/
Spring-Boot-Lib: BOOT-INF/lib/
Spring-Boot-Classpath-Index: BOOT-INF/classpath.idx
Spring-Boot-Layers-Index: BOOT-INF/layers.idx`

const JAR_STORED = `$ unzip -v target/bookstore-0.0.1-SNAPSHOT.jar   # shortened
 Length   Method    Size  Cmpr    Date    Time   CRC-32   Name
 1392971  Stored  1392971   0% 02-01-1980 00:00 46e556f9  BOOT-INF/lib/spring-boot-4.1.2.jar
 3656521  Stored  3656521   0% 02-01-1980 00:00 31a0e0b8  BOOT-INF/lib/tomcat-embed-core-11.0.27.jar
     399  Defl:N      234  41% 02-01-1980 00:00 a4e35691  BOOT-INF/classes/application.properties`

const RUN_OPTIONS = `# JVM options go before -jar; application arguments go after the jar
java -Xmx512m -jar app.jar --server.port=9000 --spring.profiles.active=prod

# Environment variables work too
SERVER_PORT=9000 SPRING_PROFILES_ACTIVE=prod java -jar app.jar

# JAVA_TOOL_OPTIONS is read by the JVM itself, which suits containers
JAVA_TOOL_OPTIONS='-XX:MaxRAMPercentage=75.0' java -jar app.jar`

const TOOLS_HELP = `$ java -Djarmode=tools -jar application.jar
Usage:
  java -Djarmode=tools -jar application.jar

Available commands:
  extract      Extract the contents from the jar
  list-layers  List layers from the jar that can be extracted
  help         Help about any command

$ java -Djarmode=tools -jar application.jar help extract
Extract the contents from the jar

Usage:
  java -Djarmode=tools -jar application.jar extract [options]

Options:
  --launcher                     Whether to extract the Spring Boot launcher
  --layers string list           Layers to extract
  --destination string           Directory to extract files to. Defaults to a directory named after the uber JAR (without the file extension)
  --libraries string             Name of the libraries directory. Only applicable when not using --launcher. Defaults to lib/
  --application-filename string  Name of the application JAR file. Only applicable when not using --launcher. Defaults to the uber JAR filename
  --force                        Whether to ignore non-empty directories, extract anyway`

const EXTRACT_OUTPUT = `$ java -Djarmode=tools -jar application.jar extract --destination app
$ ls app
application.jar  lib
$ ls app/lib | wc -l
      81
$ ls -la app/application.jar
-rw-r--r--  1 dev  staff  12873  4 Nov 17:35 app/application.jar

$ unzip -p app/application.jar META-INF/MANIFEST.MF   # shortened
Main-Class: com.example.bookstore.BookstoreApplication
Spring-Boot-Version: 4.1.2
Class-Path: lib/HdrHistogram-2.2.2.jar lib/HikariCP-7.0.2.jar lib/angus-
 activation-2.0.3.jar lib/antlr4-runtime-4.13.2.jar ...

$ java -jar app/application.jar`

const LAYERS_OUTPUT = `$ java -Djarmode=tools -jar application.jar list-layers
dependencies
spring-boot-loader
snapshot-dependencies
application

$ unzip -p application.jar BOOT-INF/layers.idx
- "dependencies":
  - "BOOT-INF/lib/"
- "spring-boot-loader":
  - "org/"
- "snapshot-dependencies":
- "application":
  - "BOOT-INF/classes/"
  - "BOOT-INF/classpath.idx"
  - "BOOT-INF/layers.idx"
  - "META-INF/"

$ java -Djarmode=tools -jar application.jar extract --layers --destination extracted
$ ls extracted
application  dependencies  snapshot-dependencies  spring-boot-loader

# Size of each layer for this application
dependencies:          81 files, 54M
spring-boot-loader:     0 files
snapshot-dependencies:  0 files
application:            1 file,  16K`

const LAYERS_XML = `<layers xmlns="http://www.springframework.org/schema/boot/layers"
        xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
        xsi:schemaLocation="http://www.springframework.org/schema/boot/layers
        https://www.springframework.org/schema/boot/layers/layers-4.1.xsd">
    <application>
        <into layer="spring-boot-loader">
            <include>org/springframework/boot/loader/**</include>
        </into>
        <into layer="application" />
    </application>
    <dependencies>
        <into layer="snapshot-dependencies">
            <include>*:*:*SNAPSHOT</include>
        </into>
        <into layer="company-dependencies">
            <include>com.example:*</include>
        </into>
        <into layer="dependencies" />
    </dependencies>
    <layerOrder>
        <layer>dependencies</layer>
        <layer>spring-boot-loader</layer>
        <layer>snapshot-dependencies</layer>
        <layer>company-dependencies</layer>
        <layer>application</layer>
    </layerOrder>
</layers>`

const LAYERS_POM = `<plugin>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-maven-plugin</artifactId>
    <configuration>
        <layers>
            <configuration>\${project.basedir}/src/layers.xml</configuration>
        </layers>
    </configuration>
</plugin>`

const LAYERS_CUSTOM_OUTPUT = `$ java -Djarmode=tools -jar target/bookstore-0.0.1-SNAPSHOT.jar list-layers
dependencies
spring-boot-loader
snapshot-dependencies
company-dependencies
application`

const DOCKERFILE = `# Perform the extraction in a separate builder container
FROM bellsoft/liberica-openjre-debian:25-cds AS builder
WORKDIR /builder
# This points to the built jar file in the target folder
# Adjust this to 'build/libs/*.jar' if you're using Gradle
ARG JAR_FILE=target/*.jar
# Copy the jar file to the working directory and rename it to application.jar
COPY \${JAR_FILE} application.jar
# Extract the jar file using an efficient layout
RUN java -Djarmode=tools -jar application.jar extract --layers --destination extracted

# This is the runtime container
FROM bellsoft/liberica-openjre-debian:25-cds
WORKDIR /application
# Copy the extracted jar contents from the builder container into the working directory in the runtime container
# Every copy step creates a new docker layer
# This allows docker to only pull the changes it really needs
COPY --from=builder /builder/extracted/dependencies/ ./
COPY --from=builder /builder/extracted/spring-boot-loader/ ./
COPY --from=builder /builder/extracted/snapshot-dependencies/ ./
COPY --from=builder /builder/extracted/application/ ./
# Run as a non-root user (added to the official example)
USER 1001
# Start the application jar - this is not the uber jar used by the builder
# This jar only contains application code and references to the extracted jar files
# This layout is efficient to start up and AOT cache (and CDS) friendly
ENTRYPOINT ["java", "-jar", "application.jar"]`

const DOCKER_COMMANDS = `./mvnw clean package
docker build -t bookstore:1.4.2 .
docker run --rm -p 8080:8080 -m 768m -e SPRING_PROFILES_ACTIVE=prod bookstore:1.4.2

# Use a jar at another path
docker build --build-arg JAR_FILE=path/to/myapp.jar -t bookstore:1.4.2 .`

const LAYER_SIMULATION = `# The Dockerfile's steps, run by hand without Docker
$ java -Djarmode=tools -jar application.jar extract --layers --destination extracted
$ cp -R extracted/dependencies/. app/
$ cp -R extracted/spring-boot-loader/. app/
$ cp -R extracted/snapshot-dependencies/. app/
$ cp -R extracted/application/. app/
$ ls app
application.jar  lib
$ cd app && java -jar application.jar --server.port=18086

$ curl -s localhost:18086/actuator/health
{"groups":["liveness","readiness"],"status":"UP"}`

const AOT_COMMANDS = `# 1. Extract, because the cache only works with the extracted form
java -Djarmode=tools -jar my-app.jar extract --destination application
cd application

# 2. Training run: starts the context, exits, writes the cache
java -XX:AOTCacheOutput=app.aot -Dspring.context.exit=onRefresh -jar my-app.jar

# 3. Run with the cache
java -XX:AOTCache=app.aot -jar my-app.jar`

const AOT_TRAINING_OUTPUT = `$ java -XX:AOTCacheOutput=app.aot -Dspring.context.exit=onRefresh -jar application.jar
...
[0.549s][warning][aot] Skipping org/springframework/boot/logging/log4j2/Log4J2LoggingSystem: Unlinked class not supported by AOTClassLinking
AOTCache creation is complete: app.aot 120537088 bytes
Removed temporary AOT configuration file app.aot.config`

const AOT_CHECK_OUTPUT = `$ java -XX:AOTCache=app.aot -Xlog:class+load:file=aot-cache.log -jar application.jar
$ wc -l < aot-cache.log
   17446
$ grep -c 'shared objects file' aot-cache.log
16641
$ grep -m1 'shared objects file' aot-cache.log
[0.028s][info][class,load] java.lang.Object source: shared objects file`

const AOT_MISMATCH_OUTPUT = `# A cache trained on the extracted form, used with the uber jar
$ java -XX:AOTCache=ex/app.aot -jar application.jar
[0.024s][warning][aot] This file is not the one used while building the AOT cache: 'application.jar', size has changed
[0.024s][error  ][aot] An error has occurred while processing the AOT cache. Run with -Xlog:aot for details.
[0.024s][error  ][aot] shared class paths mismatch (hint: enable -Xlog:class+path=info to diagnose the failure)
[0.025s][error  ][aot] Unable to map shared spaces

# The application still starts, without the benefit: Started BookstoreApplication in 2.834 seconds`

const AOT_DOCKERFILE = `# Everything up to the last COPY is the same as the Dockerfile above.
# These lines replace the USER and ENTRYPOINT lines.

# Execute the AOT cache training run
RUN java -XX:AOTCacheOutput=app.aot -Dspring.context.exit=onRefresh -jar application.jar
# Run as a non-root user (added to the official example)
USER 1001
# Start the application jar with AOT cache enabled
ENTRYPOINT ["java", "-XX:AOTCache=app.aot", "-jar", "application.jar"]`

const CDS_COMMANDS = `# Java 17 to 24: use CDS, the predecessor of the AOT cache
java -Djarmode=tools -jar my-app.jar extract --destination application
cd application
java -XX:ArchiveClassesAtExit=application.jsa -Dspring.context.exit=onRefresh -jar my-app.jar
java -XX:SharedArchiveFile=application.jsa -jar my-app.jar`

const BUILDPACK_COMMANDS = `# Maven
./mvnw spring-boot:build-image
./mvnw spring-boot:build-image -Dspring-boot.build-image.imageName=example.com/library/my-app:v1

# Build and push in one step
./mvnw spring-boot:build-image \\
    -Dspring-boot.build-image.imageName=docker.example.com/library/my-app:v1 \\
    -Dspring-boot.build-image.publish=true

# Gradle
./gradlew bootBuildImage
./gradlew bootBuildImage --imageName=example.com/library/my-app:v1`

const BUILDPACK_POM = `<plugin>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-maven-plugin</artifactId>
    <configuration>
        <image>
            <name>example.com/library/\${project.artifactId}:\${project.version}</name>
            <env>
                <BP_JVM_VERSION>25</BP_JVM_VERSION>
                <BP_JVM_AOTCACHE_ENABLED>true</BP_JVM_AOTCACHE_ENABLED>
                <BPE_DELIM_JAVA_TOOL_OPTIONS xml:space="preserve"> </BPE_DELIM_JAVA_TOOL_OPTIONS>
                <BPE_APPEND_JAVA_TOOL_OPTIONS>-XX:+HeapDumpOnOutOfMemoryError</BPE_APPEND_JAVA_TOOL_OPTIONS>
            </env>
        </image>
    </configuration>
</plugin>`

const BUILDPACK_GRADLE = `tasks.named("bootBuildImage") {
    imageName = "example.com/library/\${project.name}"
    environment["BP_JVM_VERSION"] = "25"
}`

const SPRING_AOT_COMMANDS = `$ ./mvnw -Pnative -DskipTests package
$ ls target/spring-aot/main
classes  resources  sources
$ find target/spring-aot/main/sources -name '*.java' | wc -l
     161

$ java -Dspring.aot.enabled=true -jar target/bookstore-0.0.1-SNAPSHOT.jar
INFO ... c.e.bookstore.BookstoreApplication : Starting AOT-processed BookstoreApplication v0.0.1-SNAPSHOT ...

$ curl -s -X POST localhost:8080/books -H 'Content-Type: application/json' -d '{"title":"Dune","author":"Frank Herbert"}'
{"title":"Dune","author":"Frank Herbert","id":1}`

const NATIVE_COMMANDS = `# Install a GraalVM distribution
sdk install java 25.r25-nik
sdk use java 25.r25-nik

# Option 1: native executable on this machine
./mvnw -Pnative native:compile      # output in target/
./gradlew nativeCompile             # output in build/native/nativeCompile/

# Option 2: container image, no local GraalVM needed, Docker required
./mvnw -Pnative spring-boot:build-image
./gradlew bootBuildImage

# Run your tests as a native executable
./mvnw test -PnativeTest
./gradlew nativeTest`

const NATIVE_PLUGIN = `<plugin>
    <groupId>org.graalvm.buildtools</groupId>
    <artifactId>native-maven-plugin</artifactId>
</plugin>`

const NATIVE_HINTS = `package com.example.bookstore;

import org.springframework.aot.hint.RuntimeHints;
import org.springframework.aot.hint.RuntimeHintsRegistrar;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.ImportRuntimeHints;

@Configuration(proxyBeanMethods = false)
@ImportRuntimeHints(NativeHintsConfig.BookstoreHints.class)
public class NativeHintsConfig {

    static class BookstoreHints implements RuntimeHintsRegistrar {

        @Override
        public void registerHints(RuntimeHints hints, ClassLoader classLoader) {
            // Keep a file that is only read through a dynamic path
            hints.resources().registerPattern("covers/default.png");
            // Allow reflection on a class that no code refers to directly
            hints.reflection().registerType(CatalogClient.BookSummary.class);
        }
    }
}`

const CRAC_COMMANDS = `# On demand, on a running application started with a CRaC-enabled JDK
java -XX:CRaCCheckpointTo=/opt/crac -jar application.jar
jcmd application.jar JDK.checkpoint

# Automatically during startup, once the context is ready
java -Dspring.context.checkpoint=onRefresh -XX:CRaCCheckpointTo=/opt/crac -jar application.jar

# Restore
java -XX:CRaCRestoreFrom=/opt/crac`

const CLASSIFIER_POM = `<plugin>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-maven-plugin</artifactId>
    <configuration>
        <excludes>
            <exclude>
                <groupId>org.springframework.boot</groupId>
                <artifactId>spring-boot-h2console</artifactId>
            </exclude>
        </excludes>
    </configuration>
    <executions>
        <execution>
            <!-- The parent POM already defines this execution ID -->
            <id>repackage</id>
            <configuration>
                <classifier>exec</classifier>
            </configuration>
        </execution>
        <execution>
            <goals>
                <goal>build-info</goal>
            </goals>
            <configuration>
                <time>\${maven.build.timestamp}</time>
                <additionalProperties>
                    <java.version>\${java.version}</java.version>
                </additionalProperties>
            </configuration>
        </execution>
    </executions>
</plugin>`

const CLASSIFIER_OUTPUT = `$ ls -la target/*.jar
  11558  target/bookstore-0.0.1-SNAPSHOT.jar
56542370  target/bookstore-0.0.1-SNAPSHOT-exec.jar

$ unzip -p target/bookstore-0.0.1-SNAPSHOT-exec.jar META-INF/build-info.properties
build.artifact=bookstore
build.group=com.example
build.java.version=25
build.name=bookstore
build.time=2026-11-04T10\\:38\\:24Z
build.version=0.0.1-SNAPSHOT`

const LAYERS_OFF_POM = `<configuration>
    <layers>
        <enabled>false</enabled>
    </layers>
    <includeTools>false</includeTools>
</configuration>`

const LAYERS_OFF_OUTPUT = `$ java -Djarmode=tools -jar target/bookstore-0.0.1-SNAPSHOT.jar list-layers
Error: Unsupported jarmode 'tools'`

const GRADLE_OPTIONS = `// Keep the plain jar and give the executable one a classifier
tasks.named("bootJar") {
    archiveClassifier = 'boot'
}
tasks.named("jar") {
    archiveClassifier = ''
}

// Or do not build the plain jar at all
tasks.named("jar") {
    enabled = false
}

// Set the main class explicitly
springBoot {
    mainClass = 'com.example.bookstore.BookstoreApplication'
}

// Generate build-info, leaving out the time so the task can stay up to date
springBoot {
    buildInfo {
        excludes = ['time']
    }
}

// Turn off layers and the tools jar
tasks.named("bootJar") {
    layered {
        enabled = false
    }
    includeTools = false
}`

const ZIP_LAYOUT_POM = `<configuration>
    <layout>ZIP</layout>
</configuration>`

const ZIP_LAYOUT_OUTPUT = `$ unzip -p target/bookstore-0.0.1-SNAPSHOT.jar META-INF/MANIFEST.MF | grep -E 'Main-Class|Start-Class'
Main-Class: org.springframework.boot.loader.launch.PropertiesLauncher
Start-Class: com.example.bookstore.BookstoreApplication

# ext/application-extra.properties sets bookstore.support-email
$ java -Dloader.path=ext -jar target/bookstore-0.0.1-SNAPSHOT.jar --spring.profiles.active=extra
$ curl -s localhost:8080/settings
{"pageSize":20,"supportEmail":"from-loader-path@example.com"}`

const REPRODUCIBLE_POM = `<properties>
    <project.build.outputTimestamp>2026-11-04T00:00:00Z</project.build.outputTimestamp>
</properties>`

const REPRODUCIBLE_OUTPUT = `# Two clean builds of the same source, with Maven 3.10.0
$ ./mvnw -q -DskipTests clean package && shasum -a 256 target/*.jar
e578f79fe2a802ff...  target/bookstore-0.0.1-SNAPSHOT.jar
$ ./mvnw -q -DskipTests clean package && shasum -a 256 target/*.jar
e578f79fe2a802ff...  target/bookstore-0.0.1-SNAPSHOT.jar`

const WAR_INITIALIZER = `package com.example.bookstore;

import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.boot.web.servlet.support.SpringBootServletInitializer;

public class ServletInitializer extends SpringBootServletInitializer {

    @Override
    protected SpringApplicationBuilder configure(SpringApplicationBuilder application) {
        return application.sources(BookstoreApplication.class);
    }
}`

const WAR_POM = `<packaging>war</packaging>

<dependencies>
    <!-- Your existing dependencies stay as they are -->
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-tomcat</artifactId>
        <scope>provided</scope>
    </dependency>
</dependencies>`

const WAR_GRADLE = `plugins {
    id 'war'
}

dependencies {
    providedRuntime 'org.springframework.boot:spring-boot-starter-tomcat-runtime'
}`

const WAR_LISTING = `$ ls target | grep war
bookstore-0.0.1-SNAPSHOT.war
bookstore-0.0.1-SNAPSHOT.war.original

$ unzip -p target/bookstore-0.0.1-SNAPSHOT.war META-INF/MANIFEST.MF | grep -E 'Main-Class|Start-Class'
Main-Class: org.springframework.boot.loader.launch.WarLauncher
Start-Class: com.example.bookstore.BookstoreApplication

# Jars in WEB-INF/lib-provided
spring-boot-tomcat-4.1.2.jar
spring-boot-web-server-4.1.2.jar
tomcat-embed-core-11.0.27.jar
tomcat-embed-websocket-11.0.27.jar`

const WAR_TOMCAT_OUTPUT = `# Copied to webapps/bookstore.war on a standalone Apache Tomcat 11.0.27
INFO ... Started ServletInitializer in 3.931 seconds (process running for 5.878)

$ curl -s localhost:8080/bookstore/settings
{"pageSize":20,"supportEmail":"help@example.com"}

$ curl -s localhost:8080/bookstore/actuator/health
{"groups":["liveness","readiness"],"status":"UP"}

$ curl -s -X POST localhost:8080/bookstore/books -H 'Content-Type: application/json' \\
    -d '{"title":"Dune","author":"Frank Herbert"}'
{"title":"Dune","author":"Frank Herbert","id":1}

# The same war also runs on its own
$ java -jar target/bookstore-0.0.1-SNAPSHOT.war --server.port=8081
$ curl -s localhost:8081/settings
{"pageSize":20,"supportEmail":"help@example.com"}`

const WAR_FAILURE_OUTPUT = `# With spring-boot-starter-tomcat-runtime as provided, deployed to the same Tomcat
Error creating bean with name 'tomcatMetricsBinder' defined in class path resource
  [org/springframework/boot/tomcat/autoconfigure/metrics/TomcatMetricsAutoConfiguration.class]
Caused by: java.lang.ClassNotFoundException: org.springframework.boot.web.server.WebServer

# Why: the provided scope also moved spring-boot-web-server out of WEB-INF/lib
$ ./mvnw dependency:tree
+- org.springframework.boot:spring-boot-starter-webmvc:jar:4.1.2:compile
|  \\- org.springframework.boot:spring-boot-starter-tomcat:jar:4.1.2:compile
\\- org.springframework.boot:spring-boot-starter-tomcat-runtime:jar:4.1.2:provided
   +- org.springframework.boot:spring-boot-tomcat:jar:4.1.2:compile
   +- org.springframework.boot:spring-boot-web-server:jar:4.1.2:provided
   +- org.apache.tomcat.embed:tomcat-embed-core:jar:11.0.27:provided
   +- org.apache.tomcat.embed:tomcat-embed-el:jar:11.0.27:compile
   \\- org.apache.tomcat.embed:tomcat-embed-websocket:jar:11.0.27:provided`

const SYSTEMD_UNIT = `# /etc/systemd/system/bookstore.service
[Unit]
Description=Bookstore
After=syslog.target network.target

[Service]
User=bookstore
Group=bookstore
Type=exec
WorkingDirectory=/var/bookstore
EnvironmentFile=/etc/bookstore/bookstore.env
ExecStart=/usr/bin/java -XX:MaxRAMPercentage=75.0 -jar /var/bookstore/bookstore.jar
SuccessExitStatus=143
Restart=on-failure

[Install]
WantedBy=multi-user.target`

const SYSTEMD_COMMANDS = `sudo systemctl daemon-reload
sudo systemctl enable --now bookstore.service
systemctl status bookstore.service
journalctl -u bookstore.service -f`

const GRACEFUL_OUTPUT = `$ kill -TERM <pid>
INFO ... o.s.boot.tomcat.GracefulShutdown : Commencing graceful shutdown. Waiting for active requests to complete
INFO ... o.s.boot.tomcat.GracefulShutdown : Graceful shutdown complete

# The process exit code is 143: 128 + 15 (SIGTERM)`

const K8S_MANIFEST = `apiVersion: apps/v1
kind: Deployment
metadata:
  name: bookstore
spec:
  replicas: 2
  selector:
    matchLabels:
      app: bookstore
  template:
    metadata:
      labels:
        app: bookstore
    spec:
      # Must cover the preStop sleep plus the graceful shutdown timeout
      terminationGracePeriodSeconds: 60
      containers:
        - name: bookstore
          image: registry.example.com/bookstore:1.4.2
          ports:
            - name: http
              containerPort: 8080
          env:
            - name: SPRING_PROFILES_ACTIVE
              value: prod
            - name: JAVA_TOOL_OPTIONS
              value: -XX:MaxRAMPercentage=75.0
            - name: SPRING_DATASOURCE_URL
              valueFrom:
                configMapKeyRef:
                  name: bookstore-config
                  key: database-url
            - name: SPRING_DATASOURCE_PASSWORD
              valueFrom:
                secretKeyRef:
                  name: bookstore-secrets
                  key: database-password
          resources:
            requests:
              cpu: 500m
              memory: 768Mi
            limits:
              memory: 768Mi
          startupProbe:
            httpGet:
              path: /actuator/health/liveness
              port: http
            periodSeconds: 5
            failureThreshold: 30
          livenessProbe:
            httpGet:
              path: /actuator/health/liveness
              port: http
            periodSeconds: 10
            failureThreshold: 3
          readinessProbe:
            httpGet:
              path: /actuator/health/readiness
              port: http
            periodSeconds: 5
            failureThreshold: 3
          lifecycle:
            preStop:
              sleep:
                seconds: 10
---
apiVersion: v1
kind: Service
metadata:
  name: bookstore
spec:
  selector:
    app: bookstore
  ports:
    - port: 80
      targetPort: http`

const HEAP_OUTPUT = `# MaxRAM stands in for a 1 GiB container limit
$ java -XX:MaxRAM=1g -XX:+PrintFlagsFinal -version | grep ' MaxHeapSize '
   size_t MaxHeapSize                              = 268435456

$ java -XX:MaxRAM=1g -XX:MaxRAMPercentage=75.0 -XX:+PrintFlagsFinal -version | grep ' MaxHeapSize '
   size_t MaxHeapSize                              = 805306368`

const GC_OUTPUT = `$ java -XX:MaxRAM=1g -XX:ActiveProcessorCount=1 -XX:+PrintFlagsFinal -version | grep -E ' (UseSerialGC|UseG1GC) '
     bool UseG1GC                                  = false
     bool UseSerialGC                              = true

$ java -XX:MaxRAM=1g -XX:ActiveProcessorCount=2 -XX:+PrintFlagsFinal -version | grep -E ' (UseSerialGC|UseG1GC) '
     bool UseG1GC                                  = true
     bool UseSerialGC                              = false`

const HEROKU_PROCFILE = `web: java -Dserver.port=$PORT -jar target/demo-0.0.1-SNAPSHOT.jar`

const CF_PUSH = `cf push bookstore -p target/bookstore-0.0.1-SNAPSHOT.jar`

const CI_WORKFLOW = `# .github/workflows/build.yml
name: build

on:
  push:
    branches: [main]
  pull_request:

permissions:
  contents: read
  packages: write

env:
  IMAGE: ghcr.io/example/bookstore

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7

      - uses: actions/setup-java@v6
        with:
          distribution: temurin
          java-version: '25'
          cache: maven

      - name: Test and package
        run: ./mvnw -B verify

      - uses: actions/upload-artifact@v7
        with:
          name: bookstore-jar
          path: target/*.jar

      - uses: docker/setup-buildx-action@v4

      - uses: docker/login-action@v4
        if: github.ref == 'refs/heads/main'
        with:
          registry: ghcr.io
          username: \${{ github.actor }}
          password: \${{ secrets.GITHUB_TOKEN }}

      - uses: docker/build-push-action@v7
        with:
          context: .
          push: \${{ github.ref == 'refs/heads/main' }}
          tags: \${{ env.IMAGE }}:\${{ github.sha }}`

const DOCS = 'https://docs.spring.io/spring-boot'

const references = [
  { href: `${DOCS}/specification/executable-jar/index.html`, en: 'The executable jar format', km: 'ទម្រង់ executable jar' },
  { href: `${DOCS}/reference/packaging/efficient.html`, en: 'Efficient deployments', km: 'ការ Deploy ប្រកបដោយប្រសិទ្ធភាព' },
  { href: `${DOCS}/reference/packaging/container-images/dockerfiles.html`, en: 'Dockerfiles', km: 'Dockerfiles' },
  { href: `${DOCS}/reference/packaging/container-images/cloud-native-buildpacks.html`, en: 'Cloud Native Buildpacks', km: 'Cloud Native Buildpacks' },
  { href: `${DOCS}/reference/packaging/aot-cache.html`, en: 'AOT cache', km: 'AOT cache' },
  { href: `${DOCS}/reference/packaging/aot.html`, en: 'Ahead-of-time processing with the JVM', km: 'Ahead-of-time processing ជាមួយ JVM' },
  { href: `${DOCS}/reference/packaging/native-image/introducing-graalvm-native-images.html`, en: 'GraalVM native images', km: 'GraalVM native images' },
  { href: `${DOCS}/reference/packaging/native-image/advanced-topics.html`, en: 'Advanced native image topics', km: 'ប្រធានបទកម្រិតខ្ពស់នៃ native image' },
  { href: `${DOCS}/how-to/native-image/developing-your-first-application.html`, en: 'Your first native application', km: 'កម្មវិធី native ដំបូងរបស់អ្នក' },
  { href: `${DOCS}/how-to/native-image/testing-native-applications.html`, en: 'Testing native applications', km: 'ការតេស្តកម្មវិធី native' },
  { href: `${DOCS}/reference/packaging/checkpoint-restore.html`, en: 'Checkpoint and restore', km: 'Checkpoint និង restore' },
  { href: 'https://docs.spring.io/spring-framework/reference/integration/checkpoint-restore.html', en: 'Spring Framework: JVM checkpoint restore', km: 'Spring Framework: JVM checkpoint restore' },
  { href: 'https://docs.spring.io/spring-framework/reference/integration/aot-cache.html', en: 'Spring Framework: JVM AOT cache', km: 'Spring Framework: JVM AOT cache' },
  { href: `${DOCS}/maven-plugin/index.html`, en: 'Maven plugin', km: 'Maven plugin' },
  { href: `${DOCS}/gradle-plugin/index.html`, en: 'Gradle plugin', km: 'Gradle plugin' },
  { href: `${DOCS}/how-to/deployment/traditional-deployment.html`, en: 'Traditional deployment', km: 'ការ Deploy បែបប្រពៃណី' },
  { href: `${DOCS}/how-to/deployment/installing.html`, en: 'Installing as a service', km: 'ការដំឡើងជា service' },
  { href: `${DOCS}/how-to/deployment/cloud.html`, en: 'Deploying to the cloud', km: 'ការ Deploy ទៅ cloud' },
  { href: 'https://kubernetes.io/docs/concepts/configuration/liveness-readiness-startup-probes/', en: 'Kubernetes probes', km: 'Kubernetes probes' },
  { href: 'https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.0-Migration-Guide', en: '4.0 migration guide', km: 'Migration guide របស់ 4.0' },
]

export const packagingDoc: Doc = {
  id: 'doc-spring-boot-packaging',
  slug: 'spring-boot-packaging',
  title: {
    en: 'Packaging and Deployment',
    km: 'ការវេចខ្ចប់ និងការ Deploy',
  },
  categoryId: 'spring-boot',
  body: {
    en: (
      <>
        <p className="doc__lede">
          Spring Boot packages an application as one executable jar that holds your
          code, every library and a web server. Anywhere with a Java runtime,{' '}
          <code>java -jar</code> runs it. This page opens up that jar, then covers
          what you can add on top of it: container images, faster startup with an AOT
          cache, native executables, WAR files, running under systemd and Kubernetes,
          and a CI pipeline. Commands and output come from real runs of the bookstore
          sample on Spring Boot 4.1.2 and Java 25, except where a section says that it
          needs Docker, Linux, GraalVM or a cluster and so was not run.
        </p>

        <div className="doc__note">
          Build one artifact and configure it at deployment time. The jar that passed
          your tests should be the one that reaches production, with the differences
          between environments supplied by environment variables and mounted files (see{' '}
          <Link to="/docs/spring-boot-configuration">Configuration and Profiles</Link>).
          Everything below changes how that artifact is wrapped or started, not what it
          does.
        </div>

        <h2>1. Choosing a format</h2>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Option</th>
                <th>Use it when</th>
                <th>Cost</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Executable jar</td>
                <td>You run on a VM or under systemd, or you are starting out</td>
                <td>Slightly slower class loading than an extracted jar</td>
              </tr>
              <tr>
                <td>Extracted jar</td>
                <td>You want the efficient layout without containers</td>
                <td>A directory to deploy, not a single file</td>
              </tr>
              <tr>
                <td>Dockerfile with layers</td>
                <td>You want full control of the image; the default choice for containers</td>
                <td>You maintain the Dockerfile and base image updates</td>
              </tr>
              <tr>
                <td>Buildpacks</td>
                <td>You want a good image with no Dockerfile</td>
                <td>Less control; needs a Docker daemon during the build</td>
              </tr>
              <tr>
                <td>AOT cache</td>
                <td>You are on Java 25 and want faster startup with no code limits</td>
                <td>A training run at build time; same JVM and classpath at runtime</td>
              </tr>
              <tr>
                <td>Native image</td>
                <td>Startup and memory matter most: scale to zero, functions</td>
                <td>Slow builds, closed-world limits, library compatibility work</td>
              </tr>
              <tr>
                <td>CRaC</td>
                <td>You need a warmed-up JVM immediately, on Linux, and can manage the risk</td>
                <td>Special JDK, lifecycle work, secrets stored in the checkpoint</td>
              </tr>
              <tr>
                <td>WAR</td>
                <td>Your organisation requires deploying to an existing servlet container</td>
                <td>Less control over the server; extra build setup</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          If you have no special constraint, use a layered Dockerfile on Java 25 and add
          the AOT cache. Consider a native image only after measuring that the JVM does
          not meet your startup or memory target.
        </p>

        <h2>2. The executable jar</h2>
        <pre>
          <code>{BUILD_COMMANDS}</code>
        </pre>
        <p>
          The Maven build first makes a normal jar, then the <code>repackage</code> goal of{' '}
          <code>spring-boot-maven-plugin</code> rewrites it and keeps the original as{' '}
          <code>.jar.original</code>. For the sample, the original is 11 KB and the
          executable jar is 54 MB. The difference is what you are looking at here:
        </p>
        <pre>
          <code>{JAR_LISTING}</code>
        </pre>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Location</th>
                <th>Contents</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>org/springframework/boot/loader/</code></td>
                <td>The loader: 99 classes in this jar, including the launcher</td>
              </tr>
              <tr>
                <td><code>BOOT-INF/classes/</code></td>
                <td>Your compiled classes and resources</td>
              </tr>
              <tr>
                <td><code>BOOT-INF/lib/</code></td>
                <td>Every dependency as a complete, nested jar: 81 here</td>
              </tr>
              <tr>
                <td><code>BOOT-INF/classpath.idx</code></td>
                <td>The order in which those jars go on the classpath</td>
              </tr>
              <tr>
                <td><code>BOOT-INF/layers.idx</code></td>
                <td>Which files belong in which image layer (section 4)</td>
              </tr>
              <tr>
                <td><code>META-INF/MANIFEST.MF</code></td>
                <td>Tells Java what to run</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          <code>spring-boot-devtools</code> is in the sample&rsquo;s POM but not in this list,
          because repackaging leaves it out by default. The same applies to{' '}
          <code>spring-boot-docker-compose</code>.
        </p>
        <h3>How it starts</h3>
        <pre>
          <code>{JAR_MANIFEST}</code>
        </pre>
        <p>
          <code>Main-Class</code> is not your class. Java has no way to load a jar nested
          inside a jar, so Java starts <code>JarLauncher</code>, which sets up a class loader
          that can read <code>BOOT-INF/lib</code>, then calls the <code>main</code> method of{' '}
          <code>Start-Class</code>. This is why the plugin manages those two entries: set them
          in the Spring Boot plugin, not in the jar plugin.
        </p>
        <h3>Restrictions</h3>
        <ul>
          <li>
            <strong>Nested jars must be stored uncompressed</strong>, so that the loader can
            seek straight to their content. The listing below shows this. A tool that
            recompresses the jar breaks it.
          </li>
          <li>
            <strong>Use the context class loader.</strong> Code that loads classes from nested
            jars through <code>ClassLoader.getSystemClassLoader()</code> fails. Most libraries
            are fine, but <code>java.util.logging</code> always uses the system class loader.
          </li>
          <li>
            <strong>A repackaged jar cannot be a dependency.</strong> Your classes are under{' '}
            <code>BOOT-INF/classes</code>, where other projects cannot load them. If another
            module needs the code, use a classifier (section 11).
          </li>
        </ul>
        <pre>
          <code>{JAR_STORED}</code>
        </pre>

        <h2>3. Running the jar and JVM options</h2>
        <pre>
          <code>{RUN_OPTIONS}</code>
        </pre>
        <p>
          The order matters: anything after the jar name goes to your application, not to the
          JVM. Prefer <code>JAVA_TOOL_OPTIONS</code> in containers, since you can change it
          without rebuilding the image. The JVM prints a{' '}
          <code>Picked up JAVA_TOOL_OPTIONS</code> line to stderr when it finds the variable,
          which confirms that the setting was read.
        </p>
        <p>
          Which memory and garbage collection settings to use depends on where you run. The
          details are in section 16, because they matter most under a container memory limit.
        </p>

        <h2>4. Extracting the jar and using layers</h2>
        <p>
          Running from nested jars has a small startup cost. The reference recommends running
          from an extracted layout in production, and the AOT cache requires it. Layered jars
          include a tool for this, reached through a special <em>jar mode</em>:
        </p>
        <pre>
          <code>{TOOLS_HELP}</code>
        </pre>
        <h3>The default extracted layout</h3>
        <pre>
          <code>{EXTRACT_OUTPUT}</code>
        </pre>
        <p>
          The extracted <code>application.jar</code> is 13 KB. Its <code>Main-Class</code> is now
          your own class, and a <code>Class-Path</code> entry lists the jars in{' '}
          <code>lib/</code>, so the Spring Boot loader is not used at all. Add{' '}
          <code>--launcher</code> if you want the old <code>BOOT-INF</code>,{' '}
          <code>META-INF</code> and <code>org</code> structure with the loader instead. Keep the{' '}
          <code>lib</code> directory next to the jar; the paths are relative.
        </p>
        <h3>Layers</h3>
        <p>
          A container image is a stack of layers, and a registry only transfers the layers that
          changed. If you copy a 54 MB jar into an image as one step, every small code change
          ships 54 MB again. Layers separate the parts by how often they change:
        </p>
        <pre>
          <code>{LAYERS_OUTPUT}</code>
        </pre>
        <p>
          That last block is the point of the exercise. Across a code change, the 54 MB{' '}
          <code>dependencies</code> layer stays the same, and only the 16 KB{' '}
          <code>application</code> layer has to be rebuilt and pushed. The first three layers are
          ordered so that the ones least likely to change come first. A cached layer is reused only
          if every layer before it is unchanged, so this order matters. Empty layers still exist as
          empty directories, which is why the Dockerfile&rsquo;s <code>COPY</code> lines do not
          fail.
        </p>
        <h3>Custom layers</h3>
        <p>
          If you have internal libraries that change more often than third-party ones, give them a
          layer of their own. Create <code>src/layers.xml</code> and point the plugin at it:
        </p>
        <pre>
          <code>{LAYERS_XML}</code>
        </pre>
        <pre>
          <code>{LAYERS_POM}</code>
        </pre>
        <pre>
          <code>{LAYERS_CUSTOM_OUTPUT}</code>
        </pre>
        <p>
          The <code>into</code> blocks are tried in order, so each one claims matching content and
          the last has no filter to catch the rest. Add a matching <code>COPY</code> line to your
          Dockerfile for any new layer, or its files will be missing from the image.
        </p>

        <h2>5. Building an image with a Dockerfile</h2>
        <p>
          This is the Dockerfile from the official documentation, with one addition:{' '}
          <code>USER 1001</code>, so that the process does not run as root. Without that line, a
          flaw in your application hands the attacker root inside the container.
        </p>
        <pre>
          <code>{DOCKERFILE}</code>
        </pre>
        <pre>
          <code>{DOCKER_COMMANDS}</code>
        </pre>
        <p>
          The Docker daemon was off while this page was written, so neither the build nor the
          image was run. The jar-side steps were run by hand, with the same commands and the same
          copy order, and the result worked:
        </p>
        <pre>
          <code>{LAYER_SIMULATION}</code>
        </pre>
        <h3>Details that matter</h3>
        <ul>
          <li>
            <strong>Keep the exec form of <code>ENTRYPOINT</code>,</strong> the one with square
            brackets. In shell form, a shell becomes the main process and may not pass{' '}
            <code>SIGTERM</code> on to Java, so graceful shutdown does not run and the container
            is killed when the timeout expires.
          </li>
          <li>
            <strong>A JRE is enough at runtime.</strong> Only the build needs a JDK, and the image
            above builds the jar outside Docker. If you build inside Docker instead, use a JDK
            image in an extra build stage.
          </li>
          <li>
            <strong>Use a <code>.dockerignore</code></strong> that excludes <code>.git</code> and
            everything in <code>target</code> except the jar, so the build context stays small and
            secrets stay out of it.
          </li>
          <li>
            <strong>Pin the base image and rebuild regularly.</strong> Security fixes in the JRE and
            operating system only reach you when you rebuild.
          </li>
          <li>
            <strong>User 1001 needs nothing special here,</strong> since the sample writes no files
            to its working directory. If your application writes files, make that path writable for
            that user or mount a volume. The port must stay above 1024 unless you grant the
            capability, and Boot&rsquo;s default of 8080 is fine.
          </li>
        </ul>
        <p>
          For Docker itself, see the site&rsquo;s{' '}
          <Link to="/docs/docker-introduction">Docker introduction</Link> and{' '}
          <Link to="/docs/docker-docs">Docker documentation guide</Link>.
        </p>

        <h2>6. Faster startup: AOT cache and CDS</h2>
        <p>
          Much of a JVM&rsquo;s startup time goes to finding, reading and linking classes, and it
          repeats that work on every start. The AOT cache, a JVM feature (JEP 483, available from
          Java 24), saves that work in a file. Your code does not change, and neither do Spring&rsquo;s
          runtime features, which is why it is the first thing to try.
        </p>
        <pre>
          <code>{AOT_COMMANDS}</code>
        </pre>
        <p>
          The flag <code>spring.context.exit=onRefresh</code> creates the beans, then exits before
          the web server starts or any scheduled work begins. In a Dockerfile, the training run goes
          after the <code>COPY</code> lines:
        </p>
        <pre>
          <code>{AOT_DOCKERFILE}</code>
        </pre>
        <p>
          The training run printed the output below, and the warnings about skipped classes such as{' '}
          <code>Log4J2LoggingSystem</code> are harmless: those classes stay out of the cache.
        </p>
        <pre>
          <code>{AOT_TRAINING_OUTPUT}</code>
        </pre>
        <h3>What it gains</h3>
        <p>
          Each option was started five times on the same sample, on an 8-core laptop that was also running other
          builds, and timed by the <code>Started BookstoreApplication in</code> log line. Treat the numbers as a
          comparison, not as absolute values, and measure your own application.
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>How it was started</th>
                <th>Median</th>
                <th>Range</th>
                <th>Extra file</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Uber jar</td>
                <td>3.28 s</td>
                <td>3.25 to 4.09 s</td>
                <td>None</td>
              </tr>
              <tr>
                <td>Extracted jar</td>
                <td>2.67 s</td>
                <td>2.53 to 3.65 s</td>
                <td>None</td>
              </tr>
              <tr>
                <td>Uber jar with Spring AOT (section 8)</td>
                <td>2.22 s</td>
                <td>2.19 to 2.42 s</td>
                <td>None</td>
              </tr>
              <tr>
                <td>Extracted jar with CDS</td>
                <td>1.27 s</td>
                <td>1.25 to 1.37 s</td>
                <td>91 MB</td>
              </tr>
              <tr>
                <td>Extracted jar with AOT cache</td>
                <td>0.79 s</td>
                <td>0.77 to 0.94 s</td>
                <td>115 MB</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          The AOT cache started this application about four times faster than the uber jar, with no change to its
          code. The cost is a larger image: the cache file was more than twice the size of the 54 MB jar.
        </p>
        <h3>Rules for the cache</h3>
        <p>When creating and using the cache, all of these must hold, or it is ignored or only partly used:</p>
        <ul>
          <li>The same JVM build must create it and use it. This is why the training run belongs in the same image.</li>
          <li>The classpath must be jars, with no directories or wildcards. <code>java -jar</code> on the extracted layout satisfies this.</li>
          <li>The classpath must be the same and in the same order. Extra entries are allowed at the end, but they are not cached.</li>
          <li>The timestamps of the jars must be preserved. A later step that touches or recopies them can invalidate the cache.</li>
        </ul>
        <p>
          To check that it is working, add <code>-Xlog:class+load:file=aot-cache.log</code>. Classes
          served from the cache are marked <code>source: shared objects file</code>, which here was 16,641 of
          17,446 lines:
        </p>
        <pre>
          <code>{AOT_CHECK_OUTPUT}</code>
        </pre>
        <p>
          A broken cache does not stop the application, which makes it easy to miss. The messages below scroll
          past at the top of the log, then the application starts at normal speed. So check the startup time after
          each change to your image.
        </p>
        <pre>
          <code>{AOT_MISMATCH_OUTPUT}</code>
        </pre>
        <h3>The training run and your database</h3>
        <p>
          The training run creates your beans, and with JPA that normally opens a database connection.
          A <code>docker build</code> usually has no database, so the build fails. Either make a
          database reachable during the build, or configure the application so that it does not connect
          early; the{' '}
          <Ext href="https://docs.spring.io/spring-framework/reference/integration/aot-cache.html">
            Spring Framework AOT cache guide
          </Ext>{' '}
          covers this. The sample uses in-memory H2, so it has no such problem.
        </p>
        <p>
          On Java 25, the cache can also store method profiles. The Framework guide notes that a cache
          made after a production-like workload gives more benefit than <code>onRefresh</code>, which
          only optimises startup. That is a more involved build step, so start with{' '}
          <code>onRefresh</code>.
        </p>
        <h3>CDS on older Java versions</h3>
        <p>
          Class Data Sharing is the predecessor of the AOT cache, and works the same way. Use it on
          Java 17 to 24. On Java 25, use the AOT cache.
        </p>
        <pre>
          <code>{CDS_COMMANDS}</code>
        </pre>

        <h2>7. Cloud Native Buildpacks</h2>
        <p>
          Buildpacks turn your application into an image with no Dockerfile. They detect that it is
          a Spring Boot application, add a JRE, use your layers, calculate memory settings at startup,
          and run as a non-root user. Choose them if you would rather not own a Dockerfile, and choose
          a Dockerfile if you need precise control of the image.
        </p>
        <pre>
          <code>{BUILDPACK_COMMANDS}</code>
        </pre>
        <p>
          The default image name is{' '}
          <code>{'docker.io/library/${project.artifactId}:${project.version}'}</code>, and the default
          builder is <code>paketobuildpacks/builder-noble-java-tiny:latest</code>. Configure both in
          the plugin, along with builder environment variables:
        </p>
        <pre>
          <code>{BUILDPACK_POM}</code>
        </pre>
        <pre>
          <code>{BUILDPACK_GRADLE}</code>
        </pre>
        <ul>
          <li><code>BP_JVM_VERSION</code> selects the Java version in the image.</li>
          <li><code>BP_JVM_AOTCACHE_ENABLED=true</code> does the training run and turns on the AOT cache. It requires Java 25 or later.</li>
          <li>The <code>BPE_</code> variables store runtime environment values in the image; here they append to <code>JAVA_TOOL_OPTIONS</code>.</li>
          <li>The <code>tiny</code> builder has no shell. A Kubernetes <code>preStop</code> hook that runs <code>sh</code> fails in those images, so use the <code>sleep</code> action shown in section 16.</li>
          <li>Registry credentials go under <code>docker.publishRegistry</code> in the plugin configuration. Pass them as properties rather than committing them.</li>
          <li>Buildpacks may normalise file timestamps for reproducibility, so your application should not rely on them at runtime. <code>spring.web.resources.cache.use-last-modified=false</code> covers static resources.</li>
        </ul>
        <p>
          These goals need a Docker daemon, so they were not run for this page. The commands and options
          come from the official plugin documentation.
        </p>

        <h2>8. Spring AOT on the JVM</h2>
        <p>
          Spring AOT is a different thing from the JVM&rsquo;s AOT cache, despite the name. It is a{' '}
          <em>build-time</em> step that runs your configuration once and generates Java source that
          recreates your beans, so that less has to be worked out at startup. Native images require it,
          and it can also run on an ordinary JVM. The two can be combined.
        </p>
        <pre>
          <code>{SPRING_AOT_COMMANDS}</code>
        </pre>
        <p>
          On Gradle, apply the <code>org.springframework.boot.aot</code> plugin. Run the result with{' '}
          <code>-Dspring.aot.enabled=true</code>; without that flag, the generated code is ignored.
        </p>
        <h3>The price: beans are decided at build time</h3>
        <p>
          The classpath and the set of beans are fixed when you build. So <code>@Profile</code> and
          profile-specific configuration have limits, and properties that decide whether a bean exists
          no longer work at runtime. This covers <code>@ConditionalOnProperty</code> and most{' '}
          <code>.enabled</code> properties. Real runs of the AOT-processed sample show both sides:
        </p>
        <ul>
          <li>
            <code>--spring.profiles.active=prod</code> still loaded{' '}
            <code>application-prod.properties</code>: <code>/settings</code> returned a{' '}
            <code>pageSize</code> of 50. Profiles that only change values keep working.
          </li>
          <li>
            <code>--management.endpoint.health.probes.enabled=false</code> changed nothing:{' '}
            <code>/actuator/health/liveness</code> still returned 200, because that decision had been
            frozen into the generated code. The same flag on the ordinary jar returned 404.
          </li>
        </ul>
        <p>
          That silent behaviour is the real risk, since nothing in the sample&rsquo;s run reported that the flag
          had been ignored. Before adopting AOT, list the conditional properties you change between environments,
          and move those choices to build time. On this sample, Spring AOT also gained far less than the AOT cache
          (section 6), so try the cache first.
        </p>

        <h2>9. GraalVM native images</h2>
        <p>
          A native image compiles your application and the parts of the JVM it needs into a single
          platform-specific executable, with no JVM to install. It starts much faster and uses less
          memory. In exchange, builds are slow and memory-hungry, and some dynamic Java behaviour stops
          working. It suits scale-to-zero services, functions and command-line tools.
        </p>
        <p>
          GraalVM was not installed on the machine used for this page, so nothing in this section was
          run. The commands come from the official documentation.
        </p>
        <h3>Requirements</h3>
        <ul>
          <li>GraalVM 25 or later, such as Liberica NIK, for a local build. On Windows, also the Visual Studio Build Tools and the Windows SDK, run from the x64 Native Tools Command Prompt.</li>
          <li>Docker instead of GraalVM if you build through buildpacks, which need a project compiled with at least JDK 25.</li>
          <li>The <code>native-maven-plugin</code> below, or the <code>org.graalvm.buildtools.native</code> Gradle plugin. <code>spring-boot-starter-parent</code> supplies the <code>native</code> and <code>nativeTest</code> profiles.</li>
        </ul>
        <pre>
          <code>{NATIVE_PLUGIN}</code>
        </pre>
        <pre>
          <code>{NATIVE_COMMANDS}</code>
        </pre>
        <p>
          The compiler works from your main method and removes anything it cannot reach, so a
          native-image build takes far longer than a normal one. On Gradle, do not disable the plain{' '}
          <code>jar</code> task when you build native images.
        </p>
        <h3>The closed world</h3>
        <p>
          Everything must be known at build time. All of section 8&rsquo;s limits apply, and GraalVM adds
          its own:
        </p>
        <ul>
          <li>Code that cannot be reached from the main method is removed.</li>
          <li>Reflection, resources, serialization and dynamic proxies must be declared. Spring infers most of this, but cannot see what a library does dynamically.</li>
          <li>The classpath cannot change. There is no loading of extra jars or plugins at runtime.</li>
          <li>There is no lazy class loading: everything shipped in the executable is loaded in memory at startup.</li>
          <li>Nested <code>@ConfigurationProperties</code> types that are not inner classes need <code>@NestedConfigurationProperty</code>, or they silently do not bind.</li>
        </ul>
        <h3>Hints for what Spring cannot infer</h3>
        <p>
          Failures usually appear at runtime as a missing class or resource. Declare the missing piece with{' '}
          <code>RuntimeHintsRegistrar</code>. This class compiles and passes through AOT processing, but the
          result was not run as a native image:
        </p>
        <pre>
          <code>{NATIVE_HINTS}</code>
        </pre>
        <p>
          For classes you serialize to JSON through <code>RestClient</code> or <code>WebClient</code>,{' '}
          <code>@RegisterReflectionForBinding</code> on a bean is shorter. Controller parameters and return
          types are covered automatically. To find what is missing, run on a JVM with the GraalVM tracing
          agent attached, and always run your test suite natively, because a green JVM build says little about
          native behaviour. See the reference for the{' '}
          <Ext href={`${DOCS}/reference/packaging/native-image/advanced-topics.html`}>tracing agent and known limitations</Ext>.
        </p>

        <h2>10. CRaC: checkpoint and restore</h2>
        <p>
          Coordinated Restore at Checkpoint saves a running JVM to disk and restores it later, including its
          warmed-up, JIT-compiled state. The restored process is immediately at full speed, which neither the
          AOT cache nor a fresh start can offer. It needs Linux, a CRaC-enabled JDK such as Liberica or Azul
          Zulu builds with CRaC, and the <code>org.crac:crac</code> library at version 1.4.0 or later. It was
          not run for this page, since the machine runs macOS.
        </p>
        <pre>
          <code>{CRAC_COMMANDS}</code>
        </pre>
        <p>The risks are concrete, so weigh them before you adopt it:</p>
        <ul>
          <li>
            <strong>Secrets end up in the checkpoint.</strong> The files hold the JVM&rsquo;s memory, including
            any password or environment value it has seen. If you ship them in an image, assume those values
            ship too.
          </li>
          <li>
            <strong>Open resources need managing.</strong> Sockets and files must close before the checkpoint and
            reopen after. Spring handles its own beans through <code>Lifecycle</code>; other code needs an{' '}
            <code>org.crac.Resource</code>.
          </li>
          <li>
            <strong>Fixed-rate schedules catch up.</strong> A <code>@Scheduled(fixedRate = 5000)</code> task runs
            all its missed executions on restore. Use <code>fixedDelay</code> or a cron expression.
          </li>
          <li>
            <strong>Restore needs a similar machine,</strong> with a similar operating system and CPU architecture.
          </li>
        </ul>
        <p>
          <code>-Dspring.context.exit=onRefresh</code> needs no CRaC, so you can use it on any machine to check
          whether your beans connect to remote services too early. It is the same flag the AOT training run uses.
        </p>

        <h2>11. Maven and Gradle plugin options</h2>
        <h3>Maven goals and Gradle tasks</h3>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Purpose</th>
                <th>Maven</th>
                <th>Gradle</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Build the executable jar</td>
                <td><code>package</code>, which runs <code>spring-boot:repackage</code></td>
                <td><code>bootJar</code></td>
              </tr>
              <tr>
                <td>Build the executable war</td>
                <td><code>package</code> with <code>war</code> packaging</td>
                <td><code>bootWar</code></td>
              </tr>
              <tr>
                <td>Run from source</td>
                <td><code>spring-boot:run</code></td>
                <td><code>bootRun</code></td>
              </tr>
              <tr>
                <td>Build an image</td>
                <td><code>spring-boot:build-image</code></td>
                <td><code>bootBuildImage</code></td>
              </tr>
              <tr>
                <td>Generate build info</td>
                <td><code>spring-boot:build-info</code></td>
                <td><code>bootBuildInfo</code></td>
              </tr>
              <tr>
                <td>Run AOT processing</td>
                <td><code>spring-boot:process-aot</code></td>
                <td><code>processAot</code></td>
              </tr>
            </tbody>
          </table>
        </div>
        <h3>Repackage options</h3>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Option</th>
                <th>What it does</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>classifier</code></td>
                <td>Keeps the original jar as the main artifact and adds the executable one beside it</td>
              </tr>
              <tr>
                <td><code>excludes</code>, <code>includes</code>, <code>excludeGroupIds</code></td>
                <td>Leave chosen dependencies out of the jar, or keep only chosen ones</td>
              </tr>
              <tr>
                <td><code>mainClass</code></td>
                <td>Sets the class to start, when detection finds several or none</td>
              </tr>
              <tr>
                <td><code>layout</code></td>
                <td><code>JAR</code>, <code>WAR</code>, <code>ZIP</code> (also called <code>DIR</code>; uses <code>PropertiesLauncher</code>) or <code>NONE</code> (bundles everything, with no loader)</td>
              </tr>
              <tr>
                <td><code>layers</code></td>
                <td>Turns the layer index off, or supplies a custom configuration</td>
              </tr>
              <tr>
                <td><code>includeTools</code></td>
                <td>Whether to add <code>spring-boot-jarmode-tools</code></td>
              </tr>
              <tr>
                <td><code>requiresUnpack</code></td>
                <td>Lists libraries that must be unpacked at runtime because they cannot read nested jars</td>
              </tr>
              <tr>
                <td><code>excludeDevtools</code>, <code>excludeDockerCompose</code></td>
                <td>Both default to true; those modules stay out of the jar</td>
              </tr>
              <tr>
                <td><code>includeSystemScope</code>, <code>includeOptional</code></td>
                <td>Include dependencies with system scope, or optional dependencies; <code>includeOptional</code> defaults to false</td>
              </tr>
              <tr>
                <td><code>outputTimestamp</code></td>
                <td>Fixes entry timestamps; defaults to <code>{'${project.build.outputTimestamp}'}</code></td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          This example sets a classifier, excludes a dependency and generates build info with a real timestamp.
          With <code>spring-boot-starter-parent</code>, the <code>repackage</code> execution already exists, so
          you only add its configuration through the same ID.
        </p>
        <pre>
          <code>{CLASSIFIER_POM}</code>
        </pre>
        <pre>
          <code>{CLASSIFIER_OUTPUT}</code>
        </pre>
        <p>
          Use a classifier when another module depends on this one, since the 11 KB plain jar is the one it can
          load. <code>build-info</code> writes to <code>META-INF/build-info.properties</code>, and the{' '}
          <Link to="/docs/spring-boot-production">info endpoint</Link> reads it. Every entry in{' '}
          <code>additionalProperties</code> gets a <code>build.</code> prefix. The <code>time</code> parameter
          defaults to <code>project.build.outputTimestamp</code>, and <code>off</code> removes the value.
        </p>
        <h3>Turning off layers and tools</h3>
        <pre>
          <code>{LAYERS_OFF_POM}</code>
        </pre>
        <pre>
          <code>{LAYERS_OFF_OUTPUT}</code>
        </pre>
        <p>
          The error shows the cost: without the tools jar, you cannot extract. Keep the defaults unless size
          really matters.
        </p>
        <h3>Adding jars at runtime with PropertiesLauncher</h3>
        <p>
          <code>JarLauncher</code> reads only fixed locations. The <code>ZIP</code> layout uses{' '}
          <code>PropertiesLauncher</code>, which also reads the directories in <code>loader.path</code>. Use it
          when a jar, such as a JDBC driver, must be supplied at deployment.
        </p>
        <pre>
          <code>{ZIP_LAYOUT_POM}</code>
        </pre>
        <pre>
          <code>{ZIP_LAYOUT_OUTPUT}</code>
        </pre>
        <p>
          One trap: <code>loader.path</code> comes first on the classpath. When our <code>ext</code> directory
          held a file named <code>application.properties</code>, it hid the one packaged in the jar, so the
          application lost its packaged settings and failed with{' '}
          <code>API version specified, but no ApiVersionStrategy configured</code>. Use a different file name, or
          load outside files with <code>spring.config.import</code>.
        </p>
        <h3>Gradle equivalents</h3>
        <pre>
          <code>{GRADLE_OPTIONS}</code>
        </pre>
        <p>
          The Gradle plugin was not run for this page; those snippets come from its documentation. Note one
          difference from Maven: Gradle&rsquo;s <code>bootJar</code> leaves a <code>-plain</code> jar beside the
          executable one, unless you change it as shown.
        </p>

        <h2>12. Reproducible builds</h2>
        <p>
          A build is reproducible when the same source produces byte-identical output. That lets you verify what
          you shipped and avoids pushing a new layer when nothing changed. The main obstacle is timestamps inside
          the archive, and <code>project.build.outputTimestamp</code> fixes them.
        </p>
        <p>
          The super POM of Maven 3.10.0, the version in the wrapper that Spring Initializr generated for the
          sample, sets that property to <code>1980-02-01T00:00:00Z</code>. That is why the listing in section 2 has
          that date, and two clean builds gave the same hash:
        </p>
        <pre>
          <code>{REPRODUCIBLE_OUTPUT}</code>
        </pre>
        <p>To use a date of your own, such as the release date, or if your Maven version does not set it, define it yourself:</p>
        <pre>
          <code>{REPRODUCIBLE_POM}</code>
        </pre>
        <p>
          With that property, entries in the jar were dated <code>11-04-2026 00:00</code>. Two side effects: build
          info uses the same value, so the <code>info</code> endpoint reports that date as the build time, and
          setting <code>time</code> to <code>{'${maven.build.timestamp}'}</code>, as section 11 does, gives a real
          time but makes the jar differ on every build. Choose one. The git commit in <code>info</code> usually
          identifies a build better than the time does.
        </p>

        <h2>13. Traditional WAR deployment</h2>
        <p>
          Deploy to an external servlet container only if something requires it. You give up control of the server
          version and settings, and Spring WebFlux cannot be deployed this way at all. The container must support
          Servlet 6.1, such as Tomcat 11.
        </p>
        <p>First, add a <code>SpringBootServletInitializer</code>, which lets the container start your application:</p>
        <pre>
          <code>{WAR_INITIALIZER}</code>
        </pre>
        <p>
          Then change the packaging, and mark the embedded server as provided so that it does not clash with the
          container. With <code>spring-boot-starter-parent</code>, nothing else is needed in Maven. In Gradle, use{' '}
          <code>providedRuntime</code> rather than <code>compileOnly</code>, because <code>compileOnly</code>{' '}
          dependencies are missing from the test classpath.
        </p>
        <pre>
          <code>{WAR_POM}</code>
        </pre>
        <pre>
          <code>{WAR_GRADLE}</code>
        </pre>
        <pre>
          <code>{WAR_LISTING}</code>
        </pre>
        <p>
          Provided jars go in <code>WEB-INF/lib-provided</code>. A servlet container ignores that folder, while{' '}
          <code>WarLauncher</code> reads it, so the result is both deployable and executable. We deployed it to a real
          Tomcat, and both modes worked:
        </p>
        <pre>
          <code>{WAR_TOMCAT_OUTPUT}</code>
        </pre>
        <p>
          The file name became the context path, <code>/bookstore</code>. The port comes from Tomcat, because{' '}
          <code>server.*</code> properties configure the embedded server, which is not used here.
        </p>
        <h3>Which Tomcat starter to mark as provided</h3>
        <p>
          The sources disagree, and for Maven it matters. The how-to guide marks{' '}
          <code>spring-boot-starter-tomcat</code> as provided, while the 4.0 migration guide says to switch to{' '}
          <code>spring-boot-starter-tomcat-runtime</code>. We tried the second on this Actuator-based sample with Maven.
          It built, and it ran with <code>java -jar</code>, but deploying it to Tomcat failed:
        </p>
        <pre>
          <code>{WAR_FAILURE_OUTPUT}</code>
        </pre>
        <p>
          <code>spring-boot-tomcat</code> stayed in the war through <code>spring-boot-starter-webmvc</code>, and its
          metrics class needs <code>WebServer</code> from a jar that had moved to <code>lib-provided</code>. Adding{' '}
          <code>spring-boot-web-server</code> as a normal dependency also fixed the deployment. For Maven, use{' '}
          <code>spring-boot-starter-tomcat</code> as shown, and always test a war on the real container, since{' '}
          <code>java -jar</code> did not reveal this failure. The Gradle line above comes from the Gradle plugin
          documentation and was not run.
        </p>

        <h2>14. Running as a service</h2>
        <p>
          On a Linux server without containers, let systemd start the application at boot, restart it when it fails
          and collect its logs. This unit is based on the official example, with an environment file and a restart
          policy added. It was not run, since the machine used for this page has no systemd.
        </p>
        <pre>
          <code>{SYSTEMD_UNIT}</code>
        </pre>
        <pre>
          <code>{SYSTEMD_COMMANDS}</code>
        </pre>
        <ul>
          <li>
            <strong><code>SuccessExitStatus=143</code></strong> matters. Java exits with 143 after{' '}
            <code>SIGTERM</code>, as the sample did in a real run, and without this line systemd records a normal
            stop as a failure.
          </li>
          <li>
            <strong>Run as a dedicated user</strong> with no login shell, and keep the secrets file readable only by
            that user.
          </li>
          <li>
            <strong>Fully executable jars are gone.</strong> Spring Boot 4.0 removed embedded launch scripts, so older
            guides that symlink the jar into <code>/etc/init.d</code> or set <code>executable</code> on the plugin no
            longer apply. The migration guide points to alternatives such as Gradle&rsquo;s application plugin.
          </li>
          <li>
            <strong>On Windows,</strong> use{' '}
            <Ext href="https://github.com/winsw/winsw">winsw</Ext> to run the jar as a service.
          </li>
        </ul>

        <h2>15. Graceful shutdown</h2>
        <p>
          In Spring Boot 4.1 graceful shutdown is on by default: <code>server.shutdown</code> defaults to{' '}
          <code>graceful</code>. On <code>SIGTERM</code>, the server stops accepting new requests, waits for active ones,
          then closes the application context.
        </p>
        <pre>
          <code>{GRACEFUL_OUTPUT}</code>
        </pre>
        <p>
          <code>spring.lifecycle.timeout-per-shutdown-phase</code> limits the wait, with a default of 30 seconds. Set{' '}
          <code>server.shutdown=immediate</code> to turn it off. Graceful shutdown only protects requests that have
          already arrived, so it must be paired with the platform&rsquo;s own routing changes. The next section covers that
          for Kubernetes.
        </p>

        <h2>16. Kubernetes essentials</h2>
        <p>
          Spring Boot detects Kubernetes from its <code>*_SERVICE_HOST</code> and <code>*_SERVICE_PORT</code> environment
          variables, and <code>spring.main.cloud-platform</code> overrides the detection. This manifest brings together the
          settings explained below. No cluster was available, so it has not been applied; <code>kubectl</code> parsed it
          into typed objects with no server.
        </p>
        <pre>
          <code>{K8S_MANIFEST}</code>
        </pre>
        <h3>Probes</h3>
        <p>
          The liveness and readiness groups are on by default, and{' '}
          <Link to="/docs/spring-boot-production">Production</Link> explains what they mean, along with the rule that
          liveness must not depend on external systems. Readiness returns <code>OUT_OF_SERVICE</code> until startup tasks
          finish, so the instance gets no traffic before then. The <code>startupProbe</code> here allows 150 seconds (5 x 30)
          before liveness applies.
        </p>
        <h3>Stopping without dropped requests</h3>
        <p>
          When Kubernetes deletes a pod, removing it from load balancers and sending <code>SIGTERM</code> happen at the same
          time, so for a moment traffic can still arrive at a process that has stopped accepting it. A short{' '}
          <code>preStop</code> sleep closes that gap:
        </p>
        <ol>
          <li>The pod is marked for deletion, and routing updates begin.</li>
          <li>The <code>preStop</code> sleep runs for 10 seconds while requests still come in and are served.</li>
          <li><code>SIGTERM</code> arrives and graceful shutdown begins, taking up to 30 seconds.</li>
          <li>The process exits. If <code>terminationGracePeriodSeconds</code> runs out first, it gets <code>SIGKILL</code>.</li>
        </ol>
        <p>
          The grace period counts from the start, including the sleep, and its default is 30 seconds. So with 10 + 30 seconds
          of possible work it must be larger, hence 60 here. The <code>sleep</code> action needs Kubernetes 1.32 or later. On older
          clusters, use an <code>exec</code> hook running <code>sh -c &quot;sleep 10&quot;</code>, which needs a shell in the image.
        </p>
        <h3>Memory and CPU</h3>
        <p>
          The JVM reads the container&rsquo;s limits, but by default it gives the heap only a quarter of the memory limit.
          These runs show the effect of the setting, at 256 MiB and 768 MiB out of 1 GiB:
        </p>
        <pre>
          <code>{HEAP_OUTPUT}</code>
        </pre>
        <p>
          Set <code>MaxRAMPercentage</code> so the heap takes most of the limit, and leave room, because the JVM also needs
          memory outside the heap for metaspace, thread stacks, the JIT compiler and direct buffers. If the total passes the
          limit, the kernel kills the container with exit code 137 and no Java error at all.
        </p>
        <ul>
          <li>Start at <code>-XX:MaxRAMPercentage=75.0</code>, and lower it if pods are <code>OOMKilled</code> while heap metrics look healthy.</li>
          <li>Set the memory request equal to the limit, so the pod is not squeezed when the node is under pressure.</li>
          <li>
            Be careful with low CPU limits. The JVM sizes its thread pools from the count it sees, and at one processor it even
            switches garbage collector:
          </li>
        </ul>
        <pre>
          <code>{GC_OUTPUT}</code>
        </pre>
        <p>
          A CPU limit also throttles the startup work that the JVM does in bursts. Many teams set a CPU request and no limit, as
          above, so that startup is not slowed. Whatever you choose, test with the real values.
        </p>
        <h3>Configuration and scaling</h3>
        <ul>
          <li>
            Boot&rsquo;s relaxed binding maps <code>SPRING_DATASOURCE_URL</code> to <code>spring.datasource.url</code>, so
            environment variables from a ConfigMap or Secret need no code. For secrets, a mounted file with{' '}
            <code>{'spring.config.import=optional:configtree:/run/secrets/'}</code> is better, because environment variables can
            leak into logs and crash dumps. See{' '}
            <Link to="/docs/spring-boot-configuration">Configuration and Profiles</Link>.
          </li>
          <li>
            Log to stdout and let the platform collect it. Do not set <code>logging.file.name</code>.
          </li>
          <li>
            A separate management port keeps Actuator off the public Service. If you use one, the probes run on different web
            infrastructure from the application;{' '}
            <Link to="/docs/spring-boot-production">Production</Link> shows how to serve them from the main port.
          </li>
          <li>
            On a cloud platform, Boot turns on forwarded-header handling automatically, on the assumption that instances can only
            be reached from a trusted network. If that is not true, set <code>server.forward-headers-strategy=none</code>.
          </li>
        </ul>

        <h2>17. Cloud platforms</h2>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Platform</th>
                <th>How the application runs</th>
                <th>What to know</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Cloud Foundry</td>
                <td><code>cf push</code> with the jar; the Java buildpack adds the runtime</td>
                <td>Extracts archives before running. Reaches applications on port 8080 by default, so a separate management port needs its own route</td>
              </tr>
              <tr>
                <td>Heroku</td>
                <td>A <code>Procfile</code>, deployed with <code>git push</code></td>
                <td>Assigns the port in <code>$PORT</code>; you must pass it to the application</td>
              </tr>
              <tr>
                <td>AWS ECS</td>
                <td>A container image, on EC2 or Fargate</td>
                <td>Boot detects it through <code>AWS_EXECUTION_ENV</code></td>
              </tr>
              <tr>
                <td>AWS Elastic Beanstalk</td>
                <td>A jar on the Java SE platform, or a war on the Tomcat platform</td>
                <td>Prefer the jar</td>
              </tr>
              <tr>
                <td>OpenShift</td>
                <td>An image, or the S2I builder</td>
                <td>Runs containers under an arbitrary user ID, so do not depend on a specific one</td>
              </tr>
              <tr>
                <td>Azure, Google Cloud</td>
                <td>A container image on their container or Kubernetes services, or their Java application services</td>
                <td>Follow each provider&rsquo;s own Spring Boot guide</td>
              </tr>
            </tbody>
          </table>
        </div>
        <pre>
          <code>{CF_PUSH}</code>
        </pre>
        <pre>
          <code>{HEROKU_PROCFILE}</code>
        </pre>
        <p>
          No cloud account was available, so these were not run. The Heroku line comes from the official guide. Whichever
          platform you use, the rule stays the same: bind to the port it gives you, log to stdout, handle{' '}
          <code>SIGTERM</code> and take configuration from the environment.
        </p>

        <h2>18. A CI pipeline</h2>
        <p>
          This GitHub Actions workflow tests every push and pull request. On <code>main</code>, it also builds the image and
          pushes it, tagged with the commit SHA. The action versions were the latest major versions in November 2026.
          The workflow was checked for valid YAML but has not been run.
        </p>
        <pre>
          <code>{CI_WORKFLOW}</code>
        </pre>
        <ul>
          <li><strong>Tag images with the commit SHA,</strong> not <code>latest</code>, so that you can tell what is running and roll back to an exact version.</li>
          <li><strong>Build once and promote.</strong> Deploy the same image to staging and production, and do not rebuild for each.</li>
          <li><strong>Run <code>verify</code> before building the image,</strong> so that a failing test stops the pipeline. The Dockerfile copies the jar that those tests ran against.</li>
          <li>
            <strong>Prefer buildpacks?</strong> Replace the three Docker steps with{' '}
            <code>./mvnw spring-boot:build-image -Dspring-boot.build-image.publish=true</code>, passing the image name and
            registry credentials as shown in section 7.
          </li>
          <li><strong>Scan what you ship.</strong> Add a vulnerability scan of the image, and publish an SBOM; <Link to="/docs/spring-boot-production">Production</Link> shows how to generate one.</li>
        </ul>

        <h2>19. Troubleshooting</h2>
        <ul>
          <li>
            <strong><code>no main manifest attribute, in bookstore-0.0.1-SNAPSHOT.jar.original</code>:</strong> this jar was not
            repackaged, so it has no launcher. Run the repackaged one, and check that <code>spring-boot-maven-plugin</code> is
            declared. Without the parent POM, add the <code>repackage</code> execution yourself.
          </li>
          <li>
            <strong><code>{"Error: Unsupported jarmode 'tools'"}</code>:</strong> the jar was built without the tools jar. Remove{' '}
            <code>{'<includeTools>false</includeTools>'}</code> and rebuild.
          </li>
          <li>
            <strong>
              <code>Web server failed to start. Port 8080 was already in use.</code>:
            </strong>{' '}
            another process holds the port. Stop it, or set <code>server.port</code>.
          </li>
          <li>
            <strong>Exit code 137 with no error in the log:</strong> the kernel killed the process for passing its memory limit.
            Check the container&rsquo;s <code>OOMKilled</code> status, and lower <code>MaxRAMPercentage</code> or raise the limit.
          </li>
          <li>
            <strong>Exit code 143:</strong> a normal stop after <code>SIGTERM</code>, not a crash. Tell your supervisor to treat
            it as success.
          </li>
          <li>
            <strong>Requests fail for a moment during every deployment:</strong> traffic is reaching pods that are shutting down.
            Add the <code>preStop</code> sleep and check <code>terminationGracePeriodSeconds</code>.
          </li>
          <li>
            <strong>The container takes the full timeout to stop:</strong> <code>SIGTERM</code> is not reaching Java. Use the exec
            form of <code>ENTRYPOINT</code>.
          </li>
          <li>
            <strong>Pods restart in a loop during startup:</strong> liveness fails before the application is up. Add a{' '}
            <code>startupProbe</code>, or raise its <code>failureThreshold</code>.
          </li>
          <li>
            <strong><code>[error  ][aot] shared class paths mismatch</code>, or no gain in startup:</strong> you may be running
            the uber jar, or the JVM or classpath may differ from the training run. Run from the extracted form, and check with{' '}
            <code>-Xlog:class+load:file=aot-cache.log</code>.
          </li>
          <li>
            <strong><code>java.lang.ClassNotFoundException: org.springframework.boot.web.server.WebServer</code> when deploying a war:</strong>{' '}
            the jar is in <code>WEB-INF/lib-provided</code>. Mark <code>spring-boot-starter-tomcat</code> as provided, as section 13
            shows.
          </li>
          <li>
            <strong><code>API version specified, but no ApiVersionStrategy configured</code> with <code>loader.path</code>:</strong>{' '}
            in our run, an <code>application.properties</code> in that directory hid the packaged one. Rename it.
          </li>
          <li>
            <strong>The training run fails during <code>docker build</code>:</strong> a bean connected to a service that is not
            there. Reproduce it with <code>-Dspring.context.exit=onRefresh</code>, then configure the application not to connect
            early.
          </li>
          <li>
            <strong>A property has no effect with AOT:</strong> it decides whether a bean exists, and that was fixed at build time.
            Set it during the build instead.
          </li>
          <li>
            <strong>A class or resource is missing only in the native image:</strong> GraalVM could not see it. Add a hint, or use
            the tracing agent to find what is needed.
          </li>
          <li>
            <strong>Build time in <code>info</code> is 1980:</strong> Maven 3.10&rsquo;s fixed timestamp; see section 12.
          </li>
          <li>
            <strong>Every image push is the full size:</strong> you are copying the uber jar as one step. Use the layered Dockerfile.
          </li>
        </ul>

        <h2>Checklist</h2>
        <ul>
          <li>The same artifact goes through every environment, and configuration comes from outside it.</li>
          <li>Images use the layered Dockerfile, the exec form of <code>ENTRYPOINT</code> and a non-root user.</li>
          <li>Images are tagged with a version or commit SHA, and rebuilt regularly for security fixes.</li>
          <li>On Java 25, the AOT cache has been tried, and its effect measured.</li>
          <li>Native and Spring AOT were adopted only after checking what their build-time limits break.</li>
          <li><code>MaxRAMPercentage</code> is set, and the memory limit was tested under real load.</li>
          <li>Kubernetes uses all three probes, a <code>preStop</code> sleep and a sufficient grace period.</li>
          <li>Liveness depends on no external system.</li>
          <li>Logs go to stdout, and secrets are not in the image.</li>
          <li>CI runs the tests before building the image, and deployments can roll back to an exact version.</li>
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
          Spring Boot វេចខ្ចប់ application ជា executable jar តែមួយ ដែលផ្ទុកកូដរបស់អ្នក គ្រប់ library
          និង web server។ នៅកន្លែងណាដែលមាន Java runtime <code>java -jar</code> អាចដំណើរការវាបាន។
          ទំព័រនេះបើកមើល jar នោះ បន្ទាប់មករៀបរាប់អ្វីដែលអ្នកអាចបន្ថែមលើវា៖ container images,
          ការចាប់ផ្តើមលឿនជាងមុនជាមួយ AOT cache, native executables, ឯកសារ WAR, ការដំណើរការក្រោម
          systemd និង Kubernetes ព្រមទាំង CI pipeline។ Commands និងលទ្ធផលបានមកពីការដំណើរការពិតនៃ sample
          bookstore លើ Spring Boot 4.1.2 និង Java 25 លើកលែងតែផ្នែកណាដែលនិយាយថាវាត្រូវការ Docker, Linux,
          GraalVM ឬ cluster ហើយដូច្នេះមិនបានដំណើរការ។
        </p>

        <div className="doc__note">
          Build artifact តែមួយ ហើយកំណត់វាពេល deploy។ Jar ដែលបានឆ្លងកាត់តេស្តរបស់អ្នក
          គួរតែជា jar ដែលទៅដល់ production ដោយភាពខុសគ្នារវាង environments ផ្តល់ដោយអថេរ environment
          និងឯកសារដែល mount (មើល{' '}
          <Link to="/docs/spring-boot-configuration">ការកំណត់រចនាសម្ព័ន្ធ និង Profiles</Link>)។
          អ្វីៗទាំងអស់ខាងក្រោមផ្លាស់ប្តូររបៀបរុំ ឬចាប់ផ្តើម artifact នោះ មិនមែនអ្វីដែលវាធ្វើទេ។
        </div>

        <h2>1. ការជ្រើសទម្រង់</h2>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>ជម្រើស</th>
                <th>ប្រើវាពេល</th>
                <th>ថ្លៃដើម</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Executable jar</td>
                <td>អ្នកដំណើរការលើ VM ឬក្រោម systemd ឬអ្នកទើបចាប់ផ្តើម</td>
                <td>ការ load classes យឺតជាង extracted jar បន្តិច</td>
              </tr>
              <tr>
                <td>Extracted jar</td>
                <td>អ្នកចង់បាន layout ដែលមានប្រសិទ្ធភាព ដោយគ្មាន containers</td>
                <td>ត្រូវ deploy ជាថត មិនមែនឯកសារតែមួយ</td>
              </tr>
              <tr>
                <td>Dockerfile ជាមួយ layers</td>
                <td>អ្នកចង់គ្រប់គ្រង image ទាំងស្រុង; ជម្រើសលំនាំដើមសម្រាប់ containers</td>
                <td>អ្នកថែទាំ Dockerfile និងការ update base image</td>
              </tr>
              <tr>
                <td>Buildpacks</td>
                <td>អ្នកចង់បាន image ល្អដោយគ្មាន Dockerfile</td>
                <td>គ្រប់គ្រងបានតិចជាង; ត្រូវការ Docker daemon កំឡុងពេល build</td>
              </tr>
              <tr>
                <td>AOT cache</td>
                <td>អ្នកប្រើ Java 25 ហើយចង់ចាប់ផ្តើមលឿនជាងមុន ដោយគ្មានដែនកំណត់លើកូដ</td>
                <td>Training run ពេល build; JVM និង classpath ដូចគ្នាពេលដំណើរការ</td>
              </tr>
              <tr>
                <td>Native image</td>
                <td>ការចាប់ផ្តើម និង memory សំខាន់បំផុត៖ scale to zero, functions</td>
                <td>Build យឺត ដែនកំណត់ closed-world ការងារភាពឆបគ្នារបស់ libraries</td>
              </tr>
              <tr>
                <td>CRaC</td>
                <td>អ្នកត្រូវការ JVM ដែលកម្តៅរួចភ្លាមៗ នៅលើ Linux ហើយអាចគ្រប់គ្រងហានិភ័យបាន</td>
                <td>JDK ពិសេស ការងារ lifecycle secrets ត្រូវបានរក្សាទុកក្នុង checkpoint</td>
              </tr>
              <tr>
                <td>WAR</td>
                <td>អង្គភាពរបស់អ្នកតម្រូវឱ្យ deploy ទៅ servlet container ដែលមានស្រាប់</td>
                <td>គ្រប់គ្រង server បានតិចជាង; ការរៀបចំ build បន្ថែម</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          បើអ្នកគ្មានកម្រិតកំណត់ពិសេសទេ សូមប្រើ Dockerfile ដែលមាន layers លើ Java 25 ហើយបន្ថែម AOT cache។
          ពិចារណា native image តែបន្ទាប់ពីបានវាស់ហើយឃើញថា JVM មិនបំពេញគោលដៅចាប់ផ្តើម ឬ memory របស់អ្នកប៉ុណ្ណោះ។
        </p>

        <h2>2. Executable jar</h2>
        <pre>
          <code>{BUILD_COMMANDS}</code>
        </pre>
        <p>
          Maven build បង្កើត jar ធម្មតាជាមុនសិន បន្ទាប់មក goal <code>repackage</code> របស់{' '}
          <code>spring-boot-maven-plugin</code> សរសេរវាឡើងវិញ ហើយរក្សាច្បាប់ដើមជា{' '}
          <code>.jar.original</code>។ សម្រាប់ sample ច្បាប់ដើមមានទំហំ 11 KB ហើយ executable jar មាន 54 MB។
          ភាពខុសគ្នានេះគឺជាអ្វីដែលអ្នកកំពុងមើលនៅទីនេះ៖
        </p>
        <pre>
          <code>{JAR_LISTING}</code>
        </pre>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>ទីតាំង</th>
                <th>ខ្លឹមសារ</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>org/springframework/boot/loader/</code></td>
                <td>Loader៖ 99 classes ក្នុង jar នេះ រួមទាំង launcher</td>
              </tr>
              <tr>
                <td><code>BOOT-INF/classes/</code></td>
                <td>Classes ដែលបាន compile និង resources របស់អ្នក</td>
              </tr>
              <tr>
                <td><code>BOOT-INF/lib/</code></td>
                <td>គ្រប់ dependency ជា nested jar ពេញលេញ៖ 81 នៅទីនេះ</td>
              </tr>
              <tr>
                <td><code>BOOT-INF/classpath.idx</code></td>
                <td>លំដាប់ដែល jars ទាំងនោះចូលទៅក្នុង classpath</td>
              </tr>
              <tr>
                <td><code>BOOT-INF/layers.idx</code></td>
                <td>ឯកសារណាជារបស់ image layer ណា (ផ្នែកទី 4)</td>
              </tr>
              <tr>
                <td><code>META-INF/MANIFEST.MF</code></td>
                <td>ប្រាប់ Java ថាត្រូវដំណើរការអ្វី</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          <code>spring-boot-devtools</code> មាននៅក្នុង POM របស់ sample ប៉ុន្តែមិនមាននៅក្នុងបញ្ជីនេះទេ
          ព្រោះការ repackage ដកវាចេញតាមលំនាំដើម។ រឿងដូចគ្នាក៏អនុវត្តចំពោះ{' '}
          <code>spring-boot-docker-compose</code> ដែរ។
        </p>
        <h3>របៀបដែលវាចាប់ផ្តើម</h3>
        <pre>
          <code>{JAR_MANIFEST}</code>
        </pre>
        <p>
          <code>Main-Class</code> មិនមែនជា class របស់អ្នកទេ។ Java គ្មានវិធី load jar ដែលនៅក្នុង jar ទេ
          ដូច្នេះ Java ចាប់ផ្តើម <code>JarLauncher</code> ដែលរៀបចំ class loader ដែលអាចអាន{' '}
          <code>BOOT-INF/lib</code> បាន រួចហៅ method <code>main</code> របស់ <code>Start-Class</code>។
          នេះជាមូលហេតុដែល plugin គ្រប់គ្រងធាតុទាំងពីរនោះ៖ កំណត់វានៅក្នុង Spring Boot plugin មិនមែន jar plugin ទេ។
        </p>
        <h3>ដែនកំណត់</h3>
        <ul>
          <li>
            <strong>Nested jars ត្រូវតែរក្សាទុកដោយមិនបង្ហាប់</strong> ដើម្បីឱ្យ loader
            អាចលោតទៅខ្លឹមសាររបស់វាដោយផ្ទាល់។ បញ្ជីខាងក្រោមបង្ហាញរឿងនេះ។ ឧបករណ៍ដែលបង្ហាប់ jar ឡើងវិញធ្វើឱ្យវាខូច។
          </li>
          <li>
            <strong>ប្រើ context class loader។</strong> កូដដែល load classes ពី nested jars តាមរយៈ{' '}
            <code>ClassLoader.getSystemClassLoader()</code> នឹងបរាជ័យ។ Libraries ភាគច្រើនមិនមានបញ្ហាទេ ប៉ុន្តែ{' '}
            <code>java.util.logging</code> ប្រើ system class loader ជានិច្ច។
          </li>
          <li>
            <strong>Jar ដែល repackage រួចមិនអាចជា dependency បានទេ។</strong> Classes របស់អ្នកនៅក្រោម{' '}
            <code>BOOT-INF/classes</code> ដែល projects ផ្សេងមិនអាច load បាន។ បើ module ផ្សេងត្រូវការកូដនោះ
            សូមប្រើ classifier (ផ្នែកទី 11)។
          </li>
        </ul>
        <pre>
          <code>{JAR_STORED}</code>
        </pre>

        <h2>3. ការដំណើរការ jar និងជម្រើស JVM</h2>
        <pre>
          <code>{RUN_OPTIONS}</code>
        </pre>
        <p>
          លំដាប់សំខាន់៖ អ្វីក៏ដោយបន្ទាប់ពីឈ្មោះ jar ទៅកាន់ application របស់អ្នក មិនមែន JVM ទេ។ សូមប្រើ{' '}
          <code>JAVA_TOOL_OPTIONS</code> ក្នុង containers ព្រោះអ្នកអាចផ្លាស់ប្តូរវាដោយមិន build image ឡើងវិញ។
          JVM បោះពុម្ពបន្ទាត់ <code>Picked up JAVA_TOOL_OPTIONS</code> ទៅ stderr នៅពេលវារកឃើញអថេរនេះ
          ដែលបញ្ជាក់ថាការកំណត់ត្រូវបានអាន។
        </p>
        <p>
          ការកំណត់ memory និង garbage collection ណាដែលត្រូវប្រើ អាស្រ័យលើកន្លែងដែលអ្នកដំណើរការ។
          ព័ត៌មានលម្អិតនៅក្នុងផ្នែកទី 16 ព្រោះវាសំខាន់បំផុតនៅក្រោមដែនកំណត់ memory របស់ container។
        </p>

        <h2>4. ការ extract jar និងការប្រើ layers</h2>
        <p>
          ការដំណើរការពី nested jars មានថ្លៃដើមចាប់ផ្តើមតិចតួច។ Reference ណែនាំឱ្យដំណើរការពី extracted layout
          ក្នុង production ហើយ AOT cache តម្រូវវា។ Layered jars មានឧបករណ៍សម្រាប់រឿងនេះ ដែលចូលប្រើតាម{' '}
          <em>jar mode</em> ពិសេស៖
        </p>
        <pre>
          <code>{TOOLS_HELP}</code>
        </pre>
        <h3>Extracted layout លំនាំដើម</h3>
        <pre>
          <code>{EXTRACT_OUTPUT}</code>
        </pre>
        <p>
          <code>application.jar</code> ដែល extract មានទំហំ 13 KB។ <code>Main-Class</code> របស់វាឥឡូវជា class
          របស់អ្នក ហើយធាតុ <code>Class-Path</code> រាយ jars នៅក្នុង <code>lib/</code> ដូច្នេះ Spring Boot loader
          មិនត្រូវបានប្រើទាល់តែសោះ។ បន្ថែម <code>--launcher</code> បើអ្នកចង់បានរចនាសម្ព័ន្ធ{' '}
          <code>BOOT-INF</code>, <code>META-INF</code> និង <code>org</code> ចាស់ជាមួយ loader ជំនួសវិញ។ រក្សាថត{' '}
          <code>lib</code> នៅក្បែរ jar; paths ទាំងនោះគឺធៀបនឹងទីតាំង។
        </p>
        <h3>Layers</h3>
        <p>
          Container image គឺជាជង់នៃ layers ហើយ registry បញ្ជូនតែ layers ដែលបានផ្លាស់ប្តូរប៉ុណ្ណោះ។ បើអ្នកចម្លង jar
          54 MB ទៅក្នុង image ជាជំហានតែមួយ រាល់ការផ្លាស់ប្តូរកូដតូចមួយនឹងបញ្ជូន 54 MB ម្តងទៀត។ Layers
          បំបែកផ្នែកនានាតាមភាពញឹកញាប់នៃការផ្លាស់ប្តូរ៖
        </p>
        <pre>
          <code>{LAYERS_OUTPUT}</code>
        </pre>
        <p>
          ប្លុកចុងក្រោយនោះគឺជាគោលបំណងនៃលំហាត់នេះ។ នៅពេលកូដផ្លាស់ប្តូរ layer <code>dependencies</code> ទំហំ 54 MB
          នៅដដែល ហើយមានតែ layer <code>application</code> ទំហំ 16 KB ប៉ុណ្ណោះដែលត្រូវ build និង push ឡើងវិញ។ Layers
          បីដំបូងត្រូវបានតម្រៀបដើម្បីឱ្យអ្វីដែលមិនសូវផ្លាស់ប្តូរមកមុន។ Layer ដែលបាន cache
          ត្រូវប្រើឡើងវិញបាន លុះត្រាតែគ្រប់ layer មុនវាមិនបានផ្លាស់ប្តូរ ដូច្នេះលំដាប់នេះសំខាន់។ Layers ទទេនៅតែមានជាថតទទេ
          ដែលជាមូលហេតុដែលបន្ទាត់ <code>COPY</code> របស់ Dockerfile មិនបរាជ័យ។
        </p>
        <h3>Layers ផ្ទាល់ខ្លួន</h3>
        <p>
          បើអ្នកមាន libraries ផ្ទៃក្នុងដែលផ្លាស់ប្តូរញឹកញាប់ជាង libraries ពីភាគីទីបី សូមផ្តល់ layer
          ផ្ទាល់ខ្លួនឱ្យវា។ បង្កើត <code>src/layers.xml</code> ហើយចង្អុល plugin ទៅវា៖
        </p>
        <pre>
          <code>{LAYERS_XML}</code>
        </pre>
        <pre>
          <code>{LAYERS_POM}</code>
        </pre>
        <pre>
          <code>{LAYERS_CUSTOM_OUTPUT}</code>
        </pre>
        <p>
          ប្លុក <code>into</code> ត្រូវបានសាកល្បងតាមលំដាប់ ដូច្នេះនីមួយៗចាប់យកខ្លឹមសារដែលត្រូវ
          ហើយប្លុកចុងក្រោយគ្មាន filter ដើម្បីចាប់អ្វីដែលនៅសល់។ បន្ថែមបន្ទាត់ <code>COPY</code> ដែលត្រូវគ្នាទៅ
          Dockerfile របស់អ្នកសម្រាប់ layer ថ្មីណាមួយ បើមិនដូច្នោះទេ ឯកសាររបស់វានឹងបាត់ពី image។
        </p>

        <h2>5. ការ build image ជាមួយ Dockerfile</h2>
        <p>
          នេះជា Dockerfile ពីឯកសារផ្លូវការ ដោយមានការបន្ថែមមួយ៖ <code>USER 1001</code> ដើម្បីកុំឱ្យ process
          ដំណើរការជា root។ បើគ្មានបន្ទាត់នោះ កំហុសមួយក្នុង application របស់អ្នកនឹងផ្តល់ root នៅក្នុង container
          ដល់អ្នកវាយប្រហារ។
        </p>
        <pre>
          <code>{DOCKERFILE}</code>
        </pre>
        <pre>
          <code>{DOCKER_COMMANDS}</code>
        </pre>
        <p>
          Docker daemon បានបិទពេលសរសេរទំព័រនេះ ដូច្នេះទាំង build និង image មិនត្រូវបានដំណើរការទេ។
          ជំហានផ្នែក jar ត្រូវបានដំណើរការដោយដៃ ជាមួយ commands ដូចគ្នា និងលំដាប់ចម្លងដូចគ្នា ហើយលទ្ធផលដំណើរការបាន៖
        </p>
        <pre>
          <code>{LAYER_SIMULATION}</code>
        </pre>
        <h3>ចំណុចលម្អិតដែលសំខាន់</h3>
        <ul>
          <li>
            <strong>រក្សាទម្រង់ exec របស់ <code>ENTRYPOINT</code></strong> ដែលមានតង្កៀបការ៉េ។ ក្នុងទម្រង់ shell,
            shell ក្លាយជា process ចម្បង ហើយប្រហែលជាមិនបញ្ជូន <code>SIGTERM</code> ទៅ Java ទេ ដូច្នេះ graceful
            shutdown មិនដំណើរការ ហើយ container ត្រូវបានសម្លាប់នៅពេល timeout ផុតកំណត់។
          </li>
          <li>
            <strong>JRE គឺគ្រប់គ្រាន់ពេលដំណើរការ។</strong> មានតែ build ប៉ុណ្ណោះដែលត្រូវការ JDK ហើយ image ខាងលើ build
            jar នៅខាងក្រៅ Docker។ បើអ្នក build នៅក្នុង Docker វិញ សូមប្រើ JDK image ក្នុង build stage បន្ថែម។
          </li>
          <li>
            <strong>ប្រើ <code>.dockerignore</code></strong> ដែលដក <code>.git</code> និងអ្វីៗទាំងអស់ក្នុង{' '}
            <code>target</code> លើកលែងតែ jar ដើម្បីឱ្យ build context តូច ហើយ secrets នៅក្រៅវា។
          </li>
          <li>
            <strong>កំណត់ version ជាក់លាក់នៃ base image ហើយ build ឡើងវិញជាប្រចាំ។</strong> ការជួសជុលសុវត្ថិភាពក្នុង JRE
            និងប្រព័ន្ធប្រតិបត្តិការទៅដល់អ្នក តែនៅពេលអ្នក build ឡើងវិញប៉ុណ្ណោះ។
          </li>
          <li>
            <strong>User 1001 មិនត្រូវការអ្វីពិសេសនៅទីនេះទេ</strong> ព្រោះ sample មិនសរសេរឯកសារទៅ working directory
            របស់វា។ បើ application របស់អ្នកសរសេរឯកសារ សូមធ្វើឱ្យ path នោះអាចសរសេរបានសម្រាប់ user នោះ ឬ mount
            volume។ Port ត្រូវតែនៅលើសពី 1024 លុះត្រាតែអ្នកផ្តល់ capability ហើយលំនាំដើម 8080 របស់ Boot គឺមិនអីទេ។
          </li>
        </ul>
        <p>
          សម្រាប់ Docker ផ្ទាល់ សូមមើល{' '}
          <Link to="/docs/docker-introduction">ការណែនាំអំពី Docker</Link> និង{' '}
          <Link to="/docs/docker-docs">មគ្គុទ្ទេសក៍ឯកសារ Docker</Link> របស់គេហទំព័រនេះ។
        </p>

        <h2>6. ការចាប់ផ្តើមលឿនជាងមុន៖ AOT cache និង CDS</h2>
        <p>
          ពេលចាប់ផ្តើមរបស់ JVM ភាគច្រើនប្រើសម្រាប់រក អាន និង link classes ហើយវាធ្វើការងារនេះម្តងទៀតរាល់ពេលចាប់ផ្តើម។
          AOT cache ដែលជាមុខងាររបស់ JVM (JEP 483 មានតាំងពី Java 24) រក្សាទុកការងារនោះក្នុងឯកសារមួយ។ កូដរបស់អ្នកមិនផ្លាស់ប្តូរ
          ហើយមុខងារ runtime របស់ Spring ក៏មិនផ្លាស់ប្តូរដែរ ដែលជាមូលហេតុដែលវាជារឿងដំបូងគួរសាកល្បង។
        </p>
        <pre>
          <code>{AOT_COMMANDS}</code>
        </pre>
        <p>
          Flag <code>spring.context.exit=onRefresh</code> បង្កើត beans រួចចេញ មុនពេល web server ចាប់ផ្តើម
          ឬការងារតាមកាលវិភាគណាមួយចាប់ផ្តើម។ ក្នុង Dockerfile training run ស្ថិតនៅបន្ទាប់ពីបន្ទាត់ <code>COPY</code>៖
        </p>
        <pre>
          <code>{AOT_DOCKERFILE}</code>
        </pre>
        <p>
          Training run បានបោះពុម្ពលទ្ធផលខាងក្រោម ហើយ warnings អំពី classes ដែលត្រូវបានរំលងដូចជា{' '}
          <code>Log4J2LoggingSystem</code> គឺគ្មានគ្រោះថ្នាក់ទេ៖ classes ទាំងនោះនៅក្រៅ cache។
        </p>
        <pre>
          <code>{AOT_TRAINING_OUTPUT}</code>
        </pre>
        <h3>អ្វីដែលទទួលបាន</h3>
        <p>
          ជម្រើសនីមួយៗត្រូវបានចាប់ផ្តើមប្រាំដងលើ sample ដដែល នៅលើកុំព្យូទ័រ 8-core ដែលកំពុងដំណើរការ builds ផ្សេងទៀតផងដែរ
          ហើយវាស់ពេលដោយបន្ទាត់ log <code>Started BookstoreApplication in</code>។ សូមចាត់ទុកលេខទាំងនេះជាការប្រៀបធៀប
          មិនមែនតម្លៃដាច់ខាតទេ ហើយត្រូវវាស់ application របស់អ្នកផ្ទាល់។
        </p>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>របៀបចាប់ផ្តើម</th>
                <th>មធ្យម</th>
                <th>ចន្លោះ</th>
                <th>ឯកសារបន្ថែម</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Uber jar</td>
                <td>3.28 s</td>
                <td>3.25 ដល់ 4.09 s</td>
                <td>គ្មាន</td>
              </tr>
              <tr>
                <td>Extracted jar</td>
                <td>2.67 s</td>
                <td>2.53 ដល់ 3.65 s</td>
                <td>គ្មាន</td>
              </tr>
              <tr>
                <td>Uber jar ជាមួយ Spring AOT (ផ្នែកទី 8)</td>
                <td>2.22 s</td>
                <td>2.19 ដល់ 2.42 s</td>
                <td>គ្មាន</td>
              </tr>
              <tr>
                <td>Extracted jar ជាមួយ CDS</td>
                <td>1.27 s</td>
                <td>1.25 ដល់ 1.37 s</td>
                <td>91 MB</td>
              </tr>
              <tr>
                <td>Extracted jar ជាមួយ AOT cache</td>
                <td>0.79 s</td>
                <td>0.77 ដល់ 0.94 s</td>
                <td>115 MB</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          AOT cache បានចាប់ផ្តើម application នេះលឿនជាង uber jar ប្រហែលបួនដង ដោយមិនផ្លាស់ប្តូរកូដរបស់វាទេ។ ថ្លៃដើមគឺ image
          ធំជាងមុន៖ ឯកសារ cache មានទំហំធំជាង jar 54 MB ច្រើនជាងពីរដង។
        </p>
        <h3>ច្បាប់សម្រាប់ cache</h3>
        <p>ពេលបង្កើត និងប្រើ cache លក្ខខណ្ឌទាំងអស់នេះត្រូវតែពិត បើមិនដូច្នោះទេវាត្រូវបានរំលង ឬប្រើបានតែមួយផ្នែក៖</p>
        <ul>
          <li>JVM build ដូចគ្នាត្រូវបង្កើត និងប្រើវា។ នេះជាមូលហេតុដែល training run ត្រូវនៅក្នុង image តែមួយ។</li>
          <li>Classpath ត្រូវតែជា jars ដោយគ្មានថត ឬ wildcards។ <code>java -jar</code> លើ extracted layout បំពេញលក្ខខណ្ឌនេះ។</li>
          <li>Classpath ត្រូវតែដូចគ្នា ហើយតាមលំដាប់ដូចគ្នា។ ធាតុបន្ថែមអាចនៅខាងចុងបាន ប៉ុន្តែមិនត្រូវបាន cache ទេ។</li>
          <li>Timestamps របស់ jars ត្រូវតែរក្សាទុក។ ជំហានក្រោយដែលប៉ះ ឬចម្លងវាឡើងវិញអាចធ្វើឱ្យ cache លែងមានសុពលភាព។</li>
        </ul>
        <p>
          ដើម្បីពិនិត្យថាវាដំណើរការ សូមបន្ថែម <code>-Xlog:class+load:file=aot-cache.log</code>។ Classes
          ដែលមកពី cache ត្រូវបានសម្គាល់ <code>source: shared objects file</code> ដែលនៅទីនេះមាន 16,641
          ក្នុងចំណោម 17,446 បន្ទាត់៖
        </p>
        <pre>
          <code>{AOT_CHECK_OUTPUT}</code>
        </pre>
        <p>
          Cache ដែលខូចមិនបញ្ឈប់ application ទេ ដែលធ្វើឱ្យងាយមើលរំលង។ សារខាងក្រោមបង្ហាញនៅផ្នែកខាងលើនៃ log
          បន្ទាប់មក application ចាប់ផ្តើមក្នុងល្បឿនធម្មតា។ ដូច្នេះត្រូវពិនិត្យពេលចាប់ផ្តើមបន្ទាប់ពីការផ្លាស់ប្តូរនីមួយៗលើ
          image របស់អ្នក។
        </p>
        <pre>
          <code>{AOT_MISMATCH_OUTPUT}</code>
        </pre>
        <h3>Training run និង database របស់អ្នក</h3>
        <p>
          Training run បង្កើត beans របស់អ្នក ហើយជាមួយ JPA វាជាធម្មតាបើក database connection។ <code>docker build</code>{' '}
          ជាធម្មតាគ្មាន database ដូច្នេះ build បរាជ័យ។ ត្រូវធ្វើឱ្យ database អាចទៅដល់បានកំឡុងពេល build
          ឬកំណត់ application កុំឱ្យភ្ជាប់មុនពេលកំណត់;{' '}
          <Ext href="https://docs.spring.io/spring-framework/reference/integration/aot-cache.html">
            មគ្គុទ្ទេសក៍ AOT cache របស់ Spring Framework
          </Ext>{' '}
          រៀបរាប់អំពីរឿងនេះ។ Sample ប្រើ H2 ក្នុង memory ដូច្នេះវាគ្មានបញ្ហានេះទេ។
        </p>
        <p>
          នៅលើ Java 25 cache ក៏អាចរក្សាទុក method profiles បានដែរ។ មគ្គុទ្ទេសក៍ Framework កត់សម្គាល់ថា cache
          ដែលបង្កើតបន្ទាប់ពី workload ស្រដៀង production ផ្តល់អត្ថប្រយោជន៍ច្រើនជាង <code>onRefresh</code>
          ដែលបង្កើនប្រសិទ្ធភាពតែការចាប់ផ្តើម។ នោះជាជំហាន build ស្មុគស្មាញជាង ដូច្នេះចាប់ផ្តើមជាមួយ{' '}
          <code>onRefresh</code>។
        </p>
        <h3>CDS លើ Java versions ចាស់ៗ</h3>
        <p>
          Class Data Sharing គឺជាជំនាន់មុននៃ AOT cache ហើយដំណើរការតាមរបៀបដូចគ្នា។ ប្រើវាលើ Java 17 ដល់ 24។ លើ Java 25
          សូមប្រើ AOT cache។
        </p>
        <pre>
          <code>{CDS_COMMANDS}</code>
        </pre>

        <h2>7. Cloud Native Buildpacks</h2>
        <p>
          Buildpacks ប្រែ application របស់អ្នកទៅជា image ដោយគ្មាន Dockerfile។ វារកឃើញថាវាជា Spring Boot application
          បន្ថែម JRE ប្រើ layers របស់អ្នក គណនាការកំណត់ memory ពេលចាប់ផ្តើម ហើយដំណើរការជា user ដែលមិនមែន root។
          ជ្រើសវាបើអ្នកមិនចង់ថែទាំ Dockerfile ហើយជ្រើស Dockerfile បើអ្នកត្រូវការគ្រប់គ្រង image ឱ្យបានជាក់លាក់។
        </p>
        <pre>
          <code>{BUILDPACK_COMMANDS}</code>
        </pre>
        <p>
          ឈ្មោះ image លំនាំដើមគឺ{' '}
          <code>{'docker.io/library/${project.artifactId}:${project.version}'}</code> ហើយ builder លំនាំដើមគឺ{' '}
          <code>paketobuildpacks/builder-noble-java-tiny:latest</code>។ កំណត់ទាំងពីរក្នុង plugin ជាមួយអថេរ environment
          របស់ builder៖
        </p>
        <pre>
          <code>{BUILDPACK_POM}</code>
        </pre>
        <pre>
          <code>{BUILDPACK_GRADLE}</code>
        </pre>
        <ul>
          <li><code>BP_JVM_VERSION</code> ជ្រើស Java version ក្នុង image។</li>
          <li><code>BP_JVM_AOTCACHE_ENABLED=true</code> ធ្វើ training run ហើយបើក AOT cache។ វាត្រូវការ Java 25 ឬថ្មីជាងនេះ។</li>
          <li>អថេរ <code>BPE_</code> រក្សាទុកតម្លៃ environment សម្រាប់ runtime ក្នុង image; នៅទីនេះវាបន្ថែមទៅ <code>JAVA_TOOL_OPTIONS</code>។</li>
          <li>Builder <code>tiny</code> គ្មាន shell ទេ។ Kubernetes hook <code>preStop</code> ដែលដំណើរការ <code>sh</code> នឹងបរាជ័យក្នុង images ទាំងនោះ ដូច្នេះសូមប្រើ action <code>sleep</code> ដែលបង្ហាញក្នុងផ្នែកទី 16។</li>
          <li>Credentials របស់ registry ស្ថិតនៅក្រោម <code>docker.publishRegistry</code> ក្នុងការកំណត់ plugin។ បញ្ជូនវាជា properties ជាជាង commit វា។</li>
          <li>Buildpacks អាចធ្វើឱ្យ timestamps របស់ឯកសារមានតម្លៃស្មើគ្នា ដើម្បីឱ្យអាច build ឡើងវិញបានដូចដើម ដូច្នេះ application របស់អ្នកមិនគួរពឹងផ្អែកលើវាពេលដំណើរការទេ។ <code>spring.web.resources.cache.use-last-modified=false</code> គ្របដណ្តប់ static resources។</li>
        </ul>
        <p>
          Goals ទាំងនេះត្រូវការ Docker daemon ដូច្នេះមិនត្រូវបានដំណើរការសម្រាប់ទំព័រនេះទេ។ Commands
          និងជម្រើសបានមកពីឯកសារផ្លូវការរបស់ plugin។
        </p>

        <h2>8. Spring AOT លើ JVM</h2>
        <p>
          Spring AOT គឺជារឿងផ្សេងពី AOT cache របស់ JVM ទោះបីឈ្មោះស្រដៀងគ្នាក៏ដោយ។ វាជាជំហាន <em>ពេល build</em>{' '}
          ដែលដំណើរការការកំណត់របស់អ្នកម្តង ហើយបង្កើតកូដ Java ដែលបង្កើត beans របស់អ្នកឡើងវិញ
          ដើម្បីឱ្យមានអ្វីតិចជាងមុនដែលត្រូវគណនាពេលចាប់ផ្តើម។ Native images ត្រូវការវា ហើយវាក៏អាចដំណើរការលើ JVM
          ធម្មតាបានដែរ។ អ្នកអាចផ្សំទាំងពីរបាន។
        </p>
        <pre>
          <code>{SPRING_AOT_COMMANDS}</code>
        </pre>
        <p>
          នៅលើ Gradle សូមប្រើ plugin <code>org.springframework.boot.aot</code>។ ដំណើរការលទ្ធផលដោយ{' '}
          <code>-Dspring.aot.enabled=true</code>; បើគ្មាន flag នោះ កូដដែលបានបង្កើតត្រូវបានរំលង។
        </p>
        <h3>តម្លៃដែលត្រូវបង់៖ beans ត្រូវបានសម្រេចពេល build</h3>
        <p>
          Classpath និងសំណុំ beans ត្រូវបានកំណត់ថេរពេលអ្នក build។ ដូច្នេះ <code>@Profile</code>
          និងការកំណត់តាម profile មានដែនកំណត់ ហើយ properties ដែលសម្រេចថា bean មានឬអត់ លែងដំណើរការពេល runtime ទៀតហើយ។
          នេះរួមមាន <code>@ConditionalOnProperty</code> និង properties <code>.enabled</code> ភាគច្រើន។ ការដំណើរការពិតនៃ
          sample ដែលបានឆ្លងកាត់ AOT បង្ហាញទាំងសងខាង៖
        </p>
        <ul>
          <li>
            <code>--spring.profiles.active=prod</code> នៅតែ load{' '}
            <code>application-prod.properties</code>៖ <code>/settings</code> បានឆ្លើយ{' '}
            <code>pageSize</code> ស្មើ 50។ Profiles ដែលផ្លាស់ប្តូរតែតម្លៃនៅតែដំណើរការ។
          </li>
          <li>
            <code>--management.endpoint.health.probes.enabled=false</code> មិនបានផ្លាស់ប្តូរអ្វីទេ៖{' '}
            <code>/actuator/health/liveness</code> នៅតែឆ្លើយ 200 ព្រោះការសម្រេចនោះត្រូវបានបង្កកក្នុងកូដដែលបានបង្កើត។
            Flag ដូចគ្នាលើ jar ធម្មតាបានឆ្លើយ 404។
          </li>
        </ul>
        <p>
          ឥរិយាបថស្ងាត់នោះគឺជាហានិភ័យពិតប្រាកដ ព្រោះគ្មានអ្វីក្នុងការដំណើរការ sample រាយការណ៍ថា flag ត្រូវបានរំលងទេ។
          មុននឹងប្រើ AOT សូមរាយ properties តាមលក្ខខណ្ឌដែលអ្នកផ្លាស់ប្តូររវាង environments ហើយផ្លាស់ទីជម្រើសទាំងនោះទៅពេល
          build។ នៅលើ sample នេះ Spring AOT ក៏ទទួលបានផលតិចជាង AOT cache ច្រើន (ផ្នែកទី 6) ដូច្នេះសាកល្បង cache មុន។
        </p>

        <h2>9. GraalVM native images</h2>
        <p>
          Native image compile application របស់អ្នក និងផ្នែករបស់ JVM ដែលវាត្រូវការ ទៅជា executable តែមួយសម្រាប់
          platform ជាក់លាក់ ដោយមិនចាំបាច់ដំឡើង JVM ទេ។ វាចាប់ផ្តើមលឿនជាងច្រើន ហើយប្រើ memory តិចជាង។ ផ្ទុយមកវិញ builds
          យឺត និងស៊ី memory ច្រើន ហើយឥរិយាបថ Java ដែល dynamic មួយចំនួនឈប់ដំណើរការ។ វាសមនឹង services ដែល scale to zero,
          functions និងឧបករណ៍ command-line។
        </p>
        <p>
          GraalVM មិនបានដំឡើងនៅលើម៉ាស៊ីនដែលប្រើសម្រាប់ទំព័រនេះទេ ដូច្នេះគ្មានអ្វីក្នុងផ្នែកនេះត្រូវបានដំណើរការទេ។ Commands
          បានមកពីឯកសារផ្លូវការ។
        </p>
        <h3>តម្រូវការ</h3>
        <ul>
          <li>GraalVM 25 ឬថ្មីជាងនេះ ដូចជា Liberica NIK សម្រាប់ build ក្នុងម៉ាស៊ីន។ នៅលើ Windows ក៏ត្រូវការ Visual Studio Build Tools និង Windows SDK ដែរ ដោយដំណើរការពី x64 Native Tools Command Prompt។</li>
          <li>Docker ជំនួស GraalVM បើអ្នក build តាម buildpacks ដែលត្រូវការ project ដែល compile ជាមួយយ៉ាងហោចណាស់ JDK 25។</li>
          <li><code>native-maven-plugin</code> ខាងក្រោម ឬ Gradle plugin <code>org.graalvm.buildtools.native</code>។ <code>spring-boot-starter-parent</code> ផ្តល់ profiles <code>native</code> និង <code>nativeTest</code>។</li>
        </ul>
        <pre>
          <code>{NATIVE_PLUGIN}</code>
        </pre>
        <pre>
          <code>{NATIVE_COMMANDS}</code>
        </pre>
        <p>
          Compiler ធ្វើការពី main method របស់អ្នក ហើយដកអ្វីដែលវាមិនអាចទៅដល់ចេញ ដូច្នេះ native-image build
          ចំណាយពេលយូរជាង build ធម្មតាច្រើន។ នៅលើ Gradle កុំបិទ task <code>jar</code> ធម្មតានៅពេលអ្នក build native images។
        </p>
        <h3>Closed world</h3>
        <p>
          អ្វីៗទាំងអស់ត្រូវតែដឹងពេល build។ ដែនកំណត់ទាំងអស់ក្នុងផ្នែកទី 8 អនុវត្ត ហើយ GraalVM បន្ថែមដែនកំណត់ផ្ទាល់ខ្លួន៖
        </p>
        <ul>
          <li>កូដដែលមិនអាចទៅដល់ពី main method ត្រូវបានដកចេញ។</li>
          <li>Reflection, resources, serialization និង dynamic proxies ត្រូវតែប្រកាស។ Spring យល់ឃើញភាគច្រើនដោយខ្លួនឯង ប៉ុន្តែមិនអាចមើលឃើញអ្វីដែល library ធ្វើដោយ dynamic ទេ។</li>
          <li>Classpath មិនអាចផ្លាស់ប្តូរបានទេ។ មិនមានការ load jars ឬ plugins បន្ថែមពេល runtime ទេ។</li>
          <li>គ្មាន lazy class loading ទេ៖ អ្វីៗទាំងអស់ក្នុង executable ត្រូវបាន load ទៅ memory ពេលចាប់ផ្តើម។</li>
          <li>ប្រភេទ <code>@ConfigurationProperties</code> ដែល nested ហើយមិនមែនជា inner classes ត្រូវការ <code>@NestedConfigurationProperty</code> បើមិនដូច្នោះទេវាមិន bind ដោយស្ងាត់។</li>
        </ul>
        <h3>Hints សម្រាប់អ្វីដែល Spring មិនអាចយល់ឃើញ</h3>
        <p>
          ការបរាជ័យជាធម្មតាបង្ហាញពេល runtime ជា class ឬ resource ដែលបាត់។ ប្រកាសផ្នែកដែលបាត់ដោយ{' '}
          <code>RuntimeHintsRegistrar</code>។ Class នេះ compile បាន ហើយឆ្លងកាត់ AOT processing ប៉ុន្តែលទ្ធផលមិនត្រូវបានដំណើរការជា
          native image ទេ៖
        </p>
        <pre>
          <code>{NATIVE_HINTS}</code>
        </pre>
        <p>
          សម្រាប់ classes ដែលអ្នក serialize ទៅ JSON តាម <code>RestClient</code> ឬ <code>WebClient</code>{' '}
          <code>@RegisterReflectionForBinding</code> លើ bean មួយខ្លីជាង។ Parameters និង return types របស់ controller
          ត្រូវបានគ្របដណ្តប់ដោយស្វ័យប្រវត្តិ។ ដើម្បីរកអ្វីដែលបាត់ សូមដំណើរការលើ JVM ជាមួយ GraalVM tracing agent
          ហើយត្រូវដំណើរការតេស្តរបស់អ្នកជា native ជានិច្ច ព្រោះ JVM build ដែលជោគជ័យនិយាយតិចតួចអំពីឥរិយាបថ native។ មើល reference សម្រាប់{' '}
          <Ext href={`${DOCS}/reference/packaging/native-image/advanced-topics.html`}>tracing agent និងដែនកំណត់ដែលគេដឹង</Ext>។
        </p>

        <h2>10. CRaC៖ checkpoint និង restore</h2>
        <p>
          Coordinated Restore at Checkpoint រក្សាទុក JVM ដែលកំពុងដំណើរការទៅថាស ហើយ restore វានៅពេលក្រោយ រួមទាំងស្ថានភាពដែលកម្តៅរួច
          និងបាន JIT-compile។ Process ដែល restore ដំណើរការក្នុងល្បឿនពេញភ្លាមៗ ដែលទាំង AOT cache
          និងការចាប់ផ្តើមថ្មីមិនអាចផ្តល់បានទេ។ វាត្រូវការ Linux, JDK ដែលបើក CRaC ដូចជា builds របស់ Liberica ឬ Azul Zulu
          ជាមួយ CRaC និង library <code>org.crac:crac</code> version 1.4.0 ឬថ្មីជាងនេះ។ វាមិនត្រូវបានដំណើរការសម្រាប់ទំព័រនេះទេ
          ព្រោះម៉ាស៊ីនប្រើ macOS។
        </p>
        <pre>
          <code>{CRAC_COMMANDS}</code>
        </pre>
        <p>ហានិភ័យមានជាក់ស្តែង ដូច្នេះត្រូវថ្លឹងថ្លែងមុននឹងប្រើវា៖</p>
        <ul>
          <li>
            <strong>Secrets ស្ថិតនៅក្នុង checkpoint។</strong> ឯកសារទាំងនោះផ្ទុក memory របស់ JVM រួមទាំងពាក្យសម្ងាត់ ឬតម្លៃ
            environment ណាដែលវាបានឃើញ។ បើអ្នកដាក់វាក្នុង image សូមសន្មតថាតម្លៃទាំងនោះក៏ទៅជាមួយដែរ។
          </li>
          <li>
            <strong>Resources ដែលបើកត្រូវការការគ្រប់គ្រង។</strong> Sockets និងឯកសារត្រូវតែបិទមុន checkpoint
            ហើយបើកឡើងវិញបន្ទាប់ពីនោះ។ Spring គ្រប់គ្រង beans របស់វាតាម <code>Lifecycle</code>; កូដផ្សេងត្រូវការ{' '}
            <code>org.crac.Resource</code>។
          </li>
          <li>
            <strong>កាលវិភាគ fixed-rate ដេញតាម។</strong> Task <code>@Scheduled(fixedRate = 5000)</code>{' '}
            ដំណើរការរាល់ការប្រតិបត្តិដែលខកខានទាំងអស់ពេល restore។ ប្រើ <code>fixedDelay</code> ឬ cron expression។
          </li>
          <li>
            <strong>Restore ត្រូវការម៉ាស៊ីនស្រដៀងគ្នា</strong> ដែលមានប្រព័ន្ធប្រតិបត្តិការ និង CPU architecture ស្រដៀងគ្នា។
          </li>
        </ul>
        <p>
          <code>-Dspring.context.exit=onRefresh</code> មិនត្រូវការ CRaC ទេ ដូច្នេះអ្នកអាចប្រើវាលើម៉ាស៊ីនណាក៏បាន
          ដើម្បីពិនិត្យថាតើ beans របស់អ្នកភ្ជាប់ទៅ remote services មុនពេលកំណត់ឬទេ។ វាជា flag ដូចគ្នាដែល AOT training run ប្រើ។
        </p>

        <h2>11. ជម្រើស plugin របស់ Maven និង Gradle</h2>
        <h3>Maven goals និង Gradle tasks</h3>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>គោលបំណង</th>
                <th>Maven</th>
                <th>Gradle</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Build executable jar</td>
                <td><code>package</code> ដែលដំណើរការ <code>spring-boot:repackage</code></td>
                <td><code>bootJar</code></td>
              </tr>
              <tr>
                <td>Build executable war</td>
                <td><code>package</code> ជាមួយការវេចខ្ចប់ <code>war</code></td>
                <td><code>bootWar</code></td>
              </tr>
              <tr>
                <td>ដំណើរការពី source</td>
                <td><code>spring-boot:run</code></td>
                <td><code>bootRun</code></td>
              </tr>
              <tr>
                <td>Build image</td>
                <td><code>spring-boot:build-image</code></td>
                <td><code>bootBuildImage</code></td>
              </tr>
              <tr>
                <td>បង្កើត build info</td>
                <td><code>spring-boot:build-info</code></td>
                <td><code>bootBuildInfo</code></td>
              </tr>
              <tr>
                <td>ដំណើរការ AOT processing</td>
                <td><code>spring-boot:process-aot</code></td>
                <td><code>processAot</code></td>
              </tr>
            </tbody>
          </table>
        </div>
        <h3>ជម្រើស repackage</h3>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>ជម្រើស</th>
                <th>វាធ្វើអ្វី</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>classifier</code></td>
                <td>រក្សា jar ដើមជា artifact ចម្បង ហើយបន្ថែម executable jar នៅក្បែរវា</td>
              </tr>
              <tr>
                <td><code>excludes</code>, <code>includes</code>, <code>excludeGroupIds</code></td>
                <td>ដក dependencies ដែលបានជ្រើសចេញពី jar ឬរក្សាតែអ្វីដែលបានជ្រើស</td>
              </tr>
              <tr>
                <td><code>mainClass</code></td>
                <td>កំណត់ class ដែលត្រូវចាប់ផ្តើម នៅពេលការរកឃើញស្វ័យប្រវត្តិរកឃើញច្រើន ឬគ្មាន</td>
              </tr>
              <tr>
                <td><code>layout</code></td>
                <td><code>JAR</code>, <code>WAR</code>, <code>ZIP</code> (ហៅផងដែរថា <code>DIR</code>; ប្រើ <code>PropertiesLauncher</code>) ឬ <code>NONE</code> (វេចខ្ចប់អ្វីៗទាំងអស់ ដោយគ្មាន loader)</td>
              </tr>
              <tr>
                <td><code>layers</code></td>
                <td>បិទ layer index ឬផ្តល់ការកំណត់ផ្ទាល់ខ្លួន</td>
              </tr>
              <tr>
                <td><code>includeTools</code></td>
                <td>ថាតើត្រូវបន្ថែម <code>spring-boot-jarmode-tools</code> ឬទេ</td>
              </tr>
              <tr>
                <td><code>requiresUnpack</code></td>
                <td>រាយ libraries ដែលត្រូវ unpack ពេល runtime ព្រោះវាមិនអាចអាន nested jars បាន</td>
              </tr>
              <tr>
                <td><code>excludeDevtools</code>, <code>excludeDockerCompose</code></td>
                <td>ទាំងពីរមានលំនាំដើម true; modules ទាំងនោះនៅក្រៅ jar</td>
              </tr>
              <tr>
                <td><code>includeSystemScope</code>, <code>includeOptional</code></td>
                <td>រួមបញ្ចូល dependencies ដែលមាន system scope ឬ optional dependencies; <code>includeOptional</code> មានលំនាំដើម false</td>
              </tr>
              <tr>
                <td><code>outputTimestamp</code></td>
                <td>កំណត់ timestamps របស់ធាតុឱ្យថេរ; លំនាំដើមគឺ <code>{'${project.build.outputTimestamp}'}</code></td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          ឧទាហរណ៍នេះកំណត់ classifier ដក dependency មួយ និងបង្កើត build info ជាមួយ timestamp ពិត។ ជាមួយ{' '}
          <code>spring-boot-starter-parent</code> execution <code>repackage</code> មានរួចហើយ
          ដូច្នេះអ្នកគ្រាន់តែបន្ថែមការកំណត់របស់វាតាម ID ដដែល។
        </p>
        <pre>
          <code>{CLASSIFIER_POM}</code>
        </pre>
        <pre>
          <code>{CLASSIFIER_OUTPUT}</code>
        </pre>
        <p>
          ប្រើ classifier នៅពេល module ផ្សេងពឹងផ្អែកលើ module នេះ ព្រោះ jar ធម្មតា 11 KB គឺជាអ្វីដែលវាអាច load បាន។{' '}
          <code>build-info</code> សរសេរទៅ <code>META-INF/build-info.properties</code> ហើយ{' '}
          <Link to="/docs/spring-boot-production">info endpoint</Link> អានវា។ គ្រប់ធាតុក្នុង{' '}
          <code>additionalProperties</code> ទទួលបាន prefix <code>build.</code>។ Parameter <code>time</code> មានលំនាំដើម{' '}
          <code>project.build.outputTimestamp</code> ហើយ <code>off</code> ដកតម្លៃនោះចេញ។
        </p>
        <h3>ការបិទ layers និង tools</h3>
        <pre>
          <code>{LAYERS_OFF_POM}</code>
        </pre>
        <pre>
          <code>{LAYERS_OFF_OUTPUT}</code>
        </pre>
        <p>
          កំហុសនេះបង្ហាញពីថ្លៃដើម៖ បើគ្មាន tools jar អ្នកមិនអាច extract បានទេ។ រក្សាលំនាំដើម លុះត្រាតែទំហំសំខាន់ពិតប្រាកដ។
        </p>
        <h3>ការបន្ថែម jars ពេល runtime ជាមួយ PropertiesLauncher</h3>
        <p>
          <code>JarLauncher</code> អានតែទីតាំងថេរប៉ុណ្ណោះ។ Layout <code>ZIP</code> ប្រើ{' '}
          <code>PropertiesLauncher</code> ដែលអានថតក្នុង <code>loader.path</code> ផងដែរ។ ប្រើវានៅពេល jar មួយ ដូចជា JDBC driver
          ត្រូវផ្តល់ពេល deploy។
        </p>
        <pre>
          <code>{ZIP_LAYOUT_POM}</code>
        </pre>
        <pre>
          <code>{ZIP_LAYOUT_OUTPUT}</code>
        </pre>
        <p>
          អន្ទាក់មួយ៖ <code>loader.path</code> មកមុនគេនៅលើ classpath។ នៅពេលថត <code>ext</code> របស់យើងមានឯកសារឈ្មោះ{' '}
          <code>application.properties</code> វាបានបាំងឯកសារដែលវេចខ្ចប់ក្នុង jar ដូច្នេះ application
          បានបាត់ការកំណត់ដែលវេចខ្ចប់ ហើយបរាជ័យជាមួយ{' '}
          <code>API version specified, but no ApiVersionStrategy configured</code>។ ប្រើឈ្មោះឯកសារផ្សេង ឬ load
          ឯកសារខាងក្រៅដោយ <code>spring.config.import</code>។
        </p>
        <h3>សមមូលក្នុង Gradle</h3>
        <pre>
          <code>{GRADLE_OPTIONS}</code>
        </pre>
        <p>
          Gradle plugin មិនត្រូវបានដំណើរការសម្រាប់ទំព័រនេះទេ; snippets ទាំងនោះបានមកពីឯកសាររបស់វា។ សូមកត់សម្គាល់ភាពខុសគ្នាមួយពី
          Maven៖ <code>bootJar</code> របស់ Gradle ទុក jar <code>-plain</code> នៅក្បែរ executable jar
          លុះត្រាតែអ្នកផ្លាស់ប្តូរវាដូចបានបង្ហាញ។
        </p>

        <h2>12. Builds ដែលអាចបង្កើតឡើងវិញបានដូចដើម</h2>
        <p>
          Build អាចបង្កើតឡើងវិញបានដូចដើម នៅពេល source ដូចគ្នាបង្កើតលទ្ធផលដូចគ្នាគ្រប់ byte។ នោះអនុញ្ញាតឱ្យអ្នកផ្ទៀងផ្ទាត់អ្វីដែលអ្នកបានចេញផ្សាយ
          ហើយជៀសវាងការ push layer ថ្មី នៅពេលគ្មានអ្វីផ្លាស់ប្តូរ។ ឧបសគ្គចម្បងគឺ timestamps នៅក្នុង archive ហើយ{' '}
          <code>project.build.outputTimestamp</code> ជួសជុលវា។
        </p>
        <p>
          Super POM របស់ Maven 3.10.0 ដែលជា version ក្នុង wrapper ដែល Spring Initializr បានបង្កើតសម្រាប់ sample កំណត់ property នោះជា{' '}
          <code>1980-02-01T00:00:00Z</code>។ នេះជាមូលហេតុដែលបញ្ជីក្នុងផ្នែកទី 2 មានកាលបរិច្ឆេទនោះ ហើយ clean builds ពីរបានផ្តល់
          hash ដូចគ្នា៖
        </p>
        <pre>
          <code>{REPRODUCIBLE_OUTPUT}</code>
        </pre>
        <p>ដើម្បីប្រើកាលបរិច្ឆេទផ្ទាល់ខ្លួន ដូចជាថ្ងៃ release ឬបើ Maven version របស់អ្នកមិនកំណត់វា សូមកំណត់វាដោយខ្លួនឯង៖</p>
        <pre>
          <code>{REPRODUCIBLE_POM}</code>
        </pre>
        <p>
          ជាមួយ property នោះ ធាតុក្នុង jar មានកាលបរិច្ឆេទ <code>11-04-2026 00:00</code>។ មានផលប៉ះពាល់ពីរ៖ build info
          ប្រើតម្លៃដូចគ្នា ដូច្នេះ endpoint <code>info</code> រាយការណ៍កាលបរិច្ឆេទនោះជាពេល build ហើយការកំណត់{' '}
          <code>time</code> ជា <code>{'${maven.build.timestamp}'}</code> ដូចក្នុងផ្នែកទី 11
          ផ្តល់ពេលវេលាពិត ប៉ុន្តែធ្វើឱ្យ jar ខុសគ្នារៀងរាល់ build។ ជ្រើសមួយ។ Git commit ក្នុង <code>info</code>{' '}
          ជាធម្មតាកំណត់អត្តសញ្ញាណ build បានល្អជាងពេលវេលា។
        </p>

        <h2>13. ការ deploy WAR បែបប្រពៃណី</h2>
        <p>
          Deploy ទៅ servlet container ខាងក្រៅ តែនៅពេលមានអ្វីមួយតម្រូវប៉ុណ្ណោះ។ អ្នកបាត់បង់ការគ្រប់គ្រង version
          និងការកំណត់របស់ server ហើយ Spring WebFlux មិនអាច deploy តាមវិធីនេះទាល់តែសោះ។ Container ត្រូវតែគាំទ្រ Servlet 6.1
          ដូចជា Tomcat 11។
        </p>
        <p>ដំបូង បន្ថែម <code>SpringBootServletInitializer</code> ដែលអនុញ្ញាតឱ្យ container ចាប់ផ្តើម application របស់អ្នក៖</p>
        <pre>
          <code>{WAR_INITIALIZER}</code>
        </pre>
        <p>
          បន្ទាប់មកប្តូរការវេចខ្ចប់ ហើយសម្គាល់ embedded server ជា provided ដើម្បីកុំឱ្យវាប៉ះទង្គិចជាមួយ container។ ជាមួយ{' '}
          <code>spring-boot-starter-parent</code> មិនត្រូវការអ្វីផ្សេងទៀតក្នុង Maven ទេ។ ក្នុង Gradle សូមប្រើ{' '}
          <code>providedRuntime</code> ជាជាង <code>compileOnly</code> ព្រោះ dependencies <code>compileOnly</code>{' '}
          បាត់ពី test classpath។
        </p>
        <pre>
          <code>{WAR_POM}</code>
        </pre>
        <pre>
          <code>{WAR_GRADLE}</code>
        </pre>
        <pre>
          <code>{WAR_LISTING}</code>
        </pre>
        <p>
          Jars ដែល provided ទៅនៅក្នុង <code>WEB-INF/lib-provided</code>។ Servlet container មិនខ្វល់ពីថតនោះទេ ចំណែក{' '}
          <code>WarLauncher</code> អានវា ដូច្នេះលទ្ធផលអាចទាំង deploy និងដំណើរការដោយខ្លួនឯងបាន។ យើងបាន deploy វាទៅ Tomcat ពិត
          ហើយរបៀបទាំងពីរដំណើរការ៖
        </p>
        <pre>
          <code>{WAR_TOMCAT_OUTPUT}</code>
        </pre>
        <p>
          ឈ្មោះឯកសារបានក្លាយជា context path គឺ <code>/bookstore</code>។ Port មកពី Tomcat ព្រោះ properties{' '}
          <code>server.*</code> កំណត់ embedded server ដែលមិនត្រូវបានប្រើនៅទីនេះ។
        </p>
        <h3>តើត្រូវសម្គាល់ Tomcat starter មួយណាជា provided</h3>
        <p>
          ប្រភពនានាមិនស្របគ្នា ហើយសម្រាប់ Maven រឿងនេះសំខាន់។ មគ្គុទ្ទេសក៍ how-to សម្គាល់{' '}
          <code>spring-boot-starter-tomcat</code> ជា provided ខណៈ migration guide របស់ 4.0 និយាយឱ្យប្តូរទៅ{' '}
          <code>spring-boot-starter-tomcat-runtime</code>។ យើងបានសាកល្បងមួយទីពីរលើ sample ដែលប្រើ Actuator នេះជាមួយ Maven។ វា build បាន
          ហើយដំណើរការជាមួយ <code>java -jar</code> បាន ប៉ុន្តែការ deploy វាទៅ Tomcat បានបរាជ័យ៖
        </p>
        <pre>
          <code>{WAR_FAILURE_OUTPUT}</code>
        </pre>
        <p>
          <code>spring-boot-tomcat</code> នៅក្នុង war តាមរយៈ <code>spring-boot-starter-webmvc</code> ហើយ metrics class របស់វាត្រូវការ{' '}
          <code>WebServer</code> ពី jar ដែលបានផ្លាស់ទីទៅ <code>lib-provided</code>។ ការបន្ថែម{' '}
          <code>spring-boot-web-server</code> ជា dependency ធម្មតាក៏បានជួសជុលការ deploy ដែរ។ សម្រាប់ Maven សូមប្រើ{' '}
          <code>spring-boot-starter-tomcat</code> ដូចបានបង្ហាញ ហើយត្រូវតេស្ត war លើ container ពិតជានិច្ច ព្រោះ{' '}
          <code>java -jar</code> មិនបានបង្ហាញការបរាជ័យនេះទេ។ បន្ទាត់ Gradle ខាងលើបានមកពីឯកសាររបស់ Gradle plugin
          ហើយមិនត្រូវបានដំណើរការទេ។
        </p>

        <h2>14. ការដំណើរការជា service</h2>
        <p>
          នៅលើ Linux server ដែលគ្មាន containers សូមឱ្យ systemd ចាប់ផ្តើម application ពេល boot, restart វានៅពេលបរាជ័យ
          និងប្រមូល logs របស់វា។ Unit នេះផ្អែកលើឧទាហរណ៍ផ្លូវការ ដោយបន្ថែមឯកសារ environment និងគោលការណ៍ restart។
          វាមិនត្រូវបានដំណើរការទេ ព្រោះម៉ាស៊ីនដែលប្រើសម្រាប់ទំព័រនេះគ្មាន systemd។
        </p>
        <pre>
          <code>{SYSTEMD_UNIT}</code>
        </pre>
        <pre>
          <code>{SYSTEMD_COMMANDS}</code>
        </pre>
        <ul>
          <li>
            <strong><code>SuccessExitStatus=143</code></strong> សំខាន់។ Java ចេញជាមួយ 143 បន្ទាប់ពី{' '}
            <code>SIGTERM</code> ដូចដែល sample បានធ្វើក្នុងការដំណើរការពិត ហើយបើគ្មានបន្ទាត់នេះ systemd
            កត់ត្រាការបញ្ឈប់ធម្មតាជាការបរាជ័យ។
          </li>
          <li>
            <strong>ដំណើរការជា user ដាច់ដោយឡែក</strong> ដែលគ្មាន login shell ហើយរក្សាឯកសារ secrets ឱ្យអានបានតែដោយ user នោះ។
          </li>
          <li>
            <strong>Fully executable jars លែងមានហើយ។</strong> Spring Boot 4.0 បានដក embedded launch scripts ចេញ
            ដូច្នេះមគ្គុទ្ទេសក៍ចាស់ៗដែល symlink jar ទៅ <code>/etc/init.d</code> ឬកំណត់ <code>executable</code> លើ plugin
            លែងអនុវត្តទៀតហើយ។ Migration guide ចង្អុលទៅជម្រើសផ្សេងដូចជា application plugin របស់ Gradle។
          </li>
          <li>
            <strong>នៅលើ Windows</strong> ប្រើ{' '}
            <Ext href="https://github.com/winsw/winsw">winsw</Ext> ដើម្បីដំណើរការ jar ជា service។
          </li>
        </ul>

        <h2>15. Graceful shutdown</h2>
        <p>
          នៅក្នុង Spring Boot 4.1 graceful shutdown បើកតាមលំនាំដើម៖ <code>server.shutdown</code> មានលំនាំដើម{' '}
          <code>graceful</code>។ ពេលទទួល <code>SIGTERM</code> server ឈប់ទទួល requests ថ្មី រង់ចាំ requests
          ដែលកំពុងដំណើរការ រួចបិទ application context។
        </p>
        <pre>
          <code>{GRACEFUL_OUTPUT}</code>
        </pre>
        <p>
          <code>spring.lifecycle.timeout-per-shutdown-phase</code> កំណត់ពេលរង់ចាំ ដោយមានលំនាំដើម 30 វិនាទី។ កំណត់{' '}
          <code>server.shutdown=immediate</code> ដើម្បីបិទវា។ Graceful shutdown ការពារតែ requests
          ដែលបានមកដល់រួចប៉ុណ្ណោះ ដូច្នេះវាត្រូវតែផ្គូជាមួយការផ្លាស់ប្តូរ routing របស់ platform ផ្ទាល់។
          ផ្នែកបន្ទាប់រៀបរាប់រឿងនេះសម្រាប់ Kubernetes។
        </p>

        <h2>16. មូលដ្ឋានគ្រឹះ Kubernetes</h2>
        <p>
          Spring Boot រកឃើញ Kubernetes ពីអថេរ environment <code>*_SERVICE_HOST</code> និង{' '}
          <code>*_SERVICE_PORT</code> ហើយ <code>spring.main.cloud-platform</code> សរសេរជំនួសការរកឃើញនេះ។ Manifest
          នេះបង្រួបបង្រួមការកំណត់ដែលពន្យល់ខាងក្រោម។ គ្មាន cluster ទេ ដូច្នេះវាមិនត្រូវបាន apply ទេ; <code>kubectl</code>{' '}
          បាន parse វាទៅជា typed objects ដោយគ្មាន server។
        </p>
        <pre>
          <code>{K8S_MANIFEST}</code>
        </pre>
        <h3>Probes</h3>
        <p>
          Groups liveness និង readiness បើកតាមលំនាំដើម ហើយ{' '}
          <Link to="/docs/spring-boot-production">Production</Link> ពន្យល់ពីអត្ថន័យរបស់វា រួមទាំងច្បាប់ថា liveness
          មិនត្រូវពឹងផ្អែកលើប្រព័ន្ធខាងក្រៅ។ Readiness ឆ្លើយ <code>OUT_OF_SERVICE</code> រហូតដល់ startup tasks ចប់
          ដូច្នេះ instance មិនទទួល traffic មុនពេលនោះ។ <code>startupProbe</code> នៅទីនេះអនុញ្ញាត 150 វិនាទី (5 x 30) មុនពេល
          liveness អនុវត្ត។
        </p>
        <h3>ការបញ្ឈប់ដោយមិនបាត់ requests</h3>
        <p>
          នៅពេល Kubernetes លុប pod ការដកវាចេញពី load balancers និងការផ្ញើ <code>SIGTERM</code> កើតឡើងក្នុងពេលតែមួយ
          ដូច្នេះមួយរយៈខ្លី traffic នៅតែអាចមកដល់ process ដែលឈប់ទទួលហើយ។ <code>preStop</code> sleep ខ្លីមួយបិទចន្លោះនោះ៖
        </p>
        <ol>
          <li>Pod ត្រូវបានសម្គាល់សម្រាប់លុប ហើយការ update routing ចាប់ផ្តើម។</li>
          <li><code>preStop</code> sleep ដំណើរការ 10 វិនាទី ខណៈ requests នៅតែមកដល់ និងត្រូវបានបម្រើ។</li>
          <li><code>SIGTERM</code> មកដល់ ហើយ graceful shutdown ចាប់ផ្តើម ដោយចំណាយពេលរហូតដល់ 30 វិនាទី។</li>
          <li>Process ចេញ។ បើ <code>terminationGracePeriodSeconds</code> អស់មុន វាទទួល <code>SIGKILL</code>។</li>
        </ol>
        <p>
          Grace period រាប់ពីដើម រួមទាំង sleep ហើយលំនាំដើមរបស់វាគឺ 30 វិនាទី។ ដូច្នេះជាមួយការងារដែលអាចមាន 10 + 30 វិនាទី
          វាត្រូវតែធំជាងនេះ ហេតុនេះបានជា 60 នៅទីនេះ។ Action <code>sleep</code> ត្រូវការ Kubernetes 1.32 ឬថ្មីជាងនេះ។ នៅលើ
          clusters ចាស់ជាងនេះ សូមប្រើ hook <code>exec</code> ដែលដំណើរការ <code>sh -c &quot;sleep 10&quot;</code>
          ដែលត្រូវការ shell នៅក្នុង image។
        </p>
        <h3>Memory និង CPU</h3>
        <p>
          JVM អានដែនកំណត់របស់ container ប៉ុន្តែតាមលំនាំដើម វាផ្តល់ដល់ heap តែមួយភាគបួននៃដែនកំណត់ memory ប៉ុណ្ណោះ។
          ការដំណើរការទាំងនេះបង្ហាញឥទ្ធិពលនៃការកំណត់នេះ នៅ 256 MiB និង 768 MiB ក្នុងចំណោម 1 GiB៖
        </p>
        <pre>
          <code>{HEAP_OUTPUT}</code>
        </pre>
        <p>
          កំណត់ <code>MaxRAMPercentage</code> ដើម្បីឱ្យ heap យកភាគច្រើននៃដែនកំណត់ ហើយទុកចន្លោះ ព្រោះ JVM ក៏ត្រូវការ
          memory នៅក្រៅ heap សម្រាប់ metaspace, thread stacks, JIT compiler និង direct buffers។ បើសរុបលើសដែនកំណត់
          kernel សម្លាប់ container ជាមួយ exit code 137 ដោយគ្មាន Java error អ្វីទាំងអស់។
        </p>
        <ul>
          <li>ចាប់ផ្តើមនៅ <code>-XX:MaxRAMPercentage=75.0</code> ហើយបន្ថយវាបើ pods ត្រូវ <code>OOMKilled</code> ខណៈ heap metrics មើលទៅល្អ។</li>
          <li>កំណត់ memory request ស្មើនឹង limit ដើម្បីកុំឱ្យ pod ត្រូវបានកាត់បន្ថយនៅពេល node មានសម្ពាធ។</li>
          <li>
            ប្រយ័ត្នជាមួយ CPU limits ទាប។ JVM កំណត់ទំហំ thread pools របស់វាពីចំនួនដែលវាឃើញ ហើយនៅ processor មួយ
            វាថែមទាំងប្តូរ garbage collector ទៀតផង៖
          </li>
        </ul>
        <pre>
          <code>{GC_OUTPUT}</code>
        </pre>
        <p>
          CPU limit ក៏កាត់បន្ថយការងារចាប់ផ្តើមដែល JVM ធ្វើជាដុំៗផងដែរ។ ក្រុមជាច្រើនកំណត់ CPU request ហើយគ្មាន limit
          ដូចខាងលើ ដើម្បីកុំឱ្យការចាប់ផ្តើមយឺត។ ទោះអ្នកជ្រើសអ្វីក៏ដោយ ត្រូវតេស្តជាមួយតម្លៃពិត។
        </p>
        <h3>ការកំណត់ និងការ scale</h3>
        <ul>
          <li>
            Relaxed binding របស់ Boot ភ្ជាប់ <code>SPRING_DATASOURCE_URL</code> ទៅ <code>spring.datasource.url</code>{' '}
            ដូច្នេះអថេរ environment ពី ConfigMap ឬ Secret មិនត្រូវការកូដទេ។ សម្រាប់ secrets ឯកសារដែល mount ជាមួយ{' '}
            <code>{'spring.config.import=optional:configtree:/run/secrets/'}</code> ល្អជាង ព្រោះអថេរ environment
            អាចលេចធ្លាយទៅក្នុង logs និង crash dumps។ មើល{' '}
            <Link to="/docs/spring-boot-configuration">ការកំណត់រចនាសម្ព័ន្ធ និង Profiles</Link>។
          </li>
          <li>
            សរសេរ log ទៅ stdout ហើយឱ្យ platform ប្រមូលវា។ កុំកំណត់ <code>logging.file.name</code>។
          </li>
          <li>
            Management port ដាច់ដោយឡែករក្សា Actuator ឱ្យនៅក្រៅ Service សាធារណៈ។ បើអ្នកប្រើវា probes ដំណើរការលើ web
            infrastructure ផ្សេងពី application;{' '}
            <Link to="/docs/spring-boot-production">Production</Link> បង្ហាញរបៀបបម្រើវាពី port ចម្បង។
          </li>
          <li>
            នៅលើ cloud platform Boot បើកការគ្រប់គ្រង forwarded headers ដោយស្វ័យប្រវត្តិ ដោយសន្មតថា instances
            អាចទៅដល់បានតែពីបណ្តាញដែលទុកចិត្ត។ បើរឿងនោះមិនពិតទេ សូមកំណត់ <code>server.forward-headers-strategy=none</code>។
          </li>
        </ul>

        <h2>17. Cloud platforms</h2>
        <div className="doc__table">
          <table>
            <thead>
              <tr>
                <th>Platform</th>
                <th>របៀបដែល application ដំណើរការ</th>
                <th>អ្វីដែលត្រូវដឹង</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Cloud Foundry</td>
                <td><code>cf push</code> ជាមួយ jar; Java buildpack បន្ថែម runtime</td>
                <td>Extract archives មុនពេលដំណើរការ។ ទៅដល់ applications នៅ port 8080 តាមលំនាំដើម ដូច្នេះ management port ដាច់ដោយឡែកត្រូវការ route ផ្ទាល់ខ្លួន</td>
              </tr>
              <tr>
                <td>Heroku</td>
                <td><code>Procfile</code> ដែល deploy ដោយ <code>git push</code></td>
                <td>កំណត់ port ក្នុង <code>$PORT</code>; អ្នកត្រូវបញ្ជូនវាទៅ application</td>
              </tr>
              <tr>
                <td>AWS ECS</td>
                <td>Container image នៅលើ EC2 ឬ Fargate</td>
                <td>Boot រកឃើញវាតាម <code>AWS_EXECUTION_ENV</code></td>
              </tr>
              <tr>
                <td>AWS Elastic Beanstalk</td>
                <td>Jar នៅលើ platform Java SE ឬ war នៅលើ platform Tomcat</td>
                <td>គួរប្រើ jar</td>
              </tr>
              <tr>
                <td>OpenShift</td>
                <td>Image ឬ S2I builder</td>
                <td>ដំណើរការ containers ក្រោម user ID ចៃដន្យ ដូច្នេះកុំពឹងផ្អែកលើ ID ជាក់លាក់</td>
              </tr>
              <tr>
                <td>Azure, Google Cloud</td>
                <td>Container image នៅលើ services container ឬ Kubernetes របស់វា ឬ services សម្រាប់ Java application របស់វា</td>
                <td>ដើរតាមមគ្គុទ្ទេសក៍ Spring Boot របស់អ្នកផ្តល់សេវានីមួយៗ</td>
              </tr>
            </tbody>
          </table>
        </div>
        <pre>
          <code>{CF_PUSH}</code>
        </pre>
        <pre>
          <code>{HEROKU_PROCFILE}</code>
        </pre>
        <p>
          គ្មានគណនី cloud ទេ ដូច្នេះទាំងនេះមិនត្រូវបានដំណើរការទេ។ បន្ទាត់ Heroku បានមកពីមគ្គុទ្ទេសក៍ផ្លូវការ។
          ទោះអ្នកប្រើ platform ណាក៏ដោយ ច្បាប់នៅដដែល៖ bind ទៅ port ដែលវាផ្តល់ឱ្យ សរសេរ log ទៅ stdout គ្រប់គ្រង{' '}
          <code>SIGTERM</code> ហើយយកការកំណត់ពី environment។
        </p>

        <h2>18. CI pipeline</h2>
        <p>
          GitHub Actions workflow នេះតេស្តរាល់ push និង pull request។ នៅលើ <code>main</code> វាក៏ build image ហើយ push វា
          ដោយដាក់ tag ជា commit SHA។ Versions របស់ actions គឺជា major versions ចុងក្រោយនៅខែវិច្ឆិកា ឆ្នាំ 2026។ Workflow
          ត្រូវបានពិនិត្យថាជា YAML ត្រឹមត្រូវ ប៉ុន្តែមិនទាន់ត្រូវបានដំណើរការទេ។
        </p>
        <pre>
          <code>{CI_WORKFLOW}</code>
        </pre>
        <ul>
          <li><strong>ដាក់ tag លើ images ជា commit SHA</strong> មិនមែន <code>latest</code> ទេ ដើម្បីឱ្យអ្នកដឹងថាអ្វីកំពុងដំណើរការ ហើយអាច roll back ទៅ version ជាក់លាក់។</li>
          <li><strong>Build ម្តង ហើយ promote។</strong> Deploy image ដដែលទៅ staging និង production ហើយកុំ build ឡើងវិញសម្រាប់នីមួយៗ។</li>
          <li><strong>ដំណើរការ <code>verify</code> មុន build image</strong> ដើម្បីឱ្យតេស្តដែលបរាជ័យបញ្ឈប់ pipeline។ Dockerfile ចម្លង jar ដែលតេស្តទាំងនោះបានដំណើរការលើ។</li>
          <li>
            <strong>ចូលចិត្ត buildpacks?</strong> ជំនួសជំហាន Docker ទាំងបីដោយ{' '}
            <code>./mvnw spring-boot:build-image -Dspring-boot.build-image.publish=true</code> ដោយបញ្ជូនឈ្មោះ image និង
            credentials របស់ registry ដូចបង្ហាញក្នុងផ្នែកទី 7។
          </li>
          <li><strong>Scan អ្វីដែលអ្នកចេញផ្សាយ។</strong> បន្ថែមការ scan ចំណុចខ្សោយរបស់ image ហើយផ្សាយ SBOM; <Link to="/docs/spring-boot-production">Production</Link> បង្ហាញរបៀបបង្កើតវា។</li>
        </ul>

        <h2>19. ការដោះស្រាយបញ្ហា</h2>
        <ul>
          <li>
            <strong><code>no main manifest attribute, in bookstore-0.0.1-SNAPSHOT.jar.original</code>៖</strong> jar
            នេះមិនត្រូវបាន repackage ទេ ដូច្នេះវាគ្មាន launcher។ ដំណើរការ jar ដែល repackage រួច ហើយពិនិត្យថា{' '}
            <code>spring-boot-maven-plugin</code> ត្រូវបានប្រកាស។ បើគ្មាន parent POM សូមបន្ថែម execution{' '}
            <code>repackage</code> ដោយខ្លួនឯង។
          </li>
          <li>
            <strong><code>{"Error: Unsupported jarmode 'tools'"}</code>៖</strong> jar ត្រូវបាន build ដោយគ្មាន tools jar។ ដក{' '}
            <code>{'<includeTools>false</includeTools>'}</code> ចេញ ហើយ build ឡើងវិញ។
          </li>
          <li>
            <strong>
              <code>Web server failed to start. Port 8080 was already in use.</code>៖
            </strong>{' '}
            process ផ្សេងកំពុងកាន់ port នោះ។ បញ្ឈប់វា ឬកំណត់ <code>server.port</code>។
          </li>
          <li>
            <strong>Exit code 137 ដោយគ្មាន error ក្នុង log៖</strong> kernel បានសម្លាប់ process ព្រោះលើសដែនកំណត់ memory។
            ពិនិត្យស្ថានភាព <code>OOMKilled</code> របស់ container ហើយបន្ថយ <code>MaxRAMPercentage</code> ឬបង្កើនដែនកំណត់។
          </li>
          <li>
            <strong>Exit code 143៖</strong> ការបញ្ឈប់ធម្មតាបន្ទាប់ពី <code>SIGTERM</code> មិនមែនការគាំងទេ។
            ប្រាប់កម្មវិធីត្រួតពិនិត្យរបស់អ្នកឱ្យចាត់ទុកវាជាជោគជ័យ។
          </li>
          <li>
            <strong>Requests បរាជ័យមួយរយៈខ្លីរាល់ពេល deploy៖</strong> traffic កំពុងទៅដល់ pods ដែលកំពុងបិទ។ បន្ថែម{' '}
            <code>preStop</code> sleep ហើយពិនិត្យ <code>terminationGracePeriodSeconds</code>។
          </li>
          <li>
            <strong>Container ចំណាយពេល timeout ពេញដើម្បីឈប់៖</strong> <code>SIGTERM</code> មិនទៅដល់ Java ទេ។
            ប្រើទម្រង់ exec របស់ <code>ENTRYPOINT</code>។
          </li>
          <li>
            <strong>Pods restart ជារង្វិលជុំកំឡុងពេលចាប់ផ្តើម៖</strong> liveness បរាជ័យមុនពេល application រួចរាល់។ បន្ថែម{' '}
            <code>startupProbe</code> ឬបង្កើន <code>failureThreshold</code> របស់វា។
          </li>
          <li>
            <strong><code>[error  ][aot] shared class paths mismatch</code> ឬការចាប់ផ្តើមមិនលឿនជាងមុន៖</strong>{' '}
            អ្នកប្រហែលជាកំពុងដំណើរការ uber jar ឬ JVM ឬ classpath អាចខុសពី training run។ ដំណើរការពីទម្រង់ extract
            ហើយពិនិត្យដោយ <code>-Xlog:class+load:file=aot-cache.log</code>។
          </li>
          <li>
            <strong><code>java.lang.ClassNotFoundException: org.springframework.boot.web.server.WebServer</code> ពេល deploy war៖</strong>{' '}
            jar នោះនៅក្នុង <code>WEB-INF/lib-provided</code>។ សម្គាល់ <code>spring-boot-starter-tomcat</code> ជា provided
            ដូចដែលផ្នែកទី 13 បង្ហាញ។
          </li>
          <li>
            <strong><code>API version specified, but no ApiVersionStrategy configured</code> ជាមួយ <code>loader.path</code>៖</strong>{' '}
            ក្នុងការដំណើរការរបស់យើង <code>application.properties</code> នៅក្នុងថតនោះបានបាំងឯកសារដែលវេចខ្ចប់។ ប្តូរឈ្មោះវា។
          </li>
          <li>
            <strong>Training run បរាជ័យកំឡុងពេល <code>docker build</code>៖</strong> bean មួយបានភ្ជាប់ទៅ service ដែលមិនមាន។
            បង្កើតវាឡើងវិញដោយ <code>-Dspring.context.exit=onRefresh</code> រួចកំណត់ application កុំឱ្យភ្ជាប់មុនពេលកំណត់។
          </li>
          <li>
            <strong>Property មួយគ្មានឥទ្ធិពលជាមួយ AOT៖</strong> វាសម្រេចថា bean មានឬអត់ ហើយរឿងនោះត្រូវបានកំណត់ថេរពេល build។
            កំណត់វាកំឡុងពេល build វិញ។
          </li>
          <li>
            <strong>Class ឬ resource បាត់តែក្នុង native image៖</strong> GraalVM មិនអាចមើលឃើញវា។ បន្ថែម hint ឬប្រើ tracing
            agent ដើម្បីរកអ្វីដែលត្រូវការ។
          </li>
          <li>
            <strong>ពេល build ក្នុង <code>info</code> គឺ 1980៖</strong> timestamp ថេររបស់ Maven 3.10; មើលផ្នែកទី 12។
          </li>
          <li>
            <strong>រាល់ការ push image មានទំហំពេញ៖</strong> អ្នកកំពុងចម្លង uber jar ជាជំហានតែមួយ។ ប្រើ Dockerfile ដែលមាន layers។
          </li>
        </ul>

        <h2>បញ្ជីពិនិត្យ</h2>
        <ul>
          <li>Artifact ដដែលឆ្លងកាត់គ្រប់ environment ហើយការកំណត់មកពីខាងក្រៅវា។</li>
          <li>Images ប្រើ Dockerfile ដែលមាន layers, ទម្រង់ exec របស់ <code>ENTRYPOINT</code> និង user ដែលមិនមែន root។</li>
          <li>Images មាន tag ជា version ឬ commit SHA ហើយត្រូវបាន build ឡើងវិញជាប្រចាំសម្រាប់ការជួសជុលសុវត្ថិភាព។</li>
          <li>នៅលើ Java 25 AOT cache ត្រូវបានសាកល្បង ហើយឥទ្ធិពលរបស់វាត្រូវបានវាស់។</li>
          <li>Native និង Spring AOT ត្រូវបានប្រើតែបន្ទាប់ពីពិនិត្យថាដែនកំណត់ពេល build របស់វាធ្វើឱ្យអ្វីខូច។</li>
          <li><code>MaxRAMPercentage</code> ត្រូវបានកំណត់ ហើយដែនកំណត់ memory ត្រូវបានតេស្តក្រោម load ពិត។</li>
          <li>Kubernetes ប្រើ probes ទាំងបី <code>preStop</code> sleep និង grace period ដែលគ្រប់គ្រាន់។</li>
          <li>Liveness មិនពឹងផ្អែកលើប្រព័ន្ធខាងក្រៅ។</li>
          <li>Logs ទៅ stdout ហើយ secrets មិននៅក្នុង image។</li>
          <li>CI ដំណើរការតេស្តមុន build image ហើយ deployments អាច roll back ទៅ version ជាក់លាក់បាន។</li>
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
