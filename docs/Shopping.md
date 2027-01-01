# Storefront merchandising

## Catalogue

The public ERP feed remains authoritative. Set prices, stock and variant overrides in the ERP. A product with variants starts at its lowest available option price. A delivery estimate covers one item and the selected courier service. Checkout obtains a new quote for the entire bag.

Run `node scripts/sync-public-products.mjs` and `npx tsx scripts/catalogue-gaps.ts > ../catalogue-gaps.csv` to review missing details by SKU. The sync script refreshes the generated snapshot. Keep private supplier data and unpublished records out of the snapshot.

Use explicit units for dimensions, weight, frame_dimensions and glass_dimensions. The storefront also recognises hanging_hardware, packaging_details, care_instructions, dispatch_time, personalization_options (list) and dimensions per variant. Publish those fields through the public product feed. Product-specific fallbacks in src/lib/studio-details.ts come from studio gallery guides and captions. Update them when a design changes. Verify inconsistent units on the key cabinet guide with the studio.

Optional giftOccasions, giftRecipients and giftStyles arrays take part in matching. Use giftEligible=false to exclude a piece. Test each new grouping against quantity, packaging costs and selected variant stock.

## Reviews

Add only approved public text to src/data/approved-stories.json. Each entry needs a unique id, the customer's approved display name in name and their exact quote. Optional context, photoUrl (local public image path), integer rating from 1 to 5 and verifiedPurchase are supported. Confirm purchase against studio records before setting verifiedPurchase. Obtain separate photo permission. Keep contact details, order numbers and consent records private. Empty lists leave the home page section hidden.

## Measurement

The existing browser dataLayer receives view_item, add_to_cart, begin_checkout, purchase, gift_quick_start_selected, gift_recommendations_viewed, gift_bundle_added_to_cart and whatsapp_click. Only verified payments produce purchase. WhatsApp clicks measure intent. No message text, customer address or PIN is included. No new external tracker is loaded.

Use an approved analytics destination to group the purchase funnel by device and count unique transactions by transaction_id. Compare gift_bundle_added_to_cart against gift_recommendations_viewed in the same sessions. Compare checkouts and purchases over the same time window and use revenue divided by unique orders for average order value.
