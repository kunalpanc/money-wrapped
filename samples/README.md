# Sample CSVs

Fake bank exports. All names, numbers and accounts are made up. They're based on our best guess of each bank's real format and are used by the unit tests (`src/lib/*.test.ts`).

| File | Bank | Format notes |
| --- | --- | --- |
| `chase-credit.csv` | Chase credit card | Purchases negative, payments positive, has Type column (Sale/Payment/Return/Fee) |
| `chase-checking.csv` | Chase checking | Purchases negative, rows end with an extra comma |
| `bofa-checking.csv` | Bank of America checking | Summary block on top, real header further down |
| `bofa-credit.csv` | Bank of America credit card | Purchases negative |
| `wells-fargo.csv` | Wells Fargo | **No header row.** Columns: date, amount, *, check #, description |
| `capital-one-credit.csv` | Capital One credit card | Separate Debit and Credit columns, dates YYYY-MM-DD |
| `capital-one-360.csv` | Capital One 360 checking | Amount always positive, Transaction Type says Debit or Credit |
| `discover.csv` | Discover (now Capital One) | Purchases positive |
| `amex.csv` | American Express | Purchases positive |
| `amex-basic.csv` | Amex (short download) | Only Date, Description, Amount: read by guessing |
| `apple-card.csv` | Apple Card | Purchases positive, has a clean Merchant column |
| `credit-union.csv` | Unknown bank | Read automatically by guessing column names |
| `weird-bank.csv` | Unknown bank | Can't be guessed: needs the column mapper |
