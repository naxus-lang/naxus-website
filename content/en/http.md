HTTP API
Build a local health endpoint with a controller, a service and two tests.

## Create the project

The HTTP template uses official SDK packages. It needs no database.

```sh
naxus new my-api --template http
cd my-api
naxus check
naxus test --all
naxus run
```

## Send a request

In another terminal, run the command below. Expect HTTP 200 and the body `ok`. Stop the server with Ctrl+C before running the spec again.

```sh
curl -fsS http://127.0.0.1:8080/api/health
```

## Change a route

Open `src/health-controller.nx`. The path combines `@Controller("/api")` and `@Get("/health")`. If you rename the route, update `spec/health.spec.nx` too. The server binds only to loopback by default in this template.
