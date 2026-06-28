## ADDED Requirements

### Requirement: Typed document and category model

The system SHALL define documents and categories as typed TypeScript data, where each category has a unique identifier and title, and each document has a unique identifier, slug, title, category reference, and body content.

#### Scenario: Catalog is type-checked

- **WHEN** a developer builds the project
- **THEN** TypeScript validates that every document references an existing category and that required fields are present, failing the build if not

#### Scenario: Document slugs are unique

- **WHEN** the catalog is loaded
- **THEN** each document has a slug that is unique across the catalog and is used to form its route path

### Requirement: Category-grouped navigation

The system SHALL render sidebar navigation in which documents are grouped under their categories, with each category shown as a heading followed by the documents it contains.

#### Scenario: Documents appear under their category

- **WHEN** a user views the sidebar
- **THEN** each document is listed beneath the heading of the category it belongs to

#### Scenario: Active document is indicated

- **WHEN** a user is viewing a specific document
- **THEN** that document's entry in the sidebar is visually marked as active

### Requirement: Individual document page

The system SHALL render an individual document page that displays the document's title and body content based on the slug in the URL.

#### Scenario: Render document by slug

- **WHEN** a user navigates to a document's route by its slug
- **THEN** the page displays that document's title and body content

### Requirement: Home page lists categories and documents

The system SHALL provide a home page that lists every category and the documents within it, each document linking to its page.

#### Scenario: Home lists the catalog

- **WHEN** a user opens the home page
- **THEN** all categories are shown, each with links to its documents

### Requirement: Seed documents

The catalog SHALL include at least 4 seed documents distributed across categories, each with placeholder body content that can be replaced later.

#### Scenario: Four seed documents are present

- **WHEN** the application loads the catalog
- **THEN** at least 4 documents are available and reachable through the navigation
