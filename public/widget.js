/*
 * MetaMate website chatbot loader.
 *
 * Paste before </body> on any website:
 *   <script src="https://<metamate-host>/widget.js" data-id="<product embed id>" async></script>
 *
 * Optional attributes:
 *   data-position="right" | "left"   corner for the bubble (default right)
 *   data-offset="20"                 distance from the screen edges in px (default 20)
 *
 * Adds a chat bubble in the bottom corner. The chat itself runs in an
 * iframe served by MetaMate, so it is isolated from the host page.
 * "Book a demo" opens inside the chat; a live video demo grows the widget
 * into a full-screen popup and shrinks it back when the call ends.
 *
 * Your own buttons can open the demo options with:
 *   window.MetaMateWidget.openDemo()
 */
(function () {
  "use strict";

  var script = document.currentScript;
  if (!script) return;

  if (window.MetaMateWidget) return; // Already loaded on this page.

  var productId = script.getAttribute("data-id");
  if (!productId) {
    console.warn("[MetaMate] widget.js: missing data-id attribute.");
    return;
  }

  var side = script.getAttribute("data-position") === "left" ? "left" : "right";
  var offset = parseInt(script.getAttribute("data-offset") || "20", 10);
  if (!(offset >= 0 && offset <= 200)) offset = 20;
  var bubbleSize = 52;
  var panelBottom = offset + bubbleSize + 12;

  var origin = new URL(script.src, window.location.href).origin;
  var chatUrl = origin + "/widget?id=" + encodeURIComponent(productId);

  var host = document.createElement("div");
  host.id = "metamate-widget-root";
  var root = host.attachShadow ? host.attachShadow({ mode: "open" }) : host;

  root.innerHTML =
    "<style>" +
    ":host{all:initial}" +
    ".mm-bubble{position:fixed;" + side + ":" + offset + "px;bottom:" + offset + "px;z-index:2147483000;" +
    "width:" + bubbleSize + "px;height:" + bubbleSize + "px;" +
    "border:0;border-radius:50%;cursor:pointer;background:#c8f58d;color:#142018;" +
    "box-shadow:0 10px 30px rgba(0,0,0,.25);display:flex;align-items:center;justify-content:center;" +
    "transition:transform .2s ease}" +
    ".mm-bubble:hover{transform:scale(1.06)}" +
    ".mm-bubble:focus-visible{outline:3px solid #142018;outline-offset:3px}" +
    ".mm-bubble svg{width:24px;height:24px}" +
    ".mm-panel{position:fixed;" + side + ":" + offset + "px;bottom:" + panelBottom + "px;z-index:2147483000;" +
    "width:360px;height:540px;max-width:calc(100vw - " + offset * 2 + "px);" +
    "max-height:calc(100vh - " + (panelBottom + 16) + "px);border:0;border-radius:16px;overflow:hidden;background:#0c100e;" +
    "box-shadow:0 18px 50px rgba(0,0,0,.35);display:none}" +
    ".mm-panel.mm-open{display:block}" +
    ".mm-panel iframe{width:100%;height:100%;border:0;display:block}" +
    "@media (max-width:480px){.mm-panel{left:0;right:0;bottom:0;width:100vw;max-width:100vw;height:100%;max-height:100%;border-radius:0}" +
    ".mm-open~.mm-bubble{display:none}}" +
    // Live call: centred popup over the page (full screen on small screens).
    ".mm-backdrop{position:fixed;inset:0;z-index:2147482999;background:rgba(0,0,0,.6);display:none}" +
    ".mm-expanded~.mm-backdrop{display:block}" +
    ".mm-panel.mm-expanded{display:block;inset:24px;margin:auto;width:auto;height:auto;" +
    "max-width:1280px;max-height:840px;border-radius:18px;box-shadow:0 30px 80px rgba(0,0,0,.5)}" +
    ".mm-expanded~.mm-bubble{display:none}" +
    "@media (max-width:760px),(max-height:520px){.mm-panel.mm-expanded{inset:0;max-width:none;max-height:none;border-radius:0}}" +
    "</style>" +
    '<div class="mm-panel" role="dialog" aria-label="Chat with MetaMate"></div>' +
    '<div class="mm-backdrop" aria-hidden="true"></div>' +
    '<button class="mm-bubble" type="button" aria-label="Open chat" aria-expanded="false">' +
    '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' +
    '<path d="M4 4h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H8l-4 4V6a2 2 0 0 1 2-2z"/></svg>' +
    "</button>";

  var panel = root.querySelector(".mm-panel");
  var bubble = root.querySelector(".mm-bubble");
  var iframe = null;

  var chatIcon = bubble.innerHTML;
  var closeIcon =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" ' +
    'stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';

  function open(withDemo) {
    if (!iframe) {
      // Load the chat lazily on first open.
      iframe = document.createElement("iframe");
      iframe.src = chatUrl + (withDemo ? "&demo=1" : "");
      iframe.title = "MetaMate chat";
      // Microphone/camera for the live video demo; display-capture for future screen share.
      iframe.allow = "microphone; camera; autoplay; clipboard-write; display-capture";
      panel.appendChild(iframe);
    } else if (withDemo) {
      iframe.contentWindow.postMessage({ type: "metamate:book-demo" }, origin);
    }
    panel.classList.add("mm-open");
    bubble.setAttribute("aria-expanded", "true");
    bubble.setAttribute("aria-label", "Close chat");
    bubble.innerHTML = closeIcon;
  }

  var savedOverflow = null;

  function expand() {
    open();
    panel.classList.add("mm-expanded");
    panel.setAttribute("aria-modal", "true");
    panel.setAttribute("aria-label", "MetaMate live demo");
    if (savedOverflow === null) {
      savedOverflow = document.documentElement.style.overflow;
      document.documentElement.style.overflow = "hidden"; // no page scroll behind the call
    }
  }

  function collapse() {
    panel.classList.remove("mm-expanded");
    panel.removeAttribute("aria-modal");
    panel.setAttribute("aria-label", "Chat with MetaMate");
    if (savedOverflow !== null) {
      document.documentElement.style.overflow = savedOverflow;
      savedOverflow = null;
    }
  }

  function close() {
    collapse();
    panel.classList.remove("mm-open");
    bubble.setAttribute("aria-expanded", "false");
    bubble.setAttribute("aria-label", "Open chat");
    bubble.innerHTML = chatIcon;
  }

  function onMessage(event) {
    if (event.origin !== origin || !event.data) return;
    if (event.data.type === "metamate:close") close();
    else if (event.data.type === "metamate:expand") expand();
    else if (event.data.type === "metamate:collapse") collapse();
  }

  bubble.addEventListener("click", function () {
    if (panel.classList.contains("mm-open")) close();
    else open(false);
  });

  window.addEventListener("message", onMessage);
  document.body.appendChild(host);

  window.MetaMateWidget = {
    open: function () {
      open(false);
    },
    /** Open the chat with the "Demo now / Schedule for later" options showing. */
    openDemo: function () {
      open(true);
    },
    close: close,
    destroy: function () {
      collapse();
      window.removeEventListener("message", onMessage);
      host.remove();
      delete window.MetaMateWidget;
    },
  };
})();
