const $ = (id) => document.getElementById(id);
const form = document.querySelector("form");
const controls = document.querySelector("fieldset");
async function post(path, body = {}) {
  const response = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await response.json();
  if (!response.ok)
    throw Object.assign(Error(data.error || "Use the local server address."), {
      rejected: data.rejected,
      beforeSubmission: data.beforeSubmission,
    });
  return data;
}
const message = (text) => ($("status").textContent = text);
let live, quote, active;
const go = $("go");
const reset = $("reset");
const storage = "leap-last-run";
const hideQuote = () => {
  quote = null;
  go.textContent = "Check price";
};
form.oninput = hideQuote;
reset.onclick = () => {
  sessionStorage.removeItem(storage);
  location.reload();
};
function lock(value) {
  for (const field of form.querySelectorAll("input,textarea,select"))
    field.disabled = value;
}
async function track() {
  controls.disabled = true;
  try {
    for (let i = 0; i < 240; i++) {
      const result = await post(active.path, { token: active.token });
      active.path = "/status";
      sessionStorage.setItem(storage, JSON.stringify(active));
      const id = result.id ? " · " + result.id : "";
      if (result.status === "succeeded") {
        $("media").src = result.url;
        $("open").href = result.url;
        $("open").hidden = false;
        $("caption").textContent = live
          ? "Result · $" + result.cost
          : "Local sample · $0.00";
        $("media").alt = live ? "Generated image" : "Local sample illustration";
        message((live ? "Complete" : "Demo complete") + id);
        reset.hidden = false;
        reset.textContent = "Start over";
        go.hidden = true;
        sessionStorage.removeItem(storage);
        return;
      }
      if (["failed", "canceled"].includes(result.status)) {
        message("Run " + result.status + ". No charge." + id);
        sessionStorage.removeItem(storage);
        go.hidden = true;
        reset.hidden = false;
        return;
      }
      message(
        (result.status === "queued" ? "Queued" : "In progress") +
          id +
          " · You can reload this tab.",
      );
      await new Promise((resolve) => setTimeout(resolve, result.wait * 1000));
    }
    throw Error("Status checks paused. Resume to check this run.");
  } catch (error) {
    if (error.rejected) {
      message(error.message);
      sessionStorage.removeItem(storage);
      go.hidden = true;
      reset.hidden = false;
      reset.textContent = "Start over";
      return;
    }
    if (error.beforeSubmission) {
      active = null;
      sessionStorage.removeItem(storage);
      hideQuote();
      controls.disabled = false;
      lock(false);
      message(error.message + " No run started.");
      return;
    }
    message(
      error.message +
        " This run may have started. Check your Leap runs before you start another.",
    );
    go.textContent = "Resume this run";
    controls.disabled = false;
    reset.hidden = false;
  }
}
form.onsubmit = async (event) => {
  event.preventDefault();
  if (active) return track();
  controls.disabled = true;
  try {
    if (!quote) {
      message("Check in progress…");
      const prompt = $("prompt").value;
      const input = {
        prompt,
        ratio: $("ratio").value,
        seed: $("seed").valueAsNumber,
      };
      quote = await post("/quote", input);
      go.textContent = (live ? "Generate" : "Run demo") + " · $" + quote.cost;
      message(
        live
          ? "Review the price. This quote lasts five minutes."
          : "No credit needed. The demo always returns the same sample.",
      );
      controls.disabled = false;
      return;
    }
    active = { token: quote.token, path: "/start", live };
    sessionStorage.setItem(storage, JSON.stringify(active));
    lock(true);
    message("Request sent…");
    await track();
  } catch (error) {
    message(error.message);
    controls.disabled = false;
  }
};
try {
  live = (await post("/mode")).live;
  $("mode").textContent = live ? "Live" : "Local demo";
  $("notice").textContent = live
    ? "Leap receives your prompt for the quote. Generate uses paid credit."
    : "The demo uses local files. No API key or network call to Leap.";
  controls.disabled = false;
  const last = JSON.parse(sessionStorage.getItem(storage));
  if (last && last.live === live) {
    active = last;
    lock(true);
    if (active.path === "/status") await track();
    else {
      go.textContent = "Resume this run";
      reset.hidden = false;
      message("The request may have started. Resume with the same request ID.");
    }
  }
} catch {
  message("Check the local server and reload this page.");
}
