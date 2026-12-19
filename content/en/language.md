Language basics
A program starts in the run method of the App class in main.nx.

## Return a message

Replace `src/main.nx` in the hello project and run `naxus run`.

```nx
class App {
  run() {
    let message = "Hello, Naxus!";
    return message;
  }
}
```

The compiler infers the string type. A string returned from this entry point is printed to the terminal. Use `naxus check` to find type errors without generating an executable.

## Split code into files

Keep one class per file and name its file in kebab-case. Import local classes by relative path or a `[paths]` alias. See [DI (Dependency Injection)](/docs/di) for how to connect a service to the entry point.
