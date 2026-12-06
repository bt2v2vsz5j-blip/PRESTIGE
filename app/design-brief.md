# PRESTIGE storefront design brief

## Design read
A Mauritanian fragrance house for shoppers who want to discover designer, niche and Golden Collection scents in a quantity that suits their budget.

## Concept spine
**The Scent Cabinet**. The store feels like opening a carefully curated perfume cabinet: each fragrance is presented as an object worth discovering, and each volume is a considered way to experience it.

## Delivery tier
Cinema. A continuous product film is controlled by the visitor's scroll, with the shopping catalogue and buying actions remaining ordinary, accessible page content.

## Brand constraints
Preserve the existing PRESTIGE wordmark and original mark extracted from the current storefront. Preserve the established cream, dark ink and muted gold palette. Keep French as the initial language and provide a complete Arabic RTL switch. Preserve the existing WhatsApp ordering channel and TikTok account.

## Locked palette
- Paper: `#F7F3EC`
- Soft surface: `#EDE5D8`
- Ink: `#0F0F0F`
- Muted ink: `#6B645A`
- Signature gold: `#B8976A`
- Hairline: `#D9CFBF`
The exact palette is retained because the user explicitly chose to preserve the existing PRESTIGE identity.

## Locked type
Cormorant Garamond for expressive fragrance headlines; Inter for French interface and body copy; Tajawal with Amiri fallback for Arabic interface and body copy. This pairing continues the current storefront's typographic character.

## Previous-build identity ledger
No prior website-builder build exists in this project. The current live PRESTIGE site is the brand source of truth. Preserve its identity rather than inventing a replacement.

## Animation mode
Animation mode: animated-website

## Journey block
- Journey shape: `single-shot`. One perfume image becomes one continuous 15-second product film; no multi-world seams are needed.
- Journey: (1) the full bottle establishes the fragrance, (2) the camera moves closer through the bottle silhouette, (3) the glass and label become the focal point, (4) the move resolves on a refined close-up beauty state.
- World grammar: the existing product photograph, warm paper background, restrained gold light, locked exposure, no text embedded in footage, and a centered-right product composition with negative space for HTML copy.
- Mobile framing: a dedicated 720 x 1280 encode keeps the product in the center-safe region and moves the chapter copy to the lower portion of the viewport.
- Delivery budget: one compressed desktop MP4 and one lighter mobile MP4, both under the template's 32 MiB / 16 MiB limits.
- Motion implementation note: the account currently has only 0.15 generation credits and the TikTok page does not expose an importable source file to this environment. The film is therefore a handcrafted continuous camera move from PRESTIGE's own product photography, not a paid AI-generated 3D render. The scroll-scrub runtime remains in place and can accept a closer video match when the source clip is uploaded.

## Section plan
1. Cinematic opening: full-bleed scroll-controlled product film, fixed brand navigation.
2. Brand introduction: quiet editorial statement with the preserved monogram.
3. Collection cabinet: asymmetric collection tiles for Niche, Designer, Golden Collection and a clearly marked upcoming Dupe collection.
4. Catalogue: searchable and filterable product grid with brand, collection and current prices.
5. Sampling: editorial split layout explaining 10 ml and larger decant options with live price examples from the catalogue.
6. Ordering: three-step horizontal process, followed by delivery expectations.
7. Brand contact: oversized wordmark and direct WhatsApp / TikTok destinations.
The compact store footer follows the seven sections and is not a display section.

## Asset plan
Use the existing PRESTIGE logo and 56 authentic product photographs from its active public catalogue. Preserve the 141 current active product records and their actual prices. Create a desktop and mobile film from an existing product photo, exact first-frame posters from each encoded clip, a favicon family, web manifest, seven section design boards, and a social / marketplace cover composed from the same real product photography. No stock imagery or invented product labels.

## CTA inventory
- Header cart: compact outlined shopping-bag control.
- Hero: large text-led discovery link with a moving arrow.
- Collection tiles: whole-tile selection with a sliding label.
- Product cards: open a product detail sheet.
- Product sheet: solid gold add-to-cart action.
- Cart: full-width WhatsApp order action.
- Contact: large WhatsApp link and separate TikTok text link.
Each intent has its own interaction treatment; there is no site-wide generic button class.

## Commerce rules
Use the current catalogue's MRU prices and the current 10 ml / full-bottle price logic. Support 10, 20, 30 and 50 ml where the product's minimum and maximum allow them, plus a full bottle where a full-bottle price exists. Delivery is confirmed with PRESTIGE. Checkout opens a prepared WhatsApp order to the existing store number; no unsupported card-payment gateway is implied.
