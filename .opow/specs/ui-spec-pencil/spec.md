# Living Spec: UI Spec Pencil Integration

## 1. Domain Overview
- **Purpose**: System of record for UI visual specifications and Pencil (pen.dev) MCP integration in OpenSpec workflows and skills.
- **Owner / Subsystem**: `src/skills/openspec/designing-with-pencil/`, `src/skills/openspec/spec-driven-development/`, and `src/templates/openspec/templates/`.
- **Key Files / Code Map**:
  - **Source Files**: `src/skills/openspec/designing-with-pencil/SKILL.md`, `src/skills/openspec/spec-driven-development/SKILL.md`, `src/templates/openspec/templates/design.md`
  - **Test Files**: `test/skills/skills-content.test.js`, `test/templates/openspec-templates.test.js`

## 2. Capabilities & Rules

### Capability: UI Visual Specifications with Pencil MCP
- **Description**: Whenever an OpenSpec change proposal involves frontend or UI/UX components, the `spec-driven-development` and `designing-with-pencil` skills guide the agent to use Pencil MCP tools (`open_document`, `batch_design`, `snapshot_layout`, `get_screenshot`) to create/update `.pen` visual mockups and capture visual snapshots.
- **Review Gate**: Visual screenshots and `.pen` artifact links are embedded in `design.md` under `## 2. UI / UX Wireframes & Mockups (.pen)` and evaluated by developers before plan execution.

### Capability: Pencil MCP Availability Guard in SDD Skill
- **Description**: When authoring UI/frontend change specifications under the guidance of the `spec-driven-development` skill, if the Pencil MCP server is unavailable, fails to connect, or returns an error, the agent notifies the user and halts further UI mockup generation until the user finishes setup.

```markdown
### Scenario: Authoring a UI change proposal with Pencil mockups & SDD guidance
- **Given**: A change proposal involving frontend or UI components
- **When**: The agent consults `spec-driven-development` and `designing-with-pencil` skills
- **Then**: The agent verifies Pencil MCP availability, uses Pencil MCP to create or update `.pen` visual mockups, takes visual screenshots, and embeds references into `design.md` and Delta specs.
- **And**: If the Pencil MCP server is unavailable or fails, halts execution immediately and notifies the user.

### Scenario: Referencing SDD skill for UI tasks
- **Given**: An agent authoring or reviewing an OpenSpec proposal for a UI feature
- **When**: The agent consults the `spec-driven-development` skill
- **Then**: The skill provides instructions for utilizing Pencil MCP tools, the availability guard rule, and embedding visual layout verification into the spec review gate.

### Scenario: Generating design.md from OpenSpec template
- **Given**: An agent initializing a new change proposal
- **When**: Inspecting the `design.md` template
- **Then**: The template contains a dedicated section for UI/UX Wireframes, `.pen` design files, and screenshot embeds.
```

## 3. Data Contracts & Templates
- **Template Section in `design.md`**:
  ```markdown
  ## 2. UI / UX Wireframes & Mockups (.pen)
  *(Applicable if change involves UI/Frontend components)*
  - **Pencil (.pen) Design File**: `[path/to/design.pen]`
  - **Screenshots / Visual Artifacts**: `![UI Mockup](path/to/screenshot.png)`
  - **Key Visual Contracts**: Layout hierarchy, responsive breakpoints, interaction states.
  ```
- **Template Section in `feature.spec.md`**:
  ```markdown
  ### 2.3 UI / UX Wireframes (.pen)
  *(Applicable for features with frontend/UI components)*
  - **Pencil (.pen) Design File**: `[path/to/design.pen]`
  - **Visual Artifacts**: `![UI Mockup](path/to/screenshot.png)`
  ```
