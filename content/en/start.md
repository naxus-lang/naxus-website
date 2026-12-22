Get started
Install the SDK on an Apple Silicon Mac and run your first native program.

## Install with mise

You need [mise](https://mise.jdx.dev/) activated in your shell and Xcode Command Line Tools. Install the latter with `xcode-select --install` if needed. The SDK includes the compiler, LLVM backend, language server, runtime and official packages.

[[help]]

This command sets your **global** Naxus version. See [Releases](/releases) for the SDK SHA-256 digest.

```sh
[[install]]
```

If you installed with `github:naxus-lang/naxus-compiler`, run `mise use -g --remove github:naxus-lang/naxus-compiler` once after the command above to remove the old global setting. The previous SDK stays installed.

## Run a project

Open a new terminal in an empty working directory. Both version commands should report `[[version]]`.

```sh
naxus --version
naxus-lsp --version
naxus doctor
naxus new hello
cd hello
naxus check
naxus run
```

Expect `Hello, Naxus!`. Edit `src/greeting-service.nx` to change the message. Run `naxus test --all` to see how a change affects the unit test and the external spec. Restore the message to pass both.

## Connect your editor

Save the VSIX file below. In VS Code or Cursor, open **Extensions → … → Install from VSIX…** and select the saved file. The extension uses the language server installed with the SDK.

[[download]]

Open the trusted project folder and a `.nx` file. Press F12 on `text` to navigate to its definition. Save for project diagnostics. If the SDK changes, run **Naxus: Restart Language Server**.

## Build locally

Follow the [SDK build instructions](https://github.com/naxus-lang/naxus#install-the-sdk-with-mise) and run `mise run check-release` from the repository root. This produces the SDK, the VSIX and both checksum files in `compiler/out/dist`.
