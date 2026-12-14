#!/bin/sh

source /koolshare/scripts/base.sh

request_id="$1"
theme=$(dbus get txtheme_theme)
enable=$(dbus get txtheme_enable)

[ -n "${theme}" ] || theme="stock"
[ -n "${enable}" ] || enable="1"

http_response "${request_id}|${theme}|${enable}"
exit 0
