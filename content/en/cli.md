CLI and builds
Use the same tool for project creation, diagnostics, testing and compilation.

## Build an executable

From the hello project created in [Get started](/docs/start):

```sh
naxus check
naxus build --release
./out/release/hello
```

## Configure a project

The CLI discovers the closest `naxus.toml`. The default entry point is `src/main.nx` or `main.nx`. When both exist, specify `entry`.

```toml
name = "hello"
version = "0.1.0"
entry = "src/main.nx"

[paths]
"@app" = "./src"

[build.debug]
optimization = 0

[build.release]
optimization = 2
```

Use `[paths]` for internal aliases. Official `@naxus` packages ship with the SDK. External package fetching is not available yet. Run `naxus clean` to remove generated project outputs.
