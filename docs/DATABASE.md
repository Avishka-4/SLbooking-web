# Database Schema — PostgreSQL

All tables use `UUID` primary keys generated with `gen_random_uuid()`. Timestamps default to `NOW()`.

---

## Users & Auth

### `users`
| Column | Type | Notes |
|--------|------|-------|
| `id` | UUID PK | |
| `email` | VARCHAR(255) UNIQUE NOT NULL | |
| `password_hash` | TEXT NOT NULL | bcrypt |
| `role` | ENUM('user','admin') | DEFAULT 'user' |
| `is_verified` | BOOLEAN | DEFAULT false |
| `created_at` | TIMESTAMPTZ | DEFAULT NOW() |
| `updated_at` | TIMESTAMPTZ | DEFAULT NOW() |

### `profiles`
| Column | Type | Notes |
|--------|------|-------|
| `id` | UUID PK FK → users.id | CASCADE DELETE |
| `name` | VARCHAR(100) NOT NULL | |
| `phone` | VARCHAR(20) | |
| `location` | VARCHAR(100) | |
| `bio` | TEXT | |
| `avatar_url` | TEXT | S3 URL |
| `joined_date` | TIMESTAMPTZ | DEFAULT NOW() |
| `updated_at` | TIMESTAMPTZ | DEFAULT NOW() |

### `refresh_tokens`
| Column | Type | Notes |
|--------|------|-------|
| `id` | UUID PK | |
| `user_id` | UUID FK → users.id | CASCADE DELETE |
| `token_hash` | TEXT NOT NULL | SHA-256 of the opaque token |
| `expires_at` | TIMESTAMPTZ NOT NULL | |
| `created_at` | TIMESTAMPTZ | DEFAULT NOW() |

---

## Listings

### `listings`
Central table. All category-specific fields live in their own table linked here.

| Column | Type | Notes |
|--------|------|-------|
| `id` | UUID PK | |
| `user_id` | UUID FK → users.id | CASCADE DELETE |
| `category` | ENUM('rental','business','land','vehicle','lifestyle','tutoring') | |
| `title` | VARCHAR(200) NOT NULL | |
| `description` | TEXT | |
| `price` | NUMERIC(12,2) | |
| `price_unit` | VARCHAR(20) | e.g. 'per month', 'per day', 'fixed' |
| `district` | VARCHAR(50) NOT NULL | One of 25 Sri Lanka districts |
| `province` | VARCHAR(50) NOT NULL | |
| `address` | TEXT | |
| `status` | ENUM('active','expired','draft','suspended') | DEFAULT 'draft' |
| `is_featured` | BOOLEAN | DEFAULT false |
| `expires_at` | TIMESTAMPTZ | |
| `view_count` | INTEGER | DEFAULT 0 |
| `created_at` | TIMESTAMPTZ | DEFAULT NOW() |
| `updated_at` | TIMESTAMPTZ | DEFAULT NOW() |

### `listing_images`
| Column | Type | Notes |
|--------|------|-------|
| `id` | UUID PK | |
| `listing_id` | UUID FK → listings.id | CASCADE DELETE |
| `url` | TEXT NOT NULL | S3 URL |
| `sort_order` | SMALLINT | DEFAULT 0 |

### `listing_rentals`
| Column | Type | Notes |
|--------|------|-------|
| `listing_id` | UUID PK FK → listings.id | CASCADE DELETE |
| `property_type` | VARCHAR(50) | apartment, house, room, etc. |
| `bedrooms` | SMALLINT | |
| `bathrooms` | SMALLINT | |
| `area_sqft` | NUMERIC(10,2) | |
| `furnished` | BOOLEAN | |
| `parking` | BOOLEAN | |

### `listing_lands`
| Column | Type | Notes |
|--------|------|-------|
| `listing_id` | UUID PK FK → listings.id | CASCADE DELETE |
| `land_type` | VARCHAR(50) | agricultural, commercial, residential |
| `area_perches` | NUMERIC(10,2) | |
| `road_access` | BOOLEAN | |
| `deed_type` | VARCHAR(50) | |

### `listing_vehicles`
| Column | Type | Notes |
|--------|------|-------|
| `listing_id` | UUID PK FK → listings.id | CASCADE DELETE |
| `vehicle_type` | VARCHAR(50) | car, motorcycle, van, truck |
| `make` | VARCHAR(50) | |
| `model` | VARCHAR(50) | |
| `year` | SMALLINT | |
| `mileage_km` | INTEGER | |
| `fuel_type` | VARCHAR(20) | petrol, diesel, electric |
| `transmission` | VARCHAR(20) | manual, automatic |
| `condition` | VARCHAR(20) | new, used |

### `listing_businesses`
| Column | Type | Notes |
|--------|------|-------|
| `listing_id` | UUID PK FK → listings.id | CASCADE DELETE |
| `business_type` | VARCHAR(50) | |
| `industry` | VARCHAR(100) | |
| `employees` | SMALLINT | |
| `annual_revenue` | NUMERIC(15,2) | |
| `established_year` | SMALLINT | |

