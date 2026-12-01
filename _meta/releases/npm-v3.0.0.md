# NPM Publishing Checklist - v3.0.0

**Assessment Date: 2026-12-01**

## 🔄 **ITERATION UPDATE CHECKLIST**

### 🔍 **PRE-PUBLISH VALIDATION**

#### 1. **Code Quality Gates**

- [x] All tests pass (`npm test`) - Current: **380/380**
- [x] Linting passes (`npm run lint`)
- [x] Build succeeds (`npm run build`)
- [x] Full pipeline passes (`npm run prepublishOnly`)
- **Notes**: Major release: eight companion skills next to `metacoding-workflow`, Claude Code as a skill instead of a subagent, plugin installs, and update edit detection by install record.

#### 2. **Version & Documentation Updates**

- [x] Version bumped in package.json, package-lock.json and the three plugin manifests (**2.0.1** → **3.0.0**)
- [x] CHANGELOG.md updated with new release entry, with Breaking Changes and a link to the migration steps
- [x] Breaking changes documented (CHANGELOG "Breaking Changes", README "From 2.x to 3.0.0")
- [x] README title, intro and package description use the plugin manifests' wording
- [x] CLI examples verified
- **Notes**: The Codex and Antigravity plugin installs ship with the README's note that they follow the agents' documentation and are not yet tried on a real install.

#### 3. **Release Validation**

- [x] `npm pack` reviewed
- [x] Package size reasonable (**79.7 kB** compressed / **296.3 kB** unpacked)
- [x] All intended files included, test files and fixtures excluded
- [x] CLI smoke test passes in a throwaway project
- **Notes**: The tarball holds 78 files: the CLI in `lib/`, and nine skills in `skills/`. Smoke tests, run with the packed tarball:
  - Fresh install: `init --vendor all --template typescript` installs nine skills for each agent with an install record, and `update --dry-run --strict` passes. An `update` right after it reports no local edits.
  - Upgrade from 2.0.1 (downloaded from npm) for all three agents, with stdin closed: `update` asks nothing, reports no local edits, leaves no `user.*` file, removes the retired files, migrates Claude Code and removes the emptied `.claude/agents/`, and keeps the init answers in `project-context.md`. `update --dry-run --strict` then passes, and a second `update` reports no local edits.
  - The first smoke test of the upgrade found that every file a release changed was reported as a local edit. That was fixed before this release in pull request #10.

## 📦 **PUBLICATION WORKFLOW**

### Phase 1: Pre-Publish Testing

```bash
npm run prepublishOnly
npm pack
```

### Phase 2: Version Management

```bash
# release/v3.0.0 merged into main through its pull request
git tag v3.0.0
git push origin v3.0.0
```

### Phase 3: Publish

```bash
npm publish --access public
```

### Phase 4: Post-Publish Verification

- [ ] Package appears on npmjs.com
- [ ] Test global installation: `npm install -g metacoding@3`
- [ ] Test CLI functionality: `metacoding --version`
- [ ] Verify GitHub tag exists: `git ls-remote --tags origin v3.0.0`
- [ ] Create GitHub release

## 🎯 **RELEASE SUMMARY**

**Status: READY FOR RELEASE PULL REQUEST**

**Version:** v3.0.0  
**Release Date:** 2026-12-01  
**Features:** Companion skills for shaping, specs, TDD, review, debugging, design, retro and onboarding; Claude Code as a skill; plugin installs; update asks only about files you edited  
**Breaking Changes:** Yes, see CHANGELOG and the README's "From 2.x to 3.0.0"  
**npm Package:** https://www.npmjs.com/package/metacoding

- **📦 Package Published:** Pending
- **🔖 Version:** 2.0.1 → 3.0.0
- **📊 Package Size:** 79.7 kB compressed, 296.3 kB unpacked
- **🗂️ Files Included:** 78 files
- **✅ Quality Gates:** 380/380 tests passed
- **🏷️ Git Tag:** Pending
