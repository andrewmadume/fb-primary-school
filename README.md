# FB Primary School

[Live website](https://fb-primary-school-mutare.the-tasseoma-1204.chatgpt.site) · [GitHub repository](https://github.com/andrewmadume/fb-primary-school)

The live website currently has owner-private access and requires ChatGPT sign-in. This repository stores the complete website source. GitHub Actions runs build and enquiry checks on pushes and pull requests; it does not publish the site. GitHub Pages alone cannot run the secure email Worker.


React + TypeScript + Tailwind CSS, deployed as a self-contained Cloudflare Worker. Lucide icons. All school facts are from the supplied brief. Photography is illustrative and labelled. News is intentionally empty until genuine articles are supplied.

## Develop

`npm install`, `npm run build`, `npm test`, then `npm run dev` (http://127.0.0.1:4173). Rebuild and restart preview after changes.

## Update school content

Edit `src/config.ts`: school identity, logo URL, telephone, email, WhatsApp number (international digits only), social URLs, introduction, vision, mission and admissions details. Replace illustrative image URLs with approved school photographs and update the accompanying labels. A supplied logo replaces the provisional FB emblem.

## Activate enquiries

Email requires server runtime variables: `SCHOOL_EMAIL`, `RESEND_API_KEY`, `EMAIL_FROM` (a verified Resend sender), `TURNSTILE_SITE_KEY` and `TURNSTILE_SECRET_KEY`. Keep secrets in Sites runtime variables, never in frontend configuration or Git. Add the deployed hostname to Turnstile. The public site key is fetched through `/api/config`. Set the visible school email in `src/config.ts` too.

The server validates input, consent, same-origin requests, a honeypot, Turnstile token and hostname. Messages use plain text and a fixed recipient. No enquiry database is used. Provider failures return errors; successful API acceptance does not guarantee final inbox delivery. When contacts or security are unconfigured, no message is sent and the visitor sees an explanation. WhatsApp opens an encoded message for the visitor to send.

Before school-wide launch, supply official contact details, logo, approved school photographs, accurate curriculum/admissions content, full location and school-approved privacy/terms. Site hosting currently retains owner-private access. Audience changes are managed separately through Sites.
