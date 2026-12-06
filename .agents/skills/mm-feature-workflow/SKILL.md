---
name: mm-feature-workflow
description: Coordinate feature work in the MM Astro project with status-first Git reviews, isolated worktrees, sequential dev-to-staging promotion, and user-led visual acceptance.
---

# MM feature workflow

Use this skill for feature, fix, or refactor work in the MM portfolio project.

## Start every development session

1. Read the project `AGENTS.md` and inspect `git status --short --branch`, local and remote branches, and `git worktree list --porcelain`.
2. Report the current branch, working-tree changes, available branches and worktrees, and which feature branches are already contained in `dev`. Identify worktrees that appear safe to close, but never remove branches or worktrees during this review.
3. If the directory is not a Git repository or expected branches are missing, report that plainly. Never invent earlier commits or claim that nonexistent work was merged.
4. Preserve existing uncommitted user changes. Do not include them in a feature commit unless they belong to that feature and the user asked for it.

## Work on a feature

1. Clarify requirements with the user before implementation when materially important decisions remain open.
2. Start every new feature from current `dev` in an isolated branch and worktree, using a descriptive name such as `feature/image-metadata` or `fix/responsive-layout`.
3. Parallelize independent features in separate worktrees and assign an agent only when delegation is requested or clearly part of the user's established workflow. Each agent must stay in its assigned worktree and must not merge or remove worktrees.
4. Keep data clearly labeled as demo until approved content is supplied. Do not put secrets or private author data in the static public bundle. Astro static pages alone cannot enforce owner-only access.
5. When a feature is complete, commit it on its own branch and report the change and any verification performed. Promote it to `dev`, then promote `dev` to `staging`. Never skip `dev` when promoting a feature.
6. Keep the feature worktree and branch open while the user reviews the staging result. The staging preview should serve the `staging` worktree when possible.
7. Do not close the feature worktree until the user says staging looks correct or explicitly asks to end the development session. At an authorized close, confirm the feature is present in `dev` before removing its worktree; do not delete a branch unless explicitly asked.

## Review and report

After each promotion, report the branch, commit, staging preview URL, whether the feature worktree remains open, and the verification actually completed. Never describe a build as visual acceptance; the user decides whether staging looks right.
