# Port instruction document   
  
# Jersey Genie — Port Instruction  
## New Replit Account Setup  
### Complete this before any build work begins  
  
---  
  
## STEP 1 — IMPORT FROM GITHUB  
  
1. Log into new Replit account  
2. Click "Create Repl"  
3. Select "Import from GitHub"  
4. Paste the Jersey Genie GitHub repository URL  
5. Wait for import to complete  
6. Verify file structure is intact — you should see:  
   - `/pages` or `/app` directory  
   - `/components` directory  
   - `/public` directory  
   - `package.json`  
   - `.env.example` or equivalent  
  
Do not run the project yet. Complete Steps 2 and 3 first.  
  
---  
  
## STEP 2 — ENVIRONMENT VARIABLES  
  
In the new Replit account, open the Secrets panel and re-enter all environment variables. These are not stored in GitHub for security reasons — they must be manually re-entered.  
  
Required variables:  
  
```  
# Supabase  
SUPABASE_URL=  
SUPABASE_ANON_KEY=  
SUPABASE_SERVICE_ROLE_KEY=  
  
# Admin Access  
ADMIN_EMAIL=  
ADMIN_PASSWORD=  
ADMIN_KEY=  
  
# API Football (Port 1)  
API_FOOTBALL_KEY=  
API_FOOTBALL_BASE_URL=https://v3.football.api-sports.io  
  
# Second Data Provider (Port 2 — placeholder, add when confirmed)  
DATA_PROVIDER_2_KEY=  
DATA_PROVIDER_2_BASE_URL=  
  
# Google Sheets  
GOOGLE_SHEETS_ID=  
GOOGLE_SERVICE_ACCOUNT_EMAIL=  
GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY=  
  
# Payment Portals  
PAYFAST_MERCHANT_ID=  
PAYFAST_MERCHANT_KEY=  
PEACH_PAYMENTS_KEY=  
YOCO_SECRET_KEY=  
STRIPE_SECRET_KEY=  
STRIPE_PUBLIC_KEY=  
  
# App  
NEXT_PUBLIC_APP_URL=  
NODE_ENV=production  
```  
  
Leave any unconfirmed values blank for now. The application is scaffolded to handle missing credentials gracefully — blank values will show as DISCONNECTED in the admin API connections panel without breaking the build.  
  
---  
  
## STEP 3 — VERIFY EXTERNAL SERVICE CONNECTIONS  
  
Before running the build, confirm the following services are accessible from the new environment:  
  
| Service | Check | Expected Status |  
|---------|-------|----------------|  
| Supabase | Credentials match project URL | CONNECTED |  
| API-Football | API key valid | CONNECTED |  
| Google Sheets | Service account has edit access to sheet | CONNECTED |  
| Payment portals | Keys present | CONNECTED / DISCONNECTED if TBC |  
  
Connection status for all of these is visible in the admin dashboard API Connections panel once the app is running.  
  
---  
  
## STEP 4 — RUN AND VERIFY  
  
1. Start the Replit instance  
2. Navigate to the app URL  
3. Confirm the following load correctly before proceeding:  
   - [ ] Tunnel view loads on homepage  
   - [ ] Kit room accessible from tunnel  
   - [ ] Locker accessible from kit room  
   - [ ] How It Works page loads  
   - [ ] Terms & Conditions page loads  
   - [ ] Partners page loads  
   - [ ] Auth overlay opens from header button  
   - [ ] Admin dashboard accessible via `/sys/admin?key=[ADMIN_KEY]`  
4. If any of the above fail, resolve before proceeding to the build update prompt  
  
---  
  
## STEP 5 — HAND TO BUILD UPDATE PROMPT  
  
Once the port is confirmed running and all checks pass, proceed to the Build Update Prompt document. Do not begin build work until this step is complete.  
  
---  
  
*Jersey Genie — Lazy Dragon Fruit | World Cup 2026 | Confidential*  
*Port Instruction — Session 5*  
