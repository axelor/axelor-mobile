#!/usr/bin/env bash
set -euo pipefail

readonly TAG_CHECK_ATTEMPTS=30
readonly TAG_CHECK_DELAY_SECONDS=10

readonly tag=$1
readonly apk_file=$2
readonly make_latest=$3
readonly asset_name="aom-$tag.apk"

: "${GITHUB_TOKEN:?GITHUB_TOKEN is not set}"
: "${GITHUB_REPOSITORY:?GITHUB_REPOSITORY is not set}"
: "${CI_COMMIT_SHA:?CI_COMMIT_SHA is not set}"

readonly api="https://api.github.com/repos/$GITHUB_REPOSITORY"
readonly uploads="https://uploads.github.com/repos/$GITHUB_REPOSITORY"

headers_file=$(mktemp)
response_file=$(mktemp)
trap 'rm -f "$headers_file" "$response_file"' EXIT
printf '%s\n' \
  "Authorization: Bearer $GITHUB_TOKEN" \
  "Accept: application/vnd.github+json" \
  "X-GitHub-Api-Version: 2022-11-28" > "$headers_file"

github() {
  local status
  : > "$response_file"
  status=$(curl --silent --show-error --retry 3 --max-time 600 \
    --header "@$headers_file" --output "$response_file" --write-out '%{http_code}' "$@")
  echo "$status"
}

github_ok() {
  local status
  status=$(github "$@")
  if [ "${status:0:1}" != "2" ]; then
    echo "GitHub API answered $status:" >&2
    cat "$response_file" >&2
    return 1
  fi
  cat "$response_file"
}

wait_for_tag() {
  local status commit
  for _ in $(seq "$TAG_CHECK_ATTEMPTS"); do
    status=$(github "$api/commits/$tag")
    case "$status" in
      200)
        commit=$(jq -r '.sha' "$response_file")
        if [ "$commit" = "$CI_COMMIT_SHA" ]; then
          return 0
        fi
        echo "Tag $tag points to $commit on GitHub, expected $CI_COMMIT_SHA" >&2
        return 1
        ;;
      404 | 422)
        echo "Waiting for the mirror to push $tag to GitHub"
        sleep "$TAG_CHECK_DELAY_SECONDS"
        ;;
      *)
        echo "GitHub API answered $status:" >&2
        cat "$response_file" >&2
        return 1
        ;;
    esac
  done
  echo "Tag $tag did not reach GitHub" >&2
  return 1
}

find_release() {
  local status
  status=$(github "$api/releases/tags/$tag")
  case "$status" in
    200) jq -r '.id' "$response_file" ;;
    404) ;;
    *)
      echo "GitHub API answered $status:" >&2
      cat "$response_file" >&2
      return 1
      ;;
  esac
}

release_notes() {
  awk -v version="$tag" '
    /^## \[/ { inSection = index($0, "## [" version "]") == 1; next }
    inSection
  ' CHANGELOG.md
}

create_release() {
  local payload status
  payload=$(jq -n \
    --arg tag "$tag" \
    --arg body "$(release_notes)" \
    --arg latest "$make_latest" \
    '{tag_name: $tag, name: "Release \($tag)", body: $body, make_latest: $latest}')
  status=$(github --retry 0 --request POST --data "$payload" "$api/releases")
  case "$status" in
    201) jq -r '.id' "$response_file" ;;
    422)
      echo "GitHub refused to create the release, looking it up again:" >&2
      cat "$response_file" >&2
      find_release
      ;;
    *)
      echo "GitHub API answered $status:" >&2
      cat "$response_file" >&2
      return 1
      ;;
  esac
}

find_asset() {
  local release_id=$1
  github_ok "$api/releases/$release_id/assets" \
    | jq -r --arg name "$asset_name" '.[] | select(.name == $name) | "\(.id) \(.state)"'
}

github_ok "$api" > /dev/null
wait_for_tag

release_id=$(find_release)
if [ -n "$release_id" ]; then
  echo "GitHub release $tag already exists"
else
  release_id=$(create_release)
  echo "GitHub release $tag created"
fi

if [ -z "$release_id" ]; then
  echo "GitHub release $tag could not be found or created" >&2
  exit 1
fi

assets=$(find_asset "$release_id")
read -r asset_id asset_state <<< "$assets" || true
if [ "${asset_state:-}" = "uploaded" ]; then
  echo "$asset_name already attached"
else
  if [ -n "${asset_id:-}" ]; then
    github_ok --retry 0 --request DELETE "$api/releases/assets/$asset_id" > /dev/null
    echo "Removed the incomplete $asset_name"
  fi
  github_ok --retry 0 --request POST \
    --header "Content-Type: application/vnd.android.package-archive" \
    --data-binary "@$apk_file" \
    "$uploads/releases/$release_id/assets?name=$asset_name" > /dev/null
  echo "$asset_name attached"
fi
