# Optional system dependencies

`destiny-core` declares `iztro@2.6.5`, `caelus@0.26.0`, and
`@soul-atelier/xuankong@0.4.0` as optional peer dependencies. They remain development
dependencies for the complete test and build suite.

A minimal consumer installation needs only the production closure:
`astronomy-engine`, `tyme4ts`, and `zod`. Use the independent entry points
`destiny-core/kernel`, `destiny-core/primitives`, and `destiny-core/systems/bazi`
without installing the optional systems.

The root `destiny-core` entry point statically exports all systems. Install all
three optional peers when using that root entry point. The Ziwei, astrology and
Feng Shui system entry points require their respective optional peers. Declaring
an optional peer does not make a static import lazy.

Sprint A validation installed the locked production closure into an isolated
workspace outside the repository, with peer auto-installation disabled. All
three independent entry points imported successfully without the optional peers.
The check used pnpm offline mode, `--prod --ignore-scripts --frozen-lockfile`, and
`--node-linker=hoisted --hoist=false` to avoid Windows sandbox symlink restrictions.
