import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { getAuth, unauthorized } from '@/lib/auth';
import { randomUUID } from 'crypto';
import { findListingPlan, findSponsoredAdPlan } from '@/lib/paymentDetails';

export async function GET(request: NextRequest) {
  const auth = await getAuth(request);
  if (!auth) return unauthorized();

  try {
    const { data, error } = await supabase
      .from('payments')
      .select(`
        id, amount_lkr, payment_method, payment_ref, status, slip_url, duration_days, created_at,
        listings(title, category),
        ad_packages(name, duration_days)
      `)
      .eq('user_id', auth.sub)
      .order('created_at', { ascending: false });
    if (error) throw error;

    const rows = (data ?? []).map((p: any) => ({
      ...p,
      listing_title:    p.listings?.title,
      listing_category: p.listings?.category,
      package_name:     p.ad_packages?.name,
      duration_days:    p.duration_days ?? p.ad_packages?.duration_days,
      listings: undefined, ad_packages: undefined,
    }));

    return NextResponse.json({ data: rows });
  } catch (err) {
    console.error('[GET /api/payments]', err);
    return NextResponse.json({ error: { message: 'Failed to fetch payments' } }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const auth = await getAuth(request);
  if (!auth) return unauthorized();

  try {
    const body = await request.json() as {
      listing_id?:   string;
      package_id?:   string;
      amount_lkr?:   number;
      payment_method?: string;
      payment_ref?:  string;
      slip_url?:     string;
      // ad context (used for admin notification only, not stored in payments table)
      ad_name?:      string;
      ad_media_url?: string;
      ad_type?:      string;
      ad_duration?:  number;
    };

    const {
      listing_id, package_id, amount_lkr, payment_method,
      payment_ref, slip_url,
      ad_name, ad_media_url, ad_type, ad_duration,
    } = body;

    // amount_lkr is required
    if (amount_lkr === undefined || amount_lkr === null) {
      return NextResponse.json(
        { error: { message: 'amount_lkr is required', code: 'VALIDATION_ERROR' } },
        { status: 400 },
      );
    }

    const durationDays = Number(ad_duration);
    if (!Number.isInteger(durationDays) || durationDays <= 0) {
      return NextResponse.json(
        { error: { message: 'A valid payment duration is required', code: 'VALIDATION_ERROR' } },
        { status: 400 },
      );
    }

    let expectedPlan;
    let pricingCategory: string;
    if (listing_id) {
      const { data: listing, error: listingErr } = await supabase
        .from('listings')
        .select('category')
        .eq('id', listing_id)
        .eq('user_id', auth.sub)
        .maybeSingle();

      if (listingErr) throw listingErr;
      if (!listing) {
        return NextResponse.json(
          { error: { message: 'Listing not found', code: 'NOT_FOUND' } },
          { status: 404 },
        );
      }

      const listingCategory = (listing as { category: string }).category;
      expectedPlan = findListingPlan(listingCategory, durationDays);
      if (expectedPlan) {
        pricingCategory = listingCategory;
      } else {
        expectedPlan = findSponsoredAdPlan(ad_type, durationDays);
        pricingCategory = ad_type === 'video' ? 'sponsored_video' : 'sponsored_image';
      }
    } else {
      expectedPlan = findSponsoredAdPlan(ad_type, durationDays);
      pricingCategory = ad_type === 'video' ? 'sponsored_video' : 'sponsored_image';
    }

    if (!expectedPlan || Number(amount_lkr) !== expectedPlan.priceLkr) {
      return NextResponse.json(
        { error: { message: 'The payment amount does not match the selected package', code: 'INVALID_AMOUNT' } },
        { status: 400 },
      );
    }

    const { data: matchedPackage, error: packageErr } = await supabase
      .from('ad_packages')
      .select('id')
      .eq('category', pricingCategory)
      .eq('duration_days', durationDays)
      .eq('price_lkr', expectedPlan.priceLkr)
      .eq('is_active', true)
      .limit(1)
      .maybeSingle();
    if (packageErr) throw packageErr;

    const resolvedPackageId = (matchedPackage as { id: string } | null)?.id ?? null;

    const ref    = payment_ref ?? `SLB-${Date.now()}-${randomUUID().slice(0, 8).toUpperCase()}`;
    const status = slip_url ? 'pending_verification' : 'pending';

    const { data: payment, error: payErr } = await supabase
      .from('payments')
      .insert({
        user_id:        auth.sub,
        listing_id:     listing_id  ?? null,
        package_id:     resolvedPackageId,
        amount_lkr,
        payment_method: payment_method ?? 'bank_transfer',
        payment_ref:    ref,
        status,
        slip_url:       slip_url ?? null,
        duration_days:  durationDays,
      })
      .select().single();
    if (payErr) throw payErr;

    // ── Rich admin notification when receipt is uploaded ──────────────────────
    if (slip_url) {
      try {
        const { data: adminUser } = await supabase
          .from('users')
          .select('id')
          .eq('role', 'admin')
          .maybeSingle();

        if (adminUser) {
          // Build a human-readable label for the ad
          const typeLabel    = ad_type === 'video' ? 'Video Ad' : 'Image/Poster Ad';
          const durationText = ad_duration ? `${ad_duration} days` : 'N/A';
          const adTitle      = ad_name    || 'Untitled Ad';

          // Find or create the user ↔ admin conversation
          const { data: existingConv } = await supabase
            .from('conversations')
            .select('id')
            .or(
              `and(participant_a.eq.${auth.sub},participant_b.eq.${adminUser.id}),` +
              `and(participant_a.eq.${adminUser.id},participant_b.eq.${auth.sub})`,
            )
            .maybeSingle();

          let convId: string;
          if (existingConv) {
            convId = existingConv.id;
          } else {
            const { data: newConv, error: convErr } = await supabase
              .from('conversations')
              .insert({
                participant_a: auth.sub,
                participant_b: adminUser.id,
                listing_id:    listing_id ?? null,
              })
              .select('id')
              .single();
            if (convErr) throw convErr;
            convId = newConv!.id;
          }

          const now = new Date().toISOString();

          // ── Message 1: Ad creative ────────────────────────────────────────
          // Only send if we have a media URL to attach
          if (ad_media_url) {
            const adMsg =
              `🎯 New Ad Submission — Review Required\n` +
              `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n` +
              `📌 Ad Name   : ${adTitle}\n` +
              `📁 Ad Type   : ${typeLabel}\n` +
              `⏱  Duration  : ${durationText}\n` +
              `💰 Amount    : Rs ${amount_lkr.toLocaleString()}\n` +
              `🔖 Ref       : ${ref}\n` +
              `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n` +
              `The ad creative is attached. Please review for content compliance before activation.`;

            await supabase.from('messages').insert({
              conversation_id: convId,
              sender_id:       auth.sub,
              body:            adMsg,
              attachment_url:  ad_media_url,
            });
          }

          // ── Message 2: Payment receipt ────────────────────────────────────
          const receiptMsg =
            `💳 Payment Receipt Uploaded\n` +
            `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n` +
            `Transfer of Rs ${amount_lkr.toLocaleString()} has been submitted.\n` +
            `Receipt is attached above for your verification.\n\n` +
            `✅ Action Required:\n` +
            `  1. Verify the payment matches the amount (Rs ${amount_lkr.toLocaleString()})\n` +
            `  2. Review the ad creative in the message above\n` +
            `  3. Activate the ad once both are confirmed\n` +
            `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n` +
            `Ref: ${ref}`;

          await supabase.from('messages').insert({
            conversation_id: convId,
            sender_id:       auth.sub,
            body:            receiptMsg,
            attachment_url:  slip_url,
          });

          // Update conversation timestamp so it surfaces at the top for admin
          await supabase
            .from('conversations')
            .update({ last_message_at: now })
            .eq('id', convId);
        }
      } catch (notifyErr) {
        // Notification is non-fatal — payment is already saved
        console.error('[payments] admin notification failed:', notifyErr);
      }
    }

    return NextResponse.json(payment, { status: 201 });
  } catch (err) {
    console.error('[POST /api/payments]', err);
    return NextResponse.json({ error: { message: 'Failed to create payment' } }, { status: 500 });
  }
}
