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
-

## Not included
(What are we NOT building?)
-Login, online payment, SMS.

## Change log
- Version 1: first version
