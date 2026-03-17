# SilanAngularv2

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 21.2.2.

## Phase 2 API Layer

The frontend now includes typed domain models and API services aligned with `openapi.yaml`:

- Auth models and service: `src/app/core/api/models/auth.models.ts`, `src/app/core/api/services/auth-api.service.ts`
- Novel and chapter models: `src/app/core/api/models/novel.models.ts`, `src/app/core/api/models/chapter.models.ts`
- Novels service: `src/app/core/api/services/novels-api.service.ts`
- Signal-based session state: `src/app/core/auth/auth-state.service.ts`
- Login flow page: `src/app/features/auth/login/login.page.ts`

Current login normalization supports token fields `token`, `accessToken`, or `jwt` from `/auth/login`.

## Phase 3 Shared Sepia UI

Shared UI components are now available in `src/app/shared/ui`:

- `button/sepia-button.component.ts` - Material-backed action button with variants (`primary`, `secondary`, `warn`, `ghost`)
- `input/sepia-input.component.ts` - Material form input with `ControlValueAccessor` support for reactive forms
- `card/sepia-card.component.ts` - Paper-like card wrapper for feature surfaces

Tailwind + Material integration files:

- `tailwind.config.js`
- `.postcssrc.json`
- `src/styles.css` (Tailwind layers + Sepia tokens + Material overrides)

Phase 3 tests:

- `src/app/shared/ui/button/sepia-button.component.spec.ts`
- `src/app/shared/ui/input/sepia-input.component.spec.ts`
- `src/app/shared/ui/card/sepia-card.component.spec.ts`

## Phase 4 Novels + Reader Features

Signal stores and feature pages now drive browse/detail/reader behavior:

- `src/app/features/novels/novels-feature.store.ts`
- `src/app/features/reader/chapter/reader-feature.store.ts`
- `src/app/features/novels/browse/browse.page.ts`
- `src/app/features/novels/novel-detail/novel-detail.page.ts`
- `src/app/features/reader/chapter/chapter-reader.page.ts`

Reader route format:

- `/novel/:novelId/chapter/:volumeNumber/:chapterNumber`
- `/novel/:novelId/chapter/:volumeNumber/:chapterNumber/:chapterSubNumber`

Reader store prefetches adjacent chapters using `navigation.prev` and `navigation.next` metadata.

## Phase 5 Admin Import Queue

Admin queue monitoring is now implemented with signal polling and Angular Material progress bars:

- `src/app/features/admin/dashboard/admin-import-queue.store.ts`
- `src/app/features/admin/dashboard/admin-dashboard.page.ts`
- `src/app/features/admin/dashboard/admin-import-queue.store.spec.ts`

Behavior:

- Dashboard visibility is restricted to `admin` role.
- Track a `jobId` manually and monitor status updates.
- Polls `GET /novels/import/{jobId}/status` every 5 seconds while any job remains `queued` or `processing`.
- Progress bar color mapping: `failed -> warn`, `processing -> primary`, `queued -> accent`.

## Quick Verification

```bash
npm run test -- --watch=false
npm run build
```

## Development server

To start a local development server, run:

```bash
ng serve
```

Once the server is running, open your browser and navigate to `http://localhost:4200/`. The application will automatically reload whenever you modify any of the source files.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Building

To build the project run:

```bash
ng build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

## Running unit tests

To execute unit tests with the [Vitest](https://vitest.dev/) test runner, use the following command:

```bash
ng test
```

## Running end-to-end tests

For end-to-end (e2e) testing, run:

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.
