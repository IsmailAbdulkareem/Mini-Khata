# plan.md: HOW we will build it

Two goals, both required:
1. The rules are correct and proven by tests (logic.js, tests.html).
2. The client gets a complete, good-looking app he can use at the shop counter (index.html, ui.js).

## Files
- index.html: the page, with all CSS inside one `<style>` tag (no extra CSS file, nothing to install). Loads logic.js, then ui.js, with normal script tags (not type="module").
- logic.js: the rules only (R1 to R6, R8 to R10). `createKhata(savedData, options)` returns the functions. It never touches the page or localStorage.
- ui.js: draws the page, reads what is typed, calls logic.js, shows messages, and saves and loads localStorage (R7). It does no rule checks.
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
- Changing the limit (R9) only changes `limit` on that customer. No entry is added.
- `getData()` returns this object. `createKhata(savedData)` restores from it. With no saved data, it starts empty.

## Functions (logic.js)
| Function | Rules | What it does |
|---|---|---|
| `addCustomer({ name, phone, limit })` | R1, R6, R10, E1, E2, E24 to E27 | Trims name and phone. Refuses if either is empty, the limit is not a whole number above 0, or the phone already exists. In strict mode (R10) also: the name must be English letters and single spaces (extra spaces are squeezed, E25), and the phone must be 11 digits starting with 03 after removing dashes and spaces; it is saved as 11 digits. Order of checks: name empty, name format, phone empty, phone format, limit, same phone |
| `addUdhaar(phone, amount, date)` | R2, R4, R6, E1, E3, E4, E7 | Trims the phone. Refuses if the customer is unknown, the amount is not a whole number above 0, or balance + amount is above the limit (exactly at the limit is OK) |
| `addPayment(phone, amount, date)` | R2, R5, R6, E1, E3, E4, E6 | Trims the phone. Refuses if the customer is unknown, the amount is not a whole number above 0, or the amount is more than the balance (a balance of 0 gives a "nothing to pay" message) |
| `getBalance(phone)` | R3 | Udhaar total minus payment total for that phone only |
| `deleteCustomer(phone)` | R8, R6, E1, E14, E15, E16, E18 | Trims the phone. Refuses if the customer is unknown ("not found"), or if the balance is above 0 (message says how much the customer still owes). Balance exactly 0 is OK: removes the customer and all their entries. Other customers are not touched |
| `changeLimit(phone, newLimit)` | R9, R1, R6, E1, E19, E20, E21, E22, E23 | Trims the phone. Refuses if the customer is unknown ("not found"), the new limit is not a whole number above 0 (uses `toWholeRupees`, so "8000" is OK), or the new limit is lower than the balance (message says how much is owed). Equal to the balance is OK. Only the limit changes |
| `getData()` | R7 | Returns the data to save |

- The three "add" functions, `deleteCustomer` and `changeLimit` return `{ ok: true }` or `{ ok: false, error: "clear message" }`. When refused, nothing changes and no partial record is added or removed (R6, E8).
- Money in error messages is written with commas, like "Rs 4,200", the same as on the page (helper `rupees(n)`).
- Helper `toWholeRupees(value)`: turns a number or text like "1500" into the number 1500. Returns null for 0, negatives, decimals, "abc" or empty. Used by R1, R2 and R9 (E3, E21).
- Helper `clean(text)`: removes spaces at the start and end (E1).
- `createKhata(savedData)` copies the saved lists, so changing them outside does not change the khata.
- `createKhata(savedData, { strict: true })` switches R10 on. The page always uses it. Without it (the given tests T1 to T8, and our T9 to T36) everything works as before, so short test phones like "0300-1" still work.
- In strict mode every function finds a customer by the phone without dashes and spaces (E28), comparing it with the saved phone the same way, so old customers saved with a dash are still found (E29). New entries are saved with the customer's saved phone.
- Helper `toValidName(text)` (R10, E24, E25): returns the name with single spaces, or null if it has anything other than English letters and spaces.
- Helper `toPakPhone(text)` (R10, E26, E27): removes dashes and spaces, returns the 11 digits if they start with 03, otherwise null.

## Page design (index.html + ui.js)
The client is a shopkeeper in Karachi, on a phone or a small laptop at the counter. The page must be fast to read and hard to get wrong. Version 4 (R9) design: **every action is on the customer's own card**, so the shopkeeper finds the customer and presses a button. No dropdown to search through.

**Layout, top to bottom:**
1. Header: "Mini Khata" and "Who owes me how much".
2. Notice banner (amber) for storage warnings only (E9, E10). It stays until the problem is gone.
3. Card "Add customer". Wide screen: name, phone, limit and the button in one row. Phone: one field under the other. A short hint under the fields: "Name: letters and spaces only. Phone: Pakistani mobile, 11 digits starting with 03." (R10)
4. "Customers" heading with the number of customers, then a grid of customer cards. Wide screen: as many columns as fit (each card at least 340px wide, so about 3 on a laptop). Phone: one column. With no customers: "No customers yet" and a hint to use the form above (E5).
- At 1366 x 650 (a common laptop) the first row of customer cards, with their balances and buttons, must be visible without scrolling.

