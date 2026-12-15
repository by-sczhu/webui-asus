import { routerOrigin, pattern, getRouterState } from "./router.js";

const status = document.getElementById("status");
const grant = document.getElementById("grant");
const box = document.getElementById("box");
const stock = document.getElementById("stock");
const revoke = document.getElementById("revoke");
document.getElementById("origin").value = routerOrigin;

async function refresh() {
  const allowed = await chrome.permissions.contains({ origins: [pattern] });
  const state = await getRouterState();
  const current = allowed && state.origin === routerOrigin ? state.theme : "stock";
  grant.disabled = current === "rog";
  box.disabled = current === "box";
  for (const button of [grant, box]) button.setAttribute("aria-pressed", String(button.disabled));
  stock.disabled = !grant.disabled && !box.disabled;
  revoke.disabled = !allowed;
  status.textContent = !stock.disabled ? "当前主题为 " + (box.disabled ? box : grant).textContent :
    allowed ? "已授权，当前使用原厂主题。" : "尚未授权，当前使用原厂主题。";
}

async function apply(action) {
  box.disabled = grant.disabled = stock.disabled = revoke.disabled = true;
  const theme = action === box ? "box" : action === grant ? "rog" : "stock";
  try {
    if (theme !== "stock" && !await chrome.permissions.request({ origins: [pattern] })) {
      await refresh();
      status.textContent = "未获得访问权限。请重新授权并点击「允许」。";
      return;
    }
    await chrome.storage.local.set({ origin: routerOrigin, theme });
    const applied = await chrome.runtime.sendMessage({ type: "refreshTheme" });
    if (action === revoke) await chrome.permissions.remove({ origins: [pattern] });
    await refresh();
    if (!applied && action !== revoke) {
      action.disabled = false;
      status.textContent = "设置已保存，部分页面刷新失败。请刷新管理页或再次点击重试。";
      return;
    }
    if (action === revoke) status.textContent = revoke.disabled ?
      "已撤销授权。若仍显示旧主题，请刷新路由器后台。" : "未能撤销授权，请检查浏览器的站点权限。";
  } catch (error) {
    console.error(error);
    await refresh().catch(() => {});
    status.textContent = "操作失败，请在扩展管理页重新加载扩展，再打开设置重试。";
  }
}

for (const button of [box, grant, stock, revoke]) {
  button.addEventListener("click", () => apply(button));
}
refresh().catch(() => { status.textContent = "无法读取设置，请重新加载扩展。"; });
