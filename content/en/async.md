Async and concurrency
Use async and await for work that can suspend while waiting for a result.

## Wait for a timer

Try this entry point in `src/main.nx`. The delay is in milliseconds.

```nx
class App {
  async run() {
    await Task.sleep(10);
    console.log("Ready");
    return 0.0;
  }
}
```

## Wait for multiple results

Use `Task.all` to await multiple tasks and destructure their results in input order. See the [timer example](https://github.com/naxus-lang/naxus-compiler/tree/main/examples/async-clock).
