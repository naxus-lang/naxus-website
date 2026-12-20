Benchmarks
Compare six HTTP servers and five native toolchains on the same Apple M4. Switch the connection count or file count to see how the results change with the workload.

## Methodology

We tested a local build of Naxus 0.1.0-alpha.1 on an Apple M4 running macOS 27.2.1 (arm64) on December 19, 2026. Values are medians for these implementations on this machine. Rankings can change with the workload and implementation.

### HTTP servers

The client reused HTTP/1.1 connections over loopback for `GET /api/health` and verified status 200 and body `ok`. Connections opened in groups of 32 spaced 5 ms apart. Each connection waited for its response before sending another request. We warmed up each configuration for 0.5 seconds, then measured five one-second runs. All runs completed without errors.

- Naxus ran `examples/web` with four workers. Go used `net/http`, C# used Kestrel and TypeScript used Node.js `http`. C++ and Rust used handlers specialized for this request with one thread per connection.
- p99 is the 99th percentile of request latency within a run. RSS is the peak resident memory of the server process sampled about every 50 ms.

### Build and execution

Each language used the same generated four-way tree with one file per node. Each node performed eight integer additions, and the root ran one million iterations. All languages produced the same output at each size.

- Naxus used dependency injection. C and C++ included the files in one translation unit. Rust used one crate and Go used one package.
- After one warm-up, we rotated the language order over ten runs. Build time covers compilation through final executable creation in a fresh working directory. It excludes input generation and dependency restoration.
- We validated the first launch separately. Run time includes process startup, computation, output and exit. Executable size depends on linking and how much of the runtime ships in the binary.

## Reproduce the measurements

We used `naxus compile` to emit LLVM IR. Apple Clang 21.0.0 built the Naxus, C and C++23 executables with `-O2` except for the C++ HTTP server (`-O3`). The other toolchains were Rust 1.88.0 (`-O`), Go 1.26.12, .NET SDK 10.0.405 (Release), TypeScript 5.9.3 and Node.js 26.15.0.

Follow the [benchmark setup instructions](https://github.com/naxus-lang/naxus-benchmarks) and run these commands from `naxus-benchmarks`, with `naxus-compiler` checked out alongside it.

```sh
mise run perf-http-languages -- --out out/perf/http-site \
  --clients 32 128 --routes health --ms 1000 --runs 5 --stagger
mise run perf-languages -- --sizes 100 1000 --runs 10
```
