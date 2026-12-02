# Synapse

A website (installable on phones) that helps people in Lagos living with pain find the right help:
pain relief, physiotherapy or a doctor.

## What is built so far (Month 1 of the plan)

| Screen | Address | Status |
|---|---|---|
| Home page with "Where does it hurt?" | `/` | Done |
| Pain check: consent, body map (front and back), warning signs, 0-10 faces, questions one per screen with a progress bar | `/check` | Done |
| Danger check, "Go to a hospital now" with 112 / 767 and Lagos hospitals | inside `/check` | Done, runs on the server |
| Result page with options, self-care tips, "guide, not a diagnosis" | inside `/check` | Done |
| Pain relief shop: safety questions, limits, "follow the dose on the pack" | `/shop` | Done, payment not connected yet |
| Physio list and booking (clinic / home / video) | `/physio` | Done, **sample physios** |
| Doctor request form | `/doctor` | Collects requests; consults are Month 2 |
| Database design with privacy rules (RLS) | `supabase/migrations/0001_init.sql` | Written, not yet loaded |

### Safety rules built in
- The danger check runs on the server twice (straight after the warning-signs screen and again at the end). The app refuses to give any result if the warning-signs question was not answered.
- Tapping the chest on the body map, or being pregnant with stomach/pelvic pain, always leads to "Go to a hospital now".
- Results always say "This looks like it may need…", never "You have…".
- Shop: any "yes" to the safety questions blocks pain relief medicines (heat packs and supports are still allowed) and suggests a doctor.
- Limits per order and per month, checked on the server before payment. Repeat pain relief for over 2 weeks prompts a doctor visit.
- Tramadol, codeine and other controlled painkillers can never be sold. The server checks every order, and the database refuses to store such products.
- Health answers are only kept if the user agrees. Every urgent result and every blocked order is logged for review.

## Demo mode
Without Supabase keys the app runs in **demo mode**: it works fully, but nothing is saved after a restart.
Physios, prices and hospital details are placeholders and must be checked before launch.

## What is needed from you next
1. **Supabase account** (supabase.com): create a project, paste `supabase/migrations/0001_init.sql` into the SQL Editor and run it, then copy the project URL and service role key.
2. **Vercel account** (vercel.com): import this GitHub repository and add the keys from `.env.example` under Environment Variables. Vercel then gives you a live web address.
3. **Paystack** and **Termii** accounts, so payments and SMS/WhatsApp notifications can be connected.
4. Real partners: licensed pharmacy, physios, doctors (licence numbers), and confirmed hospital details.

## Still to build
Phone + OTP login, user account page, provider dashboard, admin dashboard, Paystack payment, SMS notifications,
pain diary (Month 2), video consults (Month 2), lab tests (Month 3).

## For developers
```
npm install
npm run dev      # http://localhost:3000
npm test         # safety and routing tests
npm run build
```
Main logic: `src/lib/danger.ts` (danger check), `src/lib/routing.ts` (results), `src/lib/safety.ts` (shop rules).
