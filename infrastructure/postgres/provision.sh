# Creates the database that each adapter declares, again and again: what is missing, the password of each owner from
# the Secret of the owner, never a drop. An adapter declares a database in its kustomization.yaml: a key of the
# ConfigMap postgres-databases, whose value is the owner and the extensions (- for none). Removing a declaration leaves
# the database where it is: dropping one is done by hand.
set -eu
export PGHOST=postgres PGUSER=postgres PGPASSWORD="$(cat /run/secrets/postgres/password)" PGOPTIONS="-c client_min_messages=warning"
until pg_isready -q; do sleep 1; done
for declaration in /etc/postgres-databases/databases/*; do
  [ -f "$declaration" ] || continue
  database="$(basename "$declaration")"
  read -r owner extensions < "$declaration" || true  # the value has no final newline
  password="$(cat "/run/secrets/$owner/password")"
  psql -v ON_ERROR_STOP=1 -q -v database="$database" -v owner="$owner" -v password="$password" <<'SQL'
SELECT format('CREATE ROLE %I LOGIN', :'owner') WHERE NOT EXISTS (SELECT FROM pg_roles WHERE rolname = :'owner') \gexec
ALTER ROLE :"owner" WITH LOGIN PASSWORD :'password';
SELECT format('CREATE DATABASE %I OWNER %I', :'database', :'owner') WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = :'database') \gexec
REVOKE ALL ON DATABASE :"database" FROM PUBLIC;
SQL
  [ "$extensions" = - ] && extensions=
  for extension in $(echo "$extensions" | tr ',' ' '); do
    psql -v ON_ERROR_STOP=1 -q -d "$database" -c "CREATE EXTENSION IF NOT EXISTS \"$extension\""
  done
  echo "$database, of $owner: ready"
done
