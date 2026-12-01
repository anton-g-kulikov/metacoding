/**
 * Fingerprints of the skill files 2.x installed, by path relative to the
 * agent's skills folder, for an install that has no install record: 2.x wrote
 * none. 2.0.0 and 2.0.1 shipped the same skill files and installed them for
 * every agent as shipped; `agents/openai.yaml` was installed for Codex only.
 */
export const V2_SHIPPED_FILES: Readonly<Record<string, string>> = {
  'metacoding-workflow/SKILL.md':
    '5532915a4c78a4ef52e7d79193e1204b81b8b3bba977760a19a265c190e2ef25',
  'metacoding-workflow/agents/openai.yaml':
    '28931860300c48177811cb4da22fd33c91ef514529b422fbb23021d62f416823',
  'metacoding-workflow/assets/templates/changelog-entry.md':
    '072a2432e24ee54ccd285564ef74b9afcef5701dff9fecb4fb1a5e995aea0b20',
  'metacoding-workflow/assets/templates/project-context.md':
    '75edf313c73bfcf9ff794731aa1c7e0712334932c40b8cad1828563ba93e489b',
  'metacoding-workflow/assets/templates/repeated-task-checklist.md':
    '2e85400275776808e816b1b5152e50cf96b1119aea6a4f46a59a963d105f3500',
  'metacoding-workflow/assets/templates/task-entry.md':
    '46e4a3bf00438ac7eae77efd3cb70d365f256de1cdd6cf46f582f79b6060619d',
  'metacoding-workflow/assets/templates/test-plan.md':
    '6d2b072bfb355d47a63247dc955e7809bfa4dc0cd65b5cb27a06bc348592ccf1',
  'metacoding-workflow/references/javascript.md':
    'ae33f10ad35578d554f9f715e0fcf460e13bb1a2772f062eb3ab97554b4459ef',
  'metacoding-workflow/references/node.md':
    'e80a2aaa635b035a8d93e75581984e1cfa841c02c57dd7035fc011fcf58dbcfc',
  'metacoding-workflow/references/platform-adaptation.md':
    '50c6fc7a2d335a5bead16aacd9d18338e5606ca505f76b299a08890901c138ff',
  'metacoding-workflow/references/python.md':
    '5d00cbe56778d865e3b9e640b8cb3e2aebd16338791266d1d5e6b7e37d6e2c40',
  'metacoding-workflow/references/react.md':
    'd3a014be6cf2f6ee93175b35ad6310a31494445b9959b6ee9000d816462401a8',
  'metacoding-workflow/references/repository-organization.md':
    'e0defb794e04a445ce5fcd988be3d0ee71f8d8b250e8a3db60867dd1551e4ffd',
  'metacoding-workflow/references/typescript.md':
    'fea97a8bed6800b78b1f0c6366346303e311b1934a45a5859f0a1b4c55901014',
  'metacoding-workflow/references/workflow-rules.md':
    '6e410110467b99f91e43a331a29d8c5221a61abc099cc2a401a8eaabad518789',
};

/**
 * Files 2.x filled in from the init answers. No fingerprint covers them, and
 * update rebuilds them from those answers without a question.
 */
export const V2_GENERATED_FILES: readonly string[] = [
  'metacoding-workflow/references/project-context.md',
];
