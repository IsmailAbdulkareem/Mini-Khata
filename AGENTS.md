# AGENTS.md: rules for AI in this project

## How we work
- Read spec.md, plan.md and tasks.md before any work.
- Do not write app code until these three files are filled in.
- Do one task at a time. Stop after each task so I can check it.
- If a rule is missing or unclear, ask me. Do not guess.
- When a rule changes, update spec.md, plan.md and tasks.md before the code.

## Tech rules
- Use only HTML, CSS and JavaScript. Do not install anything. No build step.
- index.html: the page. Create ui.js for the buttons and for saving data with localStorage.
- logic.js: the rules only. It must not touch the page or localStorage.
- Load the files with normal script tags, not type="module".
- Do not change test-tool.js, tests.html or the given tests T1 to T8 in tests.js.

## Function names in logic.js (the tests use these names)
- `createKhata(savedData)` returns an object with the functions below. `savedData` is optional.
- `createKhata(savedData, { strict: true })` switches on R10 (name: English letters and spaces; phone: 11 digits starting with 03, dashes and spaces removed). The page always uses it. The given tests T1 to T8 do not, so they keep working.
- `addCustomer({ name, phone, limit })`
- `addUdhaar(phone, amount, date)` (date looks like "2026-12-09")
- `addPayment(phone, amount, date)`
- `getBalance(phone)` returns a number
- `deleteCustomer(phone)` (R8: only when the balance is 0; removes the customer and their entries)
- `changeLimit(phone, newLimit)` (R9: whole rupees above 0, never below the balance)
- `getData()` returns the data to save
- The three "add" functions, `deleteCustomer` and `changeLimit` return `{ ok: true }` or `{ ok: false, error: "clear message" }`

## My rules (add 3 to 5 of your own)
Write rules about HOW AI should work, not new features.
- Tests first: after each task, run tests.html and tell me which tests pass or fail before moving on.
- Small changes: change only the files the current task needs. No extra features.
- Name the rule: every function and test says which rule (R1 to R7) or edge case (E1 to E13) it follows.
- Explain before you edit: say in 1 or 2 lines what you will change and why, then do it.
- Be honest: if something fails or was not checked, say so. Do not say "done" without proof.
