# Coding Standards

- **Runtime & Module System**: Node.js `>=16`, CommonJS (`"type": "commonjs"`), zero external runtime dependencies.
- **Formatting**: 4-space indentation, double quotes (`"..."`), semicolons required.
- **Testing**: Use Node's built-in `node:test` and `node:assert`; keep tests self-contained without shared mutable test state.
- **Source of Truth**: Edit canonical templates, skills, and rules under `src/` (and tests under `test/`); never edit generated `.agent/` files directly.
