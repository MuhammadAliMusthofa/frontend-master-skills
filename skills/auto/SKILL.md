---
name: auto
description: Update the installed frontend-master plugin from its GitHub marketplace when invoked as /frontend-master:auto update.
argument-hint: update
disable-model-invocation: true
---

# Update frontend-master

The argument is `$ARGUMENTS`. Only proceed if it is exactly `update` after trimming whitespace. Otherwise show `/frontend-master:auto update` and stop. Never pass the argument text to a shell.

1. Run `claude plugin list --json` from the current project. Find `frontend-master@frontend-master` and use its installed scope. If it is installed at multiple scopes, use the one active in the current project (`local`, then `project`, then `user`; consider only installations for that project). If none applies, explain that this command requires the marketplace installation and give `/plugin install frontend-master@frontend-master` for users who already added the marketplace.
2. Run `claude plugin marketplace update frontend-master`. If it fails, report the error and stop. This refreshes the configured marketplace using Claude Code's own Git handling.
3. Run `claude plugin update frontend-master@frontend-master --scope <scope>`, substituting the installed scope from step 1. Keep the CLI's normal permission and confirmation prompts. Use its output to distinguish an update, an already current installation, and an error. On success, tell the user to run `/reload-plugins` or start a new Claude Code session to load the updated skills.

Use the plugin manager for the update. Do not run Git commands in the user's project or directly edit the plugin cache.
