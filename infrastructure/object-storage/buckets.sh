# Creates each bucket that an adapter declares, once SeaweedFS answers, at every start; one that exists stays as it is.
set -u
trap 'exit 0' INT TERM
until echo "cluster.check" | weed shell -master=localhost:9333 >/dev/null 2>&1; do sleep 2; done
existing="$(echo "s3.bucket.list" | weed shell -master=localhost:9333 -filer=localhost:8888 2>/dev/null)"
for declaration in /etc/object-storage/buckets/*; do
  [ -f "$declaration" ] || continue
  bucket="$(basename "$declaration")"
  if echo "$existing" | grep -qw "$bucket"; then echo "$bucket: there"; continue; fi
  until echo "s3.bucket.create -name $bucket" | weed shell -master=localhost:9333 -filer=localhost:8888; do sleep 2; done
  echo "$bucket: created"
done
sleep infinity & wait
