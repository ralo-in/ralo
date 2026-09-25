# Product details interaction update

## What will change
- Make the complete image area on every product card a clear clickable link to that product’s details page, including its empty-image state.
- Keep the selected product’s full photos, description, specifications, and Enquire Now action in the main details area.
- Replace the detailed list of all remaining products at the bottom with a compact, image-only product gallery linking to each product’s own page.
- Add the existing customer reviews beneath that compact gallery, reusing the current review content already shown on the Home page.
- Add an optional Place field to the Enquire Now popup and save it with the enquiry, while preserving Name, Phone, Email, Message, automatic product enquiry type, and the existing Submit button.

## Technical details
- Reuse the existing product records and stored product images; no sample products or new images will be introduced.
- Use the existing contact `location` field for Place and apply the current database length constraints.
- Preserve desktop and mobile layouts, image loading fallbacks, and product-page navigation.
- Verify the product image click target, related-image links, popup fields, submission payload, and current build status.
