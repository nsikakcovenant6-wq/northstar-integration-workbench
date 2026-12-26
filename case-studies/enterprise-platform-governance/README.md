# Enterprise Platform Governance & CI/CD Security

> **Portfolio case study — learning-based architecture proposal.** This is a documented design exercise based on Microsoft DevOps Platforms & Source Control coursework. It is not a claim that these controls have been deployed in a production Azure DevOps organization.

## Executive summary

This case study designs a safer Azure DevOps operating model for a fictional financial-services company whose marketing site, HR portal and mobile-banking application share one project and one self-hosted agent pool.

The proposed design separates workloads, limits permissions by role, places independent approval gates around production releases, and preserves evidence for audits.

## The problem

A single shared project and agent pool create several risks:

- Marketing developers may receive access broader than their job requires.
- Development jobs may run on infrastructure also trusted for production deployment.
- One person may be able to write code and approve its production release.
- Short native log-retention periods may leave insufficient evidence for a later audit.

## Proposed project architecture

| Project | Workloads | Boundary |
|---|---|---|
| IF-MobileBanking-Prod | Mobile banking, banking APIs and production infrastructure definitions | Highest sensitivity; restricted engineering and release access |
| IF-Internal-HR | HR portal and employee workflows | HR engineering and authorized administrators |
| IF-Public-Marketing | Public website, CMS and campaign assets | No access to banking or HR production resources |
| IF-Platform-Shared | Versioned pipeline templates, infrastructure modules and security policies | Platform team controls changes; application teams consume approved versions |

Projects are separated by workload sensitivity and operational responsibility. Project boundaries reduce accidental access, but must be combined with explicit repository, pipeline, environment and resource permissions.

## Agent-pool strategy

- **mobile-nonprod-ci:** Ephemeral agents for pull-request validation, tests and non-production builds. No production credentials or production network route.
- **mobile-prod-cd:** Dedicated hardened agents used only by authorized production release pipelines. Access is restricted and deployment credentials are narrowly scoped.
- **general-shared-ci:** Standard hosted agents for marketing and suitable non-sensitive HR builds.

The separation prevents an untrusted build from sharing a machine or credentials with production deployment work. Pool permissions must be restricted to approved pipelines.

## Governance controls

### Role-based access control

Create job-specific groups rather than relying on broad default membership:

- **MobileBanking-Developers:** create branches, commit to feature branches and open pull requests; cannot approve production releases or bypass branch policies.
- **QA-Analysts:** run and verify QA deployments; cannot change protected production code or approve their own work.
- **Release-Approvers:** approve production deployment checks; do not receive repository write access merely because they approve releases.
- **Platform-Admins:** manage organization-level platform configuration with tightly controlled administrative access.
- **Internal-Auditors:** read-only access to the evidence they need.

Grant each identity only the permissions needed for its role. Review group membership regularly.

### Environments and approvals

Use separate Development, QA, Staging and Production environments. Apply automated tests and security checks before promotion. Production requires approval by an independent release approver and, where required by policy, a business/change owner. Disable self-approval, restrict permitted source branches and use deployment windows where appropriate.

### Branch protection

Protect the main/release branches. Require pull requests, independent reviewers, successful build and security checks, resolved review comments and linked change records. Restrict force pushes and policy bypasses. Use CODEOWNERS or equivalent ownership rules for sensitive paths.

### Service connections and secrets

Use workload identity federation where supported instead of long-lived secrets. Scope each connection to the required project, environment and Azure resource. Do not grant access to every pipeline by default. Store application secrets in a managed vault such as Azure Key Vault and retrieve them at runtime through an authorized connection.

## Audit evidence and retention

| Evidence | Collection approach | Retention approach |
|---|---|---|
| Organization audit events | Azure DevOps Auditing Streams | Export to central monitoring, then archive to immutable storage |
| Pipeline runs and logs | Pipeline run records, logs and retained artifacts | Extend project retention settings; preserve required production evidence externally |
| Approvals | Environment approval/check history and linked release records | Export or retain with the associated change evidence |
| Repository events | Git commits, pull requests, branch-policy and audit events | Preserve Git history and export relevant audit events |

For this exercise, use the assignment's stated SOX seven-year evidence target as the design requirement. Do not assume that a single Log Analytics workspace alone provides seven years of online retention: the proposed design uses Log Analytics for searchable operational retention and an immutable archive for the remaining period. Confirm the applicable legal, contractual and organizational retention policy before implementation.

The coursework describes Azure DevOps audit logs as having a 90-day default retention period and pipeline runs as having a 30-day default. These defaults are not sufficient for the stated seven-year target. Configure the project pipeline retention policy and use Auditing Streams to export organization events. Retain pipeline artifacts, approval evidence and repository events in an independently managed archive as required.

## Performance and capacity measurement

This governance design is complemented by a CI/CD performance review. Track:

- **Queue wait time:** time a job waits for an available agent.
- **Run duration:** time from job start to completion.
- **Agent utilization:** proportion of time agents are busy.
- **Concurrency:** number of jobs that can run at once.

Investigate scheduling, workload placement and slow pipeline stages before requesting more parallel-job capacity. Record before-and-after measurements and compare performance with monthly cost. Never invent improvement percentages: populate them only after collecting actual telemetry.

## Validation checklist

- [ ] Workloads are separated into projects with reviewed permissions.
- [ ] Developer, QA and release responsibilities are distinct.
- [ ] Production environment requires independent approval.
- [ ] Protected branches require review and passing checks.
- [ ] Service connections are narrowly scoped and pipeline-authorized.
- [ ] Secrets are stored outside source code.
- [ ] Audit, pipeline, approval and repository evidence has a documented retention destination.
- [ ] Queue time, run duration, utilization and cost are reviewed periodically.

## Skills demonstrated

Azure DevOps architecture, platform governance, RBAC, segregation of duties, least privilege, CI/CD security, environment approvals, Git branch protection, service connection security, audit logging, retention planning and pipeline performance measurement.

## Learning provenance

Based on the Microsoft **DevOps Platforms & Source Control** course, including *Designing for SOX and ISO 27001 Compliance*, *Analyzing Pipeline Telemetry* and *Step-by-Step: Adjusting Agent Concurrency for Cost Efficiency*. The architecture and controls are a proposed design exercise, not evidence of a live production deployment.
