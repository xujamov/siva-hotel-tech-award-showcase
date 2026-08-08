#!/usr/bin/env bash

set -euo pipefail

repo_root="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$repo_root"

failures=0

report_match() {
  local title="$1"
  local output="$2"

  if [[ -n "$output" ]]; then
    echo "[FAIL] $title"
    echo "$output"
    failures=$((failures + 1))
  else
    echo "[PASS] $title"
  fi
}

tracked_forbidden="$(
  git ls-files | rg \
    '(^|/)(\.env($|\.)|\.npmrc$|\.pypirc$|credentials($|\.)|logs?(/|$)|backups?(/|$)|\.gitlab-ci\.yml$)|\.(pem|key|p12|pfx|jks|keystore)$' \
    || true
)"
report_match "No forbidden paths are tracked" "$tracked_forbidden"

private_keys="$(
  rg -l --hidden \
    --glob '!.git/**' \
    --glob '!**/node_modules/**' \
    --glob '!**/target/**' \
    --glob '!**/dist/**' \
    -- '-----BEGIN ([A-Z ]+ )?PRIVATE KEY-----' . \
    || true
)"
report_match "No private-key material is present" "$private_keys"

credential_patterns="$(
  rg -n --hidden \
    --glob '!.git/**' \
    --glob '!**/node_modules/**' \
    --glob '!**/target/**' \
    --glob '!**/dist/**' \
    --glob '!scripts/publication-audit.sh' \
    -- '(AKIA[0-9A-Z]{16}|gh[pousr]_[A-Za-z0-9]{20,}|postgres(ql)?://[^[:space:]/]+:[^[:space:]@]+@|(?i)(api[_-]?key|client[_-]?secret|password|access[_-]?token)[[:space:]]*[:=][[:space:]]*["\x27][^"\x27]{8,}["\x27])' . \
    || true
)"
report_match "No common credential patterns are present" "$credential_patterns"

large_files="$(
  find . -type f -size +5M \
    -not -path './.git/*' \
    -not -path '*/node_modules/*' \
    -not -path '*/target/*' \
    -not -path '*/dist/*' \
    -print \
    || true
)"
report_match "No unexpected files exceed 5 MB" "$large_files"

if (( failures > 0 )); then
  echo "Publication audit failed with $failures issue(s)."
  exit 1
fi

echo "Publication audit passed. Manual review is still required before publishing."
