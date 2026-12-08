# Zaware — React + Express + SQLite + Admin Panel

This project is rebuilt from the Zaware ZIP you uploaded. It keeps the original Zaware HTML, CSS, JavaScript, images and page layouts in `legacy/`, and uses them inside a React/Vite application. An Express API and SQLite database provide the backend.

## What is included

- Original public website pages: Home, About, Services, Clients, Insights, Partnership and Contact
- Original design assets, styles, navigation and page scripts preserved
- React + Vite frontend
- Express backend API
- SQLite database, created automatically on first start
- Admin login and dashboard
- Contact enquiries saved to the database; admin can view, update status and delete them
- Page content editor for all seven original pages
- Add, edit, publish/hide and delete Clients, Services and Insights
- Admin account management (create and delete admin accounts)
- Change admin password
- Basic API rate limiting and hashed admin passwords

The uploaded website did not contain a public customer sign-up/login area, so this version does not invent a visitor account system. Admin accounts are managed inside the Admin Panel.

## Requirements

- Node.js 18 or newer
- VS Code
- Internet connection for the first `npm install` (to download project packages and Google Fonts / any original CDN assets)

## Run on Windows (PowerShell)

1. Extract `zaware-react-fullstack.zip` into a new folder.
2. Open that extracted `zaware-react-fullstack` folder in VS Code (not the ZIP file).
3. In VS Code, choose **Terminal → New Terminal**.
4. Install packages:

   ```powershell
   npm.cmd install
   ```

5. Start the website and backend together:

   ```powershell
   npm.cmd run dev
   ```

6. Open the public website: http://localhost:5173
7. Open the Admin Panel: http://localhost:5173/admin

Keep the terminal open while using the website. Press `Ctrl + C` in that terminal to stop the servers.

If PowerShell shows an `npm.ps1` execution-policy error, use `npm.cmd` exactly as written above. You do not need to change PowerShell security settings.

## First admin login

For a fresh database, the default local login is:

- Username: `admin`
- Password: `ChangeMe123!`

After logging in, open **Settings** and change the password. Under **Admin users**, you can create additional admin accounts.

Optional: to set credentials before the first start, copy `.env.example` to `.env` and edit it. In PowerShell:

```powershell
Copy-Item .env.example .env
notepad .env
```

Set a unique `JWT_SECRET` and a strong `ADMIN_PASSWORD`. If the database already contains an admin account, changing `ADMIN_PASSWORD` in `.env` will not overwrite that existing account; use the Admin Panel's password settings instead.

## Admin Panel sections

- **Overview:** counts for enquiries, clients, services, insights and pages
- **Enquiries:** read messages from the Contact form, change their status, or delete them
- **Pages / Content:** edit the HTML content of the original pages; make a backup before large edits
- **Clients / Services / Insights:** manage the records displayed in the matching website cards/sections
- **Admin users:** add or remove admin accounts
- **Settings:** change your own password

## Database and backup

The database is created at `server/data/zaware.sqlite`. It stores page content, enquiries, managed cards and admin accounts. Do not delete this file if you want to keep your changes. To back it up, stop the server and copy the SQLite file to a safe location.

The untouched uploaded website files remain in `legacy/`. They are kept as a source backup and should not be deleted.

## Production deployment notes

- This ZIP is a local development build; it is not deployed automatically.
- The SQLite database needs persistent disk storage. Deploy the Express server to a host that supports a persistent disk. Do not deploy this SQLite setup as a serverless-only Vercel function with temporary filesystem storage.
- Configure strong `JWT_SECRET`, `ADMIN_USERNAME` and `ADMIN_PASSWORD` environment variables before production deployment. Never use the default local password or example JWT secret on a public server.
- Contact submissions are stored in the database and shown in Admin → Enquiries. Automatic email notifications are not configured yet; an SMTP or email-provider integration would be a separate deployment step.
- Test all pages and contact submission on the chosen production host before pointing the live domain to it.

## Useful commands

```powershell
npm.cmd install
npm.cmd run dev
npm.cmd run build
npm.cmd start
```
