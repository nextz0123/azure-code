# Azure Code icons

The single source is the original geometric coral mark in
[`packages/ui/src/assets/brand/larpcode-mark.svg`](../../ui/src/assets/brand/larpcode-mark.svg).
To regenerate the Electron, Windows, macOS, Android/iOS and web icons from the repository root:

```sh
bun run --cwd packages/desktop generate:icons
```

The generator updates all three desktop channels, the shared favicon assets and
matching files in `packages/app/public`. It removes and recreates the generated
channel directories, so keep only generated icons there. Review and commit the
source and generated assets together. Packaging uses these committed assets and
does not require the icon-generator dependencies.
