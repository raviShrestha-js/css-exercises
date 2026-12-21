# Harbourline Transfers: airport & cruise transfer website

A static website (HTML, CSS, JavaScript) for booking Sydney Airport and cruise terminal transfers.
No server or database is needed: it can be hosted for free.

> **"Harbourline Transfers", the phone number, email, ABN and all prices are placeholders.** Replace them before going live.

## Pages

| File | Page |
|---|---|
| `index.html` | Home, with an instant price box |
| `book.html` | Full booking form with a live price calculator |
| `thank-you.html` | Shown after a booking or contact form is sent |
| `airport-transfers.html` | Sydney Airport transfers |
| `cruise-transfers.html` | OPC & White Bay cruise transfers |
| `fleet.html` | Vehicles |
| `service-areas.html` | Price table + suburbs by zone (built automatically from `pricing.js`) |
| `airport-to-newcastle.html` | Example **route page** for Google. Copy it to make more (see below) |
| `faq.html` | FAQs |
| `contact.html` | Contact details + message form |
| `terms.html`, `privacy.html` | Placeholder terms and privacy policy |

## Where to change things

| To change… | Edit |
|---|---|
| Business name, phone, WhatsApp, email, ABN, hours | `js/site.js` (the `SITE` settings at the top) |
| Menu links, header, footer | `js/site.js` |
| **Prices, zones, suburbs, vehicles, extras, night surcharge, return discount** | `js/pricing.js` |
| Colours and fonts | `css/styles.css` (the `:root` section at the top) |
| Page text | the matching `.html` file |
| Browser tab titles & Google descriptions | `<title>` and `<meta name="description">` in each `.html` file |

The business name also appears in each page's `<title>`. Use find-and-replace across the folder
to change "Harbourline Transfers".

### How pricing works

- Each suburb belongs to a **zone**. Each zone has a one-way price per vehicle.
- Price = zone price for the chosen vehicle
  - \+ 15% for pickups 10pm–5am
  - \+ child seats / extra stops (per trip)
  - \+ meet & greet (per pickup at a terminal)
  - × 2 for return trips, then − 5% return discount
- If the suburb isn't in the list, the form still sends, with the price marked **TBC** so you can quote by SMS.
- Airport ↔ cruise terminal trips use the zone set in `terminalToTerminalZone`.

To add a suburb, add its name to the right zone's `suburbs` list in `js/pricing.js`.

### Adding more route pages (good for Google)

1. Copy `airport-to-newcastle.html` → e.g. `airport-to-campbelltown.html`.
2. Change the `<title>`, `<meta name="description">`, headings and text.
3. Change `data-from-zone="z7"` to the right zone (`z4` = South-West for Campbelltown).
4. Change the booking link: `book.html?pickup=syd-t1&suburb=Campbelltown`.
5. Link to it from the footer (`js/site.js`) or `service-areas.html`.

## Try it on your computer

Open `index.html` in your browser, or for a more realistic test run a small local server in this folder:

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

(The booking form only *sends* once it's hosted on Netlify. Locally it just shows an error page after submitting.)

## Going live (free hosting with Netlify)

1. Create a free account at netlify.com and choose **Add new site → Deploy manually**.
   Drag this `sydney-transfers` folder onto the page, or connect your GitHub repository and set the
   **base directory** to `sydney-transfers`.
2. **Forms:** in Netlify go to *Forms* and enable form detection, then redeploy. Bookings (`booking` form)
   and messages (`contact` form) appear there. Under *Forms → Form notifications* add an email
   notification so every booking is emailed to you. The free plan includes a limited number of form
   submissions per month.
3. **Domain:** buy your `.com.au` (needs an ABN), then in Netlify go to *Domain management → Add domain*
   and follow the DNS steps. HTTPS is set up for you for free.
4. **Payments:** create a Stripe account. For each confirmed booking, create a **Payment Link** for the
   quoted amount in the Stripe dashboard and SMS or email it to the customer.
5. **Google:** create a free Google Business Profile, and add the site to Google Search Console.

### Using Formspree instead of Netlify Forms

If you host somewhere else (e.g. Cloudflare Pages or GitHub Pages), sign up at formspree.io, create a form,
and change the `<form ...>` opening tag in `book.html` and `contact.html` to:

```html
<form id="booking-form" action="https://formspree.io/f/YOUR_FORM_ID" method="POST">
```

## Before launch checklist

- [ ] Real business name, logo, phone, email, ABN in `js/site.js`
- [ ] Your NSW Point to Point authorisation number in `js/site.js` (`p2pAuth`)
- [ ] Your real prices in `js/pricing.js`
- [ ] Check claims match how you operate (free waiting time, tolls included, cancellation policy)
- [ ] Replace the sample reviews on the home page with real ones
- [ ] Replace emoji pictures with real photos of your vehicles (`images/` folder)
- [ ] Have your terms and privacy policy checked
- [ ] Check current pre-booked pickup areas at Sydney Airport and the cruise terminals
- [ ] Test a booking end to end after deploying
