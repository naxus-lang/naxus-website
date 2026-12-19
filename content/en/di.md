DI (Dependency Injection)
The compiler resolves constructor dependencies and checks the graph at build time.

## Declare a service

The hello template puts `GreetingService` in `src/greeting-service.nx`.

```nx
class GreetingService {
  text() {
    return "Hello, Naxus!";
  }
}
```

## Request it by type

Use the service in `src/main.nx`. The private constructor parameter is available through `this.greeting`.

```nx
import { GreetingService } from './greeting-service.nx';

class App {
  constructor(private greeting: GreetingService) {}

  run() {
    return this.greeting.text();
  }
}
```

Run `naxus graph src/main.nx` in the project root to inspect the dependency graph.
