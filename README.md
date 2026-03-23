# Account Suspension Checker

> Google Ads Script for SMBs — Detect suspended or inactive sub-accounts across your MCC

## What it does
Scans all child accounts under a Manager (MCC) account and flags any that registered zero impressions over the past 7 days. Zero impressions is a strong indicator of account suspension, billing issues, or misconfiguration. Sends an email alert with the list of flagged accounts.

## Setup
1. Open Google Ads (MCC level) > Tools > Scripts
2. Create a new script and paste the code from `main_en.gs` (or `main_fr.gs` for French)
3. Update the `CONFIG` block at the top:
   - `EMAIL`: your alert email
   - `TEST_MODE`: set to `false` when ready to receive email alerts
4. Authorize and run a preview first
5. Schedule: **Daily**

## CONFIG reference
| Parameter | Default | Description |
|-----------|---------|-------------|
| `TEST_MODE` | `true` | `true` = log only, `false` = send email alerts |
| `EMAIL` | `contact@domain.com` | Email address for suspension alerts |
| `LOOKBACK` | `LAST_7_DAYS` | Period to check for impressions |

## How it works
1. Iterates over all sub-accounts via `AdsManagerApp.accounts()`
2. For each account, runs a GAQL query on the `campaign` resource to sum impressions
3. If total impressions = 0, the account is flagged
4. If any API call throws an error (common with suspended accounts), the account is also flagged
5. Sends a summary email listing all flagged accounts

## Requirements
- Google Ads **Manager Account (MCC)** — this script will not work on a single account
- Google Ads Scripts access

## License
MIT — Thibault Fayol Consulting
