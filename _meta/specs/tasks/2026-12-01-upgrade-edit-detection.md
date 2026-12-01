# Task spec: Upgrade edit detection

- Status: done

## Problem

`metacoding update` decides that a user edited an installed file by comparing it with the new version alone. Every file a release changed therefore looks edited, even in an install nobody touched. Upgrading an untouched 2.x install reports 15 files as locally edited, asks how to handle them, and with the default answer leaves 15 `user.*` copies of the old text in the skill folders. Every later release would do the same.

It came to light in the upgrade smoke test while preparing the 3.0.0 release.

## Goal

`update` asks only about files the user really edited.

## In scope

- The update and init commands, the skill manager, and the conflict detection in `src/`.
- The fingerprints of the files 2.x shipped, carried in the package.
- Tests in `test/unit/update-command.test.ts`, with the 2.x skill files as fixtures under `test/fixtures/`.
- The feature spec `_meta/specs/skill-install.md`, the README's "Sync or Validate" part, and `CHANGELOG.md` under "Unreleased".
- Records: two glossary terms, one decision record, and this task spec.

## Out of scope

- The conflict prompt: its four options and their wording stay as they are.
- The 3.0.0 release itself, which continues on its own branch once this is merged.
- The plugin install, which `update` does not manage.

## Solution

- `init` and `update` write an install record for each agent, at `<skills folder>/metacoding-workflow/.metacoding-install.json`. It holds a fingerprint of every file they wrote there. When a file is not written in a run, as when the user chose to skip it, its earlier fingerprint stays.
- `update` counts an installed file as a local edit only when it matches neither the new packaged version nor the fingerprint in the record. A file that is untouched but changed in the release is replaced without a question, after the usual backup.
- Where there is no record, or it cannot be read, `update` compares each file with the fingerprints of the files 2.x shipped (2.0.0 and 2.0.1 shipped the same files). `references/project-context.md` is then rebuilt from the init answers without a question.
- When the Claude Code migration leaves `.claude/agents/` empty, `update` removes that folder.

## Stories

### CLI user

#### Skill install: be asked only about my own edits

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

#### Skill install: upgrade from 2.x without false edits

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
  And any other file that differs from the new version is reported as locally edited
```

#### Skill install: no empty folder after the Claude Code migration

As a CLI user, I want the migration to leave no empty folder behind, so that my project has no trace of the old subagent layout.

```gherkin
Scenario: INSTALL-7 removes .claude/agents when the migration empties it
  Given a 2.x Claude Code install
  When I run metacoding update
  Then .claude/agents/ is gone if the migration emptied it
  And it stays if it holds other files
```

## Test seams

- **All stories:** `UpdateCommand.execute` and `InitCommand.execute` in a temporary project folder, the seam the existing update tests use. For INSTALL-2 and INSTALL-3, a newer release is simulated by having `SkillManager.generateInstallationFiles` return changed content. For a 2.x install, the fixtures are the real 2.x files placed as 2.0.1 placed them. Whether a question was asked is seen on the `inquirer.prompt` spy.

## Decisions made

- Local edits are judged against an install record written by init and update, with the fingerprints of the 2.x files carried in the package for installs that have no record. Recorded in [architecture-decisions.md](../../architecture-decisions.md). It does not contradict "Update reads the init answers back from project-context.md" (2026-11-27): the record holds no init answers.
- A file that is untouched but changed in a release is replaced without a question; it is backed up first like every file.
- One record per agent, inside that agent's `metacoding-workflow` folder, so that git treats it as the repo treats the skills.
- For a 2.x install, `references/project-context.md` is rebuilt without a question.
- A record that is missing or cannot be read means the install is treated as 2.x.
- When the migration empties `.claude/agents/`, update removes it.
- The prompt itself is unchanged.
- Added on 2026-12-01, in the review of T-7: a record that is JSON but does not map each path to a fingerprint, such as `{"files": []}`, counts as one that cannot be read.
- Added on 2026-12-01, in the review of T-8: a `.claude/agents/` that holds only a `.DS_Store` counts as emptied and is removed; one that holds a folder of the user's is kept. The migration message names the folder when it is removed.
- Added on 2026-12-01, after the retro: INSTALL-6's "any other file that differs from the new version" leaves out `references/project-context.md`, which a 2.x install filled in itself and which is rebuilt without a question, as INSTALL-4 says.

## Terms

Install record and local edit, as defined in [glossary.md](../../glossary.md).

## Assumptions

- The fix goes into 3.0.0. Once it is merged, the release branch is rebased onto main, and the release changelog and README pick it up.
- A test checks that the fingerprints carried for 2.x match the fixture files, so the two cannot drift apart.
- Built on `fix/upgrade-edit-detection`, with its own pull request and CI. The records are committed first, then one commit per ticket, with a pause for the user's go between tickets and a retro after the last one.

## Tickets

- [x] **T-6. Judge local edits against an install record**
  - Delivers: INSTALL-2, INSTALL-3
  - Blocked by: none
- [x] **T-7. Upgrade a 2.x install without false edits**
  - Delivers: INSTALL-4, INSTALL-5, INSTALL-6
  - Blocked by: T-6
- [x] **T-8. Remove the emptied .claude/agents folder**
  - Delivers: INSTALL-7
  - Blocked by: none
