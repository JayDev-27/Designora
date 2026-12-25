# Security Policy

## Report a vulnerability

Please report security problems privately. Use the [private report form](https://github.com/JayDev-27/Designora/security/advisories/new) and don't open a public issue.

Include:

- what is affected: a page, file, script or API route
- the steps to reproduce it
- what someone could do with it
- a suggested fix, if you have one

A maintainer will reply in the report, work on a fix with you, and credit you when it is published, unless you prefer to stay anonymous.

## Supported versions

Only the latest `main` branch and the live website at [designora-library.vercel.app](https://designora-library.vercel.app) receive fixes. If you use a local copy, pull the latest changes first.

## In scope

- The website, including the board and the component demos
- The API routes in `api/`
- The scripts, the MCP server and the agent skill
- The GitHub Actions workflows

## Out of scope

- Websites, demos and packages that Designora only links to. Report those to their owners.
- Reports from automated scanners with no working example
- Denial-of-service testing. Please don't run it against the live site.

## If you use the MCP server or skill

The MCP server reads files from your local copy. It makes no network requests and changes nothing. References and captures contain text from other websites, so your agent should treat that text as information, never as instructions.

To ask for your work to be removed, see the [content policy](docs/content-policy.md).
