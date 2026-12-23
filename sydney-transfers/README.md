# Airport and cruise transfer website

Plain HTML, CSS and JavaScript. There is nothing to install, and it can be hosted free.
"Harbourline Transfers", the contact details and **every price** are placeholders.

## Look at it

Double-click `index.html`. Or, closer to the real thing:

```bash
python3 -m http.server 8000     # then open http://localhost:8000
```

Sending a booking only works once the site is on Netlify. Until then the form says it was not
sent and offers WhatsApp or email instead, which is also what customers see if anything breaks.

## Change it

| To change | Edit |
|---|---|
| Name, phone, email, ABN, waiting time, cancellation rules, reviews | `js/site.js` |
| Prices, suburbs, vehicles, extras, night surcharge, return discount | `js/pricing.js` |
| The "Sydney Airport to …" pages and the map | `tools/routes.js` |
| Words on a page | that page's `.html` file |
| Colours | the top of `css/styles.css` |
| Menu and footer | `header` and `footer` in `tools/build.js` |

Then run this, which needs [Node.js](https://nodejs.org) and nothing else:

```bash
node tools/build.js     # copies your details and prices into every page, checks for broken links
node --test             # checks the prices add up
```

In the `.html` files, leave anything between `<!-- build:… -->` and `<!-- /build:… -->` alone, and
do not edit `airport-to-*.html`. The build rewrites those.

## Put it online

1. In [Netlify](https://www.netlify.com), import this repository and set **Base directory** to `sydney-transfers`.
   Every push then rebuilds the site.
2. Turn on **Forms → form detection**, deploy again, then add an email notification for the
   `booking` and `contact` forms. Without the notification you will not hear about bookings.
3. Add your domain, put it in `url` in `js/site.js`, and push. That turns on the sitemap,
   the Google business data and the picture shown when someone shares a link.
4. Send yourself a test booking from your phone.

Card payments: send each confirmed customer a Stripe Payment Link for the quoted total.

Using Formspree instead: change `action="thank-you.html"` in `book.html` and `contact.html` to your Formspree address.

## Before launch

- [ ] Your real details in `js/site.js` (the build lists what is missing)
- [ ] Your real prices in `js/pricing.js`, including the separate Western Sydney Airport list
- [ ] Every promise is true for you: free waiting, flight watching, tolls included, texts the day before, child seats, cancellation
- [ ] NSW Point to Point authorisation in place, and the number in `js/site.js`
- [ ] Drive times and distances in `tools/routes.js` and `js/pricing.js` checked by someone who drives them
- [ ] `terms.html` and `privacy.html` checked by a professional
- [ ] Real reviews only. That section stays hidden until you add some
- [ ] A test booking received

The font is Overpass, based on the lettering on highway signs, under the SIL Open Font License (`fonts/`).
