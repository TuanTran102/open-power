# Living Spec: Post-Install Rules & Gitignore Configuration

## Overview
Defines requirements for automatically configuring `.gitignore` (for `.worktrees/` and coding agent directories, while keeping `.opow/` tracked in Git) and provisioning template-driven agent rules (such as `brief.md`) for all supported coding agent platforms upon installation or update.
- **Key Files / Code Map**:
  - **Source Files**: `src/lib/sync.js`, `src/commands/install.js`, `src/commands/update.js`, `src/rules/brief.md`, `src/rules/openspec-lifecycle.md`
  - **Test Files**: `test/lib/sync.test.js`, `test/commands/install.test.js`, `test/commands/update.test.js`

---

### Requirements

#### Requirement: Automatic Gitignore Configuration for Agent Folders
The CLI SHALL ensure `.gitignore` in the target project root contains ignore entries for all coding agent/design directories (`.agent/`, `.cline/`, `.clinerules/`, `.claude/`, `.codex/`, `.superpowers/`, `.worktrees/`, `.design/`), and SHALL NOT add `.opow/` to `.gitignore` so `.opow/` remains tracked in Git.

```markdown
### Scenario: Fresh project without existing .gitignore
- **Given**: A project directory without a `.gitignore` file
- **When**: Running `opow install` (or `opow update`)
- **Then**: `.gitignore` is created in the project root containing `.agent/`, `.cline/`, `.clinerules/`, `.claude/`, `.codex/`, `.superpowers/`, `.worktrees/`, and `.design/`
- **And**: `.gitignore` does NOT contain `.opow/`

### Scenario: Existing .gitignore with partial entries
- **Given**: A project directory with an existing `.gitignore` that already contains `node_modules` and `.cline/`
- **When**: Running `opow install` (or `opow update`)
- **Then**: The existing entries are preserved untouched
- **And**: Only the missing patterns (such as `.agent/`, `.clinerules/`, `.claude/`, `.codex/`, `.superpowers/`, `.worktrees/`, `.design/`) are appended cleanly without `.opow/`
```

---

#### Requirement: Centralized Rule Templates Discovery
The CLI SHALL discover and load all Markdown rule templates (`*.md`) located within `src/rules/`.

```markdown
### Scenario: Loading template rules from src/rules/
- **Given**: A directory `src/rules/` containing one or more `.md` rule files (e.g. `brief.md`)
- **When**: Rule sync is executed
- **Then**: All `.md` files are loaded with their filenames, rule names, and contents
```

---

#### Requirement: Multi-file Rule Sync for Directory-based Targets
For agent platforms configuring a rules directory (such as Antigravity with `.agent/rules/`), the CLI SHALL sync each template file as an individual Markdown file, preserving YAML frontmatter metadata (e.g. `description`, `globs`, `alwaysApply: true`).

```markdown
### Scenario: Syncing rules to Antigravity directory with frontmatter
- **Given**: Rule templates `brief.md` in `src/rules/` with YAML frontmatter (`alwaysApply: true`, `globs: "*"`)
- **When**: Running `syncTargetRules` for Antigravity target
- **Then**: `.agent/rules/brief.md` is created/updated with the complete template content including YAML frontmatter
```

---

#### Requirement: Non-destructive Template Rule Sync for Single-file Targets
For agent platforms configuring a single instruction/rule file (`CLAUDE.md`, `AGENTS.md`, `.clinerules`), the CLI SHALL strip any YAML frontmatter from `src/rules/` templates and check the markdown body against the target file. Any missing template rule body is appended cleanly without modifying existing custom rules.

```markdown
### Scenario: Preserving existing rule content and stripping frontmatter
- **Given**: An existing rule file (e.g. `CLAUDE.md` or `.clinerules`) with custom project instructions and rule template with YAML frontmatter
- **When**: Running `opow install` or `opow update`
- **Then**: Custom project instructions remain untouched
- **And**: Missing rule content from `src/rules/` is appended as clean markdown body without YAML frontmatter or duplicate rules
```

---

#### Requirement: Rule Sync CLI Status Logging
The `opow install` and `opow update` commands SHALL log the rule configuration status when rules are configured or updated for a target platform.

```markdown
### Scenario: Logging rule sync in CLI update
- **Given**: Target platform configured in project
- **When**: Running `opow update`
- **Then**: The command outputs rule configuration status (e.g., `📝 Rules:     ✅ Configured "brief" rule for <target>`)
```
