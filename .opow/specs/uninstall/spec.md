# Living Spec: Uninstall & Workspace Cleanup

## 1. Domain Overview
- **Purpose**: Safe uninstallation of target agent skills and smart cleanup/preservation of OpenSpec workspaces.
- **Owner / Subsystem**: `src/commands/uninstall.js`, `src/lib/sync.js`, `bin/cli.js`.
- **Key Files / Code Map**:
  - **Source Files**: `src/commands/uninstall.js`, `src/lib/sync.js`, `bin/cli.js`
  - **Test Files**: `test/commands/uninstall.test.js`, `test/lib/sync.test.js`, `test/bin/cli.test.js`

## 2. Capabilities & Rules

### Capability: Target Skills Uninstallation
- **Description**: Removes target platform skill folders and slash command workflows installed by open-power while leaving custom user files untouched.

### Capability: Smart .opow Workspace Cleanup
- **Description**: Automatically detects whether `.opow/` contains user-created content (specs, changes, plans, archive, or custom files). Pristine/unused workspaces are removed automatically on uninstall. Workspaces with active user specs are safely preserved with helpful CLI guidance.

```markdown
### Scenario: Auto-cleanup of pristine / unused .opow workspace
- **Given**: A project where `opow install` was run but no custom specs, changes, or plans were authored in `.opow/` (only default templates exist).
- **When**: The user executes `opow uninstall`.
- **Then**: The target skills and the unused `.opow/` directory are both removed automatically, and an informative cleanup message is logged.
```

```markdown
### Scenario: Safe preservation of active user specs with guidance
- **Given**: A project where the user has authored living specs or change proposals under `.opow/specs/` or `.opow/changes/`.
- **When**: The user executes `opow uninstall` without `--all` or `-a`.
- **Then**: The target skills are uninstalled, but `.opow/` is preserved, and the CLI outputs an explanation of why `.opow/` was kept along with instructions to run `opow uninstall --all` to force remove it.
```

### Capability: Forced Complete Purge (--all / -a)
- **Description**: Provides a CLI flag to force the complete removal of both target skill directories and the entire `.opow/` directory regardless of contents.

```markdown
### Scenario: Purge entire workspace with --all flag
- **Given**: A project directory with installed target skills and an active `.opow/` folder containing user specs.
- **When**: The user executes `opow uninstall --all` (or `opow uninstall -a`).
- **Then**: All target skills directories and the entire `.opow/` folder are removed, and a confirmation message is displayed.
```

## 3. Data Contracts & Interfaces
- `hasUserOpowContent(projectDir?: string): boolean`
- `removeOpowWorkspace(projectDir?: string): boolean`
- `uninstall(targetArg?: string, options?: { all?: boolean }): void`
