# spec.md: WHAT we are building

## Goal
(What problem does this solve, and for whom?)
-A small shop in Karachi. he write udhaar in a paper khata, and  make mistakes. he want a simple page that shows who owes me how much

## Features
-Add a customer (name, phone, udhaar limit)
-Add udhaar
-Receive a payment
-Show every customer with their balance
- Delete a customer (R8)
- Change a customer's udhaar limit (R9)

## Rules
(Use the same numbers as client-brief.md.)
- R1 A customer needs a name, a phone number and an udhaar limit (whole rupees, above 0). Two customers cannot have the same phone number.
- R2 Udhaar and payment amounts are whole rupees, more than 0.
- R3 Balance = all udhaar minus all payments. Each customer has a separate balance.
- R4 New udhaar cannot take the balance above the limit. Exactly at the limit is allowed.
- R5 A payment cannot be more than the balance.
- R6 If something is refused, nothing changes and the page shows a clear message.
- R7 The data is still there after refreshing the page.
- R8 A customer can be deleted, but only when their balance is exactly 0. A customer who still owes money cannot be deleted, so no udhaar is lost by mistake. Deleting removes the customer and all their entries, and the phone number can be used again. The page asks "Are you sure?" before deleting. Each customer on the page shows the name, the phone and the balance on separate lines, not all squeezed into one line.
- R9 A customer's udhaar limit can be changed, up or down. The new limit must be whole rupees, above 0 (same as R1), and it cannot be lower than what the customer owes right now. Exactly equal to the balance is allowed. Only the limit changes; the balance and the entries stay the same. Udhaar, payment, change limit and delete are done from buttons on each customer, so the shopkeeper does not have to pick the customer from a list.
- R10 A new customer's name may only have English letters (A to Z, small or capital) and spaces between words. No numbers and no symbols. The phone must be a Pakistani mobile number: exactly 11 digits starting with 03. The shopkeeper may type it with a dash or spaces (0300-1234567); these are removed before checking and saving, so 0300-1234567 and 03001234567 are the same customer. Anything else is refused with a clear message and no customer is added (R6).


## Edge cases
(What can go wrong? What should the app do then?)
Every refusal follows R6: nothing changes, nothing is saved, and the page shows a clear message.

Bad input (R1, R2)
- E1 Name or phone is empty or only spaces: refused. Spaces at the start and end of name and phone are removed before checking, so "0300-1" and " 0300-1 " are the same phone (R1).
- E2 Limit or amount is 0, negative, a decimal (10.5), text ("abc") or empty: refused (R1, R2).
- E3 An amount typed in the form arrives as text. "1500" is read as the number 1500. Anything that is not a whole number is refused (R2).

Unknown or missing data
- E4 Udhaar or payment for a phone with no customer: refused, message says the customer was not found.
- E5 No customers yet: the page shows "No customers yet" instead of an empty list.
- E6 Payment when the balance is 0: refused (R5), message says there is nothing to pay.

Limit and balance (R4, R5)
- E7 Udhaar exactly up to the limit is accepted. Rs 1 above is refused (R4).
- E8 A refused action adds no partial record and does not touch saved data (R6).

Saving (R7)
- E9 Saved data cannot be read (broken or edited): the page starts empty, shows a warning, and does not save over the old data, so the old records are not wiped.
- E10 The browser blocks saving: the page shows a warning that data will not be kept after refresh.

Page behaviour
- E11 Names and phones are shown as plain text, never as HTML.
- E12 An old message is cleared when the next action is done.
- E13 After a successful add, the form fields are cleared.

Deleting a customer (R8)
- E14 Delete a customer whose balance is above 0 (even Rs 1): refused, message says the customer still owes Rs X. Nothing changes (R6).
- E15 Delete a customer whose balance is exactly 0: accepted. The customer and all their entries are removed, other customers and their balances are not touched, and the same phone can be added again later.
- E16 Delete a phone that has no customer: refused, message says the customer was not found (same as E4).
- E17 The page asks "Are you sure?" before deleting. Pressing Cancel changes nothing and saves nothing.
- E18 The phone is trimmed before looking for the customer (E1). After a delete, the change is saved, so the customer stays deleted after a refresh (R7).

Changing the limit (R9)
- E19 New limit lower than the balance (even Rs 1 lower): refused, message says how much the customer owes. Nothing changes (R6).
- E20 New limit exactly equal to the balance: accepted. After that, any new udhaar (even Rs 1) is refused by R4.
- E21 New limit of 0, negative, a decimal, text ("abc") or empty: refused (same as E2). "8000" typed as text is read as 8000 (same as E3).
- E22 Change the limit for a phone with no customer: refused, message says the customer was not found (same as E4).
- E23 A higher limit lets the customer take more udhaar right away. The new limit is saved and is still there after a refresh (R7).

Name and phone format (R10)
- E24 A name with a number or a symbol ("553fg", "Ali1", "Ali!", "M. Ali", "<b>Ali</b>"): refused, message says only letters and spaces are allowed. No customer is added.
- E25 A name with extra spaces ("  Sara   Khan  "): accepted and saved as "Sara Khan".
- E26 A phone with letters or symbols ("fdcfcr", "+923001234567", "0300-12345a7"), with 10 or 12 digits ("0300123456", "030012345678"), or not starting with 03 ("13001234567"): refused, message shows the right format. No customer is added.
- E27 Exactly 11 digits starting with 03 is accepted. "0300-1234567", "0300 1234567" and "03001234567" are the same number, so adding it a second time in any form is refused (R1). It is saved as 03001234567 and shown on the page as 0300-1234567.
- E28 Udhaar, payment, change limit and delete find the customer whether the phone is written with or without the dash.
- E29 Customers saved before R10 that break it (like name "553fg" with phone "fdcfcr") are kept and still work (udhaar, payment, change limit, delete), so no udhaar is lost. When their balance is 0 they can be deleted and added again correctly.


## Not included
(What are we NOT building?)
-Login, online payment, SMS.
- Editing a customer's name or phone, and editing or deleting single entries. (Deleting a whole customer is allowed, see R8. Changing the limit is allowed, see R9.)
- Transaction history on the page (only the balance is shown; dates are saved).
- Double-click protection, backup or export, and handling of two tabs open at once.
- Checking that a phone number really exists or belongs to the customer (only the format is checked, R10).

## Decisions
- Phone format (R10): the app only accepts Pakistani mobile numbers, 11 digits starting with 03.
- The given tests T1 to T8 (which we may not change) use short test phones like "0300-1". So R10 is switched on with `createKhata(savedData, { strict: true })`. The page always uses strict mode; the given tests do not, and keep the old checks (R1 to R9 still apply in both).
- The date is today's date, filled in by ui.js. logic.js does not check it.

## Change log
- Version 1: first version
- Version 2: added edge cases E1 to E13, decisions, and more items under Not included
- Version 3: client change. Added R8 (delete a customer only when the balance is 0, and a clearer customer layout with name, phone and balance on separate lines), edge cases E14 to E18, and changed "Not included" so deleting a whole customer is allowed
- Version 4: client change. Added R9 (change a customer's limit, never below what they owe; udhaar, payment, change limit and delete buttons on each customer), edge cases E19 to E23, and "Not included" now allows changing the limit
- Version 5: client change. Added R10 (name: English letters and spaces only; phone: Pakistani mobile, 11 digits starting with 03), edge cases E24 to E29, and the decision to switch R10 on with strict mode so the given tests still pass
