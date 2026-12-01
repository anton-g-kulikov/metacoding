# Feature spec: Skill install

- ID prefix: INSTALL

`metacoding init` and `metacoding update` put the packaged skills into a project. This file holds the stories settled since 2026-11-28. Behavior from before that date is not listed.

## Solution

The CLI installs every packaged skill into the skills folder of the chosen agent, one folder per skill. Each folder holds the skill file, and for Codex an interface file as well. `update` brings an existing install to the packaged set and adds a skill the install lacks.

`init` and `update` also write an install record for each agent, `.metacoding-install.json` in its `metacoding-workflow` folder, with a fingerprint of every file they wrote there. A file left as it was in a run keeps its earlier fingerprint. `update` counts an installed file as a local edit only when it matches neither the new packaged version nor its fingerprint in the record, and asks how to handle local edits alone. A file that is untouched but changed in the release is replaced without a question, after the backup that precedes every sync.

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
