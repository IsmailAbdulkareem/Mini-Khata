# tasks.md: small steps in order

Write 5 to 8 tasks. Each one needs its rule numbers and a check.

- [ ] T1 R3 Udhaar of 1,500 makes the balance 1,500
- [ ] T2 R3 Payment of 500 makes the balance 1,000
- [ ] T3 R1 The same phone number twice is refused
- [ ] T4 R2 Amounts of 0 and -100 are refused
- [ ] T5 R4 Udhaar exactly up to the limit is accepted
- [ ] T6 R4, R6 Rs 1 above the limit is refused and the balance stays the same
- [ ] T7 R5 A payment bigger than the balance is refused
- [ ] T8 R3 Two customers have separate balances

## Our own tasks (edge cases from spec.md, version 2)
Logic checks (tests T9 to T16 go at the bottom of tests.js):
- [ ] T9 R1, E1 A customer with an empty name, or a phone that is empty or only spaces, is refused
- [ ] T10 R1, E1 Phone " 0300-1 " counts as the same as "0300-1", so adding it again is refused
- [ ] T11 R1, E2 A limit of 0, -5 or 10.5 is refused and no customer is added
- [ ] T12 R2, E2, E3 Amounts 10.5 and "abc" are refused, and "1500" typed as text is read as 1500
- [ ] T13 E4 Udhaar and payment for a phone with no customer are refused
- [ ] T14 R5, E6 A payment when the balance is 0 is refused
- [ ] T15 R6, E8 After any refusal, getData() is exactly the same as before
- [ ] T16 R7 createKhata(k.getData()) gives back the same customers and balances

Page checks (by hand in the browser):
- [ ] T17 R7 Add a customer, udhaar and payment, refresh, and everything is still there
- [ ] T18 R6, E12 A refusal shows a clear message, and the message is gone after the next action
- [ ] T19 E5, E13 With no customers the page says "No customers yet", and the form is cleared after a successful add
- [ ] T20 E9 Broken saved data shows a warning, and the old data is not overwritten
- [ ] T21 E10, E11 Blocked saving shows a warning, and a name like <b>Ali</b> is shown as plain text
