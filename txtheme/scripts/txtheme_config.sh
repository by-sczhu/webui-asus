#!/bin/sh

source /koolshare/scripts/base.sh

request_id="$1"
theme="$2"

case "$theme" in
    rog|stock) enable=1 ;;
    disable) theme=stock; enable=0 ;;
    *) http_response "invalid_theme"; exit 0 ;;
esac

if dbus set txtheme_theme="$theme" && dbus set txtheme_enable="$enable" && sync; then
    http_response "$request_id"
else
    http_response "write_failed"
    exit 1
fi
