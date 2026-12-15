<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.0 Transitional//EN" "http://www.w3.org/TR/xhtml1/DTD/xhtml1-transitional.dtd">
<html xmlns="http://www.w3.org/1999/xhtml">
<head>
<meta http-equiv="X-UA-Compatible" content="IE=Edge"/>
<meta http-equiv="Content-Type" content="text/html; charset=utf-8"/>
<meta HTTP-EQUIV="Pragma" CONTENT="no-cache"/>
<meta HTTP-EQUIV="Expires" CONTENT="-1"/>
<title>TX ROG Theme</title>
<link rel="stylesheet" type="text/css" href="/index_style.css"/>
<link rel="stylesheet" type="text/css" href="/form_style.css"/>
<link rel="stylesheet" type="text/css" href="/res/softcenter.css"/>
<link rel="stylesheet" type="text/css" href="/res/txtheme.css"/>
<script type="text/javascript" src="/js/jquery.js"></script>
<script type="text/javascript" src="/state.js"></script>
<script type="text/javascript" src="/popup.js"></script>
<script type="text/javascript" src="/help.js"></script>
<script type="text/javascript" src="/general.js"></script>
<script type="text/javascript" src="/res/softcenter.js"></script>
</head>
<body id="app" skin="ASUSWRT" onload="init();">
<div id="TopBanner"></div>
<div id="Loading" class="popup_bg"></div>

<div id="Content" class="content">
<div id="tx-theme-panel" class="formfontdesc">
  <div class="FormTitle">
    <div class="FormTitle_Content">
      <span class="tx-theme-heading">TX ROG Theme</span>
      <div id="txtheme_version" class="tx-theme-accent"></div>
    </div>
  </div>
  <table class="FormTable">
    <thead><tr><td colspan="2">Appearance</td></tr></thead>
    <tbody>
      <tr>
        <th>Theme</th>
        <td>
          <input id="tx-theme-stock" class="tx-theme-choice" type="button" value="Stock plugin style" onclick="setTheme('stock')"/>
          <input id="tx-theme-rog" class="tx-theme-choice" type="button" value="ROG-inspired" onclick="setTheme('rog')"/>
          <input id="tx-theme-disable" class="tx-theme-choice" type="button" value="Disable theme" onclick="setTheme('disable')"/>
        </td>
      </tr>
      <tr>
        <th>Status</th>
        <td id="txtheme_status">Loading...</td>
      </tr>
    </tbody>
  </table>
  <div class="tx-theme-note">
    This plugin changes only its own Software Center page. It does not modify stock firmware ASP, JavaScript,
    CSS, or the rest of the administrator UI. Firmware pages remain stock and can be restored by uninstalling
    or disabling this plugin.
  </div>
</div>
</div>

<script type="text/javascript">
function init() {
    var skin = '<% nvram_get("sc_skin"); %>'.trim().toUpperCase();
    if (skin === "TX") skin = "TS";
    if (["ASUSWRT", "ROG", "TS", "TUF"].indexOf(skin) !== -1) {
        document.getElementById("app").setAttribute("skin", skin);
    }
    show_menu(menu_hook);
    loadTheme();
}

function menu_hook(title, tab) {
    tabtitle[tabtitle.length - 1] = new Array("", "TX ROG Theme");
    var fileName = window.location.pathname.replace(/^\//, "");
    tablink[tablink.length - 1] = new Array("", fileName);
}

function loadTheme() {
    $.ajax({
        type: "GET",
        url: "/_api/txtheme_theme,txtheme_enable",
        dataType: "json",
        cache: false,
        success: function(data) {
            var rows = data && data.result || [];
            var theme, enabled;
            for (var i = 0; i < rows.length; i++) {
                var row = rows[i] || {};
                if (row.txtheme_theme != null) theme = row.txtheme_theme;
                if (row.txtheme_enable != null) enabled = String(row.txtheme_enable);
            }
            if ((theme === "rog" || theme === "stock") && (enabled === "0" || enabled === "1")) {
                applyTheme(theme, enabled);
            } else {
                document.getElementById("txtheme_status").textContent = "Theme read failed";
            }
        },
        error: function() {
            document.getElementById("txtheme_status").textContent = "Theme read failed";
        }
    });
}

function applyTheme(theme, enabled) {
    document.getElementById("tx-theme-stock").className = "tx-theme-choice";
    document.getElementById("tx-theme-rog").className = "tx-theme-choice";
    document.getElementById("tx-theme-disable").className = "tx-theme-choice";
    if (enabled === "0") {
        document.getElementById("tx-theme-panel").setAttribute("data-theme", "stock");
        document.getElementById("tx-theme-disable").className = "tx-theme-choice active";
        document.getElementById("txtheme_status").textContent = "Theme disabled";
    } else if (enabled === "1" && theme === "rog") {
        document.getElementById("tx-theme-panel").setAttribute("data-theme", "rog");
        document.getElementById("tx-theme-rog").className = "tx-theme-choice active";
        document.getElementById("txtheme_status").innerHTML = "ROG-inspired plugin style";
    } else {
        document.getElementById("tx-theme-panel").setAttribute("data-theme", "stock");
        document.getElementById("tx-theme-stock").className = "tx-theme-choice active";
        document.getElementById("txtheme_status").innerHTML = "Stock plugin style";
    }
}

function setTheme(theme) {
    var id = Math.floor(10000000 + Math.random() * 89999999);
    $.ajax({
        type: "POST",
        url: "/_api/",
        dataType: "json",
        contentType: "application/json",
        data: JSON.stringify({
            id: id,
            method: "txtheme_config.sh",
            params: [theme],
            fields: {}
        }),
        success: function(data) {
            if (!data || data.error || (data.result !== id && data.result !== String(id))) {
                document.getElementById("txtheme_status").textContent = "Theme update failed";
                return;
            }
            applyTheme(theme, theme === "disable" ? "0" : "1");
        },
        error: function() {
            document.getElementById("txtheme_status").innerHTML = "Theme update failed";
        }
    });
}
</script>
</body>
</html>