**Customer card (R8: name, phone and balance on separate lines):**
1. Name (bold, larger), on its own line.
2. Phone (smaller, grey), on its own line. An 11-digit mobile number is shown with a dash, "0300-1234567", so it is easy to read (R10). Old phones that do not fit are shown as they were saved (E29).
3. "BALANCE" label and the amount as the biggest number on the card, "Rs 4,200".
4. A thin bar showing how much of the limit is used (green, amber from 80%, red at the limit).
5. "Limit Rs 5,000 · Rs 800 left", and a tag "Clear" (balance 0) or "Limit reached".
6. Buttons, in a 2 x 2 grid: "+ Udhaar" (orange/red, filled), "− Payment" (green, filled), "Change limit" (outlined, grey), "Delete" (outlined, red, quiet).
- Colour is never the only signal; the words and numbers are always there.

**Inline panel (R2, R4, R5, R8, R9).** Pressing one of the four buttons does not act yet. The button grid on that card is replaced by a small panel:
- "+ Udhaar": title "Udhaar for Ahmed", an amount field (Rs), hint "Can still take Rs 800", buttons "Save udhaar" and "Cancel".
- "− Payment": title "Payment from Ahmed", an amount field, hint "Owes Rs 4,200", buttons "Save payment" and "Cancel".
- "Change limit": title "New limit for Ahmed", the field starts with the current limit, hint "Owes Rs 4,200, so the limit cannot be less than that", buttons "Save limit" and "Cancel".
- "Delete": "Delete Ahmed? This cannot be undone.", buttons "Yes, delete" and "Cancel" (E17).
- Only one panel is open on the whole page at a time. Opening a new one closes the old one.
- The field gets the focus when the panel opens (Cancel gets it for Delete). Enter = Save (the panel is clearly for one customer and one action). Escape = Cancel.
- Cancel closes the panel and changes nothing (E17).

**Messages (R6, E12):**
- A refusal is shown in red **inside the panel or form where the button was pressed**, right under the field, so it is seen even when the customer is far down the page. The panel stays open and the typed value stays, so it can be fixed.
- A success closes the panel and shows a short green message at the bottom of the screen ("Udhaar of Rs 500 added for Ahmed. Balance: Rs 4,700."). It goes away after about 4 seconds or at the next action.
- Every new action clears the old messages first (E12).
- Red and green messages use `role="alert"` / `role="status"` so screen readers read them.

**Look and feel:**
- Mobile first: buttons and fields at least 44px tall, font 16px or more (phones do not zoom on typing).
- Light grey-green background, white cards with rounded corners and a soft shadow, green as the main colour, red/orange only for debts, errors and Delete.
- Amount fields use `inputmode="numeric"`. Labels are always visible (not only placeholders).
- Visible focus ring for the keyboard. Enough contrast to read in a bright shop.
- A new customer's card gets a short highlight so the eye finds it (no animation if the user asked for reduced motion).
- No libraries, no fonts to download, no images. System font only.

## UI flow (ui.js)
1. On load: read localStorage and call `createKhata(saved, { strict: true })`, then draw the page. An empty or broken start also uses strict mode (R10).
   - If the saved text cannot be read (E9), or it is not the expected shape: start with an empty khata, show the notice, and turn saving off so the old data is not overwritten.
   - If there is nothing saved yet: start empty with no warning.
2. On every action: clear the old messages (E12), call the logic function. If `ok`: save `getData()`, close the panel or clear the form (E13), redraw, show the green message. If not: show `error` in red where the action was, save nothing (R6, E8).
3. If saving fails because the browser blocks it (E10): show the notice that data will not be kept after refresh.
4. Names and phones are put on the page with textContent, never innerHTML (E11).
5. ui.js fills in today's date ("YYYY-MM-DD") for each udhaar and payment. It does no rule checks. Hints like "Can still take Rs 800" are only for reading; logic.js still decides.
6. Delete (R8): "Yes, delete" calls `deleteCustomer(phone)`. Change limit (R9): "Save limit" calls `changeLimit(phone, value)`.

## How we will test
- Open tests.html. T1 to T8 must pass (they cover R1 to R5, and R6 through T6).
- Our own tests T9 to T16 (R1 to R7 edge cases), T23 to T27 (R8), T32 to T36 (R9) and T41 to T46 (R10, strict mode) at the bottom of tests.js. New tests are written first and must fail before the code exists, then pass.
- Page checks in the browser (tasks.md): every action from the card, refusals shown inside the card, Cancel and Escape change nothing, refresh keeps everything (R7), broken data and blocked saving warnings, `<b>Ali</b>` shown as plain text.
- Look check: 1366 x 650 laptop (first row of cards visible), phone size about 375px wide (nothing overflows).
