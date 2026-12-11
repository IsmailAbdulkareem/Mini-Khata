// The 8 given tests. Do not change them. Add your own at the bottom.
function shop() { const k = createKhata(); accepted(k.addCustomer({ name: "Ahmed", phone: "0300-1", limit: 5000 }), "Add customer"); return k; }

test("T1 (R3) Udhaar of 1,500 makes the balance 1,500", () => {
  const k = shop(); accepted(k.addUdhaar("0300-1", 1500, "2026-12-01")); equal(k.getBalance("0300-1"), 1500, "Balance");
});
test("T2 (R3) Payment of 500 makes the balance 1,000", () => {
  const k = shop(); k.addUdhaar("0300-1", 1500, "2026-12-01"); accepted(k.addPayment("0300-1", 500, "2026-12-02")); equal(k.getBalance("0300-1"), 1000, "Balance");
});
test("T3 (R1) The same phone number twice is refused", () => {
  const k = shop(); refused(k.addCustomer({ name: "Sara", phone: "0300-1", limit: 3000 }), "Second customer");
});
test("T4 (R2) Amounts of 0 and -100 are refused", () => {
  const k = shop(); refused(k.addUdhaar("0300-1", 0, "2026-12-01"), "Amount 0"); refused(k.addUdhaar("0300-1", -100, "2026-12-01"), "Amount -100"); equal(k.getBalance("0300-1"), 0, "Balance");
});
test("T5 (R4) Udhaar exactly up to the limit is accepted", () => {
  const k = shop(); k.addUdhaar("0300-1", 4000, "2026-12-01"); accepted(k.addUdhaar("0300-1", 1000, "2026-12-02")); equal(k.getBalance("0300-1"), 5000, "Balance");
});
test("T6 (R4, R6) Rs 1 above the limit is refused and the balance stays the same", () => {
  const k = shop(); k.addUdhaar("0300-1", 5000, "2026-12-01"); refused(k.addUdhaar("0300-1", 1, "2026-12-02")); equal(k.getBalance("0300-1"), 5000, "Balance");
});
test("T7 (R5) A payment bigger than the balance is refused", () => {
  const k = shop(); k.addUdhaar("0300-1", 1000, "2026-12-01"); refused(k.addPayment("0300-1", 1001, "2026-12-02")); equal(k.getBalance("0300-1"), 1000, "Balance");
});
test("T8 (R3) Two customers have separate balances", () => {
  const k = shop(); accepted(k.addCustomer({ name: "Sara", phone: "0300-2", limit: 3000 })); k.addUdhaar("0300-1", 700, "2026-12-01"); k.addUdhaar("0300-2", 200, "2026-12-01");
  equal(k.getBalance("0300-1"), 700, "Ahmed"); equal(k.getBalance("0300-2"), 200, "Sara");
});

