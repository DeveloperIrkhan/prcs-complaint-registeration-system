# IHRA Complaint Portal

Complaint registration and case management portal for the Islamabad Healthcare Regulatory Authority.

## Features

- Public complaint registration with tracking IDs and email updates
- Complaint tracking by tracking ID
- Admin dashboard for complaints, assignments and team management
- Admin approval/rejection of new complaints with email notifications
- Technician dashboard for assigned complaints and status updates
- Two-way messaging on each complaint
- Role-based access control for admin and technician accounts
- Zod validation on every authentication request
- Forced password change for seeded and temporary passwords
- Admin password resets delivered by email with a secure login link

## Tech stack

- Next.js 15 App Router
- React 18 and TypeScript
- MongoDB with Mongoose
- Redux Toolkit and RTK Query
- Zustand
- Tailwind CSS 4
- Zod
- Nodemailer
- bcrypt and JWT (jose and jsonwebtoken)

## Getting started

Install dependencies:

```bash
npm install
```

Create a `.env` file from `.env.example` and fill in the values:

```
MONGO_DB_URL=mongodb://localhost:27017
ACCESS_TOKEN_SECRET=replace-with-a-long-random-string
REFRESH_TOKEN_SECRET=replace-with-a-long-random-string
EMAIL_USER=your-gmail-address@gmail.com
PASS_USER=your-gmail-app-password
COMPLAINT_EMAIL_USER=
COMPLAINT_EMAIL_PASS=
COMPLAINT_EMAIL_FROM=mongo.db@ihra.gov.pk
NEXT_APP_URL=http://localhost:3000
SEED_ADMIN_NAME=Super Admin
SEED_ADMIN_EMAIL=superadmin-ams@ihra.gov.pk
SEED_ADMIN_PASSWORD=Ihra@123
```

Start the development server:

```bash
npm run dev
```

The app creates the default admin automatically on server startup when the database is reachable.

## Default admin

- Email: `superadmin-ams@ihra.gov.pk`
- Password: `Ihra@123`

The first sign-in redirects to the change password page. The dashboard stays locked until a new password is set. Password changes are stored, so the default password is not re-applied on later restarts.

You can also run the seed manually:

```bash
npm run seed
```

## Password reset

Admins can open **Team > All members** and use **Reset** next to any account. A temporary password is generated, hashed and stored, then emailed with the portal login link. The user must choose a new password immediately after signing in.

If email delivery fails, the temporary password is shown once in the admin dialog so it can be shared securely.

## Complaint approvals

Admins review new complaints on **Dashboard > Manage Complaints**. A complaint can be approved or rejected, and the applicant is emailed the decision.

Approval and rejection emails are sent from `mongo.db@ihra.gov.pk`. Set `COMPLAINT_EMAIL_USER` and `COMPLAINT_EMAIL_PASS` to the credentials for that mailbox. If they are not set, the shared `EMAIL_USER` credentials are used, while the From address still defaults to `mongo.db@ihra.gov.pk`. Use `COMPLAINT_EMAIL_FROM` to override the From address.

## Scripts

```bash
npm run dev        # start the development server
npm run build      # production build
npm run start      # start the production server
npm run seed       # create the default admin
npm run typecheck  # run TypeScript checks
```

## Access rules

- Public: home, complaint registration, complaint tracking
- Admin: `/dashboard` and complaint management
- Technician: `/user-dashboard` for assigned complaints
- Authenticated users with a temporary password can only access `/change-password`

## Project structure

```
src/
  app/          routes, layouts and API handlers
  components/   shared UI and feature components
  features/     Redux Toolkit API slices and stores
  helpers/      email, tokens and password helpers
  lib/          database, auth, validation, seed and password utilities
  models/       Mongoose models
  services/     server-side business logic
  store/        Redux store provider
scripts/        standalone seed command
```
