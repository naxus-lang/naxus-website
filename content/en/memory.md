Memory ownership
The compiler checks when a value moves and how long a borrowed reference is used.

## Choose a parameter type

| Type | Purpose |
| --- | --- |
| `Ref<T>` | Borrow a value for reading |
| `MutRef<T>` | Borrow for exclusive access |
| `Ptr<T>` | Work with a raw pointer at an unsafe boundary |

For a method that only reads data, start with a shared reference. End conflicting uses before borrowing the same storage for mutation. If a check fails, inspect the original borrow and its last use.

## Inspect a real example

See [references](https://github.com/naxus-lang/naxus-compiler/tree/main/examples/references) for typed parameters and [allocators](https://github.com/naxus-lang/naxus-compiler/tree/main/examples/allocators) for scoped allocation.
