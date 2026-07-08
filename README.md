# Dummy Form Filler

A Chrome Manifest V3 extension that fills forms with dummy values selected by field type, input attributes, labels, placeholders, and common field names.

## How It Works

The extension is split into a popup UI and a content script:

- When you click **Fill forms** or **Clear forms**, `popup.js` sends a message to the active browser tab with the selected options. If the content script is not already available on that tab, the popup injects `content.js` and retries the message.
- `content.js` listens for those messages, scans the page for `input`, `textarea`, `select`, and supported `contenteditable` elements, then fills or clears each editable field.
- Field values are chosen by combining the input type with nearby semantic clues such as `name`, `id`, `autocomplete`, `placeholder`, labels, ARIA labels, and common test attributes.
- Values are written through native DOM setters and followed by `input` and `change` events so frameworks such as React, Vue, Angular, and normal browser event handlers can detect the changes.
- Radio groups are handled as a single fillable target, checkboxes are checked during fill, select fields choose a non-placeholder option, and hidden or invisible fields are skipped when **Visible fields only** is enabled.

## Features

- Fills text, email, phone, URL, password, number, range, date, time, month, week, color, textarea, select, radio, checkbox, and contenteditable fields.
- Infers common semantic fields such as name, address, city, state, postal code, country, company, credit card, CVV, comment, and message.
- Dispatches `input` and `change` events so React, Vue, Angular, and vanilla form handlers can react to the inserted values.
- Popup options let you skip existing values or include hidden fields.
- Includes a clear button for quick reset during testing.

## Load in Chrome

1. Open `chrome://extensions`.
2. Enable **Developer mode**.
3. Click **Load unpacked**.
4. Select this folder: `D:\dummy-form`.
5. Open a normal web page with a form, click the extension icon, and choose **Fill forms**.

Chrome blocks extensions on internal pages such as `chrome://extensions`, the Chrome Web Store, and some browser-owned pages.

For a quick local check, open `test-form.html` in Chrome after loading the extension.
