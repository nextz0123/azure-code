# Source history

Azure Code started from [LarpCode v1.1.2](https://github.com/Tazmyan/LarpCode/tree/8b1f3a5f838957ced4fcee28fc26ac7f30fd4318) with Azure Code branding and packaging changes. The following notes describe how LarpCode incorporated OpenCode.

## Vendored upstream

LarpCode is a fork of [OpenCode](https://github.com/anomalyco/opencode) (MIT). Azure Code imports
the resulting monorepo directly as an independent repository rather than a submodule or subtree.
The imported history is squashed; there is no Git parent link to the upstream repository.
`.upstream-sync.json` records
the last known upstream base commit and the latest commit seen; this table mirrors that state so a
future sync starts from a known point instead of archaeology.

<!-- upstream-sync:start -->
| | |
| --- | --- |
| Upstream | https://github.com/anomalyco/opencode.git |
| Branch | dev |
| Last synced upstream commit | not recorded |
| Last synced at | not recorded |
| Latest upstream commit seen | not recorded |
| Latest upstream commit date | not recorded |
| Last checked at | not recorded |
<!-- upstream-sync:end -->

## Tracking commands

```sh
bun script/upstream-sync.ts status          # show recorded state
bun script/upstream-sync.ts check           # ask upstream for the branch head and compare
bun script/upstream-sync.ts check --offline # status only, no network
bun script/upstream-sync.ts record <sha>    # record the upstream commit merged into this tree
```

The same status/check commands are available as `bun run upstream:status` and
`bun run upstream:check`.

`check` updates `.upstream-sync.json` and this table. `record` should be run after a sync lands
(or once the current tree's base commit has been matched) so the next check can count commits and
list what moved.

`LARPCODE_UPSTREAM_URL` and `LARPCODE_UPSTREAM_BRANCH` override the defaults when testing or
tracking a different upstream branch.

## Finding a base commit by hand

If the recorded base is missing or stale, pick anchor files this fork is unlikely to have touched
(`LICENSE`, `.gitattributes`, `SECURITY.md`, `packages/schema/package.json`, `patches/*`), then
compare blob hashes against a blobless upstream clone:

```sh
git rev-parse HEAD:<path>                                    # fork blob hash
git -C <upstream-clone> log --format=%H --follow -- <path>   # upstream history of that path
git -C <upstream-clone> rev-parse <commit>:<path>            # that commit's blob hash
```

A `git clone --filter=blob:none https://github.com/anomalyco/opencode.git` keeps full history
without downloading every blob. The newest upstream commit whose anchor hashes all match is the
lower bound of the vendor window; the next commit that changes an anchor gives the upper bound.

## LarpCode-owned paths

Changes in these paths are LarpCode's own and should never be replaced by an upstream sync. A
sync should merge upstream changes around them and re-wire them if upstream moves the code they
plug into:

- `auto-jb/` — remote Auto JB catalog and model-specific instruction files
- `docs/network.md`, `THIRD_PARTY_NOTICES.md`, `VENDOR.md`, `.upstream-sync.json`
- `installer/deps/`, `packages/util/src/larpcode-*`, `packages/core/src/larpcode-*`,
  `packages/core/src/plugin/larpcode-*`, `packages/core/src/plugin/abliterated-*`,
  `packages/app/src/larpcode-*`, `packages/tui/src/feature-plugins/system/network-status.tsx`
- `packages/desktop/src/main/service/egress-proxy.ts`, `packages/desktop/src/main/windows/larpcode-*`,
  `packages/desktop/script/bundled-deps.ts`
- `script/fetch-installer-deps.ts`, `script/upstream-sync.ts`
- tests named `*larpcode*` and `*abliterated*`

## Sync checklist

1. Run `bun script/upstream-sync.ts check` and review the upstream delta against the recorded base.
2. Merge upstream changes, resolving around the LarpCode-owned paths above. Do not overwrite
   Azure Code branding, the `larpcode` provider, Auto JB, egress, or the wordmark/icons.
3. Re-run package-local typechecks and tests (see `packages/app/package.json` and
   `packages/desktop/package.json`). Preserve original upstream credits and compatibility names.
4. If `VERSION` or dependencies changed upstream, keep `VERSION` as the display source of truth and
   re-check `packages/script/src/index.ts`.
5. Run `bun script/upstream-sync.ts record <merged-upstream-sha>` and commit the updated
   `.upstream-sync.json` and `VENDOR.md` table with the sync.
