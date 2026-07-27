# Models Layer (SQL & DB)

This directory contains modules matching the MySQL database table schemas. In Phase 2, these files will contain direct SQL raw queries or Sequelize/Prisma ORM models to fetch data.

### Database Schema Mappings:
- [schema.sql](file:///C:/Users/abono/AppData/Local/agy/bin/compssa-platform/backend/src/models/schema.sql): Blueprint for setting up MySQL tables.
- `User.js`: SQL functions for finding users by email or ID, registering new profiles, and comparing passwords.
- `Event.js`: Database query functions to fetch, edit, and create calendar events.
- `Dues.js`: Database query functions to log Mobile Money transaction receipts, view unpaid student sheets, and update verified records.
