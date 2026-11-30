# Test-set attribution

`products.json` in this folder was fetched from **Open Food Facts** (https://world.openfoodfacts.org) on the date shown in the file. It is a small sample (at most 100 products) used **only to test the DIRAA CARE matching engine and label reading**.

## Source and licence (as stated in the Open Food Facts API documentation, https://openfoodfacts.github.io/openfoodfacts-server/api/)

- The Open Food Facts database is available under the **Open Database License (ODbL)**: https://opendatacommons.org/licenses/odbl/1.0/
- The individual contents of the database are available under the **Database Contents License (DbCL)**: https://opendatacommons.org/licenses/dbcl/1.0/
- Product images are available under the **Creative Commons Attribution ShareAlike (CC BY-SA 3.0)** license: https://creativecommons.org/licenses/by-sa/3.0/deed.en. Images are not committed to this repository; the eval script downloads them to a git-ignored folder.
- Each record links to its Open Food Facts product page (`product_url`); the contributors of the data are the Open Food Facts community.
- Open Food Facts states: "Data in the Open Food Facts database is provided voluntarily by users who want to support the program. As a result, there are no assurances that the data is accurate, complete, or reliable."

The documentation points to https://wiki.openfoodfacts.org/ODBL_License for the exact attribution guidelines. That page could not be read during this work (it was blocked to automated access), so the exact attribution wording is **UNVERIFIED**. Check it before any reuse beyond internal testing.

## How this data may be used here

- Testing only. It is never shipped in the app, never loaded into `data/rules.json`, and never treated as medical evidence.
- Ingredient texts can be wrong, incomplete or in a different language than the photo.
- The data is retrieved with the documented v2 search filters (country, allergen, ingredient tags) and kept only if it has ingredient text. Raw API responses are cached in `.cache/` (git-ignored).
