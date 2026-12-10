# plan.md: HOW we will build it

## Files
- index.html: the page. A form to add a customer, a form to add udhaar or receive a payment, a list of every customer with balance and limit, and one message area. Loads logic.js, then ui.js, with normal script tags (not type="module").
- logic.js: the rules only (R1 to R6). `createKhata(savedData)` returns the functions. It never touches the page or localStorage.
- ui.js: reads the forms, calls logic.js, shows the message, redraws the list, and saves and loads localStorage (R7).
- tests.js, tests.html, test-tool.js: given. T1 to T8 stay unchanged. Our own tests go at the bottom of tests.js only.

## Data
Saved as one JSON string in localStorage under the key `miniKhata`:

```
{
  customers:    [ { name, phone, limit } ],
  transactions: [ { phone, type: "udhaar" | "payment", amount, date } ]
}
```
- Balance is not saved. It is calculated: all udhaar minus all payments for that phone (R3).
- The phone number is the customer's ID (R1: it must be unique). It is saved after trimming spaces (E1).
- `getData()` returns this object. `createKhata(savedData)` restores from it. With no saved data, it starts empty.

## Functions
| Function | Rules | What it does |
|---|---|---|
| `addCustomer({ name, phone, limit })` | R1, R6, E1, E2 | Trims name and phone. Refuses if either is empty, the limit is not a whole number above 0, or the phone already exists |
| `addUdhaar(phone, amount, date)` | R2, R4, R6, E1, E3, E4, E7 | Trims the phone. Refuses if the customer is unknown, the amount is not a whole number above 0, or balance + amount is above the limit (exactly at the limit is OK) |
| `addPayment(phone, amount, date)` | R2, R5, R6, E1, E3, E4, E6 | Trims the phone. Refuses if the customer is unknown, the amount is not a whole number above 0, or the amount is more than the balance (a balance of 0 gives a "nothing to pay" message) |
| `getBalance(phone)` | R3 | Udhaar total minus payment total for that phone only |
| `getData()` | R7 | Returns the data to save |

- The three "add" functions return `{ ok: true }` or `{ ok: false, error: "clear message" }`. When refused, nothing changes and no partial record is added (R6, E8).
- Helper `toWholeRupees(value)`: turns a number or text like "1500" into the number 1500. Returns nothing (null) for 0, negatives, decimals, "abc" or empty. Used by R1 and R2. It lives in logic.js so it can be tested (E3).
- Helper `clean(text)`: removes spaces at the start and end (E1).
- `createKhata(savedData)` copies the saved lists, so changing them outside does not change the khata.

## UI flow (ui.js)
1. On load: read localStorage and call `createKhata(saved)`, then draw the list.
   - If the saved text cannot be read (E9): start with an empty khata, show a warning, and turn saving off so the old data is not overwritten.
   - If there is nothing saved yet: start empty with no warning.
2. On each button: clear the old message (E12), call the logic function. If `ok`, save `getData()`, clear the form (E13) and redraw. If not, show `error` and save nothing (R6, E8).
3. If saving fails because the browser blocks it (E10): show a warning that data will not be kept after refresh.
4. The list shows name, phone, balance and limit for every customer. With no customers it shows "No customers yet" (E5).
5. Names and phones are put on the page with textContent, never innerHTML (E11).
6. ui.js fills in today's date for each udhaar and payment. It does no rule checks.

## How we will test
- Open tests.html. T1 to T8 must pass (they cover R1 to R5, and R6 through T6).
- Add our own tests T9 to T16 at the bottom of tests.js (see tasks.md): empty name or phone, trimmed phone, bad limit, bad amounts and "1500" as text, unknown phone, payment on a zero balance, "refusal changes nothing", and restoring from `getData()`.
- Check by hand in the browser (tasks.md T17 to T21): refresh keeps data (R7), refusal messages, "No customers yet", form clearing, broken saved data warning, blocked saving warning, and `<b>Ali</b>` shown as plain text.
