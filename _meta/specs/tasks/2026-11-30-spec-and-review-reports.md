# Task spec: Spec and review reports

- Status: done

## Problem

A task spec from these skills says what a task achieves and not why it was needed. It cannot say that it reverses an earlier decision. In a repo with its own scheme for specs or decision records, it starts a second scheme beside it. Its tickets are numbered 1 to n inside each task, so "ticket 2" names nothing without its task. The review report lists findings without saying what was checked, which findings were verified, or which one matters most.

The gaps showed up when the user compared the skills' output with a spec and a review report from another repo of theirs.

## Goal

Close those gaps in `metacoding-spec` and `metacoding-review`.

## In scope

- `skills/metacoding-spec/SKILL.md` and `skills/metacoding-review/SKILL.md`.
- The files that restate where a task spec goes or how tickets are numbered, so that one rule holds everywhere: `skills/metacoding-workflow/references/repository-organization.md`, `skills/metacoding-workflow/references/platform-adaptation.md`, `skills/metacoding-workflow/references/workflow-rules.md`, and `README.md`.
- `skills/metacoding-workflow/assets/templates/task-entry.md`, which carries the scope summary's fields.
- Content tests in `test/unit/skill-content.test.ts`.
- The feature specs of the spec skill and the review skill, and `CHANGELOG.md`.
- This task's records: the glossary, one decision record, and this task spec.

## Out of scope

- Fuller implementation and testing sections in a task spec, stories for an engineer role, and a free notes section.
- Tickets kept as files beside a spec. The project map's tracker line already covers where tickets go.
- Fix-before-report in the review skill, which stays.
- Renaming or moving specs that already exist, in this repo or any other. The nine finished task specs here keep their tickets numbered 1 to n and gain no Problem section.
- The project map's format and the onboard skill.

## Solution

- **Spec skill, tickets.** Each ticket has a number no other ticket in the repo has: `T-<n>`, one above the highest any task spec holds. "Blocked by" names tickets by those numbers. Where the repo's tracker numbers its own items, the ticket uses the tracker's number and gets no second one.
- **Spec skill, scope summary and task spec.** A Problem field comes before Goal: what is wrong or missing today, for whom, and who asked.
- **Spec skill, decisions.** A marked decision that contradicts an existing decision record says "supersedes" or "amends" and names it. On confirmation the skill writes the new record, and adds a dated line to the old one, which keeps its text.
- **Spec skill, places.** Before writing a task spec or a decision record, the skill looks at the ones already in the place the project map names, and follows their numbering, their layout and their file names. The dated name and the `tasks/` folder are the default only where none exist.
- **Review skill, report.** Each axis opens with what was checked and held. Findings are listed worst first. The report ends with a count per axis and the worst finding in each.
- **Review skill, findings.** The agent checks each finding a subagent reports against the code before it fixes or reports it, and drops one that does not hold, saying so.
- **Review skill, scope axis.** The reviewer traces each scenario, and the error, empty and limit cases, through the changed code.

## Stories

### Developer

#### Spec skill: refer to a ticket by a number of its own

As a developer, I want every ticket to have a number no other ticket has, so that I can name one in a message or a commit without naming its task.

```gherkin
Scenario: SPEC-20 gives each ticket a unique number
  Given a task whose solution is sliced into tickets
  When the agent writes the scope summary
  Then each ticket has a number no other ticket in the repo has
  And "Blocked by" names tickets by those numbers
```

#### Spec skill: know why a task exists

As a developer, I want the agreed scope to say what is wrong today and for whom, so that a later reader knows why the task was done.

```gherkin
Scenario: SPEC-15 states the problem before the goal
  Given a task whose decisions are settled
  When the agent writes the scope summary
  Then it has a Problem field before Goal that says what is wrong or missing today, for whom, and who asked
  And the task spec has a Problem section in the same place
```

#### Spec skill: see which earlier decision a task reverses

As a developer, I want a decision that supersedes or amends an earlier record to say so, so that nobody follows a decision that no longer holds.

```gherkin
Scenario: SPEC-16 names the record a decision supersedes or amends
  Given a settled decision that contradicts an existing decision record
  When the agent writes the scope summary
  Then the decision is marked [record] and names the record it supersedes or amends

Scenario: SPEC-17 marks the old record when the new one is written
  Given a confirmed summary with such a decision
  When the records are written
  Then the new record names the old one
  And the old record keeps its text and gains a dated line naming the new one
```

#### Spec skill: keep my repo's own scheme for its records

As a developer, I want new task specs and decision records to follow the ones my repo already has, so that the skills start no second scheme.

```gherkin
Scenario: SPEC-5 writes the task spec under tasks/ (changed)
  Given a confirmed summary with more than one ticket or a marked decision
  And a specs folder that holds no task spec yet
  When the records are written
  Then the task spec is at <specs folder>/tasks/<date>-<slug>.md

Scenario: SPEC-18 names a task spec after the ones already there
  Given a specs folder that already holds task specs
  When a task spec is written
  Then it goes beside them and follows their numbering, layout and file name

Scenario: SPEC-19 names a decision record after the files already there
  Given decision records kept one file per decision
  When a marked decision is written
  Then it is a new file with the next number and the naming of those files
  And it says "supersedes" and "amends" the way those files do
```

