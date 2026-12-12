const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");

describe("workflows / slash commands", () => {
    const workflowsDir = path.join(__dirname, "../../src/templates/workflows");

    it("contains all 10 standard opow-prefixed workflows", () => {
        const requiredWorkflows = [
            "opow-init.md",
            "opow-explore.md",
            "opow-spec.md",
            "opow-plan.md",
            "opow-implement.md",
            "opow-archive.md",
            "opow-fast.md",
            "opow-sync-spec.md",
            "opow-retro.md",
            "opow-go.md",
        ];
        for (const wf of requiredWorkflows) {
            const wfPath = path.join(workflowsDir, wf);
            assert.ok(fs.existsSync(wfPath), `Missing workflow: ${wf}`);
        }
        assert.ok(!fs.existsSync(path.join(workflowsDir, "verify.md")), "verify.md should be merged into opow-implement.md");
        assert.ok(!fs.existsSync(path.join(workflowsDir, "fix.md")), "fix.md should be renamed to opow-fast.md");
        assert.ok(!fs.existsSync(path.join(workflowsDir, "spec.md")), "unprefixed spec.md should not exist");
    });

    it("archive workflow describes merging delta specs to living specs", () => {
        const content = fs.readFileSync(path.join(workflowsDir, "opow-archive.md"), "utf8");
        assert.ok(!content.includes(".opow/archive/"));
        assert.ok(content.includes(".opow/specs/"));
    });

    it("archive workflow cleans up change folder without .opow/archive/ or .opow/plans/", () => {
        const content = fs.readFileSync(path.join(workflowsDir, "opow-archive.md"), "utf8");
        assert.ok(
            content.includes(".opow/changes/") && /delete|remove/i.test(content),
            "opow-archive.md should instruct deleting .opow/changes/ folder"
        );
        assert.ok(!content.includes(".opow/archive/"), "opow-archive.md should not reference .opow/archive/");
        assert.ok(!content.includes(".opow/plans/"), "opow-archive.md should not reference .opow/plans/");
    });

    it("spec workflow instructs creating changes folder and delta specs", () => {
        const content = fs.readFileSync(path.join(workflowsDir, "opow-spec.md"), "utf8");
        assert.ok(content.includes(".opow/changes/"));
        assert.ok(content.includes("proposal.md"));
        assert.ok(content.includes("tasks.md"));
    });

    it("spec workflow guides codebase exploration and opow-openspec-explore", () => {
        const content = fs.readFileSync(path.join(workflowsDir, "opow-spec.md"), "utf8");
        assert.ok(content.includes("opow-openspec-explore"));
        assert.ok(content.toLowerCase().includes("codebase"));
    });

    it("implement workflow guides isolated Git Worktree setup and final verification gate", () => {
        const content = fs.readFileSync(path.join(workflowsDir, "opow-implement.md"), "utf8");
        assert.ok(content.includes("opow-using-git-worktrees"));
        assert.ok(content.includes(".worktrees/"));
        assert.ok(content.includes("opow-verification-before-completion"));
        assert.ok(content.includes("/opow-archive"));
    });

    it("spec workflow guides capturing concrete file paths into design.md and tasks.md", () => {
        const content = fs.readFileSync(path.join(workflowsDir, "opow-spec.md"), "utf8");
        assert.ok(
            content.includes("Affected Files & Context Manifest") || content.includes("concrete file paths"),
            "opow-spec.md should guide capturing concrete file paths into design.md"
        );
        assert.ok(
            content.includes("tasks.md") && (content.includes("concrete file") || content.includes("target file") || content.includes("file link")),
            "opow-spec.md should guide binding tasks.md to concrete files"
        );
    });

    it("plan workflow mandates enriching tasks.md in-place with explicit file links and no .opow/plans/", () => {
        const content = fs.readFileSync(path.join(workflowsDir, "opow-plan.md"), "utf8");
        assert.ok(
            content.includes("file link") || content.includes("concrete file") || content.includes("file path"),
            "opow-plan.md should mandate inheriting explicit file links from tasks.md"
        );
        assert.ok(content.includes("tasks.md") && content.toLowerCase().includes("in-place"), "opow-plan.md should enrich tasks.md in-place");
        assert.ok(!content.includes(".opow/plans/YYYYMMDDHHmmss"), "opow-plan.md should not create separate .opow/plans/ files");
    });

    it("implement workflow reads tasks.md without .opow/plans/", () => {
        const content = fs.readFileSync(path.join(workflowsDir, "opow-implement.md"), "utf8");
        assert.ok(content.includes("tasks.md"), "opow-implement.md should read tasks.md");
        assert.ok(!content.includes(".opow/plans/"), "opow-implement.md should not reference .opow/plans/");
    });

    it("fast workflow enforces <= 3 source files guard, on-demand skills, bug/enhancement split, and .opow/project.md test lookup without proposal/design", () => {
        const content = fs.readFileSync(path.join(workflowsDir, "opow-fast.md"), "utf8");
        assert.ok(content.includes("opow-systematic-debugging"), "opow-fast.md should reference opow-systematic-debugging");
        assert.ok(content.includes("opow-test-driven-development"), "opow-fast.md should reference opow-test-driven-development");
        assert.ok(content.includes("opow-verification-before-completion"), "opow-fast.md should reference opow-verification-before-completion");
        assert.ok(/on[- ]demand/i.test(content), "opow-fast.md should load skills on demand with inline guardrails");
        assert.ok((content.includes("≤ 3") || content.includes("<= 3")) && content.includes("> 3"), "opow-fast.md should enforce <= 3 source files scope and escalate on > 3");
        assert.ok(/excluding test/i.test(content), "opow-fast.md should exclude test files from the source file limit");
        assert.ok(/enhancement/i.test(content) && /Key Files \/ Code Map/i.test(content), "opow-fast.md should support small enhancement / obvious fix without systematic debugging");
        assert.ok(content.includes(".opow/project.md") && content.includes("Affected Test"), "opow-fast.md should read Affected Test from .opow/project.md when present");
        assert.ok(content.includes("/opow-spec"), "opow-fast.md should escalate to /opow-spec when scope grows");
        assert.ok(content.includes("proposal.md") && content.includes("design.md"), "opow-fast.md should explicitly skip proposal.md/design.md");
    });

    it("implement workflow enforces bounded context handoff for subagents", () => {
        const content = fs.readFileSync(path.join(workflowsDir, "opow-implement.md"), "utf8");
        assert.ok(
            content.includes("target file") || content.includes("Target File"),
            "implement.md should specify providing target file to subagents"
        );
        assert.ok(
            content.includes("test file") || content.includes("Test File"),
            "implement.md should specify providing test file to subagents"
        );
        assert.ok(
            content.includes("forbid") || content.includes("prohibit") || content.includes("DO NOT") || content.includes("never"),
            "implement.md should forbid unconstrained repo grepping"
        );
        assert.ok(
            content.includes("grep") || content.includes("unconstrained") || content.includes("repo search"),
            "implement.md should explicitly call out unconstrained searching/grepping"
        );
    });

    it("archive workflow guides merging branch and cleaning up worktree", () => {
        const content = fs.readFileSync(path.join(workflowsDir, "opow-archive.md"), "utf8");
        assert.ok(content.includes("worktree remove"));
        assert.ok(content.includes(".worktrees/"));
    });

    it("archive workflow guides updating user documentation and README", () => {
        const content = fs.readFileSync(path.join(workflowsDir, "opow-archive.md"), "utf8");
        assert.ok(content.includes("README.md"));
        assert.ok(content.includes("user guides") || content.includes("User Documentation"));
    });

    it("workflows enforce timestamp-prefixed naming convention YYYYMMDDHHmmss-<slug> and audit trail", () => {
        const specContent = fs.readFileSync(path.join(workflowsDir, "opow-spec.md"), "utf8");
        assert.ok(specContent.includes("YYYYMMDDHHmmss"), "opow-spec.md should guide YYYYMMDDHHmmss timestamp-prefixed change IDs");

        const planContent = fs.readFileSync(path.join(workflowsDir, "opow-plan.md"), "utf8");
        assert.ok(planContent.includes("YYYYMMDDHHmmss"), "opow-plan.md should reference YYYYMMDDHHmmss plan naming");

        const archiveContent = fs.readFileSync(path.join(workflowsDir, "opow-archive.md"), "utf8");
        assert.ok(archiveContent.includes("YYYYMMDDHHmmss"), "opow-archive.md should reference YYYYMMDDHHmmss change IDs");
        assert.ok(
            !archiveContent.toLowerCase().includes("changelog"),
            "opow-archive.md should not require living spec changelog"
        );
    });

    it("spec workflow selectively reads .opow/specs/ and Key Files before auditing codebase", () => {
        const content = fs.readFileSync(path.join(workflowsDir, "opow-spec.md"), "utf8");
        assert.ok(content.includes(".opow/specs/"), "opow-spec.md should instruct listing/reading .opow/specs/");
        assert.ok(content.includes("NOT") && content.toLowerCase().includes("all specs"), "opow-spec.md should warn against reading all specs blindly");
        assert.ok(content.includes("Key Files"), "opow-spec.md should use Key Files as baseline before auditing codebase");
    });

    it("explore workflow checks .opow/specs/ first before grepping codebase", () => {
        const content = fs.readFileSync(path.join(workflowsDir, "opow-explore.md"), "utf8");
        assert.ok(content.includes(".opow/specs/"), "opow-explore.md should instruct checking .opow/specs/ first");
        assert.ok(content.includes("Key Files"), "opow-explore.md should reference Key Files / Code Map");
    });

    it("archive workflow reads design.md Context Manifest and syncs Key Files into .opow/specs/", () => {
        const content = fs.readFileSync(path.join(workflowsDir, "opow-archive.md"), "utf8");
        assert.ok(content.includes("design.md") && content.includes("Context Manifest"), "opow-archive.md should read design.md Context Manifest");
        assert.ok(content.includes("Key Files"), "opow-archive.md should sync Key Files into .opow/specs/");
    });

    it("explore and spec workflows instruct progressive reading for large specs (>200 lines)", () => {
        const exploreContent = fs.readFileSync(path.join(workflowsDir, "opow-explore.md"), "utf8");
        assert.ok(exploreContent.includes("200 lines") && exploreContent.includes("grep"), "opow-explore.md should instruct progressive reading for large specs");
        const specContent = fs.readFileSync(path.join(workflowsDir, "opow-spec.md"), "utf8");
        assert.ok(specContent.includes("200 lines") && specContent.includes("grep"), "opow-spec.md should instruct progressive reading for large specs");
    });

    it("implement workflow specifies lazy-loading opow-subagent-driven-development only when delegating independent tasks", () => {
        const content = fs.readFileSync(path.join(workflowsDir, "opow-implement.md"), "utf8");
        assert.ok(
            content.toLowerCase().includes("lazy-load") && content.includes("opow-subagent-driven-development"),
            "implement.md should specify lazy-loading opow-subagent-driven-development"
        );
        assert.ok(
            content.includes("independent tasks"),
            "implement.md should limit subagent-driven-development loading to independent tasks"
        );
    });

    it("init workflow covers guard check, Greenfield/Brownfield detection, < 80 lines cap, Review Gate, optional scaffold, and handoff", () => {
        const content = fs.readFileSync(path.join(workflowsDir, "opow-init.md"), "utf8");
        assert.ok(content.includes(".opow/project.md") && content.includes(".opow/epics/"), "opow-init.md should reference project.md and .opow/epics/");
        assert.ok(content.includes("Start fresh") && content.includes("Cancel"), "opow-init.md should include existing-file guard options");
        assert.ok(content.includes("Greenfield") && content.includes("Brownfield"), "opow-init.md should detect Greenfield vs Brownfield");
        assert.ok(content.includes("< 80 lines"), "opow-init.md should enforce < 80 lines cap on project.md");
        assert.ok(content.includes("Review Gate") && content.toLowerCase().includes("approval"), "opow-init.md should include a user review gate");
        assert.ok(content.includes("initial commit") && content.includes("smoke test"), "opow-init.md should offer optional greenfield scaffold with smoke test and initial commit");
        assert.ok(content.includes("/opow-spec"), "opow-init.md should hand off to /opow-spec");
    });

    it("spec and archive workflows integrate project.md and epic-level .opow/epics/ as opt-in", () => {
        const specContent = fs.readFileSync(path.join(workflowsDir, "opow-spec.md"), "utf8");
        assert.ok(specContent.includes(".opow/project.md") && specContent.includes(".opow/epics/"), "opow-spec.md should reference optional project.md and .opow/epics/");
        assert.ok(specContent.includes("Epic Mode"), "opow-spec.md should support Epic Mode decomposition");
        assert.ok(specContent.includes("Opt-in") || specContent.includes("If `.opow/project.md` exists"), "opow-spec.md should keep project.md opt-in");

        const archiveContent = fs.readFileSync(path.join(workflowsDir, "opow-archive.md"), "utf8");
        assert.ok(archiveContent.includes(".opow/epics/") && archiveContent.includes("[x]"), "opow-archive.md should optionally tick off completed changes in .opow/epics/");
        assert.ok(archiveContent.includes("delete `.opow/epics/"), "opow-archive.md should delete completed epic file when all items are done");
        assert.ok(archiveContent.includes(".opow/project.md") && archiveContent.includes("< 80 lines"), "opow-archive.md should optionally update .opow/project.md while keeping < 80 lines");

        const syncSpecContent = fs.readFileSync(path.join(workflowsDir, "opow-sync-spec.md"), "utf8");
        assert.ok(syncSpecContent.includes(".opow/project.md") && syncSpecContent.includes("< 80 lines"), "opow-sync-spec.md should optionally update .opow/project.md while keeping < 80 lines");
    });

    it("implement workflow includes Two-Axis Parallel Code Review and frontier task-graph execution", () => {
        const content = fs.readFileSync(path.join(workflowsDir, "opow-implement.md"), "utf8");
        assert.ok(content.includes("Spec Reviewer") && content.includes("Standards Reviewer"), "opow-implement.md should define Spec Reviewer and Standards Reviewer");
        assert.ok(content.includes("Fowler smell baseline"), "opow-implement.md should include Fowler smell baseline");
        assert.ok(content.includes("frontier") && content.includes("Blocked by"), "opow-implement.md should support frontier task-graph execution");
        assert.ok(content.includes("context pointers"), "opow-implement.md should use context pointers for subagents");
    });

    it("spec workflow includes Frontier Grilling, Fact vs Decision split, and lazy Domain Glossary", () => {
        const content = fs.readFileSync(path.join(workflowsDir, "opow-spec.md"), "utf8");
        assert.ok(content.includes("Frontier Grilling") && content.includes("Recommended:"), "opow-spec.md should guide Frontier Grilling with Recommended answers");
        assert.ok(content.includes("Fact vs Decision"), "opow-spec.md should separate codebase facts from user decisions");
        assert.ok(content.includes("Domain Glossary"), "opow-spec.md should support lazy Domain Glossary updates");
    });

    it("plan workflow declares Blocked by dependencies for frontier concurrency", () => {
        const content = fs.readFileSync(path.join(workflowsDir, "opow-plan.md"), "utf8");
        assert.ok(content.includes("Blocked by:") && content.includes("frontier"), "opow-plan.md should declare Blocked by dependencies for frontier execution");
    });

    it("retro workflow is optional after any phase and covers all 5 improvement axes", () => {
        const content = fs.readFileSync(path.join(workflowsDir, "opow-retro.md"), "utf8");
        assert.match(content, /^---\ndescription:/, "opow-retro.md should have description frontmatter");
        assert.ok(content.includes("Navigation"), "opow-retro.md should cover Navigation");
        assert.ok(content.includes("Automated checks"), "opow-retro.md should cover Automated checks");
        assert.ok(content.includes("Coding standards"), "opow-retro.md should cover Coding standards");
        assert.ok(content.includes("Context bloat"), "opow-retro.md should cover Context bloat");
        assert.ok(content.includes("Information access"), "opow-retro.md should cover Information access");
        assert.ok(content.includes("/opow-spec") && content.includes("/opow-archive"), "opow-retro.md should note it runs after any phase");
    });

    it("workflows support monorepo nested specs, workspace detection, affected-package verification, and package-local standards", () => {
        const initContent = fs.readFileSync(path.join(workflowsDir, "opow-init.md"), "utf8");
        assert.ok(
            initContent.includes("pnpm-workspace.yaml") && initContent.includes("turbo.json") && initContent.includes("nx.json") && initContent.includes("go.work"),
            "opow-init.md should detect monorepo workspace manifests"
        );
        assert.ok(
            initContent.includes("Workspaces / Packages") && initContent.includes("Affected Test"),
            "opow-init.md should populate Workspaces / Packages and Affected Test in project.md"
        );

        for (const wf of ["opow-explore.md", "opow-spec.md", "opow-fast.md", "opow-sync-spec.md", "opow-archive.md"]) {
            const content = fs.readFileSync(path.join(workflowsDir, wf), "utf8");
            assert.ok(
                content.includes("<package>/<domain>/spec.md"),
                `${wf} should support nested .opow/specs/<package>/<domain>/spec.md`
            );
        }

        const specContent = fs.readFileSync(path.join(workflowsDir, "opow-spec.md"), "utf8");
        assert.ok(specContent.includes("Affected Packages"), "opow-spec.md should carry Affected Packages into design.md");

        const planContent = fs.readFileSync(path.join(workflowsDir, "opow-plan.md"), "utf8");
        assert.ok(
            planContent.includes("package-scoped") || planContent.includes("scoped test"),
            "opow-plan.md should propagate package-scoped test commands"
        );

        const implContent = fs.readFileSync(path.join(workflowsDir, "opow-implement.md"), "utf8");
        assert.ok(
            implContent.includes("affected-package") || implContent.includes("Affected Test"),
            "opow-implement.md should run affected-package scoped verification with full-suite fallback"
        );
        assert.ok(
            implContent.includes("<package>/AGENTS.md") && implContent.includes("<package>/CODING_STANDARDS.md"),
            "opow-implement.md Standards Reviewer should check package-local AGENTS.md and CODING_STANDARDS.md"
        );

        const archiveContent = fs.readFileSync(path.join(workflowsDir, "opow-archive.md"), "utf8");
        assert.ok(
            archiveContent.includes("affected-package") || archiveContent.includes("Affected Test"),
            "opow-archive.md should run affected-package verification with full-suite fallback after merge"
        );
    });

    it("workflows support multi-repo hub (.opow/repos.yaml), _shared contracts, centralized worktrees, polyglot verification, and depends_on archive", () => {
        const initContent = fs.readFileSync(path.join(workflowsDir, "opow-init.md"), "utf8");
        assert.ok(initContent.includes(".opow/repos.yaml"), "opow-init.md should populate .opow/repos.yaml for multi-repo hubs");
        assert.ok(initContent.includes("setup_cmd") && initContent.includes("test_cmd") && initContent.includes("depends_on"), "opow-init.md should document polyglot repo registry fields");

        for (const wf of ["opow-explore.md", "opow-spec.md", "opow-fast.md", "opow-sync-spec.md", "opow-archive.md"]) {
            const content = fs.readFileSync(path.join(workflowsDir, wf), "utf8");
            assert.ok(
                content.includes("<repo>/<domain>/spec.md") && content.includes("<repo>/<package>/<domain>/spec.md") && content.includes("_shared/<contract>/spec.md"),
                `${wf} should support .opow/specs/<repo>/<domain>/spec.md, <repo>/<package>/<domain>/spec.md, and _shared/<contract>/spec.md`
            );
        }

        const specContent = fs.readFileSync(path.join(workflowsDir, "opow-spec.md"), "utf8");
        assert.ok(specContent.includes(".opow/repos.yaml") && specContent.includes("Affected Repos") && specContent.includes("Repo:"), "opow-spec.md should reference .opow/repos.yaml, Affected Repos, and Repo:");

        const planContent = fs.readFileSync(path.join(workflowsDir, "opow-plan.md"), "utf8");
        assert.ok(planContent.includes(".opow/repos.yaml") && planContent.includes("test_cmd"), "opow-plan.md should propagate per-repo test_cmd");

        const implContent = fs.readFileSync(path.join(workflowsDir, "opow-implement.md"), "utf8");
        assert.ok(implContent.includes(".worktrees/<repo-name>/<change-id>") && implContent.includes("git -C"), "opow-implement.md should create centralized .worktrees/<repo-name>/<change-id> via git -C");
        assert.ok(implContent.includes("setup_cmd") && implContent.includes("test_cmd") && implContent.includes("lint_cmd") && implContent.includes("depends_on"), "opow-implement.md should run polyglot commands in depends_on order");
        assert.ok(implContent.includes("<default_branch>") && implContent.includes("<repo>/AGENTS.md"), "opow-implement.md should run Two-Axis Review per affected repo");

        const archiveContent = fs.readFileSync(path.join(workflowsDir, "opow-archive.md"), "utf8");
        assert.ok(archiveContent.includes("depends_on") && archiveContent.includes("default_branch"), "opow-archive.md should merge affected repos in depends_on order");
        assert.ok(archiveContent.toLowerCase().includes("halt"), "opow-archive.md should halt immediately on conflict or test failure");
        assert.ok(archiveContent.includes("git -C") && archiveContent.includes("worktree remove"), "opow-archive.md should remove centralized worktrees via git -C");
    });

    it("opow-go workflow delegates to opow-orchestrator with auto-routing, smart pause, resume, phase isolation, and lifecycle guard", () => {
        const goPath = path.join(workflowsDir, "opow-go.md");
        assert.ok(fs.existsSync(goPath), "Missing src/templates/workflows/opow-go.md");
        const content = fs.readFileSync(goPath, "utf8");
        assert.ok(content.split(/\r?\n/).length <= 18, "opow-go.md should stay a lean wrapper (<= 18 lines)");
        assert.ok(content.includes("opow-orchestrator"), "opow-go.md should delegate to opow-orchestrator");
        assert.ok(content.includes("/opow-fast"), "opow-go.md should mention /opow-fast auto-routing");
        assert.ok(/Smart Pause|decision/i.test(content), "opow-go.md should mention Smart Pause / decisions");
        assert.ok(content.includes(".opow/changes/"), "opow-go.md should support state-aware resume from .opow/changes/");
        assert.ok(/subagent/i.test(content) && /inline fallback/i.test(content), "opow-go.md should document fresh-context subagent + inline fallback for /opow-implement");
        assert.ok(content.includes("/opow-archive"), "opow-go.md should halt before /opow-archive");
    });

    it("workflows support epic branch worktree, child auto-archive into epic branch, and final epic archive", () => {
        const specContent = fs.readFileSync(path.join(workflowsDir, "opow-spec.md"), "utf8");
        assert.ok(
            specContent.includes(".worktrees/epic-<epic-slug>") && specContent.includes("root (base) workspace"),
            "opow-spec.md should keep .opow/epics/ and .opow/changes/ in root (base) workspace while reading .opow/specs/ and codebase from .worktrees/epic-<epic-slug>"
        );

        const planContent = fs.readFileSync(path.join(workflowsDir, "opow-plan.md"), "utf8");
        assert.ok(
            planContent.includes(".opow/changes/YYYYMMDDHHmmss-<slug>/") && planContent.includes("root (base) workspace"),
            "opow-plan.md should enrich .opow/changes/ in root (base) workspace for both standard and epic child changes"
        );

        const implContent = fs.readFileSync(path.join(workflowsDir, "opow-implement.md"), "utf8");
        assert.ok(
            implContent.includes(".worktrees/epic-<epic-slug>") && implContent.includes("epic/<epic-slug>"),
            "opow-implement.md should set up .worktrees/epic-<epic-slug> on epic/<epic-slug>"
        );
        assert.ok(
            implContent.includes(".worktrees/epic-<epic-slug>/.opow/specs/") && implContent.includes("root `.opow/epics/<epic-slug>.md`"),
            "opow-implement.md should merge delta specs into .worktrees/epic-<epic-slug>/.opow/specs/ while ticking [x] and cleaning up in root .opow/"
        );
        assert.ok(
            implContent.includes("epic/<epic-slug>...HEAD"),
            "opow-implement.md should diff epic/<epic-slug>...HEAD for epic child review"
        );
        assert.ok(
            /auto-archive/i.test(implContent) && implContent.includes("[x]") && implContent.includes("feat/<change-id>"),
            "opow-implement.md should auto-archive epic child changes into epic/<epic-slug> and clean up feat/<change-id>"
        );

        const archiveContent = fs.readFileSync(path.join(workflowsDir, "opow-archive.md"), "utf8");
        assert.ok(
            archiveContent.includes("epic/<epic-slug>") && archiveContent.includes(".worktrees/epic-<epic-slug>"),
            "opow-archive.md should support final Epic Archive merging epic/<epic-slug> into main and cleaning up .worktrees/epic-<epic-slug>"
        );
    });

    it("fast workflow isolates changes in a git worktree and defers merge, cleanup, and spec updates to /opow-archive", () => {
        const fastContent = fs.readFileSync(path.join(workflowsDir, "opow-fast.md"), "utf8");
        assert.ok(fastContent.includes("opow-using-git-worktrees"), "opow-fast.md should invoke opow-using-git-worktrees");
        assert.ok(fastContent.includes(".worktrees/") && fastContent.includes("feat/"), "opow-fast.md should create an isolated worktree and feat/ branch");
        assert.ok(fastContent.includes("YYYYMMDDHHmmss-fast-<slug>"), "opow-fast.md should use YYYYMMDDHHmmss-fast-<slug> change ID");
        assert.ok(fastContent.includes("/opow-archive"), "opow-fast.md should preserve worktree & delta spec and hand off to /opow-archive");

        const archiveContent = fs.readFileSync(path.join(workflowsDir, "opow-archive.md"), "utf8");
        assert.ok(archiveContent.includes("/opow-fast"), "opow-archive.md should support archiving /opow-fast changes");

        const lifecycleRule = fs.readFileSync(path.join(__dirname, "../../src/rules/openspec-lifecycle.md"), "utf8");
        assert.ok(
            lifecycleRule.includes("/opow-fast") && lifecycleRule.includes("/opow-archive"),
            "openspec-lifecycle.md should preserve /opow-fast worktrees until /opow-archive"
        );
    });
});



