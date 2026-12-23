# 6. AWS operations

Status: accepted. Confirm free limits in the AWS documents before the first deploy.

| Need               | Service                                                     |
| ------------------ | ----------------------------------------------------------- |
| Logs               | CloudWatch Logs, structured JSON, 14-day retention          |
| Metrics and alarms | CloudWatch alarms, SNS email                                |
| Traces             | X-Ray                                                       |
| Config and secrets | SSM Parameter Store, standard tier (SST secrets)            |
| Scheduled refresh  | EventBridge Scheduler, SQS with a dead-letter queue, Lambda |
| Deploy             | SST, with GitHub Actions through OIDC (no stored keys)      |
| Preview            | One SST stage for each PR, removed on close                 |
| Cost control       | AWS Budgets alarm, before the first deploy                  |

The account must be on a paid plan or a legacy free tier, because a new "Free plan" account closes
after a limited period. Do not add services with a fixed cost (Secrets Manager, Route 53 zone,
CloudWatch RUM or Synthetics).

Client error reports go to our own endpoint and then to CloudWatch.
