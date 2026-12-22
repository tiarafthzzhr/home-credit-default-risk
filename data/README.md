# Data

The competition data is **not** stored in this repository (the training file alone is ~44 MB).
Obtain `train.csv` and `test.csv` from the competition organiser and place them in this folder
(they are ignored by Git).

| File | Rows | Description |
|---|---:|---|
| `train.csv` | 171,202 | Loan applications with the outcome (`TARGET`) |
| `test.csv` | 61,500 | Loan applications to be scored |
| `HomeCredit_columns_description.xlsx` | – | Official description of each column (included) |

`TARGET = 1` means the client had payment difficulties; `TARGET = 0` means the loan was repaid without issues.
About **8.07 %** of training applications are positive (13,821 of 171,202).

The data is a subset of the public
[Home Credit Default Risk](https://www.kaggle.com/c/home-credit-default-risk) Kaggle competition (2018).
