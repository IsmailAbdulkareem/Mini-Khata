// logic.js: the rules only (R1 to R6, R8, R9). Does not touch the page or localStorage.

// E1: remove spaces at the start and end. Anything that is not text becomes "".
function clean(text) {
  return typeof text === "string" ? text.trim() : "";
}

// R1, R2, E2, E3: turn 1500 or "1500" into the number 1500.
// Returns null for 0, negatives, decimals, "abc", empty, or anything else.
function toWholeRupees(value) {
  if (typeof value === "number") {
    return Number.isSafeInteger(value) && value > 0 ? value : null;
  }
  if (typeof value === "string" && /^\d+$/.test(value.trim())) {
    const n = Number(value.trim());
    return Number.isSafeInteger(n) && n > 0 ? n : null;
  }
  return null;
}

// Money in messages, written like the page shows it: rupees(4200) gives "Rs 4,200".
function rupees(n) {
  return "Rs " + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

// R3: createKhata returns the functions. savedData is optional.
function createKhata(savedData) {
  // Copy the saved lists so changing them outside does not change the khata.
  const customers = savedData && savedData.customers ? savedData.customers.map(c => ({ ...c })) : [];
  const transactions = savedData && savedData.transactions ? savedData.transactions.map(t => ({ ...t })) : [];

  function findCustomer(phone) {
    return customers.find(c => c.phone === phone);
  }

  // R3: balance = all udhaar minus all payments, for that phone only.
  function getBalance(phone) {
    const p = clean(phone);
    let balance = 0;
    for (const t of transactions) {
      if (t.phone !== p) continue;
      balance += t.type === "udhaar" ? t.amount : -t.amount;
    }
    return balance;
  }

  // R1, R6, E1, E2: every refusal returns early, so nothing is added (E8).
  function addCustomer({ name, phone, limit } = {}) {
    const n = clean(name);
    const p = clean(phone);
    if (n === "") return { ok: false, error: "Please enter the customer's name." };
    if (p === "") return { ok: false, error: "Please enter the customer's phone number." };
    const lim = toWholeRupees(limit);
    if (lim === null) return { ok: false, error: "Udhaar limit must be a whole number of rupees, more than 0." };
    if (findCustomer(p)) return { ok: false, error: "A customer with this phone number already exists." };
    customers.push({ name: n, phone: p, limit: lim });
    return { ok: true };
  }

  // R2, R4, R6, E3, E4, E7: exactly at the limit is allowed, Rs 1 above is refused.
  function addUdhaar(phone, amount, date) {
    const p = clean(phone);
    const customer = findCustomer(p);
    if (!customer) return { ok: false, error: "Customer not found." };
    const amt = toWholeRupees(amount);
    if (amt === null) return { ok: false, error: "Amount must be a whole number of rupees, more than 0." };
    if (getBalance(p) + amt > customer.limit) {
      return { ok: false, error: "This udhaar is above the customer's limit of " + rupees(customer.limit) + "." };
    }
    transactions.push({ phone: p, type: "udhaar", amount: amt, date });
    return { ok: true };
  }

  // R2, R5, R6, E3, E4, E6: a payment cannot be more than the balance.
  function addPayment(phone, amount, date) {
    const p = clean(phone);
    if (!findCustomer(p)) return { ok: false, error: "Customer not found." };
    const amt = toWholeRupees(amount);
    if (amt === null) return { ok: false, error: "Amount must be a whole number of rupees, more than 0." };
    const balance = getBalance(p);
    if (balance === 0) return { ok: false, error: "This customer has nothing to pay (balance is Rs 0)." };
    if (amt > balance) {
      return { ok: false, error: "Payment is more than the balance of " + rupees(balance) + "." };
    }
    transactions.push({ phone: p, type: "payment", amount: amt, date });
    return { ok: true };
  }

  // R8, R6, E1, E14, E15, E16, E18: delete a customer only when the balance is exactly 0.
  // A refusal returns early, so nothing is removed (E8). A delete also removes the customer's entries.
  function deleteCustomer(phone) {
    const p = clean(phone);
    const index = customers.findIndex(c => c.phone === p);
    if (index === -1) return { ok: false, error: "Customer not found." };
    const balance = getBalance(p);
    if (balance > 0) {
      return { ok: false, error: "This customer still owes " + rupees(balance) + ", so they cannot be deleted." };
    }
    customers.splice(index, 1);
    for (let i = transactions.length - 1; i >= 0; i--) {
      if (transactions[i].phone === p) transactions.splice(i, 1);
    }
    return { ok: true };
  }

  // R9, R1, R6, E1, E19 to E23: change the limit, up or down, but never below what the customer owes.
  // Equal to the balance is allowed. Only the limit changes; no entry is added. A refusal changes nothing (E8).
  function changeLimit(phone, newLimit) {
    const p = clean(phone);
    const customer = findCustomer(p);
    if (!customer) return { ok: false, error: "Customer not found." };
    const lim = toWholeRupees(newLimit);
    if (lim === null) return { ok: false, error: "Udhaar limit must be a whole number of rupees, more than 0." };
    const balance = getBalance(p);
    if (lim < balance) {
      return { ok: false, error: "This customer owes " + rupees(balance) + ", so the limit cannot be less than that." };
    }
    customer.limit = lim;
    return { ok: true };
  }

  // R7: the data to save.
  function getData() {
    return { customers: customers.map(c => ({ ...c })), transactions: transactions.map(t => ({ ...t })) };
  }

  return { addCustomer, addUdhaar, addPayment, deleteCustomer, changeLimit, getBalance, getData };
}
