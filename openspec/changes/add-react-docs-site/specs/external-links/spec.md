## ADDED Requirements

### Requirement: Typed external links model

The system SHALL define external links as typed TypeScript data, where each link has a title and an absolute URL.

#### Scenario: Links are type-checked

- **WHEN** a developer builds the project
- **THEN** TypeScript validates that each link has a non-empty title and URL

### Requirement: External links navigation group

The system SHALL render the external links as a distinct, labeled group in the navigation, separate from the document categories.

#### Scenario: Links group is rendered

- **WHEN** a user views the navigation
- **THEN** the external links appear together under a dedicated heading, visually distinct from the document categories

#### Scenario: Link opens externally

- **WHEN** a user clicks an external link
- **THEN** the browser navigates to the link's URL, opening it in a new tab with safe `rel` attributes

### Requirement: Seed external links

The navigation SHALL include at least 4 seed external links, each with a placeholder title and URL that can be replaced later.

#### Scenario: Four seed links are present

- **WHEN** the application loads
- **THEN** at least 4 external links are available in the links navigation group
