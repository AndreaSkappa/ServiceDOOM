# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

ServiceDOOM is a ServiceNow scoped application built with the ServiceNow SDK (`@servicenow/sdk` 4.14.3) in **Fluent**, the SDK's TypeScript DSL for ServiceNow metadata. It was scaffolded from the `typescript.basic` template and is still at the starting point. `src/fluent/example.now.ts` and `src/server/script.ts` are the template's sample client script and business rule on `incident`, not app features yet.

- Scope: `x_475313_svcdoom` (vendor prefix `475313`), `scopeId` in `now.config.json`
- Instance credentials are not stored in the repo. They're managed per user by `now-sdk auth` (`npx now-sdk auth --list` shows aliases and the default).

## Commands

```bash
npm install            # once, after cloning
npm run build          # now-sdk build: compile + validate Fluent, regenerate keys.ts, write dist/
npm run deploy         # now-sdk install: push the last build to the authenticated instance
npm run types          # now-sdk dependencies: fetch instance type definitions into @types/
npm run transform      # now-sdk transform: pull changes made on the instance back into .now.ts (overwrites local edits)
npx now-sdk build --frozenKeys   # CI-style build: fail if keys.ts is out of date
```

- Use the npm scripts instead of calling `now-sdk` directly.
- Always build successfully before deploying. A failed build leaves stale artifacts in `dist/`, and `deploy` would push those.
- Don't deploy unless the user asks. Deploying changes their instance.
- There's no test runner or linter configured yet. `npm run build` is the validation step.
- Before using a `now-sdk` subcommand for the first time, run `npx now-sdk <subcommand> --help`. Don't guess flags.

## SDK documentation (`explain`)

The SDK ships versioned docs. Check them before writing Fluent instead of guessing APIs:

```bash
npx now-sdk explain "<task> with a <mechanism>" --format=raw   # ranked search, e.g. "restrict read access with an acl"
npx now-sdk explain <topic-name> --format=raw                 # read a topic in full (e.g. table-api, business-rule-guide)
npx now-sdk explain --list --format=raw                       # all topics
```

Use search results only to choose a topic, then read the full topic (and its `*-api` companion) before you write code.

Live instance data can be read with `npx now-sdk query <table> -q '<encoded query>' -o json`.

## Architecture

- **`src/fluent/**/*.now.ts`**: metadata definitions (tables, business rules, ACLs, roles, client scripts, `Record()` for anything without a dedicated API). Import constructors from `@servicenow/sdk/core`. Organize files by type in kebab-case subfolders (e.g. `src/fluent/business-rules/`, `src/fluent/tables/`).
- **`src/server/`** (`serverModulesDir`): server-side logic as TypeScript ES modules, passed as functions to the `script` property of APIs that accept functions (BusinessRule, ScriptAction, UiAction, ScheduledScript, RestApi routes, record producers). In modules, Glide APIs must be imported explicitly: `import { gs, GlideRecord } from '@servicenow/glide'`. ScriptInclude, ClientScript, UiPolicy, SPWidget and `Record` data take strings only, so use `Now.include('./file.js')` or an inline `script` tagged template. Script Include files (`Class.create`) must not import Glide APIs.
- **`src/fluent/generated/keys.ts`**: auto-generated registry that maps `Now.ID['key']` names to sys_ids. Commit it. Don't hand-edit it.
- **`dist/`, `target/`**: build and pack output (gitignored). `@types/servicenow/` is created by `npm run types` and backs the `#now:*` import alias in `package.json`.
- TS configs: `src/server/tsconfig.json` (used by the SDK via `now.config.json` → `tsconfigPath`) covers modules. `src/tsconfig.server.json` / `src/tsconfig.client.json` type-check legacy `*.server.js` / `*.client.js` files.

## Fluent rules that matter

- `Now` (`Now.ID`, `Now.include`, `Now.ref`, `Now.attach`, `Now.del`) and the data helpers (`Duration`, `Time`, `TemplateValue`, `FieldList`) are globals. Never import them.
- Give every record a stable identity with `$id: Now.ID['descriptive-kebab-key']`. **Never invent sys_ids.** The build generates them. Raw sys_ids are only acceptable when they come from a real `query`/`transform`. Renaming a key creates a new record and orphans the old one.
- `Now.ID` only assigns identity. To reference a record from this app, export the constructor result and pass the variable (or `.$id` where a string id is required). Use `Now.ref(table, { coalesce keys })` for platform records.
- **Deleting a `Table()` / `BusinessRule()` / `Record()` call is not a local-only change.** With its `keys.ts` entry still present, the build emits a delete record that removes it from every instance the app is installed on or upgraded to. Don't delete Fluent definitions without asking the user whether the record was ever installed. If it never was, remove the matching `keys.ts` entry in the same change.
- `$override` is a last-resort escape hatch for columns the typed API doesn't model. It isn't type-checked.
- In scoped apps, use `GlideDateTime` rather than `gs.nowDateTime()`. Only call Glide methods that exist in the `@servicenow/glide` typings.
- When adding npm dependencies, never change the versions of existing ones.
