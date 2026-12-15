#!/bin/sh
set -e

DIR=$(cd "$(dirname "$0")" && pwd)
module=txtheme
TITLE="TX ROG Theme"

if [ ! -d "/koolshare" ]; then
    echo "TX ROG Theme requires a Koolshare-compatible Software Center."
    exit 1
fi

mkdir -p /koolshare/webs /koolshare/res /koolshare/scripts

cp -f "${DIR}/webs/Module_txtheme.asp" /koolshare/webs/Module_txtheme.asp
cp -f "${DIR}/res/txtheme.css" /koolshare/res/txtheme.css
cp -f "${DIR}/scripts/txtheme_config.sh" /koolshare/scripts/txtheme_config.sh
cp -f "${DIR}/scripts/txtheme_status.sh" /koolshare/scripts/txtheme_status.sh
cp -f "${DIR}/uninstall.sh" /koolshare/scripts/uninstall_txtheme.sh

chmod 755 /koolshare/scripts/txtheme_config.sh /koolshare/scripts/txtheme_status.sh \
    /koolshare/scripts/uninstall_txtheme.sh

if [ -z "$(dbus get txtheme_theme)" ]; then
    dbus set txtheme_theme="stock"
fi
if [ -z "$(dbus get txtheme_enable)" ]; then
    dbus set txtheme_enable="0"
fi

dbus set txtheme_version="1.0.1"
dbus set softcenter_module_txtheme_name="${module}"
dbus set softcenter_module_txtheme_title="${TITLE}"
dbus set softcenter_module_txtheme_description="Reversible ROG-inspired Software Center theme"
dbus set softcenter_module_txtheme_version="1.0.1"
dbus set softcenter_module_txtheme_install="1"

sync
exit 0
