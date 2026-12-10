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
- The phone number is the customer's ID (R1: it must be unique).
- `getData()` returns this object. `createKhata(savedData)` restores from it. With no saved data, it starts empty.

## Functions
| Function | Rules | What it does |
|---|---|---|
| `addCustomer({ name, phone, limit })` | R1, R6 | Refuses if name or phone is empty, limit is not a whole number above 0, or the phone already exists |
| `addUdhaar(phone, amount, date)` | R2, R4, R6 | Refuses if the customer is unknown, the amount is not a whole number above 0, or balance + amount is above the limit (exactly at the limit is OK) |
| `addPayment(phone, amount, date)` | R2, R5, R6 | Refuses if the customer is unknown, the amount is not a whole number above 0, or the amount is more than the balance |
| `getBalance(phone)` | R3 | Udhaar total minus payment total for that phone only |
| `getData()` | R7 | Returns the data to save |

- The three "add" functions return `{ ok: true }` or `{ ok: false, error: "clear message" }`. When refused, nothing changes (R6).
- A small helper `isWholeRupees(n)` is used by R1 and R2.

## UI flow (ui.js)
1. On load: read localStorage, call `createKhata(saved)`, draw the list.
2. On each button: call the logic function. If `ok`, save `getData()` and redraw. If not, show `error` and save nothing (R6).
3. The list shows name, phone, balance and limit for every customer.

## How we will test
- Open tests.html. T1 to T8 must pass (they cover R1 to R5, and R6 through T6).
- Add our own tests at the bottom of tests.js for gaps: unknown phone, empty name, a non-whole amount like 10.5, and restoring from `getData()`.
- Check by hand in the browser: add a customer, add udhaar, receive a payment, refresh and see the data is still there (R7). Try each refusal, check the message, and check the balance did not change.
