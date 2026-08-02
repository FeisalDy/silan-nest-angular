# Silan Frontend Specification

## Tech Stack

- Angular 21 (Signals, SSR, Hydration)
- Tailwind CSS + Angular Material
- JWT via localStorage

## Domain Structure

- /features/auth: Login/Register logic
- /features/novels: Browse, Search, Details
- /features/reader: Chapter reading view (Signals-based state)
- /features/admin: Import tools & Queue monitoring

# Authentication & Authorization Specification

## 1. Token Management

- **Storage:** Store the JWT in `localStorage` under the key `silan_auth_token`.
- **Lifecycle:** On 401 Unauthorized responses, clear the token and redirect to `/login`.
- **Interception:** Every outgoing request to the API must include the header:
  `Authorization: Bearer <token>`.

## 2. User Roles

The backend returns a user object with a `role` field.

- **GUEST:** Can browse novels and read chapters.
- **editor:** Can access the "Import Novel" tools.
- **admin:** Full access to "Queue Monitor," "Import Tools," and user management.

## 3. Route Guard Logic

- **Public Routes:** `/`, `/browse`, `/novel/:id`, `/chapter/:id`.
- **Protected Routes:** * `/profile` (Requires AUTH)
    - `/admin/**` (Requires AUTH + Role: admin or editor)

## 4. UI Behavior (Signals)

- Create an `AuthState` signal: `isAuthenticated = signal<boolean>(false)`.
- Create a `UserRole` signal: `currentUser = signal<User | null>(null)`.
- The Navbar must reactively hide/show the "Import" link based on the `currentUser().role`.

## 5. SessionGuard Integration

The frontend must mirror the backend `SessionGuard`. If the backend session expires (detected via 401), the frontend must trigger the `Logout` flow immediately to keep the state in sync.
