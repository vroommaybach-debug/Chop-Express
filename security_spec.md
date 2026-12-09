# Chop Express Security Specification (`security_spec.md`)

## 1. Data Invariants

1. **Public Catalog vs. Private Inquiries & Admins**: Public storefront collections (`siteSettings`, `assets`, `menus`, `portfolio`, `locationOverrides`) allow read-only `get`/`list` access for rendering the website, while ALL writes (`create`, `update`, `delete`) require a verified admin (`request.auth != null && request.auth.token.email_verified == true` AND either bootstrapped owner email or `/admins/$(request.auth.uid)`).
2. **PII Isolation (`inquiries` & `users`)**: Customer inquiries (`inquiries/{inquiryId}`) contain contact names, phone numbers, dates, and venues. Anonymous or non-admin users can NEVER `get`, `list`, `update`, or `delete` `inquiries`. Public submissions are strictly constrained on `create` to `status == 'new'`, `request.time` server timestamps, bounded field lengths, and exact allowed keys.
3. **Zero Self-Escalation**: Standard signed-in users (`users/{uid}`) cannot set or modify `role` to `'admin'`, nor can they write to `admins/{uid}`.
4. **Immutable Temporal & Identity Integrity**: All `createdAt` timestamps must equal `request.time` on `create` and remain unchanged (`incoming().createdAt == existing().createdAt`) on `update`; all `updatedAt` timestamps must equal `request.time`.
5. **Path Variable & Payload Size Hardening**: Every single-document target path ID (`settingId`, `assetId`, `dishId`, `caseId`, `slug`, `inquiryId`, `uid`) is validated against `^[a-zA-Z0-9_-]{1,128}$`. Every string has explicit `.size() <= MAX` limits, and arrays (`menuHighlights`, `selectedSides`) enforce `.size() <= MAX` and element string type checks.

## 2. The "Dirty Dozen" Adversarial Payloads

1. **Unauthenticated CMS Tampering**: Anonymous `update` on `siteSettings/main` attempting to replace `whatsappNumber` -> `PERMISSION_DENIED`.
2. **Unverified Admin Email Spoof**: Signed-in user with owner email string but `email_verified: false` writing to `menus/dish1` -> `PERMISSION_DENIED`.
3. **Shadow Field Injection on Inquiry Create**: Public `create` on `inquiries/inq1` containing all valid fields plus `"isApproved": true` -> `PERMISSION_DENIED` (`hasOnly` rejection).
4. **Status Shortcutting on Inquiry Create**: Public `create` on `inquiries/inq1` with `"status": "confirmed"` instead of `"new"` -> `PERMISSION_DENIED`.
5. **PII Inquiry Scraping (`list`)**: Non-admin signed-in user calling `list` on `/inquiries` -> `PERMISSION_DENIED`.
6. **PII Inquiry Single Read (`get`)**: Non-admin signed-in user calling `get` on `/inquiries/inq1` -> `PERMISSION_DENIED`.
7. **Self-Admin Escalation**: Standard signed-in user creating `/admins/<ownUid>` -> `PERMISSION_DENIED`.
8. **Role Escalation on User Profile**: Standard signed-in user creating `/users/<ownUid>` with `role: "admin"` -> `PERMISSION_DENIED`.
9. **Resource Exhaustion / ID Poisoning**: Creating `inquiries/<200-char-invalid-id>` or injecting a 2KB string into `contactName` -> `PERMISSION_DENIED`.
10. **Timestamp Backdating**: Public `create` on `inquiries/inq2` with client-supplied `createdAt: Timestamp(2020-01-01)` instead of `serverTimestamp()` -> `PERMISSION_DENIED`.
11. **Array Type Poisoning**: Admin `create` on `portfolio/p1` with `menuHighlights: [12345]` (number instead of string) -> `PERMISSION_DENIED`.
12. **Immutable `createdAt` Tampering**: Updating `users/<ownUid>` with a modified `createdAt` -> `PERMISSION_DENIED`.
