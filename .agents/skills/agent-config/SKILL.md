---
name: agent-config
description: Guidance for authoring and validating GitHub custom agent profiles, skill metadata, and Actions workflow YAML.
---

# Agent Configuration and YAML

- Keep YAML front matter at the beginning of each `.github/agents/*.agent.md` and `.agents/skills/*/SKILL.md` file, delimited by `---` lines.
- Provide a mapping with non-empty `name` and `description` fields. Quote values when YAML punctuation or scalar parsing could change their meaning.
- Use valid YAML list syntax for tools and keep tool names limited to capabilities actually available in the agent environment.
- Preserve Markdown content outside the front matter; do not wrap an entire Markdown document in YAML.
- Validate workflow YAML and all agent/skill front matter with `ruby scripts/validate-agent-yaml.rb` from repository root. The script uses Ruby's standard Psych YAML parser and reports the failing path.
- When editing a workflow, ensure it checks out the repository, uses the correct project working directory, installs from that project's manifests, and runs an actual test or validation command.
