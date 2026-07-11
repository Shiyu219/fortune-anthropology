# Contributing

Thank you for your interest in contributing to Fortune Anthropology.

## Before you start

- Search existing issues before opening a new one.
- Keep bug reports and pull requests focused on one topic.
- Never include API keys, `.env` files, or other secrets in commits.

## Development setup

1. Fork and clone the repository.
2. Install Node.js 20 or later.
3. Run `npm ci`.
4. Copy `.env.example` to `.env` and add local credentials if API features are needed.
5. Run `npm start` for the web app and local API proxy, or `npm run dev` for the frontend only.

## Making a change

1. Create a branch from `main`.
2. Make the smallest change that solves the issue.
3. Run `npm test` and `npm run build`.
4. Update documentation when behavior or configuration changes.
5. Open a pull request describing what changed, why it is needed, and how it was tested.

## Reporting bugs

Include reproduction steps, expected and actual behavior, browser and operating-system details, and relevant screenshots or error messages. Remove secrets and personal data from logs.

## Community expectations

Be respectful, constructive, and inclusive. Harassment, discrimination, and personal attacks are not acceptable.
