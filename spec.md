# spec.md: WHAT we are building

## Goal
(What problem does this solve, and for whom?)
-A small shop in Karachi. he write udhaar in a paper khata, and  make mistakes. he want a simple page that shows who owes me how much

## Features
-Add a customer (name, phone, udhaar limit)
-Add udhaar
-Receive a payment
-Show every customer with their balance

## Rules
(Use the same numbers as client-brief.md.)
- R1 A customer needs a name, a phone number and an udhaar limit (whole rupees, above 0). Two customers cannot have the same phone number.
- R2 Udhaar and payment amounts are whole rupees, more than 0.
- R3 Balance = all udhaar minus all payments. Each customer has a separate balance.
- R4 New udhaar cannot take the balance above the limit. Exactly at the limit is allowed.
- R5 A payment cannot be more than the balance.
- R6 If something is refused, nothing changes and the page shows a clear message.
- R7 The data is still there after refreshing the page.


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


## Not included
(What are we NOT building?)
-Login, online payment, SMS.
- Editing or deleting customers or entries.
- Transaction history on the page (only the balance is shown; dates are saved).
- Double-click protection, backup or export, and handling of two tabs open at once.

## Decisions
- Phone is any non-empty text (after trimming). No format check.
- The date is today's date, filled in by ui.js. logic.js does not check it.

## Change log
- Version 1: first version
- Version 2: added edge cases E1 to E13, decisions, and more items under Not included
