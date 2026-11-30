# Feature spec: Review skill

- ID prefix: REVIEW

`metacoding-review` checks a finished change before it is committed or handed off. This file holds the stories settled since 2026-11-28. Behavior from before that date is not listed.

## Solution

The skill reviews the diff on two separate axes: against the agreed scope, and against the repo's standards. For one ticket of a larger task, the agreed scope is the scenarios the ticket delivers, read with the task's in-scope and out-of-scope lists. It finds an unproven scenario by searching the tests for the scenario's ID, and reads the test it finds to see that it checks what the scenario's "Then" says. For a removed scenario it checks that no test carries the ID any more. After the last ticket it checks the whole change against the task spec, searches for every scenario of the task once more, and checks that the scenarios of the tickets already closed are in the feature specs. The scope reviewer does not stop at reading the diff against the scenarios: it traces each scenario through the changed code, and the error, empty and limit cases nobody wrote down. A case fails, and is a Wrong finding, when the change does not do what the scope agreed; a case the scope says nothing about is a gap that goes to the user. What a subagent reports is a claim, so the agent checks each finding against the code before fixing or reporting it and drops one that does not hold, saying so. Each subagent also says what it checked and found sound. The agent writes the report: each axis opens with what was checked and found sound, the findings are listed worst first, dropped findings are named after the lists, and the report ends with a count per axis and the worst finding in each. After a task's last ticket the whole change gets a third list of its own.

## Stories

### Developer

#### Have unproven behavior found by search

As a developer, I want the review to check scenarios against tests mechanically, so that the result does not depend on judgement.

```gherkin
Scenario: REVIEW-1 reviews a ticket against its scenarios
  Given a ticket that lists scenarios
  When the ticket is reviewed
  Then the agreed scope is those scenarios, with the task's in-scope and out-of-scope lists

Scenario: REVIEW-2 finds an unproven scenario by search
  Given a scenario whose ID no test carries
  When the scope axis runs
  Then the scenario is reported as Unproven
```

#### Act on a report without rechecking it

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

#### Have behavior traced, not only read

As a developer, I want the scope review to trace concrete cases through the change, so that a case nobody wrote down is still caught.

```gherkin
Scenario: REVIEW-6 traces concrete cases through the change
  Given a change under scope review
  When the scope axis runs
  Then the reviewer traces each scenario, and the error, empty and limit cases, through the changed code
  And a case that fails is reported as Wrong
```