#### Review skill: act on a report without rechecking it

As a developer, I want the report to say what held and every finding in it to be checked, so that I can act on it as it stands.

```gherkin
Scenario: REVIEW-3 says what was checked and held
  Given an axis that has been reviewed
  When the report is written
  Then the axis opens with what was checked and found sound

Scenario: REVIEW-4 checks a subagent's finding before acting on it
  Given a finding reported by a subagent
  When the agent receives it
  Then it checks the finding against the code before fixing or reporting it
  And it drops a finding that does not hold, and says so

Scenario: REVIEW-5 orders the findings and sums them up
  Given findings on an axis
  When the report is written
  Then they are listed worst first
  And the report ends with a count per axis and the worst finding in each
```

#### Review skill: have behavior traced, not only read

As a developer, I want the scope review to trace concrete cases through the change, so that a case nobody wrote down is still caught.

```gherkin
Scenario: REVIEW-6 traces concrete cases through the change
  Given a change under scope review
  When the scope axis runs
  Then the reviewer traces each scenario, and the error, empty and limit cases, through the changed code
  And a case that fails is reported as Wrong
```

## Test seams

- **All stories:** the installed text of the skills, as `SkillManager.generateInstallationFiles` returns it for an agent. This is the seam the content tests already use. It proves the rule is in the installed skill, not that an agent obeys it.

## Decisions made

- A task spec follows the place and naming of the task specs a repo already has; `tasks/` and the dated name are the default only where there are none. Recorded in [architecture-decisions.md](../../architecture-decisions.md), where it amends "A frozen task spec and a living feature spec" (2026-11-28).
- The agent checks every finding a subagent reports before acting on it.
- Problem is required for every task, including one without stories.
- Changed on 2026-11-30, in the review of T-3:
  - A decision that contradicts a record is always marked `[record]`, also when it does not meet the three-part bar, so the layout reference's bar gained that exception.
  - The story sentence above said "replaces or changes", which the glossary lists as words to avoid for supersede and amend. It now uses the two terms.
  - The older rule for a record the build proved wrong stays a dated line on the entry. A recorded decision that no longer holds at all is put to the user and superseded by a new record.
- Added on 2026-11-30, in the reviews of T-1 and T-2:
  - A ticket has a number only where it is recorded, in a task spec or a tracker. SPEC-20 describes a repo whose tracker does not number its items; where it does, the scope summary names a ticket by its title until the tracker has numbered it.
  - When nobody asked for a task, Problem says how the gap came to light. Goal is the outcome, in one line.
- Added on 2026-11-30, in the review of T-4, because the rule could not be followed without them:
  - What counts as an existing task spec: a document that records one piece of work, by a number, a date, or a status. When the agent cannot tell, it asks.
  - Which folder is the specs folder in a repo with no project map, and which naming wins where the existing task specs are named in two ways: the most recent.
  - A numbered decision record is named by its number, and the first file in an empty folder is `0001-<slug>.md`.
- Added on 2026-11-30, in the review of T-5 and of the whole change:
  - Each subagent says what it checked and found sound, since only it knows. The agent writes the report, and names a dropped finding after the lists without counting it.
  - "Worst first" is defined per axis. A traced case fails only against what the scope agreed; a case the scope does not cover goes to the user.
  - After a task's last ticket, the whole-change pass traces cases too and is reported as a third list.
  - Where a repo's own decision records already have a way to say that one supersedes another, that way takes the place of the dated line.
- Ticket numbers are one series for the whole repo, `T-<n>`. The series starts at T-1 with this task, and a tracker's own numbers take its place where the repo has a tracker.

## Terms

Supersede and amend, as defined in [glossary.md](../../glossary.md).

## Assumptions

- Built on a branch of its own, with a pull request and CI.
- Commits: the records first, then one per ticket, with a pause for the user's go between tickets, and a retro after the last one.
- Once merged, plugin users installing from the repo get the change at once.

## Tickets

- [x] **T-1. Unique ticket numbers**
  - Delivers: SPEC-20
  - Blocked by: none
- [x] **T-2. A problem statement in the scope summary**
  - Delivers: SPEC-15
  - Blocked by: none
- [x] **T-3. Superseding and amending decision records**
  - Delivers: SPEC-16, SPEC-17
  - Blocked by: none
- [x] **T-4. A repo's own scheme for task specs and decision records**
  - Delivers: SPEC-5, SPEC-18, SPEC-19
  - Blocked by: T-3
- [x] **T-5. A review report that can be acted on**
  - Delivers: REVIEW-3, REVIEW-4, REVIEW-5, REVIEW-6
  - Blocked by: none
