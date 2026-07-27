# External Services Layer

This directory holds services that connect to third-party endpoints or handle operations like email generation and SMS receipts.

### Recommended Files for Phase 2:
- `momoService.js`: Integrates with local telecommunication APIs (MTN MoMo, Telecel Cash, AT Money) to request, process, and track mobile payment requests for student dues.
- `emailService.js`: Utilizes Nodemailer or AWS SES to send out email alerts for scheduled departmental bootcamps and payment verification receipts.
