// ui.js: draws the page, reads what is typed, calls logic.js, shows messages, saves to localStorage.
// It does no rule checks: logic.js decides. Hints like "Can still take Rs 800" are only for reading.
(function () {
  "use strict";

  const KEY = "miniKhata";
  const OPTIONS = { strict: true };  // R10: the app always checks name and phone format
  let khata = createKhata(undefined, OPTIONS);
  let saveOn = true;       // E9: turned off when the saved data is broken, so old data is not overwritten
  let noticeKind = "";     // "broken" or "blocked" while a storage warning is showing
  let open = null;         // the one open panel: { phone, kind: "udhaar" | "payment" | "limit" | "delete" }
  let panelValue = "";     // what is typed in the open panel (kept after a refusal, R6)
  let panelError = "";     // red message inside the open panel (R6)
  let flashPhone = null;   // a new customer's card is highlighted once
  let toastTimer = null;

  const $ = id => document.getElementById(id);
  const el = {
    notice: $("notice"), toast: $("toast"), count: $("count"), list: $("customers"), listHead: $("h-list"),
    customerForm: $("customerForm"), name: $("cName"), phone: $("cPhone"), limit: $("cLimit"), addError: $("addError")
  };

  // ---------- small helpers ----------
  function make(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;   // textContent only, never innerHTML (E11)
    return n;
  }

  function today() { // the date for each udhaar and payment, "YYYY-MM-DD" (filled in here, not checked by logic.js)
    const d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }

  // R10, E27: an 11-digit mobile number is shown as 0300-1234567. Old phones (E29) are shown as saved.
  function showPhone(p) { return /^03\d{9}$/.test(p) ? p.slice(0, 4) + "-" + p.slice(4) : p; }

  function findCard(phone) {
    return Array.from(el.list.querySelectorAll(".cust")).find(li => li.dataset.phone === phone) || null;
  }

  function customerOf(phone) {
    return khata.getData().customers.find(c => c.phone === phone) || null;
  }

  // ---------- messages (R6, E12) ----------
  function hideToast() { clearTimeout(toastTimer); el.toast.hidden = true; el.toast.textContent = ""; }

  function showToast(text) {
    hideToast();
    el.toast.textContent = text;
    el.toast.hidden = false;
    toastTimer = setTimeout(hideToast, 4000);
  }

  function showAddError(text) { el.addError.textContent = text; el.addError.hidden = false; }
  function hideAddError() { el.addError.hidden = true; el.addError.textContent = ""; }

  function clearMessages() { hideToast(); hideAddError(); panelError = ""; }   // E12

  function showNotice(kind, text) { noticeKind = kind; el.notice.textContent = "⚠ " + text; el.notice.hidden = false; }
  function hideNotice() { noticeKind = ""; el.notice.hidden = true; el.notice.textContent = ""; }

  const BROKEN_TEXT = "The saved data could not be read, so the page started empty. New entries will NOT be saved, so your old records are not wiped.";
  const BLOCKED_TEXT = "Your browser is blocking saving. What you enter will be lost when you refresh the page.";

  // ---------- load and save (R7, E9, E10) ----------
  function looksValid(data) { // checks the shape of the saved data only, not the rules
    const isObj = v => v !== null && typeof v === "object" && !Array.isArray(v);
    const isRs = v => Number.isSafeInteger(v) && v > 0;
    if (!isObj(data) || !Array.isArray(data.customers) || !Array.isArray(data.transactions)) return false;
    const phones = new Set();
    for (const c of data.customers) {
      if (!isObj(c) || typeof c.name !== "string" || typeof c.phone !== "string" || !isRs(c.limit)) return false;
      phones.add(c.phone);
    }
    for (const t of data.transactions) {
      if (!isObj(t) || !phones.has(t.phone) || (t.type !== "udhaar" && t.type !== "payment") || !isRs(t.amount) || typeof t.date !== "string") return false;
    }
    return true;
  }

  function load() {
    let raw;
    try { raw = localStorage.getItem(KEY); }
    catch (e) { showNotice("blocked", BLOCKED_TEXT); return; }            // E10
    if (raw === null) return;                                              // nothing saved yet: start empty, no warning
    try {
      const data = JSON.parse(raw);
      if (!looksValid(data)) throw new Error("bad shape");
      khata = createKhata(data, OPTIONS);
    } catch (e) {                                                          // E9
      khata = createKhata(undefined, OPTIONS);
      saveOn = false;
      showNotice("broken", BROKEN_TEXT);
    }
  }

  function save() {
    if (!saveOn) return;                                                   // E9: never write over broken data
    try {
      localStorage.setItem(KEY, JSON.stringify(khata.getData()));
      if (noticeKind === "blocked") hideNotice();
    } catch (e) { showNotice("blocked", BLOCKED_TEXT); }                   // E10
  }

  // ---------- drawing the customer cards (R8 layout, E5, E11) ----------
  const ACTIONS = [
    { kind: "udhaar",  text: "+ Udhaar",     cls: "btn-owe",       label: n => "Give udhaar to " + n },
    { kind: "payment", text: "− Payment", cls: "btn-green",   label: n => "Receive payment from " + n },
    { kind: "limit",   text: "Change limit", cls: "btn-plain",     label: n => "Change limit for " + n },
    { kind: "delete",  text: "Delete",       cls: "btn-quiet-red", label: n => "Delete " + n }
  ];

  function renderActions(c) {
    const box = make("div", "actions");
    ACTIONS.forEach(a => {
      const b = make("button", "btn " + a.cls + " act-" + a.kind, a.text);
      b.type = "button";
      b.setAttribute("aria-label", a.label(c.name));
      b.addEventListener("click", () => openPanel(c.phone, a.kind));
      box.append(b);
    });
    return box;
  }

  // The small panel inside a card: amount or limit field, hint, Save and Cancel (or the delete question, E17)
  function renderPanel(c, balance) {
    const kind = open.kind;
    const box = make("div", "panel panel-" + kind);
    box.addEventListener("keydown", e => { if (e.key === "Escape") { e.preventDefault(); closePanel(); } });

    const saveText = { udhaar: "Save udhaar", payment: "Save payment", limit: "Save limit", delete: "Yes, delete" }[kind];

    if (kind === "delete") {
      box.append(make("p", "panel-title", "Delete " + c.name + "? This cannot be undone."));
    } else {
      const title = { udhaar: "Udhaar for ", payment: "Payment from ", limit: "New limit for " }[kind] + c.name;
      box.append(make("p", "panel-title", title));
      const label = make("label", "", kind === "limit" ? "New limit (Rs)" : "Amount (Rs)");
      label.htmlFor = "panel-input";
      const input = make("input");
      input.id = "panel-input"; input.type = "text"; input.inputMode = "numeric"; input.autocomplete = "off";
      input.value = panelValue;
      input.addEventListener("input", () => { panelValue = input.value; });
      input.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); savePanel(); } });
      let hint;
      if (kind === "udhaar") hint = "Can still take " + rupees(Math.max(0, c.limit - balance)) + " (limit " + rupees(c.limit) + ").";
      if (kind === "payment") hint = balance > 0 ? "Owes " + rupees(balance) + "." : "Owes nothing right now.";
      if (kind === "limit") hint = balance > 0 ? "Owes " + rupees(balance) + ", so the limit cannot be less than that." : "Owes nothing, so any limit above Rs 0 is fine.";
      box.append(label, input, make("p", "panel-hint", hint));
    }

    if (panelError) {
      const err = make("div", "inline-error", panelError);
      err.setAttribute("role", "alert");
      box.append(err);
    }

    const btns = make("div", "panel-btns");
    const yes = make("button", "btn panel-save " + (kind === "delete" ? "btn-danger" : kind === "udhaar" ? "btn-owe" : "btn-green"), saveText);
    const no = make("button", "btn btn-plain panel-cancel", "Cancel");
    yes.type = "button"; no.type = "button";
    yes.addEventListener("click", savePanel);
    no.addEventListener("click", closePanel);                               // E17: Cancel changes nothing
    btns.append(yes, no);
    box.append(btns);
    return box;
  }

  function renderCard(c) {
    const balance = khata.getBalance(c.phone);
    const used = Math.min(100, Math.round((balance / c.limit) * 100));
    const li = make("li", "cust" + (balance === 0 ? " clear" : "") + (balance >= c.limit ? " full" : used >= 80 ? " high" : ""));
    li.dataset.phone = c.phone;
    if (flashPhone === c.phone) li.classList.add("flash");

    const bal = make("div", "bal");
    bal.append(make("span", "bal-label", "Balance"), make("span", "bal-amount", rupees(balance)));

    const meter = make("div", "meter");
    meter.setAttribute("role", "img");
    meter.setAttribute("aria-label", used + " percent of the limit used");
    const fill = make("span"); fill.style.width = used + "%";
    meter.append(fill);

    const line = make("div", "limit-line");
    line.append(make("span", "", "Limit " + rupees(c.limit) + " · " + rupees(Math.max(0, c.limit - balance)) + " left"));
    if (balance === 0) line.append(make("span", "tag clear", "Clear"));
    else if (balance >= c.limit) line.append(make("span", "tag full", "Limit reached"));

    li.append(make("div", "name", c.name), make("div", "phone", showPhone(c.phone)), bal, meter, line);
    li.append(open && open.phone === c.phone ? renderPanel(c, balance) : renderActions(c));
    return li;
  }

  function render() {
    const customers = khata.getData().customers;
    el.list.textContent = "";
    el.count.textContent = customers.length === 0 ? "" : customers.length + (customers.length === 1 ? " customer" : " customers");
    if (customers.length === 0) {                                          // E5
      const li = make("li", "empty");
      li.append(make("strong", "", "No customers yet"), document.createTextNode("Add your first customer using the form above."));
      el.list.append(li);
    } else {
      customers.forEach(c => el.list.append(renderCard(c)));
    }
    flashPhone = null;
  }

  // ---------- focus ----------
  function focusPanel() {
    const input = el.list.querySelector(".panel input");
    if (input) { input.focus(); input.select(); return; }
    const cancel = el.list.querySelector(".panel .panel-cancel");      // delete question: Cancel is the safe default
    if (cancel) cancel.focus();
  }

  function focusAction(phone, kind) {
    const card = findCard(phone);
    const b = card && card.querySelector(".act-" + kind);
    if (b) b.focus();
  }

  // ---------- panels (R2, R4, R5, R8, R9) ----------
  function openPanel(phone, kind) {
    clearMessages();                                                       // E12
    const c = customerOf(phone);
    if (!c) return;
    open = { phone, kind };
    panelValue = kind === "limit" ? String(c.limit) : "";
    render();
    focusPanel();
  }

  function closePanel() {
    const was = open;
    open = null; panelValue = ""; panelError = "";
    render();
    if (was) focusAction(was.phone, was.kind);
  }

  function savePanel() {
    if (!open) return;
    const { phone, kind } = open;
    const input = el.list.querySelector(".panel input");
    const value = input ? input.value : "";
    clearMessages();                                                       // E12
    const c = customerOf(phone);
    let r;
    if (kind === "udhaar") r = khata.addUdhaar(phone, value, today());
    else if (kind === "payment") r = khata.addPayment(phone, value, today());
    else if (kind === "limit") r = khata.changeLimit(phone, value);
    else r = khata.deleteCustomer(phone);

    if (!r.ok) {                                                           // R6: show it inside the card, save nothing, keep what was typed
      panelError = r.error; panelValue = value;
      render(); focusPanel();
      return;
    }

    save();
    open = null; panelValue = ""; panelError = "";
    render();

    const name = c ? c.name : "Customer";
    if (kind === "delete") {
      showToast(name + " was deleted.");
      el.listHead.focus();
      return;
    }
    const balance = khata.getBalance(phone);
    if (kind === "limit") {
      showToast(name + "'s limit is now " + rupees(customerOf(phone).limit) + ".");
    } else {
      const t = khata.getData().transactions.slice(-1)[0];
      showToast((kind === "udhaar" ? "Udhaar of " + rupees(t.amount) + " added for " : "Payment of " + rupees(t.amount) + " received from ") +
        name + ". Balance: " + rupees(balance) + ".");
    }
    focusAction(phone, kind);
  }

  // ---------- add customer (R1, R6, E1, E2, E13) ----------
  el.customerForm.addEventListener("submit", function (e) {
    e.preventDefault();
    clearMessages();                                                       // E12
    if (open) { open = null; panelValue = ""; render(); }
    const r = khata.addCustomer({ name: el.name.value, phone: el.phone.value, limit: el.limit.value });
    if (!r.ok) { showAddError(r.error); return; }                          // R6: show the message, save nothing, keep what was typed
    save();
    const added = khata.getData().customers.slice(-1)[0];
    el.customerForm.reset();                                               // E13
    flashPhone = added.phone;
    render();
    showToast(added.name + " was added with a limit of " + rupees(added.limit) + ".");
    el.name.focus({ preventScroll: true });
    const card = findCard(added.phone);
    if (card && card.scrollIntoView) card.scrollIntoView({ block: "nearest" });
  });

  // ---------- start ----------
  load();
  render();
})();
