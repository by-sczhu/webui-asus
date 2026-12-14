#!/bin/sh

# Roll back only plugin-owned resources. Stock ASP, JS and CSS are never changed.
rm -f /koolshare/res/txtheme.css
rm -f /koolshare/webs/Module_txtheme.asp
rm -f /koolshare/scripts/txtheme_config.sh
rm -f /koolshare/scripts/txtheme_status.sh
rm -f /koolshare/scripts/uninstall_txtheme.sh

dbus remove txtheme_theme
dbus remove txtheme_enable
dbus remove txtheme_version
dbus remove softcenter_module_txtheme_name
dbus remove softcenter_module_txtheme_title
dbus remove softcenter_module_txtheme_description
dbus remove softcenter_module_txtheme_version
dbus remove softcenter_module_txtheme_install

sync
exit 0
