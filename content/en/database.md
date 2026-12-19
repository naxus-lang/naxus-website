PostgreSQL
Share an asynchronous PostgreSQL connection pool across HTTP requests.

## Prepare a test database

Install libpq and make `pg_config` available on PATH. Use the [web-pg sample](https://github.com/naxus-lang/naxus-compiler/tree/main/examples/web-pg) in a compiler checkout. In `examples/web-pg` add a `naxus.toml` containing:

```toml
name = "web-pg"
version = "0.1.0"
```

Set `PGHOST`, `PGDATABASE` and `PGUSER` to your isolated test environment. Keep secrets outside the repository. Start the server with `naxus run`.

## Check the pool

```sh
curl -fsS http://127.0.0.1:19085/db/probe
```

The handler awaits `this.pg.scalar("SELECT 1 AS value")`. A response of `ok` confirms that the request reached PostgreSQL. The application shares a pool, and a transaction holds one connection until commit or rollback.
