# Task spec: Grok Build

- Status: in progress

## Problem

Grok Build, xAI's coding agent and the former Cursor, has no documented way to install the metacoding skills. Its two surfaces, the desktop Agents Window and the `grok` terminal, already read skill folders that the CLI writes, and the terminal can install a plugin from a repo. But the README names only Codex, Claude Code and Antigravity, and `metacoding init --vendor grok` is rejected. The user asked for Grok Build support.

Grok Build's docs, as read on 2026-12-05:

- Both surfaces read the SKILL.md standard. The Agents Window reads `.agents/skills/` and `.cursor/skills/`, and `.claude/skills/` and `.codex/skills/` for compatibility. The terminal reads `.grok/skills/`, `.claude/skills/` and `.cursor/skills/`, and also scans `.agents/skills/`. User-level folders mirror these under `~`.
- The terminal installs a plugin with `grok plugin install <owner/repo> --trust`, accepts `.grok-plugin/` manifests and their `.claude-plugin/` equivalents, and discovers `skills/` at the plugin root. Plugins are off by default and need `grok plugin enable <name>`. A plugin's skill shows the plugin prefix only when a name is ambiguous.
- The Agents Window reads a root `plugin.json` or `.cursor-plugin/plugin.json`, and installs from the reviewed Grok Build Marketplace, a team marketplace on Teams and Enterprise plans, or a repo import that needs `.cursor-plugin/marketplace.json`. No page shows a repo that is its own marketplace.

## Goal

A Grok Build user can install the skills by a documented route: a CLI install for both surfaces, a plugin install for the terminal.

## In scope

- `metacoding init --vendor grok` and `metacoding update --vendor grok`, and "Antigravity or Grok Build" in init's agent list.
- The CLI help text and the error message that list the vendor names.
- `src/types/index.ts`, `src/commands/init.ts`, `src/commands/update.ts`, `src/cli.ts`, and a helper they share if one is needed.
- Tests in `test/unit/init-command.test.ts`, `test/unit/update-command.test.ts` and `test/unit/cli.test.ts`.
- `README.md`: Grok Build under "Install as a Plugin" for the terminal, and in the CLI install sections. The note that a plugin install prefixes each skill's name is corrected for Grok, which adds the prefix only when two names clash.
- `CHANGELOG.md` under "Unreleased", the plugin section of `_meta/system-documentation.md`, the feature spec `_meta/specs/skill-install.md`, and a backlog item "Grok Build marketplace listing".
- Records: this task spec and two decision records.

## Out of scope

- New plugin manifests, `.grok-plugin/` or `.cursor-plugin/`, and a Grok Build marketplace listing.
- A `.grok/skills/` install folder.
- Changes to the skills' own text.
- Trying the routes on a real Grok Build install. Grok Build is not installed where this task is built, and the README says so.
- A version bump, the npm publish, and a tag.

## Solution

- **`grok` names the `.agents/skills/` install.** init and update turn `grok` into the install the CLI already makes in `.agents/skills/` as they read the `--vendor` option. A Grok install shares that folder, its install record and its `.gitignore` pattern with Antigravity. `--vendor all` is unchanged, since it already includes that folder. The error for an unknown name lists `grok` too, and so does the CLI's help.
- **init's agent list** shows "Antigravity or Grok Build" for that choice.
- **The terminal plugin route** is documentation only. The user runs `grok plugin install anton-g-kulikov/metacoding --trust`, then `grok plugin enable metacoding`, and starts a new session. It relies on the Claude Code manifest and the `skills/` folder already at the repo root.
- **README.** It sends Agents Window users to the CLI install, and says that both Grok Build routes follow Grok's docs and are not yet tried on a real install.

## Stories

### CLI user

#### Install for Grok Build

As a CLI user who works in Grok Build, I want to name Grok when I install or update, so that the skills land where both Grok Build surfaces read them.

```gherkin
Scenario: INSTALL-8 init installs for Grok Build
  Given a project
  When I run metacoding init --vendor grok
  Then every skill is installed in .agents/skills/

Scenario: INSTALL-9 init's agent list offers Grok Build
  Given a project
  When I run metacoding init and choose "Antigravity or Grok Build"
  Then every skill is installed in .agents/skills/

Scenario: INSTALL-10 update syncs a Grok Build install
  Given skills installed in .agents/skills/
  When I run metacoding update --vendor grok
  Then that install is synced, as update --vendor antigravity syncs it
```

## Test seams

- Install for Grok Build: the init and update commands' `execute`, with `inquirer.prompt` stubbed, as the existing command tests do.
- The vendor names in the help text: the CLI's help, as the existing CLI tests read it.

## Decisions made

- `grok` is a second name for the `.agents/skills/` install, not an agent of its own. Recorded in [architecture-decisions.md](../../architecture-decisions.md).
- Grok Build's terminal installs the plugin from the repo root through the Claude Code manifest, with no manifest of its own, and the desktop app has no plugin route yet. Recorded in [architecture-decisions.md](../../architecture-decisions.md) as an amendment of "The repo root is the plugin for all three agents" (2026-11-28).
- Both routes are supported: the CLI install and the terminal plugin.
- The vendor name is `grok`.
- No `.cursor-plugin/` files. Agents Window users use the CLI install, and a marketplace listing goes to the backlog.
- The README says that the Grok Build routes follow Grok's docs and are not yet tried on a real install.

## Terms

None new.

## Assumptions

- The CLI's own messages and `project-context.md` say "antigravity" for a Grok install, because it is the same install.
- The skills' text keeps its note that a plugin install prefixes the skill names. In Grok Build the prefixed name also works.
- `.gitignore` needs no change: `.agents/skills/metacoding-*/` is already in the pattern list.

## Tickets

- [ ] **T-9. `--vendor grok` for init and update**
  - Delivers: INSTALL-8, INSTALL-9, INSTALL-10, and the README's CLI part
  - Blocked by: none
- [ ] **T-10. Grok Build plugin route in the README**
  - Success criteria: the README gives the terminal plugin commands with the enable step, sends Agents Window users to the CLI install, and says the routes are not yet tried on a real install; `CHANGELOG.md`, the system documentation and the backlog are updated.
  - Test intent: none automated, since it changes docs only. Checked by reading, with the existing manifest tests still passing.
  - Blocked by: none
