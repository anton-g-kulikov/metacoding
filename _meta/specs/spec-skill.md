# Feature spec: Spec skill

- ID prefix: SPEC

`metacoding-spec` turns a task's settled decisions into an agreed scope and writes the records. This file holds the stories settled since 2026-11-28. Behavior from before that date is not listed.

## Solution

The skill starts from decisions that are already settled. It writes behavior a role can observe as stories grouped by role, each with Given/When/Then scenarios that carry an ID; a task without such behavior gets success criteria and test intent instead. It names a test seam for each story: the public interface its scenarios are tested through, preferring an interface that already exists and the highest one that works. It then describes the solution and slices it into tickets. Each ticket is a vertical slice that names the scenarios it delivers and the tickets that block it; a ticket that delivers no scenario has success criteria and test intent of its own. A ticket with more than five scenarios is split. Each ticket has a number no other ticket in the repo has, written like `T-12`: its count is one above the highest among the `T-` numbers in the repo's task specs, starting at `T-1`, and tickets name each other by those numbers. Where the repo's tracker numbers its own items, a ticket takes the tracker's number once it is created there and has only a title until then. A one-ticket task that is recorded in neither a task spec nor a tracker has no ticket number. A wide refactor is the exception to vertical slices: it is sliced as add the new form beside the old, move the callers in batches, remove the old form. It sends a scope summary and waits for the user to confirm it. The summary opens with the problem: what is wrong or missing today, for whom, and who asked or how the gap came to light. Every task has one. The goal after it is the outcome the task achieves, in one line. A decision that is still open goes back to the shape skill.

A settled decision that contradicts an existing decision record is always marked, and names the record it supersedes, when the earlier decision no longer holds, or amends, when it holds with a change.

On confirmation it writes the settled terms to the glossary, the decisions the summary marked to the decision records, and a task spec when the task has more than one ticket or a marked decision. A record that supersedes or amends an earlier one names it, and the earlier record keeps its text and gains a dated line that names the new one. A correction the build forces on a record is a dated line on its entry, with no record of its own; a recorded decision that no longer holds at all is put to the user and superseded by a new record. A task spec is the record of one task, frozen once the task is done. It goes beside the task specs the repo already keeps and is named as they are: their numbering, their layout, and their file name, following the most recent where they differ. A document counts as a task spec when it records one piece of work, by a number, a date, or a status; when the agent cannot tell, it asks. Where the specs folder holds none yet, it goes to that folder's `tasks/` folder under a dated name, by default `/_meta/specs/tasks/`. Decision records kept one file each are handled the same way: a new record is a new file with the next number and the naming of the others, starting at `0001-<slug>.md` in an empty folder, and it says that it supersedes or amends another the way those files do, which takes the place of the dated line.

A feature spec is the living document of one feature area, kept at `/_meta/specs/<area>.md`, with an ID prefix, a Solution section, and the stories by role. It is not written on confirmation: a ticket's scenarios go into it when the ticket is done. A changed scenario replaces the old text under its ID, and a removed one is deleted together with its test. The first ticket that delivers a scenario in an area starts that area's feature spec, with no stories for older behavior. A new scenario's ID uses the prefix its feature spec states and the number one above the highest any spec holds for that prefix. A repo that keeps either kind of document elsewhere keeps its own place.

Paths to source and test files, and code, stay out of both kinds of document, because they go stale as the code changes. A feature spec holds none, and a task spec holds such paths only under In scope. A path that is part of the behavior, such as a folder the product writes to, may be named. A short snippet that states an interface is the exception.

## Stories

### Developer

#### See the behavior as stories before it is built

As a developer, I want the agreed scope written as stories with scenarios, so that I confirm behavior and not prose.

