# Messenger Terminal

<p align="center">
  <img src="assets/messenger-terminal-logo.png" alt="Messenger Terminal logo" width="180">
</p>

Messenger Terminal is a Manifest V3 browser extension that transforms Facebook Messenger into a focused, terminal-inspired workspace without changing how messages are sent or received.

It includes two switchable themes:

- **CMD** — a compact black-and-white console with Windows-style conversation paths.
- **Codex** — a modern charcoal interface with warm accents and minimal message cards.

## Highlights

- Switch themes from the extension popup.
- Hide distracting navigation, information panels, profile photos, and extra composer controls.
- Display messages as compact terminal log entries.
- Preserve Messenger's native text input and Enter-to-send behavior.
- Press **Alt+Shift+T** to toggle an in-page simulated terminal showcase.
- Replace Messenger/Facebook branding inside the themed page with a clean terminal presentation.
- Store only the enabled state and selected theme locally.

## Install locally

### Microsoft Edge

1. Open `edge://extensions`.
2. Enable **Developer mode**.
3. Select **Load unpacked**.
4. Choose this project folder.
5. Open or reload `https://www.messenger.com/` or `https://www.facebook.com/messages/`.

### Google Chrome

1. Open `chrome://extensions`.
2. Enable **Developer mode**.
3. Select **Load unpacked**.
4. Choose this project folder.
5. Open or reload Messenger.

Use the toolbar popup to enable the extension and choose a theme.

## How it works

The extension injects a local stylesheet and content script on Messenger pages. The script identifies the active conversation, converts visible message content into a terminal-style presentation, and continuously handles Messenger's dynamic page updates.

No server, build step, or external dependency is required.

## Privacy

Messenger Terminal:

- does not collect, transmit, or sell personal data;
- does not make external network requests;
- does not store message contents; and
- saves only the extension's enabled state and selected theme through browser storage.

## Project structure

```text
manifest.json   Extension metadata and permissions
content.js      Messenger detection and UI transformation
terminal.css    CMD and Codex theme styles
popup.html      Theme-switching popup
popup.css       Popup styling
popup.js        Popup preference controls
```

## Status

Version **0.7.1** has been submitted to Microsoft Edge Add-ons and is currently under review.

Messenger changes its page structure regularly. Selector and accessibility-label handling is kept in `content.js` so compatibility fixes remain isolated.

## License

Released under the [MIT License](LICENSE).
