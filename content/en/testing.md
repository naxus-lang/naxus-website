Testing
Use fast unit tests for isolated behavior and specs to verify an application from outside.

## Choose the scope

| File | Command | Scope |
| --- | --- | --- |
| `src/**/*.test.nx` | `naxus test` | Unit |
| `spec/**/*.spec.nx` | `naxus spec` | External behavior |

## Mock a repository

Import `Mock` and `Expect` from `@naxus/test`. For an injected `@Mock() private store: Store`, arrange the result before calling the service.

```nx
Mock.when(this.store.find(1)).thenReturn(12);
Expect.equal(this.service.find(1), 12);
Mock.verify(this.store.find(1)).times(1);
```

A mock returns the configured result. Test real SQL against a separate PostgreSQL instance in a spec.

## Measure unit coverage

```sh
naxus test --all
naxus test --coverage
```

Coverage only counts unit tests. The HTTP template includes a live spec that starts and stops a server on port 8080.
