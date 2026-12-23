# 1. Stack

Status: accepted.

Next.js, TypeScript, pnpm and Nx. GraphQL Yoga and Apollo Client. DynamoDB, Cognito and SST on AWS.
Radix with CSS Modules. MiniSearch for search.

Constraints that a later change must respect:

- No service with a fixed monthly cost. Use SSM Parameter Store for secrets.
- AI features use a free model tier behind an interface, never a personal subscription.
- TypeScript stays on 6 and ESLint on 9 until the lint plugins support newer versions.
- Node 24 is the deploy target.
- React Compiler is on. Do not add `useMemo` or `useCallback` without a measured reason.
