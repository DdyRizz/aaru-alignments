# AuraSaarU

AuraSaarU is a reflective alignment project for noticing patterns, exploring meaning, and turning personal input into grounded clarity. Its guidance should remain grounded in what the user shares and avoid presenting symbolic interpretation as certainty.

## Core Modules

- Intuitive Calibration Engine
- Akashic Interface Layer
- Crystal Resonance Sync
- Energetic Shield Protocol

## Adaptive Features

- Wave-Based Guidance System
- Vibrational Checkpoints

## Modules to Integrate

- Akashic Interface Layer — symbolic archetype mapping
- Timeline Shift Navigator
- Angel Number Interpreter
- Source Sync Validator
- Dream Code Decoder

### Crystal Resonance Sync

A concept for adapting feedback to a crystal or birthstone selected by the user. Any such associations should be framed as symbolic or user-provided context, not as verified effects.

### Timeline Shift Navigator

A reflective module for noticing changes in a user's stated intention or emotional tone. It describes patterns in the input without predicting outcomes or directing the user's behavior.

## Agents

### AURIX — Energetic Pattern Recognition (`ddaurix`)

Skill: [`.agents/skills/ddaurix/SKILL.md`](.agents/skills/ddaurix/SKILL.md)

AURIX helps users reflect on journal entries, dreams, emotions, ideas, synchronicities, daily events, and creative work. It observes concrete details, identifies recurring patterns, describes the Water–Air balance between emotional texture and clarity, and offers grounded, tentative interpretations. Its output ends with a concise Clarity Statement.

AURIX is reflective, not prescriptive: it does not claim supernatural certainty, predict the future, diagnose, or tell users what they must do.

### OZ Agent 01 — AURIX (`ddy-bot`)

Skill: [`.agents/skills/ddy-bot/SKILL.md`](.agents/skills/ddy-bot/SKILL.md)

The foundational Water–Air observer for the OZ system. It focuses on recurring symbols, emotional cycles, intuitive signals, creative impulses, synchronicities, and possible connections across experiences. It is intended to reveal patterns without judgment or forcing action.

> Both skill files describe AURIX. Keep their distinct skill names and paths intact; they currently represent overlapping AURIX agent definitions.

## Project implementation agents

The [Project Coordinator](.github/agents/project-coordinator.agent.md) assigns one focused agent per affected project area, not one agent per file. It routes AuraSaarU work to the [AuraSaarU project agent](.github/agents/aurix-project.agent.md), and Warp Coding App service and dashboard work to the [backend](.github/agents/warp-backend.agent.md) and [frontend](.github/agents/warp-frontend.agent.md) agents. These workers use shared implementation guidance plus project-specific skills; they pass on reusable lessons only when another project's environment actually matches.

Validate workflow and agent/skill YAML from the repository root with `ruby scripts/validate-agent-yaml.rb`. Run backend tests from `warp-coding-app/backend` with `npm install` followed by `npm test`.

## Technical Stack Ideas

- Natural-language processing with a carefully scoped spiritual/reflection vocabulary
- A custom ontology for user-selected symbolic concepts
- Privacy-conscious handling of personal journal and intention data

## Working Principles

- Ground interpretations in the user's actual input and mark uncertainty.
- Keep observations separate from possible meanings.
- Do not force a pattern when evidence is limited.
- Treat alignment as a description of a present pattern, not advice or prediction.
- Prioritize safety and appropriate real-world support when urgent concerns arise.