### `listing_lifestyle`
| Column | Type | Notes |
|--------|------|-------|
| `listing_id` | UUID PK FK → listings.id | CASCADE DELETE |
| `service_type` | VARCHAR(100) | |
| `availability` | JSONB | e.g. { "days": ["Mon","Tue"], "hours": "9-17" } |

### `listing_tutoring`
| Column | Type | Notes |
|--------|------|-------|
| `listing_id` | UUID PK FK → listings.id | CASCADE DELETE |
| `subject` | VARCHAR(100) | |
| `level` | VARCHAR(50) | primary, secondary, A/L, university |
| `mode` | ENUM('online','in-person','both') | |
| `languages` | TEXT[] | |

---

## Reviews

### `reviews`
| Column | Type | Notes |
|--------|------|-------|
| `id` | UUID PK | |
| `listing_id` | UUID FK → listings.id | CASCADE DELETE |
| `reviewer_id` | UUID FK → users.id | SET NULL |
| `rating` | SMALLINT NOT NULL | 1–5 CHECK |
| `comment` | TEXT | |
| `payment_ref` | VARCHAR(100) | verification reference |
| `created_at` | TIMESTAMPTZ | DEFAULT NOW() |

---

## Messaging

### `conversations`
| Column | Type | Notes |
|--------|------|-------|
| `id` | UUID PK | |
| `listing_id` | UUID FK → listings.id | SET NULL |
| `participant_a` | UUID FK → users.id | NOT NULL |
| `participant_b` | UUID FK → users.id | NOT NULL |
| `created_at` | TIMESTAMPTZ | DEFAULT NOW() |
| `last_message_at` | TIMESTAMPTZ | |

### `messages`
| Column | Type | Notes |
|--------|------|-------|
| `id` | UUID PK | |
| `conversation_id` | UUID FK → conversations.id | CASCADE DELETE |
| `sender_id` | UUID FK → users.id | SET NULL |
| `body` | TEXT NOT NULL | |
| `attachment_url` | TEXT | S3 URL (optional) |
| `read_at` | TIMESTAMPTZ | NULL = unread |
| `created_at` | TIMESTAMPTZ | DEFAULT NOW() |

---

## Payments & Ads

### `ad_packages`
| Column | Type | Notes |
|--------|------|-------|
| `id` | UUID PK | |
| `name` | VARCHAR(100) | e.g. 'Standard 30 days' |
| `category` | VARCHAR(50) | optional category restriction |
| `duration_days` | INTEGER NOT NULL | |
| `price_lkr` | NUMERIC(10,2) NOT NULL | |
| `is_featured` | BOOLEAN | DEFAULT false |
| `is_active` | BOOLEAN | DEFAULT true |

### `payments`
| Column | Type | Notes |
|--------|------|-------|
| `id` | UUID PK | |
| `user_id` | UUID FK → users.id | SET NULL |
| `listing_id` | UUID FK → listings.id | SET NULL |
| `package_id` | UUID FK → ad_packages.id | SET NULL |
| `amount_lkr` | NUMERIC(10,2) NOT NULL | |
| `payment_method` | VARCHAR(50) | |
| `payment_ref` | VARCHAR(100) UNIQUE | gateway reference |
| `status` | ENUM('pending','completed','failed','refunded') | DEFAULT 'pending' |
| `created_at` | TIMESTAMPTZ | DEFAULT NOW() |

---

## Subscriptions

### `tutoring_subscriptions`
| Column | Type | Notes |
|--------|------|-------|
| `id` | UUID PK | |
| `user_id` | UUID FK → users.id | CASCADE DELETE |
| `listing_id` | UUID FK → listings.id | SET NULL |
| `plan` | ENUM('6-month','1-year') | |
| `starts_at` | TIMESTAMPTZ NOT NULL | |
| `expires_at` | TIMESTAMPTZ NOT NULL | |
| `payment_id` | UUID FK → payments.id | |
| `created_at` | TIMESTAMPTZ | DEFAULT NOW() |

---

## Saved / Likes

### `liked_listings`
| Column | Type | Notes |
|--------|------|-------|
| `user_id` | UUID FK → users.id | CASCADE DELETE |
| `listing_id` | UUID FK → listings.id | CASCADE DELETE |
| `created_at` | TIMESTAMPTZ | DEFAULT NOW() |
| PRIMARY KEY | (user_id, listing_id) | |

---

## Key Indexes

```sql
-- Fast listing browse by category + district
CREATE INDEX idx_listings_category_district ON listings (category, district, status);

-- Full-text search fallback (Meilisearch is primary)
CREATE INDEX idx_listings_fts ON listings USING gin(to_tsvector('english', title || ' ' || COALESCE(description, '')));

-- Message inbox query
CREATE INDEX idx_messages_conversation ON messages (conversation_id, created_at DESC);

-- Expiry job
CREATE INDEX idx_listings_expires_at ON listings (expires_at) WHERE status = 'active';

-- Payment lookup by reference
CREATE UNIQUE INDEX idx_payments_ref ON payments (payment_ref);
```

---

## Triggers

```sql
-- Auto-update updated_at on listings
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_listings_updated_at
  BEFORE UPDATE ON listings
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- Same trigger applied to: users, profiles
```
