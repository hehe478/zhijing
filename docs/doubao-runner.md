# Doubao Runner Notes

## Current Scope

This project supports two Doubao runner modes:

- `fixture`: default, safe for local UI and persistence testing
- `browser`: real Playwright browser mode, requires a logged-in auth state file

This provider is now considered `experimental` and is no longer the default project path. The default provider is `tongyi-api`.

## Environment Variables

Copy `.env.example` and adjust these values:

- `DOUBAO_RUNNER_MODE=browser`
- `DOUBAO_AUTH_STATE_PATH=playwright/.auth/doubao.json`
- `DOUBAO_TIMEOUT_MS=45000`
- `DOUBAO_HEADLESS=true`

Optional:

- `PLAYWRIGHT_BROWSERS_PATH=/tmp/pw-browsers`
- `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=/path/to/chrome`

## Install Playwright Chromium

If Playwright browsers are not installed yet:

```bash
PLAYWRIGHT_BROWSERS_PATH=/tmp/pw-browsers npx playwright install chromium
```

If Chromium fails with missing shared libraries on Ubuntu or WSL, install the OS deps:

```bash
sudo npx playwright install-deps chromium
```

The current environment used during development failed with `libnspr4.so` missing, so this dependency step may be required on fresh machines.

## Capture Login State

Run:

```bash
npm run auth:doubao
```

This opens a real browser window. Log in to Doubao manually, return to the terminal, and press Enter. The script saves your session to `playwright/.auth/doubao.json`.

## Use Browser Mode

After the auth state exists:

```bash
DOUBAO_RUNNER_MODE=browser npm run dev
```

Then trigger the run from the homepage button.

## Known Limitations

- The browser runner is selector-based and may break when Doubao updates its frontend.
- No citation/domain extraction is included yet.
- Login refresh is manual for now.
- The current runner waits for a stable text reply and does not yet handle streaming metadata explicitly.
