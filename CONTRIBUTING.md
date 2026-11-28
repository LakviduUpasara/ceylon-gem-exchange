# Contributing to CGX – Ceylon Gem Exchange

## Branching Strategy

- `main`: Production-ready releases only.
- `develop`: Integration branch for completed features.
- `feature/<name>`: New feature modules or enhancements.
- `fix/<name>`: Bug fixes targeting `develop`.
- `hotfix/<name>`: Urgent production fixes branched from `main`.
- `release/<version>`: Release preparation and stabilization.

## Coding Standards

1. **TypeScript Strict Mode:** Never use `any` unless strictly justified and isolated.
2. **Absolute Imports:** Always use `@/` path aliases.
3. **Feature Isolation:** Keep business logic inside `src/features/<module>/` and avoid circular imports between features.
4. **Server-Only Boundaries:** Privileged Supabase clients and secrets must import `"server-only"`.
5. **Validation:** Validate all API and form inputs with Zod schemas.
6. **Checks:** Run `npm run lint`, `npm run typecheck`, `npm run test:unit`, and `npm run build` before opening a pull request.
