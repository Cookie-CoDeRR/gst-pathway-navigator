# Pathway — a GST registration navigator (concept prototype)

A clickable prototype of one product idea: a small business owner answers six questions about
their business, and the app works out which GST registration requirements apply to them, quotes
the official line behind each determination, says plainly when the facts do not settle it, and
then produces a document checklist and a filled draft.

It is **not** a form filler and **not** an advisor. It is a demonstration of the determination
layer: change one answer and the whole pathway re-derives, with the reason for each change shown.

## Run it

```bash
node server.js
```

Then open port 8080. In a Codespace the port is forwarded and made public by
`.devcontainer/devcontainer.json`.

There is no build step, no framework, no backend and no data collection. `index.html` is the
shell, `app.js` holds the rule set and the UI. All answers live in memory in the browser tab.

## What it models

Five requirements, each traceable to a quoted source shown on the card:

1. **Section 22(1)** — liability to register when aggregate turnover crosses ₹20 lakh (₹10 lakh
   in the special category States).
2. **Section 24(i)** — compulsory registration for any inter-State taxable supply.
3. **Section 24(ix)** — compulsory registration for supplying through an e-commerce operator
   that collects tax at source.
4. **Notification 10/2019** — the ₹40 lakh exemption for exclusive suppliers of goods, with its
   exclusions (section 24 cases, the listed goods, the listed States).
5. **Notification 34/2023** — the conditional exemption for goods suppliers on a marketplace,
   with conditions (i)–(vii) visible on the card and an unresolved state when a required fact is
   missing.

## What it deliberately does not do

- No rule is asserted without a quoted source beside it.
- No form number, fee, scheme name or helpline number is shown unless it appears in a quoted source.
- Cases the prototype does not model are marked unresolved rather than guessed. That includes the
  services-side relaxations for e-commerce suppliers (Notification 65/2017) and the other
  compulsory categories in section 24.
- Special category State limits are applied only for Manipur, Mizoram, Nagaland and Tripura, as the
  CBIC explainer states them.
- The draft collects no real data: PAN, address and enrolment number are shown as open items.

## Sources

- CGST Act s.22 — https://taxinformation.cbic.gov.in/content/html/tax_repository/gst/acts/2017_CGST_act/active/chapter6/section22_v1.00.html
- CGST Act s.24 — https://taxinformation.cbic.gov.in/content/html/tax_repository/gst/acts/2017_CGST_act/active/chapter6/section24_v1.00.html
- Notification 34/2023-Central Tax — https://www.gstcouncil.gov.in/sites/default/files/2024-05/gst-ct-34-2023.pdf
- Notification 10/2019-Central Tax — https://gstcouncil.gov.in/sites/default/files/2024-05/notfctn-10-central-tax-english-2019.pdf
- "Registration under GST Law", DGTS/CBIC — https://gstcouncil.gov.in/sites/default/files/e-version-gst-flyers/Registration_under_GST_Law_new.pdf

Concept prototype, not tax advice.
