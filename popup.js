const fillButton = document.querySelector("#fillButton");
const clearButton = document.querySelector("#clearButton");
const overwrite = document.querySelector("#overwrite");
const visibleOnly = document.querySelector("#visibleOnly");
const statusText = document.querySelector("#status");

async function sendToActiveTab(action) {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

  if (!tab?.id) {
    throw new Error("No active tab found.");
  }

  const message = {
    action,
    options: {
      overwrite: overwrite.checked,
      visibleOnly: visibleOnly.checked
    }
  };

  try {
    return await chrome.tabs.sendMessage(tab.id, message);
  } catch (error) {
    await chrome.scripting.executeScript({
      target: { tabId: tab.id, allFrames: true },
      files: ["content.js"]
    });

    return chrome.tabs.sendMessage(tab.id, message);
  }
}

function setBusy(isBusy) {
  fillButton.disabled = isBusy;
  clearButton.disabled = isBusy;
}

async function run(action) {
  setBusy(true);
  statusText.textContent = action === "fill" ? "Filling forms..." : "Clearing forms...";

  try {
    const result = await sendToActiveTab(action);
    if (!result) {
      statusText.textContent = "No response from this page. Reload the page and try again.";
      return;
    }

    const label = action === "fill" ? "filled" : "cleared";
    statusText.textContent = `${result.count} field${result.count === 1 ? "" : "s"} ${label}.`;
  } catch (error) {
    statusText.textContent = "Cannot access this page. Try a regular web page, then reload it.";
  } finally {
    setBusy(false);
  }
}

fillButton.addEventListener("click", () => run("fill"));
clearButton.addEventListener("click", () => run("clear"));
