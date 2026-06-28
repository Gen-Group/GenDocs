## ADDED Requirements

### Requirement: React + Vite + TypeScript application

The system SHALL be a single-page application built with React, Vite, and TypeScript, runnable in development and producible as a static build.

#### Scenario: Development server starts

- **WHEN** a developer runs the dev script (`npm run dev`)
- **THEN** Vite serves the app locally and the home page renders without TypeScript or runtime errors

#### Scenario: Production build succeeds

- **WHEN** a developer runs the build script (`npm run build`)
- **THEN** TypeScript type-checking passes and Vite emits a static bundle to the output directory

### Requirement: Application layout

The system SHALL render a persistent layout consisting of a header, a sidebar navigation region, and a main content area on every page.

#### Scenario: Layout is present on every route

- **WHEN** a user views any route in the app
- **THEN** the header, sidebar, and main content area are all visible, and only the main content area changes between routes

### Requirement: Client-side routing

The system SHALL provide client-side routing between the home page and individual document pages, with each document reachable by a unique URL path.

#### Scenario: Navigate to a document

- **WHEN** a user clicks a document entry in the sidebar
- **THEN** the app updates the URL to that document's path and renders the document in the content area without a full page reload

#### Scenario: Home route renders the landing page

- **WHEN** a user opens the application root path
- **THEN** the home/landing page is rendered in the content area

#### Scenario: Unknown route is handled

- **WHEN** a user navigates to a path that does not match any document
- **THEN** the app renders a "not found" state within the layout rather than crashing
