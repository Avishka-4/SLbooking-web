-- Pricing update: listing packages, sponsored ads, and purchased duration.

ALTER TABLE payments
  ADD COLUMN IF NOT EXISTS duration_days INTEGER CHECK (duration_days > 0);

-- Retire the previous generic packages without deleting historical references.
UPDATE ad_packages
SET is_active = false
WHERE category IS NULL
   OR category IN ('rental', 'lifestyle', 'business', 'land', 'sponsored_image', 'sponsored_video');

INSERT INTO ad_packages (name, category, duration_days, price_lkr, is_featured, is_active)
SELECT package.name, package.category, package.duration_days, package.price_lkr, false, true
FROM (VALUES
  ('Rental 1 Month',        'rental',          30,  400::NUMERIC),
  ('Rental 2 Months',       'rental',          60,  600::NUMERIC),
  ('Rental 6 Months',       'rental',         180, 1000::NUMERIC),
  ('Rental 12 Months',      'rental',         365, 1500::NUMERIC),
  ('Lifestyle 1 Month',     'lifestyle',       30,  400::NUMERIC),
  ('Lifestyle 2 Months',    'lifestyle',       60,  600::NUMERIC),
  ('Lifestyle 6 Months',    'lifestyle',      180, 1000::NUMERIC),
  ('Lifestyle 12 Months',   'lifestyle',      365, 1500::NUMERIC),
  ('Business 6 Months',     'business',       180, 1500::NUMERIC),
  ('Business 12 Months',    'business',       365, 3000::NUMERIC),
  ('Land 1 Month',          'land',             30, 1000::NUMERIC),
  ('Land 2 Months',         'land',             60, 1500::NUMERIC),
  ('Land 3 Months',         'land',             90, 2000::NUMERIC),
  ('Land 6 Months',         'land',            180, 3000::NUMERIC),
  ('Image Ad 7 Days',       'sponsored_image',   7,  500::NUMERIC),
  ('Image Ad 14 Days',      'sponsored_image',  14, 1000::NUMERIC),
  ('Video Ad 7 Days',       'sponsored_video',   7, 1000::NUMERIC),
  ('Video Ad 14 Days',      'sponsored_video',  14, 1500::NUMERIC)
) AS package(name, category, duration_days, price_lkr)
WHERE NOT EXISTS (
  SELECT 1
  FROM ad_packages existing
  WHERE existing.name = package.name
    AND existing.category = package.category
    AND existing.duration_days = package.duration_days
    AND existing.price_lkr = package.price_lkr
);

UPDATE ad_packages
SET is_active = true
WHERE (name, category, duration_days, price_lkr) IN (
  ('Rental 1 Month',        'rental',          30,  400),
  ('Rental 2 Months',       'rental',          60,  600),
  ('Rental 6 Months',       'rental',         180, 1000),
  ('Rental 12 Months',      'rental',         365, 1500),
  ('Lifestyle 1 Month',     'lifestyle',       30,  400),
  ('Lifestyle 2 Months',    'lifestyle',       60,  600),
  ('Lifestyle 6 Months',    'lifestyle',      180, 1000),
  ('Lifestyle 12 Months',   'lifestyle',      365, 1500),
  ('Business 6 Months',     'business',       180, 1500),
  ('Business 12 Months',    'business',       365, 3000),
  ('Land 1 Month',          'land',             30, 1000),
  ('Land 2 Months',         'land',             60, 1500),
  ('Land 3 Months',         'land',             90, 2000),
  ('Land 6 Months',         'land',            180, 3000),
  ('Image Ad 7 Days',       'sponsored_image',   7,  500),
  ('Image Ad 14 Days',      'sponsored_image',  14, 1000),
  ('Video Ad 7 Days',       'sponsored_video',   7, 1000),
  ('Video Ad 14 Days',      'sponsored_video',  14, 1500)
);

CREATE OR REPLACE FUNCTION verify_payment(
  p_payment_id UUID,
  p_action     TEXT
) RETURNS JSON AS $$
DECLARE
  v_payment  payments%ROWTYPE;
  v_pkg      ad_packages%ROWTYPE;
  v_updated  payments%ROWTYPE;
  v_duration INTEGER;
  v_featured BOOLEAN := false;
BEGIN
  SELECT * INTO v_payment FROM payments WHERE id = p_payment_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'Payment not found'; END IF;

  IF p_action = 'verify' THEN
    UPDATE payments SET status = 'completed' WHERE id = p_payment_id;

    IF v_payment.listing_id IS NOT NULL THEN
      IF v_payment.package_id IS NOT NULL THEN
        SELECT * INTO v_pkg FROM ad_packages WHERE id = v_payment.package_id;
        IF FOUND THEN v_featured := v_pkg.is_featured; END IF;
      END IF;

      v_duration := COALESCE(v_payment.duration_days, v_pkg.duration_days, 30);

      UPDATE listings
      SET status      = 'active',
          is_featured = v_featured,
          expires_at  = NOW() + (v_duration || ' days')::INTERVAL
      WHERE id = v_payment.listing_id;
    END IF;
  ELSE
    UPDATE payments SET status = 'failed' WHERE id = p_payment_id;
  END IF;

  SELECT * INTO v_updated FROM payments WHERE id = p_payment_id;
  RETURN row_to_json(v_updated);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
