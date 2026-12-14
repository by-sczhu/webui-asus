// Status panels navigate independently of the main administration page.
if (window !== window.top && location.origin === "https://10.0.0.252:8443") {
  chrome.runtime.sendMessage({ type: "frameReady" });
}
