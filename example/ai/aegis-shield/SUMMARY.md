# Aegis Shield — Upgrade Summary

> Generated on 2026-04-28T21:58:48.712Z  
> Project: `/home/pedrodib/Developer/ai/aegis-node-agent/example`

## Overview

| | |
|---|---|
| Vulnerabilities found | 6 |
| Packages with upgrade plans | 6 |
| Packages with errors | 0 |

## Recommended Implementation Order

> Sorted by: **(severity urgency) + (CVSS score) − (breaking risk × 0.5)**

| # | Package | Severity | CVSS Score | Breaking Risk | Score | Plan | Reason |
|---|---------|----------|------|---------------|-------|------|--------|
| 1 | `lodash` | **HIGH** | 7.2 | 5/10 | 34.7 | [📄](plans/lodash.md) | high severity vulnerability |
| 2 | `body-parser` | **HIGH** | 7.5 | 6/10 | 34.5 | [📄](plans/body-parser.md) | high severity vulnerability |
| 3 | `path-to-regexp` | **HIGH** | 7.5 | 6/10 | 34.5 | [📄](plans/path-to-regexp.md) | high severity vulnerability |
| 4 | `qs` | **HIGH** | 7.5 | 6/10 | 34.5 | [📄](plans/qs.md) | high severity vulnerability |
| 5 | `axios` | **HIGH** | 5.9 | 6/10 | 32.9 | [📄](plans/axios.md) | high severity vulnerability |
| 6 | `express` | **HIGH** | 5.0 | 5/10 | 32.5 | [📄](plans/express.md) | high severity vulnerability |

## Scoring Methodology

| Factor | Weight |
|---|---|
| Severity: critical | +40 pts |
| Severity: high | +30 pts |
| Severity: moderate | +20 pts |
| Severity: low | +10 pts |
| CVSS | +0–10 pts |
| Breaking Risk (1–10) | −0.5 pts each |

_Lower breaking risk = safer to upgrade = implement sooner._
