# Is Wemby Playing Tonight?

Public site at `/`, owner control panel at `/admin`. Choose YES, NO, OFF DAY, or QUESTIONABLE. Changes persist and are shared with every visitor. The public page refreshes every 30 seconds. At midnight Central time it displays TBD until you publish a new status (no automatic sports data).

## Local test (Node.js 20+)
No dependencies. In PowerShell: `$env:ADMIN_PASSWORD="your-long-random-password"; npm start`
On macOS/Linux: `ADMIN_PASSWORD='your-long-random-password' npm start`
Visit http://localhost:3000/admin, enter your password and choose a status. Local storage is `.status.json`.

## Deploy on Vercel
1. Upload the contents of this folder to a new GitHub repository, then import it as a Vercel project. Use framework preset Other, no build command, and output directory `public`. Keep the root `api/` folder for the serverless endpoint.
2. Create an Upstash Redis database (or compatible Upstash REST integration). Add `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` in Vercel Project Settings > Environment Variables. Add `ADMIN_PASSWORD` with a long unique password. Never put these values in frontend code or GitHub. Redeploy after setting them.
3. In Vercel project domains, add `iswembyplayingtonight.com` and follow the DNS instructions from Vercel at your registrar.
4. Open `/admin` on the deployed domain, enter the password and click a status. The public page should reflect it. Bookmark the admin page. The admin page itself is reachable but only the password holder can publish updates.

The project has no NBA affiliation and uses no official logos or third-party images. It doesn't fetch game schedules or verify your choices. Production deployment and Redis credentials are not included. Use a hosting plan appropriate for your usage and check provider pricing before launch.

## Contact email and DNS
Set CONTACT_EMAIL in Vercel to the exact mailbox you purchased, then redeploy. The footer link stays hidden until configured. Keep Domain.com nameservers and all email records (MX, SPF, DKIM, DMARC); change only the website A/CNAME records requested by Vercel. Upload the extracted files, not the ZIP itself.
