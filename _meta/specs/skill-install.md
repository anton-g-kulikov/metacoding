# Feature spec: Skill install

- ID prefix: INSTALL

`metacoding init` and `metacoding update` put the packaged skills into a project. This file holds the stories settled since 2026-11-28. Behavior from before that date is not listed.

## Solution

The CLI installs every packaged skill into the skills folder of the chosen agent, one folder per skill. Each folder holds the skill file, and for Codex an interface file as well. `--vendor grok` names the Antigravity install in `.agents/skills/`, since both Grok Build surfaces read `.agents/skills/`, and init's agent list shows that choice as "Antigravity or Grok Build". `update` brings an existing install to the packaged set and adds a skill the install lacks.

`init` and `update` also write an install record for each agent, `.metacoding-install.json` in its `metacoding-workflow` folder, with a fingerprint of every file they wrote there. A file left as it was in a run keeps its earlier fingerprint. `update` counts an installed file as a local edit only when it matches neither the new packaged version nor its fingerprint in the record, and asks how to handle local edits alone. A file that is untouched but changed in the release is replaced without a question, after the backup that precedes every sync.

An install with no record, or one that cannot be read, is a 2.x install: 2.x wrote none. The package carries the fingerprints of the files 2.x installed, which 2.0.0 and 2.0.1 shipped alike, and `update` judges such an install against them. The `references/project-context.md` that 2.x filled in from the init answers is rebuilt from those answers without a question.

A 2.0.x Claude Code install was a subagent, `.claude/agents/metacoding-workflow.md`, with a support bundle in `.claude/metacoding-workflow/`. `update` migrates it to the skill layout and removes both, and removes `.claude/agents/` too when nothing else is left in it. A `.DS_Store` does not count; a folder inside it does, since 2.0.x put none there.

## Stories

### CLI user

#### Get the new skill with the others

As a CLI user, I want every packaged skill installed, so that the workflow finds the skills it names.

```gherkin
Scenario: INSTALL-1 installs the spec skill
  Given a project
  When I install or update the skills for any agent
  Then metacoding-spec is installed with the other skills
```

#### Be asked only about my own edits

As a CLI user, I want update to ask only about files I edited, so that I can upgrade without sorting through files I never touched.

```gherkin
Scenario: INSTALL-2 replaces an untouched file that a release changed
  Given skills that metacoding installed and nobody has edited since
  And a newer version that changed some of those files
  When I run metacoding update
  Then the changed files are replaced
  And no file is reported as locally edited, and nothing is asked

Scenario: INSTALL-3 still asks about a file I edited
  Given an installed skill file that I edited
  And a newer version that changed that file
  When I run metacoding update
  Then update names that file as locally edited and asks how to handle it, as before
```

#### Upgrade from 2.x without false edits

As a CLI user with a 2.x install, I want my first upgrade to treat files I never touched as untouched, so that it leaves no `user.*` copies of the old skill files behind.

```gherkin
Scenario: INSTALL-4 upgrades an untouched 2.x install without a question
  Given a project with a 2.x install that nobody has edited
  When I run metacoding update
  Then every skill file is replaced without a question
  And references/project-context.md is rebuilt with my init answers
  And no user.* file is left in the skill folders

Scenario: INSTALL-5 asks about a file I edited in a 2.x install
  Given a 2.x install in which I edited one skill file
  When I run metacoding update
  Then update names only that file as locally edited

Scenario: INSTALL-6 treats an install with no readable record as a 2.x install
  Given an install whose record is missing or cannot be read
  When I run metacoding update
  Then a file that matches what 2.x shipped is replaced without a question
  And references/project-context.md is rebuilt with my init answers
  And any other file that differs from the new version is reported as locally edited
```

#### No empty folder after the Claude Code migration

As a CLI user, I want the migration to leave no empty folder behind, so that my project has no trace of the old subagent layout.

```gherkin
Scenario: INSTALL-7 removes .claude/agents when the migration empties it
  Given a 2.x Claude Code install
  When I run metacoding update
  Then .claude/agents/ is gone if the migration emptied it
  And it stays if it holds other files
```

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
