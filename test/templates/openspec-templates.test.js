const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");

describe("templates / openspec", () => {
    const templatesDir = path.join(__dirname, "../../src/templates/openspec/templates");

    it("contains all required OpenSpec template files", () => {
        const requiredFiles = [
            "proposal.md",
            "design.md",
            "tasks.md",
            "delta.spec.md",
            "living.spec.md",
            "project.md",
            "epic.md",
        ];
        for (const file of requiredFiles) {
            const filePath = path.join(templatesDir, file);
            assert.ok(fs.existsSync(filePath), `Missing template: ${file}`);
            const content = fs.readFileSync(filePath, "utf8");
            assert.ok(content.length > 50, `Template ${file} is too short`);
        }
    });

    it("delta.spec.md contains ADDED, MODIFIED, and REMOVED sections", () => {
        const content = fs.readFileSync(path.join(templatesDir, "delta.spec.md"), "utf8");
        assert.ok(content.includes("### ADDED Requirements"));
        assert.ok(content.includes("### MODIFIED Requirements"));
        assert.ok(content.includes("### REMOVED Requirements"));
    });

    it("design.md template contains UI Wireframes and .pen design section", () => {
        const content = fs.readFileSync(path.join(templatesDir, "design.md"), "utf8");
        assert.ok(content.includes("UI"));
        assert.ok(content.includes(".pen"));
    });

    it("design.md template contains Affected Files & Context Manifest section", () => {
        const content = fs.readFileSync(path.join(templatesDir, "design.md"), "utf8");
        assert.ok(content.includes("Affected Files & Context Manifest"), "design.md should contain Affected Files & Context Manifest");
        assert.ok(content.includes("Target Files to Modify") || content.includes("Target Files"), "design.md should list target files");
        assert.ok(content.includes("Test Files") || content.includes("Test"), "design.md should list test files");
    });

    it("tasks.md template requires target file, test file link syntax, and plan_status", () => {
        const content = fs.readFileSync(path.join(templatesDir, "tasks.md"), "utf8");
        assert.ok(content.includes("[target/file]") || content.includes("[Target File]") || content.includes("Test: [test/file]"), "tasks.md should mandate target and test file syntax");
        assert.ok(content.includes("plan_status:"), "tasks.md should include plan_status frontmatter");
        assert.ok(content.includes("AC:"), "tasks.md should include AC mapping");
        assert.ok(content.includes("Blocked by:"), "tasks.md should include Blocked by dependency metadata");
    });

    it("templates contain standardized YAML frontmatter metadata", () => {
        const changeTemplates = ["proposal.md", "design.md", "tasks.md", "delta.spec.md"];
        for (const file of changeTemplates) {
            const content = fs.readFileSync(path.join(templatesDir, file), "utf8");
            assert.match(content, /^---\n[\s\S]*?change_id:/, `${file} missing change_id in YAML frontmatter`);
            assert.match(content, /created_at:/, `${file} missing created_at in YAML frontmatter`);
            assert.match(content, /status:/, `${file} missing status in YAML frontmatter`);
        }

        const livingSpecContent = fs.readFileSync(path.join(templatesDir, "living.spec.md"), "utf8");
        assert.match(livingSpecContent, /^---\n[\s\S]*?domain:/, "living.spec.md missing domain in YAML frontmatter");
        assert.doesNotMatch(livingSpecContent, /Changelog & Audit History/, "living.spec.md should not include Changelog & Audit History");
    });

    it("living.spec.md template contains Key Files / Code Map with Source Files and Test Files", () => {
        const content = fs.readFileSync(path.join(templatesDir, "living.spec.md"), "utf8");
        assert.ok(content.includes("Key Files / Code Map") || content.includes("Key Files"), "living.spec.md should include Key Files / Code Map");
        assert.ok(content.includes("Source Files"), "living.spec.md should include Source Files entry");
        assert.ok(content.includes("Test Files"), "living.spec.md should include Test Files entry");
    });

    it("project.md template enforces < 80 lines budget, YAML frontmatter, Tech Stack, and Engineering Constitution", () => {
        const content = fs.readFileSync(path.join(templatesDir, "project.md"), "utf8");
        assert.match(content, /^---\n[\s\S]*?project:/, "project.md missing project in YAML frontmatter");
        assert.match(content, /updated_at:/, "project.md missing updated_at in YAML frontmatter");
        assert.ok(content.includes("< 80 lines"), "project.md should state < 80 lines budget cap");
        assert.ok(content.includes("Tech Stack"), "project.md should include Tech Stack section");
        assert.ok(content.includes("Engineering Constitution"), "project.md should include Engineering Constitution section");
        assert.ok(content.includes("Build") && content.includes("Test"), "project.md should include Build and Test commands");
        assert.ok(content.includes("Domain Glossary"), "project.md should include optional Domain Glossary section");
    });

    it("epic.md template contains epic frontmatter, Goal & Scope, and /opow-spec ordered changes", () => {
        const content = fs.readFileSync(path.join(templatesDir, "epic.md"), "utf8");
        assert.match(content, /^---\n[\s\S]*?epic:/, "epic.md missing epic in YAML frontmatter");
        assert.match(content, /status:\s*active/, "epic.md missing status: active in YAML frontmatter");
        assert.match(content, /updated_at:/, "epic.md missing updated_at in YAML frontmatter");
        assert.ok(content.includes("Goal"), "epic.md should include Goal");
        assert.ok(content.includes("Out-of-Scope"), "epic.md should include Out-of-Scope");
        assert.ok(content.includes("/opow-spec"), "epic.md should link changes to /opow-spec");
    });

    it("project.md, design.md, and tasks.md templates support optional monorepo workspace & scoped verification", () => {
        const projectContent = fs.readFileSync(path.join(templatesDir, "project.md"), "utf8");
        assert.ok(projectContent.includes("Workspaces / Packages"), "project.md should include optional Workspaces / Packages section");
        assert.ok(projectContent.includes("Affected Test"), "project.md should include optional Affected Test command");
        assert.ok(projectContent.includes("< 80 lines"), "project.md should preserve < 80 lines budget cap");

        const designContent = fs.readFileSync(path.join(templatesDir, "design.md"), "utf8");
        assert.ok(designContent.includes("Affected Packages"), "design.md should include optional Affected Packages in Context Manifest");

        const tasksContent = fs.readFileSync(path.join(templatesDir, "tasks.md"), "utf8");
        assert.ok(
            tasksContent.includes("affected-package") || tasksContent.includes("package-scoped"),
            "tasks.md should document package-scoped / affected-package test guidance"
        );
    });

    it("repos.yaml, design.md, and tasks.md templates support multi-repo polyglot hub workspaces", () => {
        const reposPath = path.join(templatesDir, "repos.yaml");
        assert.ok(fs.existsSync(reposPath), "Missing template: repos.yaml");
        const reposContent = fs.readFileSync(reposPath, "utf8");
        for (const key of ["repos:", "path:", "default_branch:", "stack:", "setup_cmd:", "build_cmd:", "test_cmd:", "lint_cmd:", "depends_on:"]) {
            assert.ok(reposContent.includes(key), `repos.yaml missing ${key}`);
        }

        const designContent = fs.readFileSync(path.join(templatesDir, "design.md"), "utf8");
        assert.ok(designContent.includes("Affected Repos"), "design.md should include optional Affected Repos");
        assert.ok(designContent.includes("<repo>:path/to/file"), "design.md should document <repo>:path/to/file notation");

        const tasksContent = fs.readFileSync(path.join(templatesDir, "tasks.md"), "utf8");
        assert.ok(tasksContent.includes("Repo:"), "tasks.md should document optional Repo: tag for multi-repo tasks");
    });

    it("keeps .opow/templates/ in sync with src/templates/openspec/templates/", () => {
        const repoOpowTemplatesDir = path.join(__dirname, "../../.opow/templates");
        assert.ok(fs.existsSync(repoOpowTemplatesDir), "Missing .opow/templates directory");

        const srcFiles = fs.readdirSync(templatesDir).sort();
        const opowFiles = fs.readdirSync(repoOpowTemplatesDir).sort();
        assert.deepEqual(opowFiles, srcFiles, ".opow/templates file list differs from src/templates/openspec/templates");

        for (const file of srcFiles) {
            const srcContent = fs.readFileSync(path.join(templatesDir, file));
            const opowContent = fs.readFileSync(path.join(repoOpowTemplatesDir, file));
            assert.equal(opowContent.equals(srcContent), true, `Template drift detected in .opow/templates/${file}`);
        }
    });
});
