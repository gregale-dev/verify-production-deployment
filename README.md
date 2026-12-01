# Verify which release is serving on Gregale

A tiny Node HTTP server gives each build a different response at `GET /version`.
The exercise checks the deployment-specific response and production routing
separately. There are no application dependencies, database writes or customer data.

## Run it

Use an authenticated [Gregale CLI](https://gregale.dev/docs/install), Bash, and
`jq`. Pick a **new, disposable** app name. Run these commands from this
directory. Do not use an existing app or run the promotion for a customer-facing service.

```bash
set -euo pipefail
APP='replace-with-a-new-demo-app'
g() { gregale --non-interactive --json "$@"; }

printf 'A\n' > release.txt
A="$(g deploy --name "$APP" --source=worktree | jq -er '.id')"

printf 'B\n' > release.txt
B="$(g deploy --name "$APP" --source=worktree --no-traffic | jq -er '.id')"
test "$A" != "$B"

check_version() {
  g release verify "$1" --app "$APP" --path /version |
    jq -e --arg id "$1" --arg expected "$2" '
      .verified and .deployment_id == $id and .http_status == 200
      and (.body | fromjson) == {release: $expected}'
}

check_version "$B" B
check_version "$A" A
gregale release traffic status "$APP"
```

Confirm traffic shows A at 100% and B at 0% before proceeding. If the app has a
stable hostname you can access, also request its `/version` route with the
normal app authorization, if required. It should return `{"release":"A"}`.

```bash
g release traffic promote --app "$APP" --release "$B" --if-serving "$A"
gregale release traffic status "$APP"
check_version "$B" B
```

Confirm B is now at 100%. Check the same stable hostname again; it should
return `{"release":"B"}`. An owner-authorized exact-deployment probe cannot
establish public access. This is a direct promotion on a disposable app; use
a gradual rollout for customer traffic when appropriate.

The A/B labels make the example readable. In CI, stamp a marker from the exact
immutable checkout you build and record the returned Gregale deployment UUID
alongside it. Do not label a dirty worktree with the SHA of a clean commit.

Return the sample to its starting state with `printf 'A\n' > release.txt`.
These commands create one cloud app; remove that **demo app only** via your
Gregale console when finished if you no longer need it.
