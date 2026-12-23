# 8. Security and privacy

Status: accepted.

- Server requests to user URLs (feeds, OPML): `http` and `https` only. Block private, loopback and
  cloud metadata addresses after DNS resolution and on each redirect. Limit size, time (10 seconds)
  and redirects.
- The XML parser rejects external entities.
- Sanitize feed HTML on the server with a maintained library. Set a Content Security Policy.
- Limit GraphQL depth and cost. Rate limit guests, feed adds and AI requests.
- IAM roles get the least privilege.
- Analytics only after consent. Provide a privacy page and account deletion.
