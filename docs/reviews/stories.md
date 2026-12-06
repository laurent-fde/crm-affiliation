# Stories Review — crm-affiliation

> Fresh-context review of `docs/stories.md` against `docs/prd.md` and linked accepted intents. Each issue classified: critical / major / minor.

Sources reviewed: `docs/prd.md` (commit f8e85eb on main) and `docs/stories.md`. No intents are linked: this is initial framing, and all 16 stories have `Source: docs/prd.md`.

**Which revision was reviewed:** the git snapshot shows `docs/stories.md` as modified (` M`) and not committed on top of fe702e7. There is also an untracked file, `docs/stories_blacklisted_20261206_115757_76qw1nc6Cb.md`. I have no shell, so I could not diff the file against fe702e7. **This review covers the working-tree content of `docs/stories.md`, which may differ from fe702e7.** Commit the stories before you commit this review, so the two match.

> Orchestrator note (not part of the reviewer's verdict): the working-tree difference was one line, the s10 note on tags per domain, reverted by the kDrive sync to its pre-fe702e7 wording ("Hypothèse à confirmer…"). The file was restored to fe702e7 before this report was committed. fe702e7 carries the firm rule that the s10 finding below asks for. Every other line reviewed is identical to fe702e7.

## Perimeter coverage
| PRD feature | Covered by | OK? |
|---|---|---|
| AuthN: sign-in and sign-out with email and password | s01 (AC1-4); members' first sign-in in s03 AC2 | ✅ |
| Email invitation and forgotten-password reset | s03, s04 | ✅ |
| 3 roles with different rights, checked on the server (AuthZ) | s03 AC6 (base), s05 (full rights matrix) | ✅ |
| Multi-tenant isolation between domains | s06 (AC1-4), plus s13 AC5, s08 AC4, s16 AC4 | ✅ |
| Domain management: create and rename | s02 | ✅ |
| Domain admin invites and deactivates users of their own domain | s05 | ✅ |
| CSV import that creates a list, no duplicates inside a domain, same email allowed across domains | s07 (AC1-4) | ✅ |
| Email verification through an external service | s09 | ✅ |
| Validity status set automatically from the verification result | s09 AC1, AC4 | ✅ |
| Tags: create, rename, edit, delete, put on lists and on emails; tags kept separate from statuses | s10, s11 | ✅ |
| CSV update import: correct the status or tags of existing emails | s12 | ✅ |
| Smartlead webhooks set a contact to "utilisé" | s13 | ✅ |
| Webhook log (processed, ignored, refused), central admin only | s14 | ✅ |
| Push contacts to a Smartlead campaign | s15 | ✅ |
| Dashboard counters: by domain, by validity, used or not; global or domain view | s16 | ✅ |
| Contact list filterable by domain, list, tag and status | s08 (domain, list, status), s11 AC3 (tag) | ✅ |

- [x] Every feature of the PRD "In scope (core loop)" table is delivered by at least one story (16 of 16)
- [x] Every linked intent is accepted and its outcome covered; canonical tracker sources verified (no intents: not applicable)

## Scope
- [x] Any change to a PRD exclusion has an explicit approved intent decision (no exclusion is reopened)
- [x] No story goes beyond the perimeter. Checked against the exclusions:
  - No email sending, no CSV export (s08), no public sign-up (s01), no domain deletion (s02).
  - No contact entered by hand, no status edited contact by contact (s11, s12).
  - No fine-grained roles (s05), no advanced reporting (s16), no webhook source other than Smartlead.
  - The added restrictions (only admins import in s07/s12, only `valide` contacts pushed and only admins push in s15) narrow the scope rather than widen it. Each is recorded as validated by the central admin on 06/12/2026.

## Story quality
- [x] Each story is an end-to-end shippable slice, not a technical layer. s06 is a cross-cutting rule, but its value is visible to users and testable (AC1-AC3).
- [x] Every acceptance criterion can become a test. A few need sharper wording (see findings).
- [x] Agentic notes present and useful: traps, external services simulated in tests, secrets in `.env.local`, volumes
- [x] Complexity scored; no 5; every 4 (s05, s06, s09, s13, s15) states its risk in a bold **Risque** note

## The list as a whole
- [x] Dependency order executable, no cycle, no forward reference.
  - Chain: s01 → s02 → s03 → s04/s05 → s06 → s07 → s08 → s09/s10/s13 → s11 → s12, s14, s15, s16.
  - Notes that name later stories (s01→s16, s08→s10/s11, s04→s05 AC6) are pointers ("ne pas construire ici"), not dependencies.
- [x] Ids well-formed (`s01`…`s16`), unique, short
- [x] No overlap between stories. Planned hand-offs are spelled out: s03 AC6 → s05 for rights, s10 AC4 → s11 AC4 for deleting a tag.

## Findings
- minor — process — The reviewed `docs/stories.md` is the uncommitted working copy, not exactly fe702e7. There is also an untracked `docs/stories_blacklisted_…md` next to it. Commit the reviewed version, and decide what to do with the untracked file, before committing this review.
- minor — s10-manage-tags — The agentic note leaves open "Hypothèse à confirmer en revue des stories" (tags belong to one domain). **Confirmed:** this matches the PRD's multi-tenant feature, where members see no data from another domain. Turn the note into a firm rule so no open question reaches research.
- minor — s07-import-csv — AC1 says "crée une liste nommée" but not where the name comes from (typed by the user, or the file name). Some behaviours are only in the notes, not in any AC: choosing the email column when several are candidates, and rejecting a file with no email column or no rows. The PRD mentions "erreurs d'import" but no AC covers rejecting the whole file.
- minor — s09-verify-emails — AC3 "l'erreur est visible par l'admin central, et une nouvelle tentative est possible" does not say whether the retry is manual or automatic, or where the error appears. Also unspecified: whether a domain admin who ran the import sees the error.
- minor — s13-smartlead-webhook — Two gaps:
  - The events that count as "utilisé" are left to research, and no AC says what happens to an authentic webhook for another event type.
  - AC2 assumes a "secret" mechanism. Smartlead's real way of authenticating webhooks is still to be checked, so AC2 may need rewording after research.
- minor — s14-webhook-log — Results allowed: `traité`, `ignoré` (email not in the domain) or `refusé`. An authentic webhook for an event that does not mean "utilisé" has no result defined. This is the same gap as in s13; settle it in both stories together.
- minor — s12-csv-update-import — It does not say whether `à vérifier` is an accepted status value. If it is, a corrected contact could be sent back to verification, which interacts with s09 AC2. It also does not say what happens when a row has both a status column and a tags column.
- minor — s04-password-reset — Not covered: an `invité` user (not yet active) who asks for a reset. AC1 only covers active users.
- minor — s16-dashboard — AC1 (central admin: total per domain) and the second half of AC4 (central admin: global total plus per-domain detail) overlap. Merge them so they don't produce two tests for the same rule.
- minor — s03-invite-users / s06-domain-isolation — Each story ships to production on its own. Between s03 and s06, an invited domain member can sign in before isolation exists. The risk is low: only domains and users exist at that point, and AC6 hides the admin screens. State it explicitly in the s03 notes so it is a deliberate choice.

## Verdict
Max severity: minor
Stories ready: yes
