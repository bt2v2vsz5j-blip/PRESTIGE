# PRESTIGE — Luxury Perfume Store

Responsive Arabic-first perfume storefront built as a static website.

## Included
- RTL Arabic storefront with responsive mobile layout
- Product category filters and search
- Product details modal
- Shopping cart with quantity controls and local persistence
- WhatsApp order handoff
- Editorial hero, category panels, brand story and newsletter UI

## Before launch
1. Set `STORE.whatsapp` in `index.html` to the store's international WhatsApp number without + or spaces.
2. Replace sample products, prices, descriptions and photos in the `products` array with the real catalogue.
3. Replace demo delivery and service copy with the store's actual policies.
4. Connect a payment provider and order-management/email service if card payments and automated processing are required.

Product names, images, prices and stock shown are demo content, not confirmed live inventory or pricing.

## Publish
In repository Settings → Pages, select GitHub Actions as the publishing source. The workflow at `.github/workflows/pages.yml` deploys the root directory on pushes to `main`.
