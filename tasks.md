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
- [x] T9 R1, E1 A customer with an empty name, or a phone that is empty or only spaces, is refused
- [x] T10 R1, E1 Phone " 0300-1 " counts as the same as "0300-1", so adding it again is refused
- [x] T11 R1, E2 A limit of 0, -5 or 10.5 is refused and no customer is added
- [x] T12 R2, E2, E3 Amounts 10.5 and "abc" are refused, and "1500" typed as text is read as 1500
- [x] T13 E4 Udhaar and payment for a phone with no customer are refused
- [x] T14 R5, E6 A payment when the balance is 0 is refused
- [x] T15 R6, E8 After any refusal, getData() is exactly the same as before
- [x] T16 R7 createKhata(k.getData()) gives back the same customers and balances

Done when: tests.html shows 16 of 16 passed. No page work starts before this.

## Part B: Build the app (index.html + ui.js)
Each step is small and ends with something you can see in the browser. Nothing here changes logic.js.

- [x] B1 Page structure and style. Make index.html with the header, the message area, the two form cards and the customers card, all styled (cards, colours, mobile first, system font). Buttons do nothing yet. Check: open index.html, it looks clean on a phone-size window and a wide window.
- [x] B2 R7, E9, E10 Load and save. ui.js loads logic.js data from localStorage (key `miniKhata`) and saves after each success. Broken saved data starts empty with a warning and does not save over the old data; blocked saving shows a warning. Check: add data by hand in the console, refresh, it is still there.
- [x] B3 R1, R6, E1, E2, E5, E11, E13 Add customer and the customers list. The "Add customer" button calls `addCustomer`. A refusal shows the error and keeps the typed values; a success saves, clears the form and redraws. The list shows name, phone, balance (Rs, with commas) and limit; "No customers yet" when empty; text is set with textContent. Check: add Ahmed, he appears; add him again, you get a clear message; empty list shows "No customers yet".
- [x] B4 R2, R3, R4, R5, R6, E3, E4, E6, E12 Udhaar and payment. Customer dropdown (refilled on every redraw), amount field, "Give udhaar" and "Receive payment" buttons, today's date filled in by ui.js. Old message is cleared on the next action. Check: Rs 1,500 udhaar shows balance 1,500; payment 500 shows 1,000; over the limit and over the balance are refused with a message and nothing changes.
- [x] B5 Good-looking customer rows. Balance as the biggest number, limit text, a limit-used bar, "Clear" tag at balance 0, "Limit reached" tag at the limit, colour never the only signal. Check: add three customers with different balances; each row is easy to read at a glance.
- [x] B6 Messages and polish. Red refusal, amber warning, green success (short text), `role="alert"`, 44px touch targets, `inputmode="numeric"`, Enter submits the Add customer form (and does nothing in the udhaar/payment form, on purpose), visible focus ring, no layout jumping when a message appears. Check: do a refusal and a success, both are clear; use the page with only the keyboard.
- [x] B7 Small-screen and wide-screen pass. Fix anything that breaks at about 375px wide (overflow, tiny text, buttons too close) and make sure the wide layout looks balanced. Check: resize the window from phone size to wide.

Done when: the client can add a customer, give udhaar, receive a payment and see every balance, on a phone-size screen, without reading any instructions.

## Part C: Final checks in the browser
(Checked by a script in headless Chrome: 38 checks passed. Still worth one look by hand in your own browser.)
- [x] T17 R7 Add a customer, udhaar and payment, refresh, and everything is still there
- [x] T18 R6, E12 A refusal shows a clear message, and the message is gone after the next action
- [x] T19 E5, E13 With no customers the page says "No customers yet", and the form is cleared after a successful add
- [x] T20 E9 Broken saved data shows a warning, and the old data is not overwritten
- [x] T21 E10, E11 Blocked saving shows a warning, and a name like <b>Ali</b> is shown as plain text
- [x] T22 Run tests.html one last time: 16 of 16 still pass after the page work (logic.js was not changed in Part B)

