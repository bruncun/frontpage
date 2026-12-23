# 1. Stack

Status: accepted.

Next.js, TypeScript, pnpm and Nx. GraphQL Yoga and Apollo Client. DynamoDB, Cognito and SST on AWS.
React Compiler is on, so do not add `useMemo` or `useCallback` without a measured reason. Radix with CSS Modules (not Tailwind). MiniSearch, not OpenSearch, because OpenSearch has a fixed
cost. SSM Parameter Store, not Secrets Manager, for the same reason. AI summaries use a free model
tier behind an interface, never a personal subscription.

TypeScript 6, ESLint 9 and Prettier. TypeScript 7, Oxlint and Vite+ are not adopted: little gain
today, and typescript-eslint does not support TypeScript 7. Node 24 is the deploy target.