// MY TESTS (write these after the client change)
test("T9 (R1, E1) Empty name, or empty or spaces-only phone, is refused", () => {
  const k = createKhata();
  refused(k.addCustomer({ name: "", phone: "0300-1", limit: 5000 }), "Empty name");
  refused(k.addCustomer({ name: "   ", phone: "0300-1", limit: 5000 }), "Spaces name");
  refused(k.addCustomer({ name: "Ahmed", phone: "", limit: 5000 }), "Empty phone");
  refused(k.addCustomer({ name: "Ahmed", phone: "   ", limit: 5000 }), "Spaces phone");
  equal(k.getData().customers.length, 0, "Customers added");
});
test("T10 (R1, E1) Phone ' 0300-1 ' is the same as '0300-1'", () => {
  const k = shop();
  refused(k.addCustomer({ name: "Sara", phone: " 0300-1 ", limit: 3000 }), "Same phone with spaces");
  const k2 = createKhata(); accepted(k2.addCustomer({ name: "  Ali  ", phone: " 0300-9 ", limit: 1000 }));
  equal(k2.getData().customers[0].phone, "0300-9", "Saved phone"); equal(k2.getData().customers[0].name, "Ali", "Saved name");
});
test("T11 (R1, E2) A limit of 0, -5 or 10.5 is refused and no customer is added", () => {
  const k = createKhata();
  refused(k.addCustomer({ name: "Ahmed", phone: "0300-1", limit: 0 }), "Limit 0");
  refused(k.addCustomer({ name: "Ahmed", phone: "0300-1", limit: -5 }), "Limit -5");
  refused(k.addCustomer({ name: "Ahmed", phone: "0300-1", limit: 10.5 }), "Limit 10.5");
  equal(k.getData().customers.length, 0, "Customers added");
});
test("T12 (R2, E2, E3) Amounts 10.5 and 'abc' are refused, '1500' as text is read as 1500", () => {
  const k = shop();
  refused(k.addUdhaar("0300-1", 10.5, "2026-12-01"), "Amount 10.5"); refused(k.addUdhaar("0300-1", "abc", "2026-12-01"), "Amount abc");
  accepted(k.addUdhaar("0300-1", "1500", "2026-12-01")); equal(k.getBalance("0300-1"), 1500, "Balance");
});
test("T13 (E4) Udhaar and payment for a phone with no customer are refused", () => {
  const k = createKhata();
  const a = k.addUdhaar("0300-404", 100, "2026-12-01"), b = k.addPayment("0300-404", 100, "2026-12-01");
  refused(a, "Udhaar"); refused(b, "Payment");
  if (!/not found/i.test(a.error) || !/not found/i.test(b.error)) throw new Error("Message should say the customer was not found");
});
test("T14 (R5, E6) A payment when the balance is 0 is refused", () => {
  const k = shop(); const r = k.addPayment("0300-1", 100, "2026-12-01");
  refused(r, "Payment on zero balance"); if (!/nothing to pay/i.test(r.error)) throw new Error("Message should say there is nothing to pay");
});
test("T15 (R6, E8) After any refusal, getData() is exactly the same as before", () => {
  const k = shop(); k.addUdhaar("0300-1", 1000, "2026-12-01"); const before = JSON.stringify(k.getData());
  k.addCustomer({ name: "Sara", phone: "0300-1", limit: 3000 }); k.addCustomer({ name: "", phone: "0300-5", limit: 3000 });
  k.addUdhaar("0300-1", 0, "2026-12-02"); k.addUdhaar("0300-1", 4001, "2026-12-02"); k.addUdhaar("0300-404", 10, "2026-12-02");
  k.addPayment("0300-1", 1001, "2026-12-02"); k.addPayment("0300-1", "abc", "2026-12-02"); k.addPayment("0300-404", 10, "2026-12-02");
  equal(JSON.stringify(k.getData()), before, "Data after refusals");
});
test("T16 (R7) createKhata(k.getData()) gives back the same customers and balances", () => {
  const k = shop(); k.addCustomer({ name: "Sara", phone: "0300-2", limit: 3000 });
  k.addUdhaar("0300-1", 1500, "2026-12-01"); k.addPayment("0300-1", 500, "2026-12-02"); k.addUdhaar("0300-2", 200, "2026-12-01");
  const k2 = createKhata(JSON.parse(JSON.stringify(k.getData())));
  equal(JSON.stringify(k2.getData()), JSON.stringify(k.getData()), "Data");
  equal(k2.getBalance("0300-1"), 1000, "Ahmed"); equal(k2.getBalance("0300-2"), 200, "Sara");
});

// R8 tests (version 3: delete a customer only when the balance is exactly 0)
test("T23 (R8, E15) Delete at balance 0: customer and entries gone, others untouched, phone can be reused", () => {
  const k = shop(); accepted(k.addCustomer({ name: "Sara", phone: "0300-2", limit: 3000 }));
  k.addUdhaar("0300-1", 1500, "2026-12-01"); k.addPayment("0300-1", 1500, "2026-12-02"); k.addUdhaar("0300-2", 200, "2026-12-01");
  accepted(k.deleteCustomer("0300-1"), "Delete Ahmed");
  const d = k.getData();
  equal(d.customers.length, 1, "Customers left"); equal(d.customers[0].phone, "0300-2", "Customer left");
  equal(d.transactions.some(t => t.phone === "0300-1"), false, "Ahmed's entries still there");
  equal(k.getBalance("0300-2"), 200, "Sara's balance");
  accepted(k.addCustomer({ name: "Ahmed", phone: "0300-1", limit: 5000 }), "Add same phone again");
  equal(k.getBalance("0300-1"), 0, "New Ahmed balance");
});
test("T24 (R8, E14) Special case: owing Rs 1 cannot be deleted; after paying it, delete is accepted", () => {
  const k = shop(); k.addUdhaar("0300-1", 1000, "2026-12-01"); k.addPayment("0300-1", 999, "2026-12-02");
  const r = k.deleteCustomer("0300-1");
  refused(r, "Delete with Rs 1 owed"); if (!/1/.test(r.error)) throw new Error("Message should say how much is still owed");
  equal(k.getData().customers.length, 1, "Customer must still be there");
  k.addPayment("0300-1", 1, "2026-12-03"); accepted(k.deleteCustomer("0300-1"), "Delete at balance 0");
  equal(k.getData().customers.length, 0, "Customers left");
});
test("T25 (R8, E16) Delete a phone that has no customer is refused (not found)", () => {
  const k = shop(); const r = k.deleteCustomer("0300-404");
  refused(r, "Delete unknown phone"); if (!/not found/i.test(r.error)) throw new Error("Message should say the customer was not found");
});
test("T26 (R8, R6, E8) After any refused delete, getData() is exactly the same as before", () => {
  const k = shop(); k.addUdhaar("0300-1", 700, "2026-12-01"); const before = JSON.stringify(k.getData());
  refused(k.deleteCustomer("0300-1")); refused(k.deleteCustomer("0300-404")); refused(k.deleteCustomer("")); refused(k.deleteCustomer(undefined));
  equal(JSON.stringify(k.getData()), before, "Data after refused deletes");
});
test("T27 (R8, E18, R7) Phone with spaces finds the customer, and restoring from getData() shows no trace", () => {
  const k = shop(); k.addUdhaar("0300-1", 300, "2026-12-01"); k.addPayment("0300-1", 300, "2026-12-02");
  accepted(k.deleteCustomer(" 0300-1 "), "Delete with spaces");
  const k2 = createKhata(JSON.parse(JSON.stringify(k.getData())));
  equal(k2.getData().customers.length, 0, "Customers after restore"); equal(k2.getData().transactions.length, 0, "Entries after restore");
  equal(k2.getBalance("0300-1"), 0, "Balance after restore");
});

