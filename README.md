# `metacoding`: Workflow Skills for Coding Agents

[![Version](https://img.shields.io/npm/v/metacoding.svg)](https://www.npmjs.com/package/metacoding)
[![License](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)

`metacoding` packages workflow skills for coding agents: shape a task with the user, build it test-first, review it, and close it one ticket at a time. It installs them for Codex, Claude Code, Antigravity, or Grok Build from one shared set of skills.

There are two ways to install the skills: as a plugin, which your agent installs from this repository, or with the `metacoding` CLI, which copies them into a project. Use one of the two in a project. With both, the agent lists each skill twice.

## Install as a Plugin

A plugin install needs no CLI. The agent takes the skills from this repository. A new plugin version comes with each release of this package.

In a plugin install each skill's name carries the plugin's name in front, such as `metacoding:metacoding-workflow`. In Claude Code you type `/metacoding:metacoding-workflow`. Grok Build adds the prefix only when two skills share a name, so there you type `/metacoding-workflow`.

The Claude Code plugin passes Claude Code's own validation. The Codex plugin has been tried on a real Codex install and works. The Antigravity plugin, and Grok Build's install of this plugin, follow each agent's documentation and have not yet been tried on a real install. If one does not work for you, please [open an issue](https://github.com/anton-g-kulikov/metacoding/issues) and use the CLI meanwhile.

### Claude Code

In a session:

```text
/plugin marketplace add anton-g-kulikov/metacoding
/plugin install metacoding@metacoding
```

Or from a terminal:

```bash
claude plugin marketplace add anton-g-kulikov/metacoding
claude plugin install metacoding@metacoding
```

Claude Code does not update a plugin from a marketplace you added yourself unless you turn auto-update on for it. To update by hand:

```bash
claude plugin marketplace update metacoding
claude plugin update metacoding@metacoding
```

### Codex

```bash
codex plugin marketplace add anton-g-kulikov/metacoding
codex plugin add metacoding
```

Start a new session afterwards. `codex plugin marketplace upgrade metacoding` refreshes the marketplace. Codex's documentation does not say how an installed plugin is then updated.

The Codex IDE extension does not support plugins. Use the CLI below for it.

### Antigravity

```bash
agy plugin install https://github.com/anton-g-kulikov/metacoding
```

Antigravity's documentation names no command that updates a plugin installed this way.

### Grok Build

From a terminal:

```bash
grok plugin install anton-g-kulikov/metacoding --trust
grok plugin enable metacoding
```

Then start a new session. Without `--trust` the install stops after a warning, and Grok Build keeps a plugin off until it is enabled. Its documentation does not say what name an installed plugin gets: if `grok plugin enable metacoding` finds none, `grok plugin list` shows it. `grok plugin update metacoding` updates the plugin.

The desktop Agents Window installs plugins only from a marketplace, and metacoding is not listed in one yet. Use the CLI below with `--vendor grok` for it. That route has not yet been tried on a real install either.

## What It Installs

A plugin install and a CLI install hold the same skills, listed in the table below. The rest of this section shows a CLI install.

Running `metacoding init` asks which coding agent you use:

- `Codex`
- `Claude Code`
- `Antigravity or Grok Build`

You can also pass `--vendor codex`, `--vendor claude-code`, `--vendor antigravity`, or `--vendor grok`. `grok` and `antigravity` are two names for one install in `.agents/skills/`, which both Grok Build surfaces, the desktop Agents Window and the `grok` terminal, read as their own folder.
For mixed-agent teams, you can use `--vendor all` to install all workspace-scoped variants.

It installs these skills into that agent's skills folder:

```text
Codex:       .codex/skills/
Claude Code: .claude/skills/
Antigravity: .agents/skills/
Grok Build:  .agents/skills/
```

| Skill | Role |
| --- | --- |
| `metacoding-workflow` | The orchestrator. Takes one task from request to handoff and calls `metacoding-shape`, `metacoding-spec`, `metacoding-tdd`, `metacoding-review`, `metacoding-debug` and `metacoding-design` at the right step, and `metacoding-retro` after the last ticket |
| `metacoding-shape` | Settles open decisions with you in an interview |
| `metacoding-spec` | Turns the settled decisions into a confirmed scope summary with tickets, and writes the records |
| `metacoding-tdd` | Builds the change test-first, one behavior at a time |
| `metacoding-review` | Checks the finished change against the agreed scope and the repo's standards |
| `metacoding-debug` | Finds the cause of a bug, starting from a command that reproduces it |
| `metacoding-design` | Decides the shape of code: module depth, interfaces, and seams |
| `metacoding-retro` | Looks back at a finished task and proposes lasting changes for its mistakes |
| `metacoding-onboard` | Run once per repo. Records where the repo keeps its tracker, specs, glossary and decision records in a project map, `.metacoding/project.md` |

Each companion skill also works on its own, so you can ask for only an interview, only a scope summary, only a review, only a diagnosis, or only a retro.

For Codex, a CLI install looks like:

```text
.codex/skills/
├── metacoding-workflow/
│   ├── SKILL.md
│   ├── agents/openai.yaml
│   ├── references/
│   │   ├── project-context.md
│   │   ├── workflow-rules.md
│   │   ├── repository-organization.md
│   │   └── platform-adaptation.md
│   └── assets/templates/
│       ├── task-entry.md
│       ├── repeated-task-checklist.md
│       ├── changelog-entry.md
│       └── project-context.md
├── metacoding-shape/
│   ├── SKILL.md
│   └── agents/openai.yaml
├── metacoding-spec/
│   ├── SKILL.md
│   └── agents/openai.yaml
├── metacoding-tdd/
│   ├── SKILL.md
│   └── agents/openai.yaml
├── metacoding-review/
│   ├── SKILL.md
│   └── agents/openai.yaml
├── metacoding-debug/
│   ├── SKILL.md
│   └── agents/openai.yaml
├── metacoding-design/
│   ├── SKILL.md
│   └── agents/openai.yaml
├── metacoding-retro/
│   ├── SKILL.md
│   └── agents/openai.yaml
└── metacoding-onboard/
    ├── SKILL.md
    └── agents/openai.yaml
```

Claude Code, Antigravity and Grok Build get the same folders without the Codex-only `agents/openai.yaml` files.

The workflow skill runs these steps in order:

1. Ground in the repo, read the feature specs of the areas the task touches, and look up facts before asking questions.
2. Shape the task: interview the user on open decisions (`metacoding-shape`), then confirm the scope summary before changing code (`metacoding-spec`).
3. Build test-first (`metacoding-tdd`, or `metacoding-debug` for a bug with an unknown cause).
4. Verify with tests and direct checks.
5. Review the diff against the scope and the repo's standards (`metacoding-review`).
6. Update the feature spec of each area the ticket changed, then the other docs that materially changed, and correct a decision record the build proved wrong.
7. Close with a commit or a handoff, and say explicitly that the work is complete.

Steps 3 to 7 run once per ticket, and a ticket is not started while a ticket that blocks it is open. Each ticket is ticked off and closed on its own, and the workflow reports and waits for your go before the next. When the workflow commits, the records that `metacoding-spec` writes are committed on their own before the first ticket, so a ticket's commit holds only that ticket's work. When a new session is asked to continue a task with a task spec still in progress, it starts at the first ticket not yet done, without shaping the task again.

## Enforced Workflow

The `metacoding-workflow` skill applies a strict operating contract for development tasks. It does not only provide prompts; it enforces an execution order and completion gates:

1. Repository grounding before planning.
2. Shaping: an interview on the open decisions, then a confirmed scope summary.
3. Mandatory TDD sequence.
4. Verification through targeted checks.
5. Review against scope and standards.
6. MECE artifact updates.
7. Explicit closure with handoff or VCS action.

The task stays bounded throughout: one active task, built one ticket at a time.

### Shaping

Before any file changes, `metacoding-shape` interviews you about the task:

- It looks up facts itself (code, config, tests, docs, git history) and asks you only for decisions.
- It asks in rounds of numbered questions, each with a recommended answer, so you can reply with "1 yes, 2 yes, 3 the second option".
- Each round's answers decide which questions come next.
- A role, the kind of user a behavior is for, is settled like any other term and goes into the glossary.
- It closes with a summary of the decisions, terms and assumptions, and writes no file. When you only asked to be questioned, it stops there.

Then `metacoding-spec` turns the settled decisions into the agreed scope:

- It starts from what is already settled and does not ask it again.
- It writes the behavior as user stories, grouped by role: one "As a …, I want …, so that …" sentence per story, with Given/When/Then scenarios. Each scenario has an ID made of its feature area's prefix and a number, such as `UPDATE-4`. A task that changes nothing a role can observe, such as a refactor, gets success criteria and test intent instead.
- It names a test seam for each story, so you agree to it before any test exists: the public interface the story's scenarios are tested through. It takes an interface that already exists before a new one, and the highest one that works.
- It describes the solution and slices it into tickets. Each ticket is a vertical slice that can be built, verified, reviewed, and committed on its own. It has a number no other ticket in the repo has, such as `T-12`, or the tracker's own number where the tracker numbers its items. It names the scenarios it delivers and the tickets that block it. A ticket with more than five scenarios is split, and a small task stays one ticket. The one exception to vertical slices is a wide refactor, a mechanical change that breaks many callers at once. It is sliced in three stages: add the new form beside the old, move the callers in batches, remove the old form.
- It closes with a scope summary (problem, goal, in and out of scope, solution, stories, test seams, decisions, terms, assumptions, tickets) and waits for your confirmation.
- Nothing is written before you confirm. Once you do, it writes the settled terms to the glossary and the marked decisions to the decision records. A task with more than one ticket, or with a decision worth recording, is also written up as a task spec; a smaller task gets none.
- While a task spec is in progress, a change to what it agreed is put to you as a decision and written into the task spec, with its date, before it is built.

If you tell it to proceed without questions, it lists the unasked decisions as assumptions in the scope summary and continues; your instruction counts as the confirmation.

### Mandatory TDD Sequence

For testable changes, `metacoding-tdd` enforces this order:

1. List the behaviors the change must prove, starting from the scenarios of the ticket being built, or of the scope summary for a one-ticket task. A task without stories starts from its test intent.
2. Take one behavior: write its test and watch it fail.
3. Implement the minimum production code to pass.
4. Move to the next behavior. Refactor only after the listed behaviors are green.

The test that proves a scenario carries the scenario's ID in its name, such as "UPDATE-4: keeps the saved settings", or in a comment or tag where a name cannot hold it. A search for the ID then finds the proof. Lower-level tests that no scenario names carry no ID.

Tests go through public interfaces: the test seam agreed for the behavior, when one was. Expected values come from a source other than the code under test. Test doubles replace only what is outside your control, such as the network or the clock; the skill prefers a real or in-memory stand-in to a mock that checks calls, and shows a good and a bad example.

### Review

Before closing, `metacoding-review` checks the diff on two separate axes:

- **Scope:** anything missing, extra, wrong, or unproven compared with the agreed scope: the scenarios the ticket delivers, or the scope summary of a one-ticket task. It finds an unproven scenario by searching the tests for its ID, and reads the test it finds to see that it checks what the scenario's "Then" says. A task without stories is checked against its success criteria and test intent.
- **Standards:** breaks with the repo's documented rules, departures from neighboring code, and leftovers such as debug output. Where the repo's own standards say nothing, it also checks a fixed list of code smells, and reports those to you as follow-ups instead of fixing them.

The scope review also traces each scenario through the changed code, together with the error, empty and limit cases nobody wrote down.

Where the agent supports subagents, each axis is reviewed in a fresh context that sees only the diff and what that axis compares it with, and the agent checks each finding that comes back against the code before it fixes or reports it.

The report opens each axis with what was checked and found sound, lists the findings worst first, names any finding that was dropped, and ends with a count per axis and the worst finding in each.

For the last ticket of a task with several, the scope axis runs once more on the whole change against the task spec, because tickets can each pass while the task's goal is still missed. The task spec is then marked done.

### Code Design

`metacoding-design` decides the shape of code. The workflow uses it in two places: while shaping, when the solution adds a module or changes an interface, and while building, when the interface to test through is unclear or missing, or the code is restructured after the tests are green.

- It uses four terms with fixed meanings: module, interface, depth, and seam.
- It prefers a deep module, one with a lot of behavior behind a small interface, and counts everything a caller must know as the interface.
- It puts a seam, a place where one part can be swapped for another, only where something varies or is outside your control, and it tests through the interface.
- For an interface that will be hard to change, it sketches two or three shapes and puts the choice to you with a recommendation.

Three of its seven rules come with a good and a bad example. The examples are pseudocode, and the rules name no language.

You can also run it on its own, on a module or an area you name. For new code it proposes the interface, and a seam only where one is needed. For existing code it lists numbered candidates for change, each with what is wrong, the proposed change, and what happens to the tests, and says which one it would do first. It changes no file: a proposal you accept, or a candidate you pick, becomes a task of its own, with its scope agreed before any file changes.

### Debugging

For a bug with an unknown cause, `metacoding-debug` replaces the build step. It builds one command that reproduces the bug, minimizes it, tests ranked hypotheses one at a time, and fixes the cause with a regression test. When the broken behavior is a scenario, the regression test carries that scenario's ID. It keeps a raw capture from a real system out of the repo, and masks credentials and personal data in whatever it shows, writes into the repo, or commits.

### Retro

After the last ticket of a task is closed, or whenever you ask, `metacoding-retro` turns the task's mistakes into lasting changes:

- It collects the mistakes from what is on record: review findings that had to be fixed, your corrections, changes to the scope made mid-build, amended decision records, and checks that failed for a foreseeable reason.
- A mistake becomes a lesson only when it cost rework or was caught late, would likely happen again in another task, and has a concrete change that would stop it. Most tasks have none or one.
- For each lesson it says why nothing stopped the mistake and proposes one change, the first that fits: an automated check, a fix to an existing rule or doc, a new rule, a glossary term or decision record, or a checklist step.
- A rule goes where the repo already keeps its standards. When it keeps them nowhere, the retro proposes creating `/_meta/coding-standards.md`.
- It never edits an installed metacoding skill, because git ignores those folders by default and `metacoding update` reports a local edit as a conflict. When a skill itself is at fault, it drafts an issue for you to file.
- It sends the lessons as one numbered list with "do" or "skip" recommended for each, and changes nothing until you answer. An approved text edit is made at once; a small check is built at once and seen failing on the original mistake; anything larger is queued as its own task. When it commits, each applied lesson gets its own commit.

It keeps no log: the changes, with their commit messages, are the record.

### Onboarding

`metacoding-onboard` is run once per repo, not once per task. It records where the repo keeps its tracker, specs, glossary and decision records, so that later sessions read the answer instead of working it out again:

- It looks at what the repo already has, then asks you one round of numbered questions with a recommended place for each.
- Once you confirm, it writes the answers to the project map, `.metacoding/project.md`, a file you commit with the repo.
- It records the places and creates none of them. A glossary or a specs folder that does not exist yet is created when a task first needs it.
- If you agree, it adds one line that points to the project map in the instruction file your agent loads at every start, such as `CLAUDE.md` or `AGENTS.md`. It adds the line only to a file the repo already has.
- It closes by telling you how to work from here: what it wrote, how to start a task, and what each installed metacoding skill is for.
- Run it again when a place moves: it shows the current project map and asks what changed.

The workflow reads the project map while grounding, and `metacoding-shape` and `metacoding-spec` read it before they start. In a repo with no project map, the workflow says so in one line and carries on.

### Scope and Task-Switching Rules

The skill keeps work bounded to one active task:

- When you ask for something unrelated mid-task, the workflow says what is unfinished and you decide: queue the request, or pause the task at a ticket boundary and switch. If you want the switch at once, it sets the unfinished work aside and notes what is left.
- Related blockers are treated as subtasks only when required to finish the active task.
- Opportunistic refactors and mixed-scope edits are rejected during active implementation.

### Documentation Ownership Rules

The workflow follows MECE documentation ownership to avoid duplication:

- System documentation stays evergreen and factual.
- Only the artifact that owns a concept is updated.

It keeps five kinds of document that make the next session better informed:

- **Glossary** (`/_meta/glossary.md`): the project's own terms, one line each. The agent reads it while grounding. A term settled during shaping is listed in the scope summary and written once you confirm it.
- **Decision records** (`/_meta/architecture-decisions.md`): written for a decision that is hard to reverse, surprising without context, and a real trade-off, and for any decision that supersedes or amends an earlier record. The scope summary marks them with `[record]`, and they are written once you confirm it, before the build. A decision that contradicts an earlier record names it and says whether it supersedes or amends it, and the earlier record gains a dated line that names the new one. A correction the build forces on a record is added to its entry as a dated line.
- **Task specs** (`/_meta/specs/tasks/<date>-<slug>.md`): the confirmed scope summary of a task with more than one ticket or a decision marked `[record]`. The tickets are a checklist in the task spec unless the repo has a tracker, and a finished task spec stays as the record of what was agreed.
- **Feature specs** (`/_meta/specs/<area>.md`): the living document of one feature area: how it works today, and its user stories by role with their scenarios. When a ticket is done, its scenarios are written into the feature spec of their area, so it says only what is built and has a test. A changed scenario keeps its ID and replaces the old text; a removed one leaves the feature spec together with its tests. A feature spec starts with the first task that delivers a scenario in its area; older behavior is not backfilled.
- **Coding standards** (`/_meta/coding-standards.md`): the repo's rules that no automated check enforces. A rule is added when you approve a lesson from a retro.

A retro can also propose a glossary term or a decision record, which is written once you approve it.

Paths to source and test files, and code, stay out of task specs and feature specs: a feature spec holds none, and a task spec holds such paths only under "In scope". A short snippet that states an interface, such as a command line or a data shape, is the exception.

These are the default places. Where the project map names a place, that place is used instead. For a place it has no line for, and in a repo with no project map, a repo that already keeps documents of either kind keeps its own place for them, and one that keeps a tracker current gets the tickets there. A repo that already keeps task specs, or decision records as one file each, also keeps its own numbering and file names: a new one goes beside the others and is named as they are. The workflow does not create a test documentation file: scenarios live in the scope summary, the task spec, and the feature spec, and the tests that prove them carry their IDs. For a task without stories, test intent lives in the scope summary, the task spec, and the tests. A repo that already keeps a test documentation file gets it updated as before.

### Completion Criteria

A task is considered complete only when all of the following are true:

- Implemented behavior matches the agreed scope.
- Mandatory TDD was followed, or an explicit exception was recorded.
- Relevant checks were run, or an explicit limitation was recorded.
- Review findings were fixed, accepted, or listed as follow-ups.
- Changed artifacts were updated, or a conscious deferral was documented.
- Every ticket is closed and, when the task has a task spec, it is marked done.
- The scenarios the task delivered are in the feature specs of their areas.
- The handoff includes outcome, verification status, and remaining risks.
- After the last ticket is closed, the retro has run and its lessons, if any, have been put to you.

## CLI

The CLI is the second way to install. It copies the skills into the project, where a plugin install keeps them in the agent's own folder. Use it when:

- a team wants to commit the skills, or edit them for one project. `update` then finds the local edits and asks before it replaces them.
- the project has a 2.0.x Claude Code install. `update` migrates it in place.

### Install

```bash
npm install -g metacoding
cd your-project
metacoding init
```

`init` remains interactive for project metadata such as project name, description, and tech stack. Use `--vendor` and `--template` to preselect those parts of the setup flow.

Common options:

- `metacoding init --vendor codex`
- `metacoding init --vendor claude-code`
- `metacoding init --vendor antigravity`
- `metacoding init --vendor grok`
- `metacoding init --vendor all`
- `metacoding init --template react`
- `metacoding init --template typescript`
- `metacoding init --template node`
- `metacoding init --template javascript`
- `metacoding init --template python`
- `metacoding init --force`

### Sync or Validate

```bash
metacoding update
metacoding update --dry-run
metacoding update --dry-run --strict
metacoding update --force
```

- `update` syncs the installed skills with the packaged version, and adds any packaged skill the install lacks. It also removes files that an earlier version installed and this one no longer ships, after backing them up; files you added are kept.
- `update` keeps the project name, description, tech stack and project type you entered at `init`. `update --template <type>` changes the project type.
- `update` asks only about files you edited. `init` and `update` keep a fingerprint of every file they write in `.metacoding-install.json`, in each agent's `metacoding-workflow` folder, so a file you never touched is replaced without a question when a release changes it. A 2.x install has no such record; its files are compared with the files 2.x shipped.
- `update --vendor <vendor>` syncs or validates only one installed vendor variant.
- `update --vendor all` syncs or validates all installed vendor variants explicitly.
- `update --dry-run` validates the installed skills without changing files.
- `update --dry-run --strict` also fails when `.gitignore` lacks a metacoding exclusion pattern. The error names the missing patterns for you to add; `update` does not add a metacoding section to a `.gitignore` that has none.
- `update --force` overwrites local edits inside the installed skill directories.

## Using the Skill

After installation, ask your coding agent to run the `metacoding-onboard` skill once. Then point it at the installed vendor entrypoint or ask it to use the `metacoding-workflow` skill for the next task. In Claude Code you can also type `/metacoding-workflow`, or a companion skill such as `/metacoding-shape` or `/metacoding-review` when you want only that step. In a plugin install the names carry a prefix, except in Grok Build when no two names clash, as the plugin section above shows.

The workflow skill will:

- inspect the repo, then interview you on the open decisions with a recommended answer for each
- write the scope as user stories with Given/When/Then scenarios, name a test seam for each story, and wait for you to confirm the scope summary before changing files
- keep work scoped to one bounded task
- build test-first, one behavior at a time, with each scenario's ID in the name of the test that proves it
- build a task with several tickets one ticket at a time, and wait for your go between tickets
- review the diff against the agreed scope before closing
- look back at the task after its last ticket, and propose lasting changes for its mistakes
- read the project glossary and decision records, and keep them current
- write a task spec for a task with more than one ticket or a decision marked `[record]`
- read the feature specs of the areas a task touches, and keep them up to date ticket by ticket
- produce a commit-ready handoff when git actions are unavailable or out of scope

## Migration Notes

### From 2.x to 3.0.0

Version 3.0.0 adds eight skills next to `metacoding-workflow` and changes how the workflow runs. The [changelog](CHANGELOG.md) lists every change. To upgrade a project installed with the CLI:

1. Update the CLI: `npm install -g metacoding@3`.
2. Run `metacoding update` in the project. It adds the new skills, moves a Claude Code install from a subagent to a skill (see below), and removes the files that 3.0.0 no longer ships. Everything it replaces or removes is backed up to `.backup/` first. A file you never touched is replaced without a question. When you have edited an installed file, it names the file and asks before replacing it.
3. Commit the patterns `update` added to the metacoding section of `.gitignore`. It adds none to a `.gitignore` without that section, and a CI job that runs `metacoding update --dry-run --strict` then fails and names the patterns to add.
4. Ask your agent to run the `metacoding-onboard` skill once, and commit the project map it writes.

What changes in daily use:

- An agent loads `metacoding-workflow` only when you ask for the metacoding workflow, or for a task to be run with its gates. It no longer starts on every coding request.
- The workflow changes no file until you confirm the scope summary, and it waits for your go between tickets.
- The workflow no longer creates `/_meta/project-task-list.md` or `/test/test-documentation.md`. A repo that already has either keeps it, and it is still updated. A task that needs a record gets a task spec.

To switch to the plugin install instead, delete the installed `metacoding-*` folders from the project's skills folders, then install the plugin as described above. With both installed, the agent lists each skill twice.

### Claude Code: subagent to skill

Versions up to 2.0.1 installed the Claude Code variant as a subagent (`.claude/agents/metacoding-workflow.md` plus `.claude/metacoding-workflow/`). A subagent reports back to the main conversation and cannot question you directly, so the scope interview could not run as intended. The variant is now a regular skill under `.claude/skills/metacoding-workflow/`, which runs in the main conversation.

Run `metacoding update` in a project with the old layout to migrate it. The update backs up the old files to `.backup/`, installs the skill, and removes the subagent files, along with `.claude/agents/` when nothing else is left in it.

### Editor instruction files

This package no longer treats GitHub Copilot or Cursor instruction files as the primary product. The canonical content lives under `skills/`, one folder per skill, and the CLI now renders vendor-specific installs for Codex, Claude Code, Antigravity, or Grok Build from those shared skills.

## Development

```bash
npm test
npm run build
```

## License

MIT