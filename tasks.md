# tasks.md: small steps in order

Rule from AGENTS.md: one task at a time, stop after each task so it can be checked. After each logic task, run tests.html and report which tests pass or fail.

Order: Part A (rules and tests) first, then Part B (build the page), then Part C (final checks).

## Part A: Rules in logic.js (the given tests T1 to T8, then our own T9 to T16)
- [x] T1 R3 Udhaar of 1,500 makes the balance 1,500 (done, passes)
- [x] T2 R3 Payment of 500 makes the balance 1,000 (adds `addPayment`)
- [x] T3 R1 The same phone number twice is refused
- [x] T4 R2 Amounts of 0 and -100 are refused
- [x] T5 R4 Udhaar exactly up to the limit is accepted
- [x] T6 R4, R6 Rs 1 above the limit is refused and the balance stays the same
- [x] T7 R5 A payment bigger than the balance is refused
- [x] T8 R3 Two customers have separate balances

Our own tests (go at the bottom of tests.js):
- [ ] T9 R1, E1 A customer with an empty name, or a phone that is empty or only spaces, is refused
- [ ] T10 R1, E1 Phone " 0300-1 " counts as the same as "0300-1", so adding it again is refused
- [ ] T11 R1, E2 A limit of 0, -5 or 10.5 is refused and no customer is added
- [ ] T12 R2, E2, E3 Amounts 10.5 and "abc" are refused, and "1500" typed as text is read as 1500
- [ ] T13 E4 Udhaar and payment for a phone with no customer are refused
- [ ] T14 R5, E6 A payment when the balance is 0 is refused
- [ ] T15 R6, E8 After any refusal, getData() is exactly the same as before
- [ ] T16 R7 createKhata(k.getData()) gives back the same customers and balances

Done when: tests.html shows 16 of 16 passed. No page work starts before this.

## Part B: Build the app (index.html + ui.js)
Each step is small and ends with something you can see in the browser. Nothing here changes logic.js.

- [ ] B1 Page structure and style. Make index.html with the header, the message area, the two form cards and the customers card, all styled (cards, colours, mobile first, system font). Buttons do nothing yet. Check: open index.html, it looks clean on a phone-size window and a wide window.
- [ ] B2 R7, E9, E10 Load and save. ui.js loads logic.js data from localStorage (key `miniKhata`) and saves after each success. Broken saved data starts empty with a warning and does not save over the old data; blocked saving shows a warning. Check: add data by hand in the console, refresh, it is still there.
- [ ] B3 R1, R6, E1, E2, E5, E11, E13 Add customer and the customers list. The "Add customer" button calls `addCustomer`. A refusal shows the error and keeps the typed values; a success saves, clears the form and redraws. The list shows name, phone, balance (Rs, with commas) and limit; "No customers yet" when empty; text is set with textContent. Check: add Ahmed, he appears; add him again, you get a clear message; empty list shows "No customers yet".
- [ ] B4 R2, R3, R4, R5, R6, E3, E4, E6, E12 Udhaar and payment. Customer dropdown (refilled on every redraw), amount field, "Give udhaar" and "Receive payment" buttons, today's date filled in by ui.js. Old message is cleared on the next action. Check: Rs 1,500 udhaar shows balance 1,500; payment 500 shows 1,000; over the limit and over the balance are refused with a message and nothing changes.
- [ ] B5 Good-looking customer rows. Balance as the biggest number, limit text, a limit-used bar, "Clear" tag at balance 0, "Limit reached" tag at the limit, colour never the only signal. Check: add three customers with different balances; each row is easy to read at a glance.
- [ ] B6 Messages and polish. Red refusal, amber warning, green success (short text), `role="alert"`, 44px touch targets, `inputmode="numeric"`, Enter submits, visible focus ring, no layout jumping when a message appears. Check: do a refusal and a success, both are clear; use the page with only the keyboard.
- [ ] B7 Small-screen and wide-screen pass. Fix anything that breaks at about 375px wide (overflow, tiny text, buttons too close) and make sure the wide layout looks balanced. Check: resize the window from phone size to wide.

Done when: the client can add a customer, give udhaar, receive a payment and see every balance, on a phone-size screen, without reading any instructions.

## Part C: Final checks by hand in the browser
- [ ] T17 R7 Add a customer, udhaar and payment, refresh, and everything is still there
- [ ] T18 R6, E12 A refusal shows a clear message, and the message is gone after the next action
- [ ] T19 E5, E13 With no customers the page says "No customers yet", and the form is cleared after a successful add
- [ ] T20 E9 Broken saved data shows a warning, and the old data is not overwritten
- [ ] T21 E10, E11 Blocked saving shows a warning, and a name like <b>Ali</b> is shown as plain text
- [ ] T22 Run tests.html one last time: 16 of 16 still pass after the page work (logic.js was not changed in Part B)

## Open questions for you (I will not guess, per AGENTS.md)
1. Success messages: spec only requires a message on refusal. The plan adds a short green success message ("Udhaar of Rs 1,500 added for Ahmed"). Keep it?
2. A "Total udhaar to collect" number at the top of the list would help the shopkeeper, but it is not in the spec. Add it (I would update spec.md first), or leave it out?
3. Page language: English labels (as in the spec) or Roman Urdu / Urdu?