// R9 tests (version 4: change a customer's limit, never below what they owe)
test("T32 (R9, E19) Special case: Rs 1 below the balance is refused and nothing changes", () => {
  const k = shop(); k.addUdhaar("0300-1", 4200, "2026-12-01");
  const r = k.changeLimit("0300-1", 4199);
  refused(r, "Limit 4,199 with balance 4,200"); if (!/4,200/.test(r.error)) throw new Error("Message should say the customer owes Rs 4,200");
  equal(k.getData().customers[0].limit, 5000, "Limit"); equal(k.getBalance("0300-1"), 4200, "Balance");
});
test("T33 (R9, E20) Exact limit: a new limit equal to the balance is accepted, then Rs 1 more udhaar is refused", () => {
  const k = shop(); k.addUdhaar("0300-1", 4200, "2026-12-01");
  accepted(k.changeLimit("0300-1", 4200), "Limit equal to balance");
  equal(k.getData().customers[0].limit, 4200, "Limit");
  refused(k.addUdhaar("0300-1", 1, "2026-12-02"), "Udhaar Rs 1 over new limit"); equal(k.getBalance("0300-1"), 4200, "Balance");
});
test("T34 (R9, E21) New limits 0, -5, 10.5, 'abc' and '' are refused; '8000' as text is saved as 8000", () => {
  const k = shop();
  [0, -5, 10.5, "abc", ""].forEach(v => refused(k.changeLimit("0300-1", v), "Limit " + JSON.stringify(v)));
  equal(k.getData().customers[0].limit, 5000, "Limit after refusals");
  accepted(k.changeLimit("0300-1", "8000"), "Limit '8000'"); equal(k.getData().customers[0].limit, 8000, "Limit");
});
test("T35 (R9, E22) Change the limit for a phone with no customer is refused (not found)", () => {
  const k = shop(); const r = k.changeLimit("0300-404", 3000);
  refused(r, "Unknown phone"); if (!/not found/i.test(r.error)) throw new Error("Message should say the customer was not found");
});
test("T36 (R9, E23, R7, E1) A higher limit allows more udhaar, keeps balance and entries, and survives a restore", () => {
  const k = shop(); k.addUdhaar("0300-1", 5000, "2026-12-01"); refused(k.addUdhaar("0300-1", 1000, "2026-12-02"), "Udhaar over old limit");
  const entriesBefore = JSON.stringify(k.getData().transactions);
  accepted(k.changeLimit(" 0300-1 ", 6000), "Raise limit (phone with spaces)");
  equal(JSON.stringify(k.getData().transactions), entriesBefore, "Entries after limit change"); equal(k.getBalance("0300-1"), 5000, "Balance after limit change");
  accepted(k.addUdhaar("0300-1", 1000, "2026-12-02"), "Udhaar under new limit"); equal(k.getBalance("0300-1"), 6000, "Balance");
  const k2 = createKhata(JSON.parse(JSON.stringify(k.getData())));
  equal(k2.getData().customers[0].limit, 6000, "Limit after restore"); equal(k2.getBalance("0300-1"), 6000, "Balance after restore");
});

// R10 tests (version 5: name = English letters and spaces, phone = Pakistani mobile, 11 digits starting with 03)
// The app uses strict mode; the given tests T1 to T8 do not, because they use the short test phone "0300-1".
function strictKhata(saved) { return createKhata(saved, { strict: true }); }

