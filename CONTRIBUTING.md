# Contributing to MAAS

Thanks for your interest in contributing! MAAS (Mobile Automation API Server) wraps [agent-device](https://agent-device.dev/) to provide HTTP REST access to mobile automation. This guide explains how to report bugs, suggest features, and submit pull requests.

> **Heads up:** the project is under active development and breaking changes can happen. For larger changes, please open an issue to discuss first.

## Ways to contribute

- **Report bugs** by opening an issue
- **Suggest features** or improvements
- **Improve documentation** (README, API docs, examples)
- **Fix bugs or add features** via pull requests

## Related repositories

- [agent-factory](https://github.com/Ursa-Minor-Beta/agent-factory): the backend orchestration API.
- [agent-factory-ui](https://github.com/Ursa-Minor-Beta/agent-factory-ui): the web client for Agent Factory.

## Reporting bugs

Search existing issues first to avoid duplicates. A good bug report includes:

- What you expected and what actually happened
- Steps to reproduce (platform, device/emulator, and commands help a lot)
- Your environment: OS, Node.js version, Xcode/Android SDK version
- Relevant logs or error messages
- Device/emulator details (iOS Simulator version, Android API level)

**Security vulnerabilities:** do not open a public issue. Follow [SECURITY.md](SECURITY.md) and report privately.

## Suggesting features

Open an issue describing the problem you want to solve and your proposed approach. Mention which part of the system it touches (routes, services, session management, device communication, etc.).

## Development setup

**Prerequisites:**
- Node.js >= 22.12.0
- macOS (for iOS Simulator) or any OS for Android-only development
- Xcode 16+ (for full iOS support)
- Android SDK with `adb` in PATH

1. **Fork** the repository on GitHub.
2. **Clone** your fork:
   ```bash
   git clone https://github.com/YOUR_USERNAME/maas.git
   cd maas
   ```
3. **Add the upstream remote:**
   ```bash
   git remote add upstream https://github.com/Ursa-Minor-Beta/maas.git
   ```
4. **Install dependencies:**
   ```bash
   npm install
   ```
5. **Configure environment:**
   ```bash
   cp .env.example .env
   # Edit .env as needed
   ```
6. **Start development server:**
   ```bash
   npm run dev
   ```

## Making changes

1. Sync with upstream and create a branch from `main`:
   ```bash
   git fetch upstream
   git checkout -b my-change upstream/main
   ```
2. Make your changes. Keep each pull request focused on one logical change.
3. Before pushing, make sure the project builds cleanly:
   ```bash
   npm run build
   ```
4. Test your changes against real devices/emulators.
5. Update the README if you change behavior or add new features.

## Code guidelines

- The project is written in **TypeScript** with **Fastify**.
- Follow the existing code patterns and project structure.
- Keep routes thin; business logic belongs in services.
- **Security matters.** Be careful with user input, validate command parameters, and never expose sensitive data in responses or logs.
- Don't add dependencies unless necessary, and mention why in the PR.

## Commit messages

- Use the imperative mood: "Add session timeout", not "Added..."
- Keep the first line under 72 characters
- Reference related issues, e.g. `Fixes #123`

## Submitting a pull request

1. Push your branch to your fork:
   ```bash
   git push origin my-change
   ```
2. Open a pull request against the `main` branch of `Ursa-Minor-Beta/maas`.
3. Describe what changed and why, link the related issue, and note how you tested it.
4. Make sure CI checks pass.
5. Respond to review feedback by pushing follow-up commits to the same branch; the PR updates automatically.

**Tips for faster reviews**

- Small, focused PRs get reviewed sooner.
- Explain the "why", not just the "what".
- Include example curl commands or API responses for endpoint changes.
- Test on both iOS and Android if your changes affect device communication.
- Breaking changes to API endpoints should be called out clearly in the PR description.

## Review process

A maintainer will review your PR and may request changes or explain why a change doesn't fit the project's direction. Please don't take that personally; it's about keeping the project coherent. Once approved and passing CI, a maintainer will merge it.

## License

MAAS is licensed under the [Apache License 2.0](LICENSE). By submitting a contribution, you agree that it is licensed under the same terms, as described in Section 5 of the license.

## Questions?

Open an issue or start a discussion in the repository. Thanks for helping improve MAAS!
