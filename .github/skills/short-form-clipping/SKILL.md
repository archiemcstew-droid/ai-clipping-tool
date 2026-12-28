---
name: short-form-clipping
description: Selects and shapes source video into engaging, self-contained short-form clips with accurate boundaries and clear edit instructions.
---

# Short-Form Clipping

Use this skill when turning long-form video or recordings into short clips, or when preparing a clip plan for an editor.

When using this repository's local Barber app, provide a timestamped transcript for analysis, then export selected suggestions through the app. It currently does not transcribe video audio automatically.

## Workflow

1. Review the available video and any transcript or captions. Use the full source when available; if access is partial, state what was reviewed.
2. Identify moments with a clear hook and payoff, such as a funny exchange, surprising moment, useful insight, strong reaction, or complete story beat. Prefer moments that make sense without extensive setup.
3. Check context before and after each moment. Include enough lead-in to understand it and enough tail to preserve the payoff; avoid starting mid-sentence or cutting off a thought.
4. Choose the strongest candidates rather than padding the list. Keep each clip as short as the complete moment allows; follow any user-specified duration or platform requirements.
5. Use timestamps supported by the source. Never invent exact boundaries. Label estimates and explain limitations when precise timing is unavailable.
6. If editing tools are available and the user asks for finished clips, make the cuts from the source and verify each output. Otherwise, provide an actionable edit plan and do not imply that files were rendered.

## Editing guidance

- Preserve the speaker's meaning, natural delivery, and the complete setup and payoff.
- Avoid edits that change meaning, stitch unrelated statements together, or rely on unsupported dialogue.
- Do not add captions, music, effects, branding, or reframing unless requested or supported by the available editing workflow.
- Follow the requested aspect ratio, format, and output location. If unspecified, do not claim a particular export setting.
- Keep source material and output filenames clearly associated when creating files.

## Response format

Start with a brief note describing the source reviewed and any limitations. For clip plans, return a ranked table:

| Rank | Time range | Duration | Hook | What happens | Edit notes |
| --- | --- | --- | --- | --- | --- |

When finished files are requested, identify the created files and note any requested edits that could not be completed.
