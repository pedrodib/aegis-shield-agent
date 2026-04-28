# Vulnerable Example Project

This is a simple example project with **intentionally outdated dependencies** that have known vulnerabilities:

- **lodash 4.17.20**: Contains CVE-2021-23337 (Prototype Pollution via `zipObjectDeep`)
- **axios 0.21.0**: Contains SSRF and timeout vulnerabilities
- **express 4.17.1**: Contains some known vulnerabilities

## Purpose

Use this project to test **Aegis Shield** — the vulnerability auditor and upgrade planner.

## Quick Start

### Install dependencies
```bash
npm install
```

### Run the app
```bash
npm start
```

### Audit with Aegis Shield

From the parent directory:

**Human-friendly output:**
```bash
aegis audit example/
```

**JSON output:**
```bash
aegis audit example/ --json
```

**Audit without LLM (fast, CI-friendly):**
```bash
aegis audit example/ --no-llm --json
```

**Only critical vulnerabilities:**
```bash
aegis audit example/ --severity critical
```

## Expected Vulnerabilities

Running `npm audit` will detect:
- **lodash**: 1 critical (Prototype Pollution)
- **axios**: 1 high (SSRF)

Aegis Shield will generate upgrade plans for both, analyzing breaking changes and suggesting migration steps.

## Cleanup

To remove vulnerabilities:
```bash
npm install lodash@latest axios@latest express@latest
```
