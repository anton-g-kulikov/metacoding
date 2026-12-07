import * as fs from 'fs-extra';
import * as path from 'path';
import inquirer from 'inquirer';
import { InitCommand } from '../../src/commands/init';
import { METACODING_SKILLS } from '../../src/services/skill-manager';
import { createTempWorkspace } from './test-utils';

interface AgentListQuestion {
  choices: Array<{ name: string; value: string }>;
}

describe('InitCommand', () => {
  const originalCwd = process.cwd();
  let logSpy: jest.SpyInstance;

  beforeEach(() => {
    logSpy = jest.spyOn(console, 'log').mockImplementation(() => undefined);
  });

  afterEach(() => {
    logSpy.mockRestore();
    process.chdir(originalCwd);
  });

  test('installs the workflow skill and updates gitignore', async () => {
    const workspace = await createTempWorkspace('metacoding-init');
    process.chdir(workspace);

    await fs.writeJson('package.json', {
      name: 'demo-app',
      dependencies: { react: '^18.0.0' },
      devDependencies: { typescript: '^5.0.0', jest: '^29.0.0' },
    });

    const command = new InitCommand();
    await command.execute({ template: 'react', force: true });

    const gitignore = await fs.readFile(path.join(workspace, '.gitignore'), 'utf8');
    const projectContext = await fs.readFile(
      path.join(
        workspace,
        '.codex/skills/metacoding-workflow/references/project-context.md'
      ),
      'utf8'
    );

    expect(gitignore).toContain('.codex/skills/metacoding-*/');
    for (const skill of ['workflow', 'shape', 'tdd', 'review', 'debug', 'onboard']) {
      expect(
        await fs.pathExists(
          path.join(workspace, `.codex/skills/metacoding-${skill}/SKILL.md`)
        )
      ).toBe(true);
    }
    expect(projectContext).toContain('Project type: react');
    expect(projectContext).toContain('- Description: A project using the metacoding skills\n');
    expect(projectContext).toContain('Agent vendor: codex');
    expect(projectContext).toContain('React, TypeScript');
    expect(projectContext).toContain('references/repository-organization.md');
  });

  test('cancels reinstall when the user declines', async () => {
    const workspace = await createTempWorkspace('metacoding-init-cancel');
    process.chdir(workspace);

    await fs.ensureDir('.codex/skills/metacoding-workflow/agents');
    await fs.writeFile('.codex/skills/metacoding-workflow/SKILL.md', 'existing', 'utf8');
    await fs.writeFile(
      '.codex/skills/metacoding-workflow/agents/openai.yaml',
      'interface: {}',
      'utf8'
    );

    jest
      .spyOn(inquirer, 'prompt')
      .mockResolvedValueOnce({ vendor: 'codex' } as never)
      .mockResolvedValueOnce({ proceed: false } as never);

    const command = new InitCommand();
    await command.execute({ template: 'general' });

    expect(await fs.readFile('.codex/skills/metacoding-workflow/SKILL.md', 'utf8')).toBe(
      'existing'
    );
  });

  test('supports the interactive project configuration path', async () => {
    const workspace = await createTempWorkspace('metacoding-init-interactive');
    process.chdir(workspace);

    const promptSpy = jest
      .spyOn(inquirer, 'prompt')
      .mockResolvedValueOnce({ vendor: 'claude-code' } as never)
      .mockResolvedValueOnce({
        name: 'interactive-app',
        description: 'Interactive app',
        projectType: 'python',
        techStack: ['Python', 'Pytest'],
      } as never);

    const command = new InitCommand();
    await command.execute({ template: 'general' });

    const projectContext = await fs.readFile(
      path.join(workspace, '.claude/skills/metacoding-workflow/references/project-context.md'),
      'utf8'
    );
    const agentEntry = await fs.readFile(
      path.join(workspace, '.claude/skills/metacoding-workflow/SKILL.md'),
      'utf8'
    );

    expect(promptSpy).toHaveBeenCalledWith(
      expect.arrayContaining([
        expect.objectContaining({
          name: 'description',
          default: 'A project using the metacoding skills',
        }),
      ])
    );
    expect(projectContext).toContain('Project name: interactive-app');
    expect(projectContext).toContain('Project type: python');
    expect(projectContext).toContain('Agent vendor: claude-code');
    expect(agentEntry).toContain('name: metacoding-workflow');
    expect(agentEntry).toContain('mandatory TDD');
  });

  test('installs the Antigravity variant when requested', async () => {
    const workspace = await createTempWorkspace('metacoding-init-antigravity');
    process.chdir(workspace);

    const command = new InitCommand();
    await command.execute({
      template: 'typescript',
      vendor: 'antigravity',
      force: true,
    });

    expect(
      await fs.pathExists(
        path.join(workspace, '.agents/skills/metacoding-workflow/SKILL.md')
      )
    ).toBe(true);
  });

  test('installs all vendor variants when requested', async () => {
    const workspace = await createTempWorkspace('metacoding-init-all');
    process.chdir(workspace);

    const command = new InitCommand();
    await command.execute({
      template: 'typescript',
      vendor: 'all',
      force: true,
    });

    expect(
      await fs.pathExists(
        path.join(workspace, '.codex/skills/metacoding-workflow/SKILL.md')
      )
    ).toBe(true);
    expect(
      await fs.pathExists(
        path.join(workspace, '.claude/skills/metacoding-workflow/SKILL.md')
      )
    ).toBe(true);
    expect(
      await fs.pathExists(
        path.join(workspace, '.agents/skills/metacoding-workflow/SKILL.md')
      )
    ).toBe(true);
  });

  test('the next steps say to run the onboard skill before any task', async () => {
    const workspace = await createTempWorkspace('metacoding-init-next-steps');
    process.chdir(workspace);

    const command = new InitCommand();
    await command.execute({ template: 'typescript', vendor: 'codex', force: true });

    // The step number is a separate, styled argument; look at the text only.
    const steps = logSpy.mock.calls.map((call) => String(call[1] ?? ''));
    const onboardStep =
      'Ask your agent to run the metacoding-onboard skill first, before any task. ' +
      'It is installed next to the entrypoint above, and it records where this repo keeps ' +
      'its tracker, specs, glossary and decision records, then tells you how to work from there.';
    const workflowStep = 'Ask your agent to use the metacoding workflow for the next task.';
    const entrypointStep =
      'Use the installed vendor-specific metacoding skill entrypoint in your repo.';

    expect(steps).toContain(onboardStep);
    expect(steps).toContain(workflowStep);
    expect(steps).toContain(entrypointStep);
    expect(steps.indexOf(entrypointStep)).toBeLessThan(steps.indexOf(onboardStep));
    expect(steps.indexOf(onboardStep)).toBeLessThan(steps.indexOf(workflowStep));
  });

  test('points at update when legacy Claude Code subagent files remain', async () => {
    const workspace = await createTempWorkspace('metacoding-init-legacy');
    process.chdir(workspace);

    const legacyAgent = path.join(
      workspace,
      '.claude/agents/metacoding-workflow.md'
    );
    await fs.outputFile(legacyAgent, 'legacy agent', 'utf8');

    const command = new InitCommand();
    await command.execute({
      template: 'typescript',
      vendor: 'claude-code',
      force: true,
    });

    expect(
      await fs.pathExists(
        path.join(workspace, '.claude/skills/metacoding-workflow/SKILL.md')
      )
    ).toBe(true);
    expect(await fs.readFile(legacyAgent, 'utf8')).toBe('legacy agent');
    expect(
      logSpy.mock.calls.some((call) =>
        String(call[0]).includes('Run "metacoding update"')
      )
    ).toBe(true);
  });

  test('INSTALL-8: init --vendor grok installs every skill in .agents/skills', async () => {
    const workspace = await createTempWorkspace('metacoding-init-grok');
    process.chdir(workspace);

    const command = new InitCommand();
    await command.execute({ template: 'general', vendor: 'grok', force: true });

    for (const skill of METACODING_SKILLS) {
      expect(
        await fs.pathExists(path.join(workspace, '.agents/skills', skill, 'SKILL.md'))
      ).toBe(true);
    }
    expect(await fs.pathExists(path.join(workspace, '.codex'))).toBe(false);
    expect(await fs.pathExists(path.join(workspace, '.claude'))).toBe(false);
  });

  test("INSTALL-9: choosing Antigravity or Grok Build in init's agent list installs in .agents/skills", async () => {
    const workspace = await createTempWorkspace('metacoding-init-grok-list');
    process.chdir(workspace);

    jest
      .spyOn(inquirer, 'prompt')
      .mockImplementationOnce((async (questions: AgentListQuestion[]) => {
        const choice = questions[0]!.choices.find(
          (option) => option.name === 'Antigravity or Grok Build'
        );
        if (!choice) {
          throw new Error('no "Antigravity or Grok Build" choice in the agent list');
        }
        return { vendor: choice.value };
      }) as never)
      .mockResolvedValueOnce({
        name: 'grok-app',
        description: 'Grok app',
        projectType: 'general',
        techStack: [],
      } as never);

    const command = new InitCommand();
    await command.execute({ template: 'general' });

    for (const skill of METACODING_SKILLS) {
      expect(
        await fs.pathExists(path.join(workspace, '.agents/skills', skill, 'SKILL.md'))
      ).toBe(true);
    }
  });

  test('rejects an unknown vendor and names grok among the supported ones', async () => {
    const workspace = await createTempWorkspace('metacoding-init-unknown-vendor');
    process.chdir(workspace);

    const command = new InitCommand();
    await expect(
      command.execute({ template: 'general', vendor: 'cursor' as never, force: true })
    ).rejects.toThrow('Use codex, claude-code, antigravity, grok, or all.');
  });
});
