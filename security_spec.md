# Security Specification - Rouge Store Mahdia

## Data Invariants
1. A product must have a name, price, brand, and category.
2. Prices must be positive numbers.
3. Only authorized administrators can create, update, or delete products.
4. Anyone (authenticated or not) can read the product list.

## The "Dirty Dozen" Payloads (Denial Tests)
1. Creating a product without authentication.
2. Updating a product price to a negative value.
3. Injecting a massive string into the product name.
4. Adding extra fields (e.g., `isPromoted: true`) not in the schema.
5. Deleting a product as a non-admin.
6. Changing a product ID to a path-poisoning string.
7. Modifying `price` with a string instead of a number.
8. Bypassing category enum constraints.
9. Creating an extremely large array of features to exhaust resources.
10. Attempting a batch write that tries to elevate privileges.
11. Spoofing admin email without verification.
12. Listing products with a query that tries to find hidden fields (if any).

## The Test Runner
(Tests will be logically verified in the generated rules)
