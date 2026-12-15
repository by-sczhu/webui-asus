#!/usr/bin/env bash
set -eu
# Run only inside the disposable directory created by run-acceptance.ps1.
test -f .tx-acceptance
mkdir -p sim/koolshare/scripts sim/db sim/src/scripts
cd sim
export DB="$PWD/db"
function dbus {
  case "$1" in
    set) printf %s "${2#*=}" > "$DB/${2%%=*}" ;;
    get) if test -f "$DB/$2"; then cat "$DB/$2"; fi ;;
    remove) rm -f "$DB/$2" ;;
  esac
}
function sync { :; }
export -f dbus sync
echo 'http_response(){ echo "$1"; }' > koolshare/scripts/base.sh
cp -R ../txtheme/. src/
for script in src/*.sh src/scripts/*.sh; do
  sed -i 's/\r$//;s|/koolshare|./koolshare|g' "$script"
  bash -n "$script"
done
bash src/install.sh
test "$(bash koolshare/scripts/txtheme_status.sh 9)" = '9|stock|0'
for action in rog stock disable rog; do
  test "$(bash koolshare/scripts/txtheme_config.sh 9 "$action")" = 9
  case "$action" in
    disable) expected='stock|0' ;;
    *) expected="$action|1" ;;
  esac
  test "$(bash koolshare/scripts/txtheme_status.sh 9)" = "9|$expected"
done
test "$(bash koolshare/scripts/txtheme_config.sh 9 unknown)" = invalid_theme
bash src/install.sh
test "$(bash koolshare/scripts/txtheme_status.sh 9)" = '9|rog|1'
bash koolshare/scripts/uninstall_txtheme.sh
test -f koolshare/scripts/base.sh
test "$(find koolshare db -type f | wc -l)" -eq 1
echo 'PASS LF fixture lifecycle, settings, reinstall, uninstall'
# Simulate a stopped file copy in the disposable install.
function cp { return 1; }
export -f cp
if bash src/install.sh || test "$(dbus get softcenter_module_txtheme_install)" = 1; then
  echo "FAIL copy failure reported installed=$(dbus get softcenter_module_txtheme_install)"
  exit 1
fi
echo 'PASS copy failure rejected'
