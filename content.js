(() => {
  const ROOT_CLASS = "msgterm-enabled";
  const MARKED = "data-msgterm";
  let observer;
  let decoyTimer;
  let decoyActive = false;

  const decoyOutput = [
    "Verifying system image integrity... OK",
    "Enumerating Win32 services...",
    "Loading kernel symbols from cache...",
    "Scanning C:\\Windows\\System32\\drivers",
    "Checking NTFS journal sequence... clean",
    "Resolving local security policy...",
    "Testing TCP/IP stack... reply received",
    "Indexing component store metadata...",
    "Validating registry hive checksums... OK",
    "Querying WMI performance counters...",
    "Synchronizing system clock... complete",
    "Refreshing environment variables...",
    "Checking memory diagnostics state... passed",
    "Reading event log channel System...",
    "Validating Windows package catalog... OK"
  ];

  function randomHex(length) {
    return Array.from({ length }, () => Math.floor(Math.random() * 16).toString(16)).join("").toUpperCase();
  }

  function toggleDecoy(force) {
    const next = typeof force === "boolean" ? force : !decoyActive;
    if (next === decoyActive) return;
    decoyActive = next;

    let screen = document.querySelector("#msgterm-decoy");
    if (next) {
      if (!screen) {
        screen = document.createElement("div");
        screen.id = "msgterm-decoy";
        screen.setAttribute("aria-label", "Windows command prompt showcase");
        const output = document.createElement("pre");
        output.append(document.createTextNode(""));
        screen.append(output);
        document.body.append(screen);
      }

      screen.hidden = false;
      document.documentElement.classList.add("msgterm-decoy-active");
      const textNode = screen.querySelector("pre").firstChild;
      const lines = [
        "Microsoft Windows [Version 10.0.22631.4317]",
        "(c) Microsoft Corporation. All rights reserved.",
        "",
        "C:\\Windows\\System32>system-check /continuous"
      ];
      textNode.data = lines.join("\n");
      clearInterval(decoyTimer);
      decoyTimer = setInterval(() => {
        const stamp = new Date().toLocaleTimeString("en-US", { hour12: false });
        const message = decoyOutput[Math.floor(Math.random() * decoyOutput.length)];
        lines.push(`[${stamp}] ${message}  0x${randomHex(8)}`);
        if (lines.length > 80) lines.splice(4, lines.length - 80);
        textNode.data = `${lines.join("\n")}\n\nC:\\Windows\\System32>_`;
        screen.scrollTop = screen.scrollHeight;
      }, 240);
    } else {
      clearInterval(decoyTimer);
      if (screen) screen.hidden = true;
      document.documentElement.classList.remove("msgterm-decoy-active");
    }
  }

  document.addEventListener("keydown", (event) => {
    if (event.altKey && event.shiftKey && event.code === "KeyT") {
      event.preventDefault();
      event.stopImmediatePropagation();
      toggleDecoy();
    } else if (decoyActive && event.key === "Escape") {
      event.preventDefault();
      event.stopImmediatePropagation();
      toggleDecoy(false);
    }
  }, true);

  function applyTheme(theme) {
    document.documentElement.classList.toggle("msgterm-codex", theme === "codex");
    document.documentElement.classList.toggle("msgterm-cmd", theme !== "codex");
  }

  function normalize(value) {
    return (value || "").trim().toLowerCase();
  }

  function mark(element, value) {
    if (element && !element.hasAttribute(MARKED)) {
      element.setAttribute(MARKED, value);
    }
  }

  function commonAncestor(a, b) {
    if (!a || !b) return null;
    const parents = new Set();
    for (let node = a; node; node = node.parentElement) parents.add(node);
    for (let node = b; node; node = node.parentElement) {
      if (parents.has(node)) return node;
    }
    return null;
  }

  function findLargePanel(element) {
    for (let node = element; node && node !== document.body; node = node.parentElement) {
      const rect = node.getBoundingClientRect();
      if (rect.width >= 260 && rect.width <= 520 && rect.height > 500) return node;
    }
    return null;
  }

  function findChatHeader(panel, messageLog) {
    if (!panel || !messageLog) return null;
    const logRect = messageLog.getBoundingClientRect();
    const candidates = [...panel.querySelectorAll("div")].filter((element) => {
      const rect = element.getBoundingClientRect();
      return rect.y < logRect.y && rect.height >= 40 && rect.height <= 100 && rect.width >= logRect.width * 0.75;
    });
    return candidates.sort((a, b) => b.getBoundingClientRect().y - a.getBoundingClientRect().y)[0] || null;
  }

  function findHeaderFromControls() {
    const existing = document.querySelector('[data-msgterm="chat-header"]');
    if (existing?.isConnected) return existing;
    const control = document.querySelector('[aria-label="Start a voice call"], [aria-label="Start an audio call"], [aria-label="Start a video call"]');
    for (let node = control; node && node !== document.body; node = node.parentElement) {
      const rect = node.getBoundingClientRect();
      if (rect.width >= 300 && rect.height >= 36 && rect.height <= 100) return node;
    }
    return null;
  }

  function findComposer() {
    const candidates = [
      ...document.querySelectorAll('[contenteditable="true"][role="textbox"]'),
      ...document.querySelectorAll('textarea[placeholder], input[placeholder]')
    ];

    return candidates.find((element) => {
      const label = normalize(element.getAttribute("aria-label"));
      const placeholder = normalize(element.getAttribute("placeholder"));
      return /message|chat|reply/.test(`${label} ${placeholder}`);
    }) || candidates.at(-1);
  }

  function annotatePage() {
    document.documentElement.classList.add(ROOT_CLASS);
    if (document.title !== "CMD Chat") document.title = "CMD Chat";
    document.querySelectorAll('link[rel~="icon"], link[rel="shortcut icon"]').forEach((icon) => {
      if (icon.id !== "msgterm-favicon") icon.remove();
    });
    let favicon = document.querySelector("#msgterm-favicon");
    if (!favicon) {
      favicon = document.createElement("link");
      favicon.id = "msgterm-favicon";
      favicon.rel = "icon";
      favicon.href = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="6" fill="black"/><path d="M14 18l14 14-14 14" fill="none" stroke="white" stroke-width="6"/><path d="M32 46h18" stroke="white" stroke-width="6"/></svg>';
      document.head.append(favicon);
    }

    const inboxSwitcher = document.querySelector('[role="navigation"][aria-label="Inbox switcher"]');
    const threadList = document.querySelector('[role="navigation"][aria-label="Thread list"]');
    const main = document.querySelector('main, [role="main"]');
    const composer = findComposer();
    const composerRegion = document.querySelector('[role="region"][aria-label="Thread composer"]');
    const messageLog = document.querySelector('[role="log"][aria-label^="Messages in conversation"]');
    document.querySelectorAll('[role="banner"]').forEach((banner) => mark(banner, "site-chrome"));

    mark(inboxSwitcher, "rail");
    mark(threadList, "sidebar");
    mark(main, "conversation");
    mark(composer, "composer");
    mark(composerRegion, "prompt-row");
    mark(messageLog, "messages");
    const chatPanel = commonAncestor(messageLog, composerRegion);
    mark(chatPanel, "chat-panel");

    document.querySelectorAll('[data-msgterm-compose-path="true"]').forEach((element) => {
      element.removeAttribute("data-msgterm-compose-path");
    });
    if (composer && composerRegion) {
      for (let node = composer; node && node !== composerRegion; node = node.parentElement) {
        node.setAttribute("data-msgterm-compose-path", "true");
      }
    }

    const chatHeader = findHeaderFromControls();
    document.querySelectorAll('[data-msgterm="chat-header"]').forEach((element) => {
      if (element !== chatHeader) {
        element.removeAttribute(MARKED);
        delete element.dataset.msgtermTitle;
      }
    });
    mark(chatHeader, "chat-header");
    if (chatHeader && messageLog) {
      const conversationName = (messageLog.getAttribute("aria-label") || "")
        .replace(/^Messages in conversation with\s*/i, "")
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9_-]+/g, "_");
      chatHeader.dataset.msgtermTitle = `PS C:\\Chat\\${conversationName || "session"}>`;
      chatHeader.dataset.msgtermCodexTitle = conversationName || "conversation";
    }

    if (composer && !composerRegion) {
      const form = composer.closest('form, [role="group"]') || composer.parentElement;
      mark(form, "prompt-row");
    }

    document.querySelectorAll('[role="grid"][aria-label="Chats"] > div > [role="row"], [role="grid"][aria-label="Chats"] [role="row"]').forEach((row) => {
      mark(row, "thread");
    });

    if (messageLog) {
      messageLog.querySelectorAll("img").forEach((image) => mark(image, "user-picture"));
      messageLog.querySelectorAll('[aria-label^="At "]').forEach((message) => {
        const label = message.getAttribute("aria-label") || "";
        const match = label.match(/^At ([^,]+), ([^:]+)(?::|$)/);
        if (!match) return;
        message.setAttribute(MARKED, "message");
        const mine = match[2] === "You";
        message.dataset.msgtermDirection = mine ? "outgoing" : "incoming";
        const senderFolder = mine
          ? "C:\\Users\\You>"
          : `C:\\Windows\\Users\\${match[2].trim().replace(/[^a-z0-9_-]+/gi, "_")}>`;
        message.dataset.msgtermPrefix = `[${match[1]}] ${senderFolder}`;
        const body = label.slice(match[0].length).trim();
        message.dataset.msgtermBody = body || "[non-text message]";
      });
    }

    const infoButton = document.querySelector('[aria-label="Chat Info"]');
    mark(findLargePanel(infoButton), "details");

    document.querySelectorAll("img").forEach((image) => {
      const rect = image.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0 && rect.width <= 96 && rect.height <= 96) {
        mark(image, "user-picture");
      }
    });

    document.querySelectorAll('[aria-label], [role="button"]').forEach((element) => {
      const label = normalize(element.getAttribute("aria-label"));
      if (/send/.test(label)) mark(element, "send");
      if (/search/.test(label)) mark(element, "search");
      if (/new message|compose/.test(label)) mark(element, "new-chat");
    });
  }

  function setEnabled(enabled) {
    document.documentElement.classList.toggle(ROOT_CLASS, enabled);
    if (!enabled) {
      observer?.disconnect();
      return;
    }

    annotatePage();
    observer?.disconnect();
    let scheduled = false;
    observer = new MutationObserver(() => {
      if (scheduled) return;
      scheduled = true;
      requestAnimationFrame(() => {
        scheduled = false;
        annotatePage();
      });
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }

  chrome.storage.sync.get({ enabled: true, theme: "codex" }, ({ enabled, theme }) => {
    applyTheme(theme);
    setEnabled(enabled);
  });

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === "sync" && changes.enabled) {
      setEnabled(changes.enabled.newValue);
    }
    if (area === "sync" && changes.theme) {
      applyTheme(changes.theme.newValue);
    }
  });
})();