```gherkin
Scenario: SPEC-1 starts from settled decisions
  Given decisions already settled in the conversation
  When the agent uses metacoding-spec
  Then it writes the scope summary without asking them again
  And it sends any decision still open to metacoding-shape

Scenario: SPEC-2 lists stories by role
  Given a task that changes behavior a role can observe
  When the agent sends the scope summary
  Then it lists stories grouped by role, each with Given/When/Then scenarios
  And these stand in place of success criteria and test intent

Scenario: SPEC-3 keeps plain criteria for a task without stories
  Given a refactor, tooling or docs task
  When the agent sends the scope summary
  Then it gives success criteria and test intent, and no stories

Scenario: SPEC-4 gives each scenario an ID
  Given a feature area with scenarios up to UPDATE-3
  When a task adds one scenario and changes UPDATE-2
  Then the new one is UPDATE-4 and the changed one stays UPDATE-2

Scenario: SPEC-10 agrees the test seams
  Given a task with stories
  When the agent sends the scope summary
  Then it names for each story the public interface its scenarios are tested through
  And it prefers an existing interface and the highest one that works
```

#### Keep a record of the task and a living document of the feature

As a developer, I want what a feature does today in one place, so that I do not piece it together from old task records.

```gherkin
Scenario: SPEC-5 writes the task spec under tasks/
  Given a confirmed summary with more than one ticket or a marked decision
  And a specs folder that holds no task spec yet
  When the records are written
  Then the task spec is at <specs folder>/tasks/<date>-<slug>.md

Scenario: SPEC-6 gives a feature spec one place and one format
  Given a feature area
  When its feature spec is written
  Then it is at /_meta/specs/<area>.md, or the repo's own place
  And it has an ID prefix, a Solution section, and stories by role in gherkin blocks

Scenario: SPEC-7 writes a finished ticket's scenarios into the feature spec
  Given a ticket whose tests pass
  When the ticket is closed
  Then its scenarios are in the feature spec of their area
  And this holds whether or not the task has a task spec

Scenario: SPEC-8 starts a feature spec with the first task in its area
  Given a feature area with no feature spec
  When a task delivers its first scenario there
  Then the feature spec is created with that task's stories only

Scenario: SPEC-9 changes and removes scenarios in place
  Given a task that changes one scenario and removes another
  When the ticket is closed
  Then the changed scenario keeps its ID with the new text
  And the removed one leaves the feature spec together with its test

Scenario: SPEC-11 keeps paths to code, and code, out
  Given a task spec or a feature spec
  When it is written
  Then a feature spec holds no path to a source or test file and no code
  And a task spec holds such paths only under In scope
  And either may hold a short snippet that states an interface
```

#### Get tickets I can check one at a time

As a developer, I want small tickets that say what blocks them, so that each is quick to review and I can see which are independent.

```gherkin
Scenario: SPEC-12 states what each ticket delivers and what blocks it
  Given a solution sliced into tickets
  Then each ticket lists the scenario IDs it delivers
  And it names the tickets that must be done first, or none

Scenario: SPEC-13 splits a ticket with more than five scenarios
  Given a ticket that would deliver six scenarios
  Then it is split, unless a piece could not be checked on its own

Scenario: SPEC-14 slices a wide refactor in three stages
  Given one mechanical change that breaks many callers at once
  Then the tickets add the new form beside the old, move callers in batches, and remove the old form last
```

#### Refer to a ticket by a number of its own

As a developer, I want every ticket to have a number no other ticket has, so that I can name one in a message or a commit without naming its task.

```gherkin
Scenario: SPEC-20 gives each ticket a unique number
  Given a task whose solution is sliced into tickets
  When the agent writes the scope summary
  Then each ticket has a number no other ticket in the repo has
  And "Blocked by" names tickets by those numbers
```

#### Know why a task exists

As a developer, I want the agreed scope to say what is wrong today and for whom, so that a later reader knows why the task was done.

```gherkin
Scenario: SPEC-15 states the problem before the goal
  Given a task whose decisions are settled
  When the agent writes the scope summary
  Then it has a Problem field before Goal that says what is wrong or missing today, for whom, and who asked
  And the task spec has a Problem section in the same place
```

#### See which earlier decision a task reverses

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

#### Keep my repo's own scheme for its records

As a developer, I want new task specs and decision records to follow the ones my repo already has, so that the skills start no second scheme.

```gherkin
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
