if (!globalThis.dummyFormFillerLoaded) {
  globalThis.dummyFormFillerLoaded = true;

const DUMMY_DATA = {
  firstName: ["Alex", "Taylor", "Jordan", "Morgan", "Casey"],
  lastName: ["Nguyen", "Smith", "Patel", "Garcia", "Brown"],
  company: ["Acme Labs", "Northstar Studio", "Brightlane Co."],
  cities: ["Seattle", "Austin", "Denver", "Chicago", "Boston"],
  states: ["CA", "NY", "TX", "WA", "FL"],
  countries: ["United States", "Canada", "Australia", "United Kingdom"],
  domains: ["example.com", "testmail.dev", "sample.org"],
  comments: [
    "This is sample text for testing form behavior.",
    "Please ignore this dummy submission.",
    "Generated data for QA testing only."
  ]
};

function pick(values) {
  return values[Math.floor(Math.random() * values.length)];
}

function randomDigits(length) {
  return Array.from({ length }, () => Math.floor(Math.random() * 10)).join("");
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pad(value) {
  return String(value).padStart(2, "0");
}

function todayOffset(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date;
}

function formatDate(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function fieldText(element) {
  const parts = [
    element.name,
    element.id,
    element.autocomplete,
    element.placeholder,
    element.getAttribute("aria-label"),
    element.getAttribute("data-testid"),
    element.getAttribute("data-test")
  ];

  if (element.labels) {
    for (const label of element.labels) {
      parts.push(label.textContent);
    }
  }

  const describedBy = element.getAttribute("aria-describedby");
  if (describedBy) {
    for (const id of describedBy.split(/\s+/)) {
      const node = document.getElementById(id);
      parts.push(node?.textContent);
    }
  }

  return parts.filter(Boolean).join(" ").toLowerCase();
}

function isVisible(element) {
  if (element.type === "hidden" || element.hidden || element.closest("[hidden]")) {
    return false;
  }

  const style = window.getComputedStyle(element);
  if (style.display === "none" || style.visibility === "hidden" || style.opacity === "0") {
    return false;
  }

  const rect = element.getBoundingClientRect();
  return rect.width > 0 && rect.height > 0;
}

function isEditable(element) {
  if (element.disabled || element.readOnly) {
    return false;
  }

  if (element.matches("input, textarea, select")) {
    return true;
  }

  return element.isContentEditable && element.getAttribute("role") !== "button";
}

function setNativeValue(element, value) {
  const tag = element.tagName.toLowerCase();
  const prototype = tag === "textarea"
    ? HTMLTextAreaElement.prototype
    : tag === "select"
      ? HTMLSelectElement.prototype
      : HTMLInputElement.prototype;
  const descriptor = Object.getOwnPropertyDescriptor(prototype, "value");

  descriptor?.set?.call(element, value);
  element.dispatchEvent(new Event("input", { bubbles: true }));
  element.dispatchEvent(new Event("change", { bubbles: true }));
}

function setChecked(element, checked) {
  const descriptor = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "checked");
  descriptor?.set?.call(element, checked);
  element.dispatchEvent(new Event("input", { bubbles: true }));
  element.dispatchEvent(new Event("change", { bubbles: true }));
}

function textValueFor(element) {
  const text = fieldText(element);
  const type = (element.type || "text").toLowerCase();
  const firstName = pick(DUMMY_DATA.firstName);
  const lastName = pick(DUMMY_DATA.lastName);

  if (type === "email" || /\be-?mail\b/.test(text)) {
    return `${firstName.toLowerCase()}.${lastName.toLowerCase()}${randomInt(10, 99)}@${pick(DUMMY_DATA.domains)}`;
  }

  if (type === "tel" || /\b(phone|mobile|cell|fax)\b/.test(text)) {
    return `555-${randomDigits(3)}-${randomDigits(4)}`;
  }

  if (type === "url" || /\b(url|website|linkedin|github|portfolio)\b/.test(text)) {
    return "https://example.com";
  }

  if (type === "password" || /\b(password|passcode)\b/.test(text)) {
    return "TestPass123!";
  }

  if (type === "search") {
    return "sample search";
  }

  if (/\b(first|given).?name\b/.test(text)) {
    return firstName;
  }

  if (/\b(last|family|surname).?name\b/.test(text)) {
    return lastName;
  }

  if (/\b(full.?name|contact.?name|your.?name|name)\b/.test(text)) {
    return `${firstName} ${lastName}`;
  }

  if (/\b(company|organization|business|employer)\b/.test(text)) {
    return pick(DUMMY_DATA.company);
  }

  if (/\b(address|street|line 1)\b/.test(text)) {
    return `${randomInt(100, 9999)} Market Street`;
  }

  if (/\b(city|town)\b/.test(text)) {
    return pick(DUMMY_DATA.cities);
  }

  if (/\b(state|province|region)\b/.test(text)) {
    return pick(DUMMY_DATA.states);
  }

  if (/\b(zip|postal|postcode)\b/.test(text)) {
    return randomDigits(5);
  }

  if (/\b(country|nation)\b/.test(text)) {
    return pick(DUMMY_DATA.countries);
  }

  if (/\b(card|cc|credit)\b/.test(text)) {
    return "4242424242424242";
  }

  if (/\b(cvc|cvv|security.?code)\b/.test(text)) {
    return randomDigits(3);
  }

  if (/\b(comment|message|description|notes|bio|about)\b/.test(text) || element.tagName.toLowerCase() === "textarea") {
    return pick(DUMMY_DATA.comments);
  }

  return "Sample value";
}

function numberValueFor(element) {
  const min = element.min === "" ? 1 : Number(element.min);
  const max = element.max === "" ? 100 : Number(element.max);
  const safeMin = Number.isFinite(min) ? min : 1;
  const safeMax = Number.isFinite(max) && max >= safeMin ? max : safeMin + 99;
  const step = element.step && element.step !== "any" ? Number(element.step) : 1;
  const value = randomInt(Math.ceil(safeMin), Math.floor(safeMax));

  if (Number.isFinite(step) && step > 0 && step < 1) {
    return value.toFixed(String(step).split(".")[1]?.length || 1);
  }

  return String(value);
}

function dateLikeValueFor(element) {
  const type = (element.type || "").toLowerCase();
  const date = todayOffset(randomInt(1, 45));

  if (type === "date") {
    return formatDate(date);
  }

  if (type === "datetime-local") {
    return `${formatDate(date)}T${pad(randomInt(9, 17))}:${pad(randomInt(0, 59))}`;
  }

  if (type === "month") {
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}`;
  }

  if (type === "week") {
    return `${date.getFullYear()}-W${pad(randomInt(1, 52))}`;
  }

  if (type === "time") {
    return `${pad(randomInt(9, 17))}:${pad(randomInt(0, 59))}`;
  }

  return "";
}

function selectValueFor(select) {
  const options = Array.from(select.options).filter((option) => {
    return !option.disabled && option.value !== "" && !/select|choose|pick/i.test(option.textContent || "");
  });

  if (options.length === 0) {
    return select.value;
  }

  return pick(options).value;
}

function fillInput(input, options) {
  const type = (input.type || "text").toLowerCase();

  if (!options.overwrite && input.value && !["checkbox", "radio"].includes(type)) {
    return false;
  }

  if (type === "checkbox") {
    setChecked(input, true);
    return true;
  }

  if (type === "radio") {
    const group = input.name
      ? Array.from(document.querySelectorAll(`input[type="radio"][name="${CSS.escape(input.name)}"]`))
      : [input];
    const uncheckedGroup = group.filter((radio) => !radio.disabled && (!options.visibleOnly || isVisible(radio)));
    const target = pick(uncheckedGroup.length ? uncheckedGroup : [input]);
    setChecked(target, true);
    return target === input;
  }

  if (["button", "submit", "reset", "file", "image", "hidden"].includes(type)) {
    return false;
  }

  if (["number", "range"].includes(type)) {
    setNativeValue(input, numberValueFor(input));
    return true;
  }

  if (["date", "datetime-local", "month", "week", "time"].includes(type)) {
    setNativeValue(input, dateLikeValueFor(input));
    return true;
  }

  if (type === "color") {
    setNativeValue(input, "#1f6feb");
    return true;
  }

  setNativeValue(input, textValueFor(input));
  return true;
}

function fillField(element, options) {
  if (!isEditable(element) || (options.visibleOnly && !isVisible(element))) {
    return false;
  }

  const tag = element.tagName.toLowerCase();

  if (tag === "select") {
    if (!options.overwrite && element.value) {
      return false;
    }
    setNativeValue(element, selectValueFor(element));
    return true;
  }

  if (tag === "textarea") {
    if (!options.overwrite && element.value) {
      return false;
    }
    setNativeValue(element, textValueFor(element));
    return true;
  }

  if (tag === "input") {
    return fillInput(element, options);
  }

  if (element.isContentEditable) {
    if (!options.overwrite && element.textContent.trim()) {
      return false;
    }
    element.textContent = pick(DUMMY_DATA.comments);
    element.dispatchEvent(new InputEvent("input", { bubbles: true, inputType: "insertText", data: element.textContent }));
    element.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  }

  return false;
}

function clearField(element, options) {
  if (!isEditable(element) || (options.visibleOnly && !isVisible(element))) {
    return false;
  }

  const tag = element.tagName.toLowerCase();
  const type = (element.type || "").toLowerCase();

  if (tag === "input" && ["checkbox", "radio"].includes(type)) {
    setChecked(element, false);
    return true;
  }

  if (tag === "input" && ["button", "submit", "reset", "file", "image", "hidden"].includes(type)) {
    return false;
  }

  if (element.matches("input, textarea, select")) {
    setNativeValue(element, "");
    return true;
  }

  if (element.isContentEditable) {
    element.textContent = "";
    element.dispatchEvent(new InputEvent("input", { bubbles: true, inputType: "deleteContentBackward" }));
    element.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  }

  return false;
}

function fields() {
  return Array.from(document.querySelectorAll("input, textarea, select, [contenteditable=''], [contenteditable='true']"));
}

function forEachFillable(callback) {
  const visitedRadioGroups = new Set();
  const allFields = fields();
  let count = 0;

  for (const field of allFields) {
    if (field.matches?.("input[type='radio']")) {
      const key = field.name || `unnamed:${allFields.indexOf(field)}`;
      if (visitedRadioGroups.has(key)) {
        continue;
      }
      visitedRadioGroups.add(key);
    }

    if (callback(field)) {
      count += 1;
    }
  }

  return count;
}

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  const options = {
    overwrite: Boolean(message.options?.overwrite),
    visibleOnly: message.options?.visibleOnly !== false
  };

  if (message.action === "fill") {
    const count = forEachFillable((field) => fillField(field, options));
    sendResponse({ count });
    return true;
  }

  if (message.action === "clear") {
    const count = forEachFillable((field) => clearField(field, options));
    sendResponse({ count });
    return true;
  }

  return false;
});
}
