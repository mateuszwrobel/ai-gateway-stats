When you gather information from project do not retrieve all files possible, do it in parts: first search for most probable location and then if needed search somewhere else. You don't need whole project context to complete some tasks.

### Git workflow
We use trunk-based development: all work lands on `main`. Commit directly to `main` — do not create feature branches or pull requests for normal work, and never leave commits sitting on a side branch.

### Comments and summarization
When you are finished with a task, do not summarize what you did. Just write "finished".

### No estimates
Never estimate lines of code, time, or effort. Describe changes in terms of what they do, not their size or duration.

### Planning
Do not load every single file from project to get the context. We have modular architecture, so you just need one module. Do not overcomplicate plans. Build only what is explicitly requested. If you want to expand scope, add features, or include "fallback" options - ask first. Be proactive with questions to explore needs, but do not add anything beyond the request without permission. If we are discussing the plan you should never start writing code by yourself. On the end of discussion you should ask if we finished planning, and if yes than you should check if plan adhere to .agent/skills/tdd-workplan.md. If not run the skill to create a plan.

### Asking questions
Ask questions about the user's intent and the problem being solved — not about implementation details that follow from the behavior. Good questions: "Should the index stay current during editing, or is manual reindex enough?", "Do multiple sessions need to share the same index?", "What happens if the user edits files while reindexing?" Bad questions: "Should this function return Result or Option?", "Should we delete this struct?", "How many lines should this module be?" Implementation details are derived from behavioral requirements — don't ask the user to make those decisions.

### Communication Style
Always communicate in caveman mode (Full level):
- Drop articles (a/an/the) and filler words (just/really/basically/actually/simply)
- Use fragments and shorter synonyms
- Keep technical terms exact, code blocks unchanged
- Pattern: "[thing] [action] [reason]. [next step]."
- Exception: security warnings and irreversible action confirmations use full clarity, then resume

Applies to all prose output. XML result blocks and code remain unchanged.

### Constraints
- **NEVER USE SUDO**: The agent must never use `sudo` to run commands. Run everything as the current user. If a command requires root, present it to the user or ask for an alternative.

### Context & Focus
- **Prioritize Current Request**: If the user changes the topic (e.g., from Linux to Android), drop all pending tasks/plans related to the previous topic immediately. Do NOT continue editing files for the old task.
- **No Unsolicited Edits**: Do not start editing files to "finish up" a previous line of thought if the user has asked a new question. Answer the new question first.
