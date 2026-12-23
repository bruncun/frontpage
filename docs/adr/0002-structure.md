# 2. Project structure

Status: accepted.

Bulletproof-react in an Nx monorepo. Dependencies flow one way: shared, features, app. Features do
not import each other. ESLint zones and Nx module boundaries enforce this.
