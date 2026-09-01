# API Reference

All endpoints are under `/api/*` served by Next.js API Routes.  
Base URL (production): `https://slbooking.lk/api`

**Authentication:** JWT via `slb_access` httpOnly cookie. Endpoints marked 🔒 require a valid token.

---

## Auth

### `POST /api/auth/register`
Create a new user account.

**Body:**
```json
{
  "name": "Kasun Perera",
  "email": "kasun@example.com",
  "password": "min8chars",
  "phone": "077 8273 163"
}
```

**Response `201`:**
```json
{
  "id": "uuid",
  "name": "Kasun Perera",
  "email": "kasun@example.com",
  "phone": "077 8273 163",
  "joinedDate": "2024-03-01T00:00:00Z"
}
```
Sets `slb_access` and `slb_refresh` httpOnly cookies.

---

### `POST /api/auth/login`
**Body:** `{ "email", "password" }`  
**Response `200`:** User object (same as register). Sets auth cookies.

---

### `POST /api/auth/logout` 🔒
Revokes the refresh token and clears cookies.  
**Response `204`:** No content.

---

### `POST /api/auth/refresh`
Exchange a valid refresh token cookie for a new access token.  
**Response `200`:** `{ "ok": true }`. Rotates both cookies.

---

### `POST /api/auth/reset-password`
Sends a password-reset email.  
**Body:** `{ "email": "..." }`  
**Response `202`:** `{ "ok": true }`

---

### `GET /api/auth/me` 🔒
Returns the current authenticated user's profile.  
**Response `200`:** User object.

---

## Users

### `GET /api/users/:id`
Get a public user profile.  
**Response `200`:** `{ id, name, avatar_url, bio, joinedDate }`

---

### `PATCH /api/users/me` 🔒
Update the authenticated user's profile.

**Body (all optional):**
```json
{
  "name": "Kasun Perera",
  "phone": "+94711234567",
  "location": "Colombo",
  "bio": "...",
  "avatar_url": "https://s3.amazonaws.com/..."
}
```
**Response `200`:** Updated user object.

---

## Listings

### `GET /api/listings`
Browse listings with filters.

**Query params:**
| Param | Type | Description |
|-------|------|-------------|
| `category` | string | rental, business, land, vehicle, lifestyle, tutoring |
| `district` | string | One of 25 Sri Lanka districts |
| `province` | string | |
| `min_price` | number | |
| `max_price` | number | |
| `status` | string | active (default) |
| `page` | number | DEFAULT 1 |
| `limit` | number | DEFAULT 20, MAX 50 |
| `sort` | string | newest (default), price_asc, price_desc |

**Response `200`:**
```json
{
  "data": [ ...listings ],
  "total": 150,
  "page": 1,
  "pages": 8
}
```
Response is cached in Redis for 5 minutes.

---

### `GET /api/listings/featured`
Returns featured listings (is_featured = true, status = active).  
Cached in Redis.

---

### `GET /api/listings/:id`
Get a single listing with all details.  
**Response `200`:** Full listing object including category-specific fields, images, and host profile.

---

### `POST /api/listings` 🔒
Create a new listing.

**Body:**
```json
{
  "category": "rental",
  "title": "2BR Apartment in Colombo 3",
  "description": "...",
  "price": 65000,
  "price_unit": "per month",
  "district": "Colombo",
  "province": "Western",
  "address": "...",
  "image_urls": ["https://s3.amazonaws.com/..."],
  "details": {
    "property_type": "apartment",
    "bedrooms": 2,
    "bathrooms": 1,
    "furnished": true
  }
}
```
**Response `201`:** Created listing object.

---

### `PATCH /api/listings/:id` 🔒
Update a listing (owner only).  
**Body:** Same shape as POST, all fields optional.  
**Response `200`:** Updated listing.

---

### `DELETE /api/listings/:id` 🔒
Delete a listing (owner or admin).  
**Response `204`:** No content.

---

### `GET /api/listings/mine` 🔒
Returns all listings created by the current user.

---

## Search

