# Coding Standards

The rules for writing this repo's code, tests, skills, and docs that no automated check enforces.

## Skills and docs

- A skill owns its method: another skill file or a doc says when the skill is used and points to it, and does not repeat its rules. Before you propose a rule in a scope summary or add one to a skill, whether it is about a document, a step, or where a file goes, search `skills/` and the docs for a rule on the same subject. Name that rule in the summary, and change it in the same commit. The same rule in two files drifts apart, and an agent that reads both gets two instructions.
- Before writing a rule into a skill, list the repos it has to work in: one that has the thing the rule is about, one that lacks it, and one that does it another way, such as a tracker, a project map, a specs folder, or records kept in one file or in many. Say in the scope summary what the rule tells the agent in each. A rule written for the common case only is found incomplete at review, after it is built.
- A doc's claim about how another agent works, such as its folders, commands, names or defaults, says only what that agent's docs say, and names what they leave open. Check each such sentence against the source before committing it: these routes cannot be tried here, so an inference written as fact reaches users unchecked.

## Code

- When a change alters what a function or file does, read its doc comment and those of its callers, and correct them in the same commit. A comment that describes the old behavior misleads the next reader more than no comment.
