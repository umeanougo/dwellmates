# Release process

Use short branches against main and Conventional Commits with What changed, Why, Validation and Related issue sections. Review staged content, including image metadata, for secrets and private material. A pull request documents purpose, modules, schema, privacy, decisions, tests, visual evidence, rollback and target version. Confirm the CI run against the final commit. Merge with history preserved.

package.json is the version authority. v1.10 maps to 1.10.0. Keep CHANGELOG current. Create an annotated two-component tag only for a verified increment, then publish matching notes. A demo tag authorizes no deployment. Revert the merge for code rollback. Restore an independent SQLite backup if an incompatible local schema was introduced.