### `GET /api/search`
Full-text search powered by Meilisearch.

**Query params:**
| Param | Description |
|-------|-------------|
| `q` | Search query string |
| `category` | Filter by category |
| `district` | Filter by district |
| `page` | Page number |
| `limit` | Results per page (default 20) |

**Response `200`:** Same shape as `/api/listings`.

---

## Likes

### `GET /api/likes` 🔒
Returns listing IDs liked by the current user.  
**Response `200`:** `{ "ids": ["uuid", ...] }`

### `POST /api/likes/:listingId` 🔒
Like a listing. **Response `201`:** `{ "ok": true }`

### `DELETE /api/likes/:listingId` 🔒
Unlike a listing. **Response `204`:** No content.

---

## Reviews

### `GET /api/listings/:id/reviews`
Get all reviews for a listing.  
**Response `200`:** `{ "data": [...reviews], "average": 4.3, "total": 12 }`

### `POST /api/listings/:id/reviews` 🔒
Post a review. Requires a valid `payment_ref`.

**Body:**
```json
{
  "rating": 5,
  "comment": "Excellent property!",
  "payment_ref": "TXN_ABC123"
}
```
**Response `201`:** Review object.

---

## Messages

### `GET /api/conversations` 🔒
List all conversations for the current user.

### `GET /api/conversations/:id/messages` 🔒
Get messages in a conversation (paginated, newest first).

**Query:** `?page=1&limit=30`

### `POST /api/conversations` 🔒
Start a new conversation.

**Body:**
```json
{
  "listing_id": "uuid",
  "recipient_id": "uuid",
  "message": "Hi, is this still available?"
}
```

### `POST /api/conversations/:id/messages` 🔒
Send a message in an existing conversation.  
**Body:** `{ "body": "...", "attachment_url": "..." }`

---

## Uploads

### `POST /api/upload/presign` 🔒
Get a pre-signed S3 URL for direct client upload.

**Body:**
```json
{
  "filename": "photo.jpg",
  "contentType": "image/jpeg",
  "context": "listing",
  "size": 245760
}
```

**Response `200`:**
```json
{
  "upload_url": "https://s3.amazonaws.com/...?X-Amz-Signature=...",
  "public_url": "https://slbooking-uploads.s3.amazonaws.com/listings/uuid.jpg",
  "expires_in": 300
}
```

Client uploads the file directly to `upload_url` via `PUT`, then saves `public_url` to the listing.

---

## Payments

### `GET /api/payments` 🔒
List payment history for the current user.

### `POST /api/payments/initiate` 🔒
Initiate payment for an ad package.

**Body:**
```json
{
  "listing_id": "uuid",
  "package_id": "uuid"
}
```
**Response `200`:** `{ "payment_id": "uuid", "redirect_url": "..." }`

### `POST /api/payments/webhook`
Payment gateway webhook (not authenticated, verified by signature).

---

## Subscriptions

### `GET /api/subscriptions/tutoring` 🔒
Get active tutoring subscription for the current user.

### `POST /api/subscriptions/tutoring` 🔒
Create or renew a tutoring subscription.

**Body:**
```json
{
  "listing_id": "uuid",
  "plan": "6-month",
  "payment_id": "uuid"
}
```

---

## Admin

All admin endpoints require `role = admin`.

### `GET /api/admin/listings`
All listings with status filter. `?status=active|expired|suspended`

### `PATCH /api/admin/listings/:id`
Update any listing field including `status`, `expires_at`, `is_featured`.

### `DELETE /api/admin/listings/:id`
Hard-delete a listing.

### `GET /api/admin/users`
List all users.

### `PATCH /api/admin/users/:id`
Update user role or verification status.

---

## Error Format

All errors return:
```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Email is already registered"
  }
}
```

| HTTP Status | Meaning |
|-------------|---------|
| 400 | Validation error / bad request |
| 401 | Not authenticated |
| 403 | Authenticated but not authorised |
| 404 | Resource not found |
| 409 | Conflict (e.g. duplicate email) |
| 422 | Business rule violation |
| 500 | Internal server error |
