# Putting the site live on Hostinger, on surfbrothers.in

The site is a Next.js app. Hostinger runs Next.js apps on its **Business** web hosting plan and all
**Cloud** plans (not on Single or Premium). It builds straight from this GitHub repo and rebuilds on
every push, so changes made here go live on their own.

## 1. Buy the plan
Hostinger → Web hosting → **Business** (or Cloud Startup). Skip the free domain offer: we already own
surfbrothers.in at GoDaddy.

## 2. Connect the repo (about 10 minutes)
1. hPanel → **Websites → Add website → Node.js web app**.
2. Choose **Import Git repository**, sign in to GitHub and allow access to `Grugar96/MulkiSurfBrothers`.
3. Branch: the production branch (currently `claude/session-kcewnz`; later we can rename it `main`).
4. Framework: **Next.js** (auto-detected). Build command `npm run build`, start command `npm start`,
   Node version 20 or newer.
5. Add the environment variables from `.env.example` (at least `NEXT_PUBLIC_SITE_URL`).
6. Deploy. Hostinger gives a temporary address: check every page there before moving the domain.

## 3. Point surfbrothers.in at Hostinger
Pick one:
- **Easiest:** in GoDaddy → My Products → surfbrothers.in → DNS → **Nameservers → Change → I'll use my own**,
  and enter the two Hostinger nameservers shown in hPanel (e.g. `ns1.dns-parking.com`, `ns2.dns-parking.com`).
  Hostinger then manages DNS and SSL for you.
- **Keep DNS at GoDaddy:** in GoDaddy DNS, set the `A` record for `@` to the IP shown in hPanel and a
  `CNAME` for `www` pointing to `surfbrothers.in`. Remove any old GoDaddy "parked" A records.

Then in hPanel add surfbrothers.in to the website and turn on the free SSL. DNS usually takes 1–4 hours,
sometimes up to 24. Email on the domain (if any) keeps working only if its MX records are copied over.

## 4. After it is live
- Keep the Vercel project for a week as a fallback, then delete it (Vercel's free plan is non-commercial).
- Submit `https://surfbrothers.in/sitemap.xml` in Google Search Console.
- Update the website link on the Google Business profile and Instagram bio.

## Making changes later
- **With Claude:** ask in the SurfBrothers project. Claude edits the code and pushes to GitHub; Hostinger
  rebuilds and the change is live in a few minutes.
- **Yourself:** on github.com open `lib/site.js` (prices, text, FAQs, places, links), click the pencil,
  edit, **Commit**. Same automatic rebuild. Photos and clips live in `public/img` and `public/video`.
- If a rebuild fails, the old version stays up. Check the build log in hPanel → your website → Deployments.
