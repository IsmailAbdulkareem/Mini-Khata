# plan.md: HOW we will build it

Two goals, both required:
1. The rules are correct and proven by tests (logic.js, tests.html).
2. The client gets a complete, good-looking app he can use at the shop counter (index.html, ui.js).

## Files
- index.html: the page, with all CSS inside one `<style>` tag (no extra CSS file, nothing to install). Loads logic.js, then ui.js, with normal script tags (not type="module").
- logic.js: the rules only (R1 to R6). `createKhata(savedData)` returns the functions. It never touches the page or localStorage.
- ui.js: reads the forms, calls logic.js, shows messages, redraws the list, and saves and loads localStorage (R7). It does no rule checks.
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

## Functions (logic.js)
| Function | Rules | What it does |
|---|---|---|
| `addCustomer({ name, phone, limit })` | R1, R6, E1, E2 | Trims name and phone. Refuses if either is empty, the limit is not a whole number above 0, or the phone already exists |
| `addUdhaar(phone, amount, date)` | R2, R4, R6, E1, E3, E4, E7 | Trims the phone. Refuses if the customer is unknown, the amount is not a whole number above 0, or balance + amount is above the limit (exactly at the limit is OK) |
| `addPayment(phone, amount, date)` | R2, R5, R6, E1, E3, E4, E6 | Trims the phone. Refuses if the customer is unknown, the amount is not a whole number above 0, or the amount is more than the balance (a balance of 0 gives a "nothing to pay" message) |
| `getBalance(phone)` | R3 | Udhaar total minus payment total for that phone only |
| `getData()` | R7 | Returns the data to save |

- The three "add" functions return `{ ok: true }` or `{ ok: false, error: "clear message" }`. When refused, nothing changes and no partial record is added (R6, E8).
- Helper `toWholeRupees(value)`: turns a number or text like "1500" into the number 1500. Returns null for 0, negatives, decimals, "abc" or empty. Used by R1 and R2 (E3).
- Helper `clean(text)`: removes spaces at the start and end (E1).
- `createKhata(savedData)` copies the saved lists, so changing them outside does not change the khata.
- Current state: logic.js has only the minimum for T1 (no validation, no `addPayment`). The logic tasks add the rest one by one.

## Page design (index.html)
The client is a shopkeeper in Karachi, probably using a phone or a small laptop at the counter. The page must be fast to read and hard to get wrong.

**Layout (one page, top to bottom; on a wide screen the two forms sit side by side):**
1. Header: "Mini Khata" title and a short line, "Who owes me how much".
2. Message area: one place for all messages, right under the header, so it is never missed. Uses `role="alert"`.
3. Card "Add customer": name, phone, udhaar limit (Rs), button "Add customer".
4. Card "Udhaar or payment": a dropdown to choose the customer (so the shopkeeper does not retype phones), an amount field (Rs), and two clear buttons: "Give udhaar" and "Receive payment".
5. Card "Customers": one row per customer with name, phone, balance and limit (see below). With no customers: "No customers yet" and a hint to add the first one (E5).

**Customer row:**
- Name (bold) and phone (smaller, grey).
- Balance is the biggest number on the row, shown as "Rs 1,500" with thousands separators.
- Limit shown as "Limit Rs 5,000" and a thin bar showing how much of the limit is used.
- Colours: balance 0 is green ("Clear"), balance above 0 is orange/red, balance at the limit shows a "Limit reached" tag. Colour is never the only signal; the words and numbers are always there.

**Look and feel:**
- Mobile first: single column on a phone, buttons and fields at least 44px tall, font size 16px or more (so phones do not zoom on typing).
- Calm, clean style: light background, white cards with rounded corners and a soft shadow, one main accent colour (green), red only for errors and debts.
- Message colours: red for a refusal, amber for a warning (E9, E10), green for a success. Each has a short text, not just a colour.
- Number inputs use `inputmode="numeric"` so a phone shows the number keypad. Labels are always visible above fields (not only placeholders). Enter key submits the form.
- Works with the keyboard (visible focus ring) and has enough text contrast to read in a bright shop.
- No libraries, no fonts to download, no images. System font only.

## UI flow (ui.js)
1. On load: read localStorage and call `createKhata(saved)`, then draw the list.
   - If the saved text cannot be read (E9): start with an empty khata, show a warning, and turn saving off so the old data is not overwritten.
   - If there is nothing saved yet: start empty with no warning.
2. On each button: clear the old message (E12), call the logic function. If `ok`, save `getData()`, clear the form (E13), redraw, and show a short green success message. If not, show `error` and save nothing (R6, E8).
3. If saving fails because the browser blocks it (E10): show a warning that data will not be kept after refresh.
4. The list shows name, phone, balance and limit for every customer. With no customers it shows "No customers yet" (E5). The customer dropdown is refilled on every redraw.
5. Names and phones are put on the page with textContent, never innerHTML (E11).
6. ui.js fills in today's date ("YYYY-MM-DD") for each udhaar and payment. It does no rule checks.
7. After a refusal the typed values stay in the fields, so the shopkeeper can fix them (only a successful add clears the form, E13).

## How we will test
- Open tests.html. T1 to T8 must pass (they cover R1 to R5, and R6 through T6).
- Add our own tests T9 to T16 at the bottom of tests.js (see tasks.md): empty name or phone, trimmed phone, bad limit, bad amounts and "1500" as text, unknown phone, payment on a zero balance, "refusal changes nothing", and restoring from `getData()`.
- Build the page in small steps (tasks B1 to B7). After each step, open index.html and check what that step added.
- Final hand check in the browser (tasks T17 to T21): refresh keeps data (R7), refusal messages, "No customers yet", form clearing, broken saved data warning, blocked saving warning, and `<b>Ali</b>` shown as plain text.
- Final look check: phone-size window (about 375px wide) and a wide window, both must look good.
