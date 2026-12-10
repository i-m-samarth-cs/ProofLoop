# Synthetic benchmark

Use lib/demo.ts as the case fixture and tests/domain.test.ts to verify expected outcomes. These examples are deliberately small and hand-authored.

| Case | Expected interpretation |
| --- | --- |
| Headphone refund | INR 3,999 received, INR 1,000 outstanding, approval differs from original |
| Rental deposit | Overdue after the recorded date |
| Coffee machine warranty | Conflicting coverage, manually flagged |
| Freelancer invoice | INR 12,000 received in two transactions, INR 6,000 outstanding |
| University certificate | Fulfilled after verification |
| Household repair | Fulfilled after verification |

The extraction fixture covers a single INR amount and ISO date, competing amounts, invalid dates, and untrusted instruction-like text. These examples do not measure real-world extraction accuracy or discrepancy precision.
