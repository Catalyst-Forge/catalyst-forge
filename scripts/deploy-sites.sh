#!/usr/bin/env bash
# Deploys the apps that changed, one site at a time.
#
# On Hostinger every site builds from its own branch, deploy/<app>. This script
# moves those branches to the checked-out commit. It waits until a new version
# is online before it starts the next build, because all websites on the hosting
# account share one process limit. The CI workflow runs it after a merge to main.
#
# Usage: scripts/deploy-sites.sh [--dry-run]
set -euo pipefail

SITES=(
  "web catalystforge.co.id"
  "company company.catalystforge.co.id"
  "hris hris.catalystforge.co.id"
  "crm crm.catalystforge.co.id"
  "pos pos.catalystforge.co.id"
  "ai-support ai.catalystforge.co.id"
)
BUILD_TIMEOUT=480 # seconds; a build normally takes about one minute
POLL_INTERVAL=10

# Next.js writes a random id for every build into its pages.
BUILD_ID_PATTERN='\\"b\\":\\"([A-Za-z0-9_-]+)'

DRY_RUN=false
[[ ${1:-} == "--dry-run" ]] && DRY_RUN=true

# Prints the build id of the live site. Fails when the site does not answer 200.
live_build_id() { # HOST
  local html
  html=$(curl --fail --silent --max-time 20 "https://$1/?deploy-check=$RANDOM") || return 1
  [[ $html =~ $BUILD_ID_PATTERN ]] || return 1
  echo "${BASH_REMATCH[1]}"
}

# Prints the apps whose build changed since BASE, one per line.
affected_apps() { # BASE
  TURBO_SCM_BASE=$1 TURBO_SCM_HEAD=HEAD npx turbo ls --affected --output=json |
    jq --raw-output '.packages.items[].name'
}

wait_for_new_build() { # HOST OLD_BUILD_ID
  local id started=$SECONDS
  while ((SECONDS - started < BUILD_TIMEOUT)); do
    sleep "$POLL_INTERVAL"
    id=$(live_build_id "$1") || continue
    if [[ $id != "$2" ]]; then
      echo "$1: new version online after $((SECONDS - started))s"
      return 0
    fi
  done
  return 1
}

for site in "${SITES[@]}"; do
  read -r app host <<<"$site"
  branch="origin/deploy/$app"

  if ! git rev-parse --quiet --verify "$branch" >/dev/null; then
    echo "::warning title=Site not deployed::$app has no deploy/$app branch"
    continue
  fi
  if git merge-base --is-ancestor HEAD "$branch"; then
    echo "$app: already has this commit"
    continue
  fi

  affected=$(affected_apps "$branch")
  if ! grep --quiet --line-regexp --fixed-strings "$app" <<<"$affected"; then
    echo "$app: no changes"
    continue
  fi
  if $DRY_RUN; then
    echo "$app: would deploy to $host"
    continue
  fi

  echo "$app: deploying to $host"
  # Empty when the site is down, so that a fix can still be deployed.
  old_id=$(live_build_id "$host" || true)
  git push origin "HEAD:refs/heads/deploy/$app"
  if ! wait_for_new_build "$host" "$old_id"; then
    echo "::error title=Deploy failed::$host has no new version after ${BUILD_TIMEOUT}s. Check its build log in hPanel. The remaining sites were not deployed."
    exit 1
  fi
done
