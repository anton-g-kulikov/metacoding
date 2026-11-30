---
name: metacoding-review
description: Review a finished change against the agreed scope and the repo's own standards before it is committed or handed off. Use when the user asks for a review of a diff, branch, or work in progress, or when the metacoding workflow reaches its review step.
---

# Review

Review the diff of the change on two separate axes, then act on what the review finds.

## What to review

1. Pin the diff. For uncommitted work, that is the working tree against `HEAD`. For a branch, it is the branch against its merge base with the main branch. When neither fits, ask the user for the starting point.
2. Find the agreed scope: the confirmed scope summary, a task entry, an issue, or a task spec. When none exists, ask the user what the change was meant to do and review against the answer. When the change is one ticket of a larger task, the agreed scope is the scenarios that ticket delivers, read together with the task's in-scope and out-of-scope lists. A scenario is one agreed case of a behavior, written as Given/When/Then, with an ID. For a ticket that delivers no scenario, its success criteria and test intent take their place.
3. Find the repo's standards: contributor and style docs, agent instruction files, lint and formatter config, and the patterns in the files next to the ones that changed.

## Who reviews

The author of a change reads it with the author's assumptions. When the host agent supports subagents, give each axis to a subagent with a fresh context that receives only the diff and that axis's inputs, and run the two in parallel. The repo's tests are one of the scope axis's inputs, because it searches them for scenario IDs. So are the files the diff touches, because it traces cases through them. The list of code smells below is one of the standards axis's inputs. Ask each subagent to say, with its findings, what it checked and found sound. When it does not, review the diff yourself, top to bottom, one axis at a time.

What a subagent reports is a claim. Check each finding against the code before you fix it or report it. Drop a finding that does not hold, and say in the report which one you dropped and why. Findings from a review you did yourself are already checked.

## The two axes

**Scope.** Compare the diff with the agreed scope.

- Missing: something the scope asked for that the diff lacks or only half does.
- Extra: behavior or cleanup in the diff that the scope did not ask for.
- Wrong: something that looks implemented and does not behave as agreed.
- Unproven: a scenario with no test that proves it, or a behavior in the test intent with no test that exercises it. Search the tests for each scenario's ID. A scenario is unproven when no test carries its ID, or when the test that carries it does not check what the scenario's "Then" says. For a scenario the change removes, the check is the opposite: a test that still carries its ID is a Wrong finding.

Do not stop at comparing the diff with the scope as it is written. Trace each scenario through the changed code, and then the cases nobody wrote down: an error, an empty input, a value at its limit. For a change to text, such as a doc or a skill, a case is a reader in a situation the text has to cover. Report a case that fails as Wrong. A case fails when the change does not do what the scope agreed. Where the scope says nothing about the case, it is a gap in the scope: put it to the user as a follow-up.

**Standards.** Compare the diff with the repo's standards.

- A break with a documented rule. Cite the file and the rule.
- A departure from how neighboring code solves the same thing.
- Leftovers: debug output, commented-out code, temporary files, stale docs for behavior that changed.
- A code smell from the list below, where the repo's documented rules and neighboring code say nothing. Where they say something, they win.

Skip anything the repo's linter or formatter already enforces.

Code smells, looked for in the diff:

- Logic duplicated that an existing helper already covers.
- A function or module that does more than one job.
- A function or module that only passes calls on, where its callers could call the target directly and nothing would get harder.
- An interface or abstract type with one implementation, which nothing swaps for another, not even a test.
- A name that does not say what the thing is or does.
- An error swallowed, or silently replaced by a default.
- Dead code: an unused parameter, branch, or export.
- A magic value repeated instead of named once.
- Input taken at a boundary (user, file, network) without a check.
- A test that asserts how the code works instead of what it does.

A smell that also breaks the agreed scope is a scope finding, and is handled as one.

## After the last ticket

When the change is the last ticket of a task with several, run the scope axis once more after the ticket's own review and before the task is closed. Pin the diff from the commit before the task's first ticket, and ask the user when you cannot tell which that is. Compare the whole change with the task spec or the scope summary: its goal, its stories or success criteria, and its in-scope and out-of-scope lists. Search the tests once more for the ID of every scenario the task delivers. Where the repo keeps feature specs, check that the scenarios of the tickets already closed are in them. Tickets can each pass while the task's goal is still missed. Trace cases in this pass too, across the tickets. Report it as a third list, `Whole change`, after the two axes, with its own opening lines and its own count.

## Report

Write the report yourself, once the findings are checked.

- List findings under `Scope` and `Standards`, each with the file, the line, and one sentence on what is wrong. Keep the two lists separate, so a clean result on one axis cannot hide problems on the other.
- Open each axis with one or two lines on what was checked and found sound, so that the reader knows what the review covered.
- List the findings of each axis worst first. On the scope axis that is Wrong and Missing, then Unproven, then Extra. On the standards axis it is a break with a documented rule, then a departure from neighboring code, then leftovers, then smells.
- Mark a finding from the smell list as a smell. Write "No findings" under an axis that has none.
- After the lists, name each finding you dropped because it did not hold, with the reason. A dropped finding is not counted.
- End the report with a count for each axis and the worst finding in each.

## After the report

- Fix every Missing, Wrong, and Unproven finding, and every break with a documented rule. Run the tests again.
- For each Extra finding, either remove it or ask the user whether to keep it.
- Put each smell, and anything else, to the user as a follow-up. A follow-up is fixed only when the user asks.

The review is done when each finding is fixed, accepted by the user, or listed as a follow-up. A dropped finding needs none of the three.