## Part D: Version 3, client change R8 (delete a customer, clearer customer layout)
Spec, plan and AGENTS.md are updated first. Then tests, then code. Test numbers start at T23 because T17 to T22 are the page checks above.

Logic tests (go at the bottom of tests.js, written first, they must FAIL before the code exists):
- [x] T23 R8, E15 Delete a customer whose balance is exactly 0 (after udhaar and a full payment): accepted, the customer and their entries are gone, another customer and their balance are not touched, and the same phone can be added again
- [x] T24 R8, E14 Special case: a customer who owes Rs 1 cannot be deleted (refused, message says how much is owed, nothing changes). After paying that Rs 1, the delete is accepted
- [x] T25 R8, E16 Delete a phone that has no customer is refused, message says not found
- [x] T26 R8, R6, E8 After any refused delete, getData() is exactly the same as before
- [x] T27 R8, E18, R7 Phone " 0300-1 " with spaces finds the customer, and createKhata(k.getData()) after the delete has no trace of that customer

Code:
- [x] T28 R8 Add `deleteCustomer(phone)` to logic.js (only logic.js). Run all tests: T1 to T27 must pass
- [x] B8 R8, E14, E15, E17 Page: stack name, phone and balance on separate lines in each customer block; add the Delete button with the "Delete Ahmed? Yes, delete / Cancel" question; success and refusal messages; save after a delete. Check: delete a customer with balance 0 (gone, still gone after refresh, dropdown updated); try one who owes money (red message, nothing changes); Cancel changes nothing

- [x] B9 Layout fix after the client looked at the page: the Customers list was below the bottom of a laptop screen, so balances and Delete buttons were not seen. On wide screens (900px and up) put the Customers list in a right-hand column next to the two forms. Check: at 1366 x 650 the first customer, its balance and its Delete button are visible without scrolling

Page checks by hand:
- [x] T29 R8, E14, E15, E17, E18 Delete a customer at balance 0, refresh, and it is still gone; a customer who owes money cannot be deleted; Cancel does nothing
- [x] T30 R8 layout: on a phone-size window name, phone and balance are on separate lines, nothing overflows
- [x] T31 Run tests.html one last time: T1 to T27 all pass

Done when: old and new tests are green, and spec, plan, tasks, AGENTS.md and code all agree about R8.

## Part E: Version 4, client change R9 (change the limit, buttons on each customer)
The client asked how to change a customer's limit, and said the page did not look good (the udhaar form was below the bottom of the screen, and he had to pick the customer from a dropdown). Decided with the client: the limit can go up or down but never below what the customer owes; every action moves onto the customer's own card. Spec, plan and AGENTS.md are updated first. B9's two-column layout is replaced by B10.

Logic tests (bottom of tests.js, written first, they must FAIL before the code exists):
- [x] T32 R9, E19 Special case: a customer owes Rs 4,200; a new limit of 4,199 (Rs 1 below) is refused, the message says how much is owed, and the limit and balance do not change
- [x] T33 R9, E20 Exact limit: a new limit exactly equal to the balance (4,200) is accepted; after that, udhaar of Rs 1 is refused (R4)
- [x] T34 R9, E21 New limits 0, -5, 10.5, "abc" and "" are refused; "8000" typed as text is accepted and saved as the number 8000
- [x] T35 R9, E22 Change the limit for a phone with no customer is refused, message says not found
- [x] T36 R9, E23, R7, E1 A higher limit (with the phone typed as " 0300-1 ") lets the customer take more udhaar right away; the balance and entries are not changed; createKhata(k.getData()) keeps the new limit