test("T41 (R10, E24) Names with numbers or symbols are refused", () => {
  const k = strictKhata();
  ["553fg", "Ali1", "Ali!", "M. Ali", "<b>Ali</b>"].forEach(n => {
    const r = k.addCustomer({ name: n, phone: "03001234567", limit: 5000 });
    refused(r, "Name " + n); if (!/letters/i.test(r.error)) throw new Error("Message for " + n + " should say only letters and spaces are allowed");
  });
  equal(k.getData().customers.length, 0, "Customers added");
});
test("T42 (R10, E25) 'Ahmed Raza' is accepted, and '  Sara   Khan  ' is saved as 'Sara Khan'", () => {
  const k = strictKhata();
  accepted(k.addCustomer({ name: "Ahmed Raza", phone: "03001234567", limit: 5000 }), "Ahmed Raza");
  accepted(k.addCustomer({ name: "  Sara   Khan  ", phone: "03007654321", limit: 3000 }), "Sara Khan with extra spaces");
  equal(k.getData().customers[1].name, "Sara Khan", "Saved name");
});
test("T43 (R10, E26) Phones with letters, symbols, 10 or 12 digits, or not starting with 03 are refused", () => {
  const k = strictKhata();
  ["fdcfcr", "+923001234567", "0300-12345a7", "0300123456", "030012345678", "13001234567"].forEach(p => {
    const r = k.addCustomer({ name: "Bilal", phone: p, limit: 500 });
    refused(r, "Phone " + p); if (!/11 digits/.test(r.error)) throw new Error("Message for " + p + " should show the right format (11 digits starting with 03)");
  });
  equal(k.getData().customers.length, 0, "Customers added");
});
test("T44 (R10, E27, R1) Exactly 11 digits is accepted; with or without dash or space it is the same phone", () => {
  const k = strictKhata();
  accepted(k.addCustomer({ name: "Ahmed", phone: "0300-1234567", limit: 5000 }), "Phone with a dash");
  equal(k.getData().customers[0].phone, "03001234567", "Saved phone");
  refused(k.addCustomer({ name: "Sara", phone: "03001234567", limit: 3000 }), "Same phone without the dash");
  refused(k.addCustomer({ name: "Sara", phone: "0300 1234567", limit: 3000 }), "Same phone with a space");
  equal(k.getData().customers.length, 1, "Customers");
});
test("T45 (R10, E28) Udhaar, payment, balance, change limit and delete work with and without the dash", () => {
  const k = strictKhata(); accepted(k.addCustomer({ name: "Ahmed", phone: "03001234567", limit: 5000 }));
  accepted(k.addUdhaar("0300-1234567", 1500, "2026-12-11"), "Udhaar with dash");
  accepted(k.addPayment("03001234567", 500, "2026-12-11"), "Payment without dash");
  equal(k.getBalance("0300-1234567"), 1000, "Balance with dash"); equal(k.getBalance("03001234567"), 1000, "Balance without dash");
  accepted(k.changeLimit("0300-1234567", 2000), "Change limit with dash"); equal(k.getData().customers[0].limit, 2000, "Limit");
  accepted(k.addPayment("0300-1234567", 1000, "2026-12-11"), "Pay the rest");
  accepted(k.deleteCustomer("0300-1234567"), "Delete with dash"); equal(k.getData().customers.length, 0, "Customers");
});
test("T46 (R10, E29) Old saved customers that break R10 still work; without strict mode the old checks stay", () => {
  const k = strictKhata({ customers: [{ name: "553fg", phone: "fdcfcr", limit: 500 }], transactions: [] });
  accepted(k.addUdhaar("fdcfcr", 200, "2026-12-11"), "Udhaar for old customer"); equal(k.getBalance("fdcfcr"), 200, "Balance");
  accepted(k.addPayment("fdcfcr", 200, "2026-12-11"), "Payment for old customer");
  accepted(k.deleteCustomer("fdcfcr"), "Delete old customer at balance 0"); equal(k.getData().customers.length, 0, "Customers");
  const k2 = strictKhata({ customers: [{ name: "Sara", phone: "0300-1111111", limit: 3000 }], transactions: [{ phone: "0300-1111111", type: "udhaar", amount: 100, date: "2026-12-01" }] });
  equal(k2.getBalance("03001111111"), 100, "Old phone saved with a dash, found without it");
  accepted(k2.addPayment("03001111111", 100, "2026-12-11"), "Payment"); equal(k2.getBalance("0300-1111111"), 0, "Balance");
  accepted(createKhata().addCustomer({ name: "Ahmed", phone: "0300-1", limit: 5000 }), "Short test phone without strict mode");
});
