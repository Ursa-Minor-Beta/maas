# Security Policy

> **Please do not report security vulnerabilities through public issues, discussions, or pull requests.**

Thank you for helping keep MAAS and its users safe.

## Supported versions

MAAS is under active development and does not yet publish versioned releases. Breaking changes may occur.

| Version                      | Supported |
| ---------------------------- | --------- |
| Latest commit on `main`      | Yes       |
| Older commits, forks, tags   | No        |

Security fixes are applied to `main` only. If you run MAAS, please keep your deployment up to date. Once tagged releases exist, this table will be updated.

## Reporting a vulnerability

Report them privately using either option:

- **GitHub private vulnerability reporting (preferred):** open the repository's [Security tab](https://github.com/Ursa-Minor-Beta/maas/security) and click **Report a vulnerability**.

Please include as much of the following as you can:

- The type of issue (e.g., authentication bypass, command injection, sensitive data exposure)
- The affected component, route, or source file
- The commit hash you tested against
- Step-by-step instructions to reproduce, ideally with a minimal proof of concept
- The impact and how an attacker could exploit it
- Your suggested fix, if you have one

## What to expect

- **Acknowledgment:** within 3 business days.
- **Assessment:** we will confirm the issue, determine severity, and may ask for more details.
- **Fix:** we will work on a fix and keep you updated on progress. Timelines depend on severity and complexity.
- **Disclosure:** once a fix is available, we will publish a GitHub security advisory. We follow coordinated disclosure and ask for up to 90 days before public disclosure.
- **Credit:** with your permission, we will credit you in the advisory.

## Scope

In scope (this repository, `Ursa-Minor-Beta/maas`):

- Authentication flows: Bearer token validation, protected routes
- Command injection vulnerabilities in device automation commands
- Session management issues (creation, isolation, cleanup)
- Sensitive data exposure in API responses or logs
- Insecure handling of user input in command parameters
- Path traversal or unauthorized file access
- Denial of service through resource exhaustion (sessions, device connections)

Out of scope:

- Vulnerabilities in third-party dependencies with no impact on MAAS (report those upstream, but let us know if we're affected)
- Vulnerabilities in the separate [agent-device](https://github.com/anthropics/agent-device) library (please report them in that repository)
- Vulnerabilities in the [agent-factory](https://github.com/Ursa-Minor-Beta/agent-factory) or [agent-factory-ui](https://github.com/Ursa-Minor-Beta/agent-factory-ui) repositories (please report them in those repositories)
- Weaknesses that require a deployment that ignores security best practices
- Automated scanner output without a demonstrated impact

## Deployment hardening

If you deploy MAAS:

- Always set `API_TOKEN` in production to require authentication.
- Run behind a reverse proxy with HTTPS in production.
- Limit network access to trusted clients only.
- Keep dependencies updated and monitor for security advisories.
- Use environment-specific configurations (don't expose development settings in production).
- When using Docker, mount ADB keys as read-only (`-v ~/.android:/root/.android:ro`).

## Good-faith research

We will not pursue legal action against researchers who act in good faith: test only against your own instances, avoid accessing other people's data, avoid degrading service for others, and report findings to us privately and promptly.
