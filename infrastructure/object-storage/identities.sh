# Writes the identities of the S3 API: one for each bucket that an adapter declares, which may read and write that
# bucket alone, and backup, which may read every bucket. An adapter declares a bucket in its kustomization.yaml: a key
# of the ConfigMap object-storage-buckets, whose value names the Secret with its keys, storage-access-key and
# storage-secret-key, mounted at /run/secrets/<Secret>.
set -eu
key() { tr -d '\n' < "$1"; }
{
  printf '{"identities":['
  printf '{"name":"backup","credentials":[{"accessKey":"%s","secretKey":"%s"}],"actions":["Read","List"]}' \
    "$(key /run/secrets/backup/storage-access-key)" "$(key /run/secrets/backup/storage-secret-key)"
  for declaration in /etc/object-storage/buckets/*; do
    [ -f "$declaration" ] || continue
    bucket="$(basename "$declaration")"
    read -r secret < "$declaration" || true  # the value has no final newline
    printf ',{"name":"%s","credentials":[{"accessKey":"%s","secretKey":"%s"}],"actions":["Read:%s","Write:%s","List:%s","Tagging:%s"]}' \
      "$bucket" "$(key "/run/secrets/$secret/storage-access-key")" "$(key "/run/secrets/$secret/storage-secret-key")" \
      "$bucket" "$bucket" "$bucket" "$bucket"
  done
  printf ']}\n'
} > /run/s3/identities.json
echo "identities: $(ls /etc/object-storage/buckets | wc -l) buckets and backup"
