<!-- CODEGRAPH_START -->

## CodeGraph

In repositories indexed by CodeGraph (a `.codegraph/` directory exists at the repo root), reach for it BEFORE grep/find or reading files when you need to understand or locate code:

- **MCP tool** (when available): `codegraph_explore` answers most code questions in one call — the relevant symbols' verbatim source plus the call paths between them, including dynamic-dispatch hops grep can't follow. Name a file or symbol in the query to read its current line-numbered source. If it's listed but deferred, load it by name via tool search. stop task if you can't connect or use codegraph via MCP

- **Shell** (always works): `codegraph explore "<symbol names or question>"` prints the same output.

If there is no `.codegraph/` directory, skip CodeGraph entirely — indexing is the user's decision.

<!-- CODEGRAPH_END -->

## Mandatory CodeGraph Requirement

- Every task in this repository must use CodeGraph before investigating or changing project files. This applies to code questions, explanations, reviews, and edits, including seemingly simple or known-file tasks.
- Use the CodeGraph MCP `codegraph_explore` to locate the relevant files, symbols, and call paths. If the task spans multiple areas, query the relevant symbols or files and follow the returned relationships.
- If CodeGraph MCP is unavailable, errors, or cannot access an index for this repository, stop the task and explain the blocker to the user. Do not continue with grep, file reads, assumptions, or other fallback investigation. This requirement supersedes any conditional or fallback guidance in the CodeGraph section above.

## General Development Guidelines

- Validate and normalize request input before using it. Restrict enum-like values to an explicit allowlist.
- Enforce authorization in the data access and mutation flow; do not rely on the UI to hide unauthorized data or actions.
- Use SQL statements through `$this->db->query($sql, $binds)` for MySQL queries. Do not use Query Builder for new or modified queries.
- Bind all variable values in SQL statements; do not concatenate user input or variable values into SQL. For dynamic identifiers or SQL fragments that cannot be bound, use a strict allowlist.
- Reuse existing models and helpers for shared business logic instead of duplicating calculations or rules in controllers.
- Preserve existing endpoint response shapes and business workflows when making changes, unless the requested behavior explicitly requires a change.

### Windows Network Share Editing Rules

The project may be accessed through a Windows SMB network share (UNC path).

If `apply_patch` fails because the workspace is detected as a reparse point, network mount, or unsupported filesystem:

1. Do not repeatedly retry `apply_patch` on the same file.
2. Use PowerShell as a fallback for controlled file modifications.
3. Always read the original file before modifying it.
4. Verify that the target text exists exactly once before replacement.
5. Abort if the target text is missing or duplicated.
6. Preserve the original file encoding and line endings whenever possible.
7. After modification, inspect the diff and run PHP syntax validation using `php -l`.
8. Never modify unrelated files.
