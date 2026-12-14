#!/bin/sh

source /koolshare/scripts/base.sh

request_id="$1"
theme="$2"

case "${theme}" in
    stock)
        dbus set txtheme_theme="stock"
        dbus set txtheme_enable="1"
        sync
        http_response "${request_id}"
        ;;
    rog)
        dbus set txtheme_theme="rog"
        dbus set txtheme_enable="1"
        sync
        http_response "${request_id}"
        ;;
    disable)
        dbus set txtheme_theme="stock"
        dbus set txtheme_enable="0"
        sync
        http_response "${request_id}"
        ;;
    *)
        http_response "invalid_theme"
        ;;
esac
exit 0