Code:
- [x] T37 R9 Add `changeLimit(phone, newLimit)` to logic.js, and write money in error messages with commas ("Rs 4,200"). Run all tests: T1 to T36 must pass
- [x] B10 R8, R9, E12, E13, E17 New page: "Add customer" card on top (one row on a wide screen); a grid of customer cards; each card has "+ Udhaar", "- Payment", "Change limit" and "Delete" buttons that open a small panel inside the card (amount or limit field, hint, Save and Cancel; Enter saves, Escape cancels); refusals in red inside the panel; successes in a green message at the bottom of the screen; the dropdown card is removed. Check: all four actions work from a card, a refusal shows inside that card, Cancel and Escape change nothing

Page checks:
- [x] T38 R2 to R9, R7 In the browser: udhaar, payment, change limit (up, down, below balance refused) and delete from the cards; refresh and everything is still there; broken data and blocked saving still show the notice; `<b>Ali</b>` is plain text
- [x] T39 Look: at 1366 x 650 the first row of customer cards, with balances and buttons, is visible without scrolling; at 375px wide nothing overflows
- [x] T40 Run tests.html one last time: T1 to T36 all pass

Done when: old and new tests are green, and spec, plan, tasks, AGENTS.md and code all agree about R9.

## Part F: Version 5, client change R10 (name letters only, Pakistani mobile phone)
The client saw that "553fg" was accepted as a name and "fdcfcr" and "030012345678" (12 digits) as phones. Decided with the client: name = English letters and spaces; phone = 11 digits starting with 03 (a dash or spaces may be typed and are removed); R10 is switched on with strict mode because the given tests T1 to T8 use the short phone "0300-1" and may not be changed.

Logic tests (bottom of tests.js, all use `createKhata(undefined, { strict: true })`, written first, they must FAIL before the code exists):
- [x] T41 R10, E24 Names "553fg", "Ali1", "Ali!", "M. Ali" and "<b>Ali</b>" are refused, the message says letters and spaces only, and no customer is added
- [x] T42 R10, E25 "Ahmed Raza" is accepted, and "  Sara   Khan  " is accepted and saved as "Sara Khan"
- [x] T43 R10, E26 Phones "fdcfcr", "+923001234567", "0300-12345a7", "0300123456" (10 digits), "030012345678" (12 digits) and "13001234567" are refused, and no customer is added
- [x] T44 R10, E27, R1 Exact length: "0300-1234567" (11 digits with a dash) is accepted and saved as "03001234567"; adding "03001234567" or "0300 1234567" again is refused as the same phone
- [x] T45 R10, E28 Udhaar, payment, change limit, balance and delete all find the customer with "0300-1234567" and with "03001234567"
- [x] T46 R10, E29 An old saved customer that breaks R10 (name "553fg", phone "fdcfcr") still works in strict mode: udhaar, payment, delete at balance 0. And without strict mode the old checks stay ("0300-1" is accepted), which is what keeps T1 to T8 working

Code:
- [x] T47 R10 In logic.js add `toValidName`, `toPakPhone` and the `{ strict: true }` option of `createKhata`. Run all tests: T1 to T46 must pass
- [x] B11 R10, E27, E29 Page: ui.js always uses strict mode; the Add customer card gets the short hint; phones are shown as 0300-1234567. Check: "553fg" and "fdcfcr" are refused with a red message in the form; a correct customer is added; old saved customers still show and work

Page checks:
- [x] T48 R10 In the browser: bad names and phones refused, 0300-1234567 accepted, the same number typed without the dash refused as a duplicate, refresh keeps everything
- [x] T49 R10, E29, E11 Old saved data with a bad name or phone (and a name like <b>Ali</b>) still loads, shows as plain text and can be used and deleted
- [x] T50 Run tests.html one last time: T1 to T46 all pass

Done when: old and new tests are green, and spec, plan, tasks, AGENTS.md and code all agree about R10.

## Open questions for you (I will not guess, per AGENTS.md)
1. Success messages: decided, keep them (they are part of the page since B6).
2. A "Total udhaar to collect" number at the top of the list would help the shopkeeper, but it is not in the spec. Add it (I would update spec.md first), or leave it out?
3. Page language: English labels (as in the spec) or Roman Urdu / Urdu?
