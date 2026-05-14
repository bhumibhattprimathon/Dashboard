-- ============================================================================
-- SANITY CHECKLIST — Supabase Schema
-- Run this in your Supabase SQL Editor (Dashboard > SQL Editor > New Query)
-- ============================================================================

-- 1. CHECKLIST TEMPLATES (master list of all checklist points)
create table if not exists checklist_templates (
  id uuid default gen_random_uuid() primary key,
  s_no integer not null,
  category text not null,
  task text not null,
  type text not null default 'both' check (type in ('before_live', 'after_live', 'both')),
  default_owner text default 'QA',
  remarks_define text default '',
  priority text not null default 'P0' check (priority in ('P0', 'P1', 'P2')),
  applicable_to text not null default 'Both' check (applicable_to in ('Both', 'Shopify', 'Custom BE')),
  tools_url text default '',
  estimated_time text default '',
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz default now()
);

-- 2. CHECKLIST RUNS (each sanity check session for a merchant)
--    A run contains ALL items (before + after). The toggle is a UI filter.
create table if not exists checklist_runs (
  id uuid default gen_random_uuid() primary key,
  merchant_id uuid references merchants(id) on delete cascade not null,
  run_label text not null,
  created_by text not null,
  status text not null default 'in_progress' check (status in ('in_progress', 'completed')),
  created_at timestamptz default now(),
  completed_at timestamptz,
  notes text default ''
);

-- 3. CHECKLIST ITEMS (individual results for a run)
create table if not exists checklist_items (
  id uuid default gen_random_uuid() primary key,
  run_id uuid references checklist_runs(id) on delete cascade not null,
  template_id uuid references checklist_templates(id) on delete set null,
  s_no integer not null,
  category text not null,
  task text not null,
  owner text default 'QA',
  assignee text default '',
  status text not null default 'pending' check (status in ('pending', 'pass', 'fail', 'na', 'blocked')),
  remarks_qa text default '',
  remarks_define text default '',
  priority text not null default 'P0',
  applicable_to text not null default 'Both',
  tools_url text default '',
  estimated_time text default '',
  live_type text not null default 'after_live' check (live_type in ('before_live', 'after_live')),
  sort_order integer not null default 0,
  updated_at timestamptz default now(),
  updated_by text default ''
);

create index if not exists idx_checklist_items_run on checklist_items(run_id);
create index if not exists idx_checklist_runs_merchant on checklist_runs(merchant_id);

-- ============================================================================
-- ROW LEVEL SECURITY
-- ============================================================================

alter table checklist_templates enable row level security;
alter table checklist_runs enable row level security;
alter table checklist_items enable row level security;

create policy "anon_all_checklist_templates" on checklist_templates for all using (true) with check (true);
create policy "anon_all_checklist_runs" on checklist_runs for all using (true) with check (true);
create policy "anon_all_checklist_items" on checklist_items for all using (true) with check (true);

-- ============================================================================
-- SEED DATA — 158 Checklist Template Items
-- ============================================================================

insert into checklist_templates (s_no, category, task, type, default_owner, remarks_define, priority, applicable_to, tools_url, estimated_time, sort_order) values
-- ===== USER EXPERIENCE — BEFORE LIVE =====
(1, 'USER EXPERIENCE', 'All Links should work which are working prior on the website - link of all such collections and products', 'before_live', 'QA', 'Verify all internal links (collection, product, page links) that existed on the Shopify site are working on the new storefront. Check for 404s.', 'P0', 'Both', '', '10 Min', 1),
(2, 'USER EXPERIENCE', 'Kwikpass Login working Fine', 'before_live', 'QA', 'Verify Kwikpass OTP-based login flow works end-to-end: OTP sent, verified, user session created, details populated correctly.', 'P0', 'Both', '', '5 Min', 2),
(3, 'USER EXPERIENCE', 'Complete ORDER placement flow', 'before_live', 'QA', 'Complete end-to-end checkout: add product > cart > initiate checkout > enter details > place order. Verify order appears in Shopify admin.', 'P0', 'Both', '', '15 Min', 3),
(4, 'USER EXPERIENCE', 'Verify calculation sync on cart, checkout, thank you page and confirmation email', 'before_live', 'QA', 'Complete end-to-end checkout: add product > cart > initiate checkout > enter details > place order. Verify order appears in Shopify admin.', 'P0', 'Both', '', '', 4),
(5, 'USER EXPERIENCE', 'Cart and discount logics - should match with live', 'before_live', 'QA', 'Test cart logic: add/remove items, quantity updates, discount codes, free shipping thresholds, cart upsells, cart total calculation.', 'P0', 'Both', '', '15 Min', 5),
(6, 'USER EXPERIENCE', 'Updates done from Admin/Shopify should reflect on Storefront', 'before_live', 'QA', 'Make a change in Shopify admin/CUSTOM ADMIN (product title, price, collection) and verify it reflects on storefront within expected sync interval.', 'P0', 'Both', '', '', 6),
(7, 'USER EXPERIENCE', 'Check Responsiveness on Mobile, Desktop and tablet', 'before_live', 'QA', 'Check all key pages (home, PDP, PLP, cart, checkout) on mobile, tablet, and desktop. Verify layout, fonts, images, interactions.', 'P0', 'Both', '', '10 Min', 7),
(8, 'USER EXPERIENCE', 'Verify the build on all the browser (Chrome, Microsoft Edge, Safari)', 'before_live', 'QA', 'Open storefront on Chrome, Edge, Safari, Firefox. Verify layout, JS functionality, and checkout work across all browsers.', 'P0', 'Both', '', '10 Min', 8),
(9, 'USER EXPERIENCE', 'Popups', 'before_live', 'QA', 'Verify all popups (email signup, exit intent, discount, announcement bars) render correctly and function (submit, close, triggers).', 'P1', 'Both', '', '', 9),
(10, 'USER EXPERIENCE', 'Performance Testing', 'before_live', 'QA', 'Run Lighthouse/WebPageTest on key pages. Check LCP < 2.5s, FID < 100ms, CLS < 0.1. Compare against original Shopify baseline.', 'P0', 'Both', '', '', 10),
(11, 'USER EXPERIENCE', 'Make a complete video of the entire sanity as a proof for future covering all the major flows', 'before_live', 'QA', 'Record full walkthrough video: homepage > PLP > PDP > add to cart > checkout > order confirmation. Cover mobile + desktop.', 'P1', 'Both', '', '5 Min', 11),
(154, 'USER EXPERIENCE', 'Verify merchant branding (logo, colors, favicon) loads correctly', 'before_live', 'QA', 'Confirm merchant-specific branding assets load correctly and no other merchant branding leaks. Check favicon, header logo, OG image, email templates.', 'P0', 'Both', '', '', 12),

-- ===== ANALYTICS & EVENTS — BEFORE LIVE =====
(12, 'ANALYTICS & EVENTS', 'GA events and GA ID', 'before_live', 'QA', 'Verify GA4 measurement ID is correct and ecommerce events (page_view, view_item, add_to_cart, purchase) fire. Check in GA4 DebugView/Realtime.', 'P0', 'Both', '', '', 13),
(13, 'ANALYTICS & EVENTS', 'PostHog Events', 'before_live', 'QA', 'Verify PostHog events are capturing correctly.', 'P1', 'Both', '', '', 14),
(14, 'ANALYTICS & EVENTS', 'Analytics - Order Metrics', 'before_live', 'QA', 'Verify order analytics captured: order count, revenue, AOV. Data flows correctly into analytics dashboards.', 'P1', 'Custom BE', '', '', 15),
(15, 'ANALYTICS & EVENTS', 'Analytics - Session Metrics', 'before_live', 'QA', 'Verify session metrics tracked: unique visitors, sessions, bounce rate, pages per session, session duration.', 'P1', 'Custom BE', '', '', 16),
(16, 'ANALYTICS & EVENTS', 'Page views fire on all pages', 'before_live', 'QA', 'Every page should trigger page_view event.', 'P0', 'Both', '', '', 17),
(17, 'ANALYTICS & EVENTS', 'view_content fires on PDP', 'before_live', 'QA', 'Product view event with correct product data.', 'P0', 'Both', '', '', 18),
(18, 'ANALYTICS & EVENTS', 'add_to_cart fires correctly', 'before_live', 'QA', 'Cart add event with product and quantity.', 'P0', 'Both', '', '', 19),
(19, 'ANALYTICS & EVENTS', 'remove_from_cart fires correctly', 'before_live', 'QA', 'Cart remove event with product and quantity.', 'P0', 'Both', '', '', 20),
(20, 'ANALYTICS & EVENTS', 'view_cart fires on cart page', 'before_live', 'QA', 'Cart view event with cart contents.', 'P0', 'Both', '', '', 21),
(21, 'ANALYTICS & EVENTS', 'begin_checkout fires correctly', 'before_live', 'QA', 'Checkout initiation event.', 'P0', 'Both', '', '', 22),
(22, 'ANALYTICS & EVENTS', 'add_shipping_info fires if applicable', 'before_live', 'QA', 'Shipping step completion event.', 'P1', 'Both', '', '', 23),
(23, 'ANALYTICS & EVENTS', 'add_payment_info fires if applicable', 'before_live', 'QA', 'Payment step completion event.', 'P1', 'Both', '', '', 24),
(24, 'ANALYTICS & EVENTS', 'purchase event fires on order confirmation', 'before_live', 'QA', 'Order completion event with transaction data.', 'P0', 'Both', '', '', 25),
(25, 'ANALYTICS & EVENTS', 'purchase event has correct revenue', 'before_live', 'QA', 'Transaction value matches actual order value.', 'P0', 'Both', '', '', 26),
(26, 'ANALYTICS & EVENTS', 'purchase event has correct order_id', 'before_live', 'QA', 'Transaction ID matches order in backend.', 'P0', 'Both', '', '', 27),
(27, 'ANALYTICS & EVENTS', 'purchase event fires only once per order', 'before_live', 'QA', 'No duplicate purchase events for same order.', 'P0', 'Both', '', '', 28),
(28, 'ANALYTICS & EVENTS', 'search event fires on site search', 'before_live', 'QA', 'Search query tracking.', 'P1', 'Both', '', '', 29),
(29, 'ANALYTICS & EVENTS', 'view_search_results fires with results', 'before_live', 'QA', 'Search results view with result count.', 'P2', 'Both', '', '', 30),
(30, 'ANALYTICS & EVENTS', 'All client-specific custom events fire', 'before_live', 'QA', 'Any custom events client has defined.', 'P0', 'Both', '', '', 31),

-- ===== PIXELS & TRACKING — BEFORE LIVE =====
(33, 'PIXELS & TRACKING', 'GA4 tracking ID is correct', 'before_live', 'QA', 'Correct property ID for client''s GA4.', 'P0', 'Both', '', '', 32),
(34, 'PIXELS & TRACKING', 'GA4 events match schema', 'before_live', 'QA', 'Event names and parameters match existing implementation.', 'P0', 'Both', '', '', 33),
(37, 'PIXELS & TRACKING', 'Google Ads conversion tag fires', 'before_live', 'QA', 'Conversion tracking for Google Ads.', 'P0', 'Both', '', '', 34),
(38, 'PIXELS & TRACKING', 'Google Ads conversion value is correct', 'before_live', 'QA', 'Revenue is passed correctly to Google Ads.', 'P0', 'Both', '', '', 35),
(40, 'PIXELS & TRACKING', 'Meta Pixel ID is correct', 'before_live', 'QA', 'Correct pixel ID for client''s Meta account.', 'P0', 'Both', '', '', 36),
(41, 'PIXELS & TRACKING', 'Meta PageView fires on all pages', 'before_live', 'QA', 'Basic page tracking.', 'P0', 'Both', '', '', 37),
(42, 'PIXELS & TRACKING', 'Meta ViewContent fires on PDP', 'before_live', 'QA', 'Product view event.', 'P0', 'Both', '', '', 38),
(43, 'PIXELS & TRACKING', 'Meta AddToCart fires correctly', 'before_live', 'QA', 'Cart add event.', 'P0', 'Both', '', '', 39),
(44, 'PIXELS & TRACKING', 'Meta InitiateCheckout fires', 'before_live', 'QA', 'Checkout start event.', 'P0', 'Both', '', '', 40),
(45, 'PIXELS & TRACKING', 'Meta Purchase fires correctly', 'before_live', 'QA', 'Purchase conversion event.', 'P0', 'Both', '', '', 41),
(46, 'PIXELS & TRACKING', 'Meta Purchase deduplication works', 'before_live', 'QA', 'No duplicate purchase events.', 'P0', 'Both', '', '', 42),
(47, 'PIXELS & TRACKING', 'Meta CAPI (server-side) is configured', 'before_live', 'QA', 'Conversions API for iOS14+ tracking.', 'P1', 'Both', '', '', 43),
(48, 'PIXELS & TRACKING', 'All client pixels are implemented', 'before_live', 'QA', 'Snapchat TikTok Pinterest Criteo etc.', 'P0', 'Both', '', '', 44),
(49, 'PIXELS & TRACKING', 'Pixel fire timing is correct', 'before_live', 'QA', 'Events fire at right moment in user journey.', 'P1', 'Both', '', '', 45),

-- ===== INFRASTRUCTURE & DEVOPS — BEFORE LIVE =====
(50, 'INFRASTRUCTURE & DEVOPS', 'Change CNAME (WWW and all other) & A NAME Records', 'before_live', 'FE Tech Lead', 'Domain name setup.', 'P0', 'Both', '', '', 46),
(51, 'INFRASTRUCTURE & DEVOPS', 'All CDN urls should work - Images should open in new tab', 'before_live', 'QA', 'Open image URLs directly in a new tab to confirm CDN is serving assets. Check images load fast and aren''t broken across pages.', 'P0', 'Both', '', '', 47),
(52, 'INFRASTRUCTURE & DEVOPS', 'Check ENV variables for Production', 'before_live', 'FE Tech Lead', 'Verify all production ENV variables set correctly: API keys, Shopify credentials, CDN URLs, analytics IDs, feature flags.', 'P0', 'Both', '', '', 48),
(53, 'INFRASTRUCTURE & DEVOPS', 'Domain Mapping', 'before_live', 'FE Tech Lead', 'Confirm custom domain mapped to storefront correctly. Verify SSL cert is valid.', 'P0', 'Both', '', '', 49),
(153, 'INFRASTRUCTURE & DEVOPS', 'Verify Merchant-Specific Config (API keys, Pixel IDs, GA IDs) are isolated', 'before_live', 'FE Tech Lead', 'For n-merchant scale: confirm each merchant has isolated config. No cross-contamination of pixel IDs, GA measurement IDs, Shopify API keys, or domain settings between merchants.', 'P0', 'Both', '', '', 50),
(54, 'INFRASTRUCTURE & DEVOPS', 'Monitoring Setup', 'before_live', 'QA', 'Set up monitoring on site 24 * 7.', 'P0', 'Custom BE', '', '', 51),

-- ===== SEO & CONTENT — BEFORE LIVE =====
(55, 'SEO & CONTENT', 'Meta Title & Meta desc', 'before_live', 'QA', 'Check meta titles and descriptions populated on all key pages. Verify they match SEO requirements.', 'P0', 'Both', '', '15 Min', 52),
(56, 'SEO & CONTENT', 'Canonical Tags', 'before_live', 'QA', 'Verify canonical tags present on all pages pointing to correct URL. Avoid duplicate content issues between www and store domains.', 'P0', 'Both', '', '', 53),

-- ===== 3RD PARTY INTEGRATIONS — BEFORE LIVE =====
(57, '3RD PARTY INTEGRATIONS', 'Check FE apps - FBT (Frequently Bought Together)', 'before_live', 'QA', 'Verify FBT app renders correctly on PDP, recommendations load, and add-to-cart from FBT widget works on the custom storefront.', 'P1', 'Both', '', '', 54),
(58, '3RD PARTY INTEGRATIONS', 'Check FE apps - Lime Chat', 'before_live', 'QA', 'Verify Lime Chat widget loads, chat opens, messages send/receive, and agent routing works on the custom storefront.', 'P1', 'Both', '', '', 55),
(59, '3RD PARTY INTEGRATIONS', 'Check FE apps - Search APP', 'before_live', 'QA', 'Verify search app renders search bar, returns results, and product click-through works on the custom storefront.', 'P1', 'Both', '', '', 56),
(60, '3RD PARTY INTEGRATIONS', 'Verify all affiliate integration - Moengage - Test with extension', 'before_live', 'QA', 'Verify all affiliate/referral integrations (Impact, ShareASale, GoAffPro) fire tracking pixels and attribute correctly.', 'P1', 'Both', '', '5 Min', 57),

-- ===== INFRASTRUCTURE & DEVOPS — BEFORE LIVE (client_ip) =====
(160, 'INFRASTRUCTURE & DEVOPS', 'Verify client_ip_address forwarding (X-Forwarded-For, CF-Connecting-IP, X-Real-IP)', 'before_live', 'FE Tech Lead', 'client_ip_address depends on hosting pattern. Currently hosted on EC2 (NGINX, pm2). Check X-Forwarded-For (most common), CF-Connecting-IP (Cloudflare), True-Client-IP (some CDNs), X-Real-IP (nginx).', 'P0', 'Custom BE', '', '', 58),

-- ===== USER EXPERIENCE — AFTER LIVE =====
(61, 'USER EXPERIENCE', 'Check the Order Placement Flow: Land >> PDP >> Add to Cart >> Initiate Checkout >> Thank You Page', 'after_live', 'QA', 'Verify complete order flow post-live: Landing > PDP > Add to Cart > Checkout > Address > Payment > Place Order > Confirmation.', 'P0', 'Both', '', '', 59),
(62, 'USER EXPERIENCE', 'All Links should work which are working prior on the shopify website', 'after_live', 'QA', 'Re-verify all internal links working post-live on production storefront. Check collection, product, page links for 404s.', 'P0', 'Shopify', '', '', 60),
(63, 'USER EXPERIENCE', 'Cart logics', 'after_live', 'QA', 'Re-verify cart logic (add/remove, quantities, discounts) works correctly on live storefront.', 'P0', 'Both', '', '', 61),
(64, 'USER EXPERIENCE', 'Check that the website is working if you go and visit the link from google', 'after_live', 'QA', 'Search for brand on Google, click link, verify storefront loads. Check Google-indexed URLs resolve properly.', 'P0', 'Both', '', '', 62),
(65, 'USER EXPERIENCE', 'Kwikpass Login working Fine', 'after_live', 'QA', 'Re-verify Kwikpass OTP login works on live production domain.', 'P0', 'Both', '', '', 63),
(66, 'USER EXPERIENCE', 'Check out Working Functionality', 'after_live', 'QA', 'Re-verify full checkout flow on live production domain with real payment processing.', 'P0', 'Both', '', '', 64),
(67, 'USER EXPERIENCE', 'Verify calculations on cart, checkout, thank you page and confirmation email should be same', 'after_live', 'QA', 'Re-verify cart subtotal, discount, tax, shipping, and total calculations match on cart page, checkout page, thank you page, and order confirmation email on the live storefront.', 'P0', 'Both', '', '', 65),
(68, 'USER EXPERIENCE', 'Updates done from Admin should reflect on Storefront', 'after_live', 'QA', 'Re-verify Shopify admin changes sync and reflect on live storefront.', 'P0', 'Both', '', '', 66),
(69, 'USER EXPERIENCE', 'Performance Testing', 'after_live', 'QA', 'Re-run Lighthouse/WebPageTest on live storefront. Compare metrics against pre-live baseline.', 'P0', 'Both', '', '', 67),
(70, 'USER EXPERIENCE', 'Homepage matches www version', 'after_live', 'QA', 'Pixel-perfect or approved design (www version means live site).', 'P0', 'Both', '', '', 68),
(71, 'USER EXPERIENCE', 'PDP matches www version', 'after_live', 'QA', 'Product page pixel-perfect.', 'P0', 'Both', '', '', 69),
(72, 'USER EXPERIENCE', 'PLP/Collection matches www version', 'after_live', 'QA', 'Collection page pixel-perfect.', 'P0', 'Both', '', '', 70),
(73, 'USER EXPERIENCE', 'Cart matches www version', 'after_live', 'QA', 'Cart page pixel-perfect.', 'P0', 'Both', '', '', 71),
(74, 'USER EXPERIENCE', 'All other pages match www version', 'after_live', 'QA', 'About Contact FAQ etc.', 'P1', 'Both', '', '', 72),
(75, 'USER EXPERIENCE', 'Navigation works correctly', 'after_live', 'QA', 'Header footer menus all work.', 'P0', 'Both', '', '', 73),
(76, 'USER EXPERIENCE', 'Search works correctly', 'after_live', 'QA', 'Site search returns correct results.', 'P0', 'Both', '', '', 74),
(77, 'USER EXPERIENCE', 'Filters work correctly', 'after_live', 'QA', 'PLP filters function properly.', 'P0', 'Both', '', '', 75),
(78, 'USER EXPERIENCE', 'Sorting works correctly', 'after_live', 'QA', 'PLP sorting functions properly.', 'P1', 'Both', '', '', 76),
(79, 'USER EXPERIENCE', 'Pagination works correctly', 'after_live', 'QA', 'Product list pagination works.', 'P1', 'Both', '', '', 77),
(80, 'USER EXPERIENCE', 'Product variants work correctly', 'after_live', 'QA', 'Size color etc selectors work.', 'P0', 'Both', '', '', 78),
(81, 'USER EXPERIENCE', 'Add to cart works correctly', 'after_live', 'QA', 'Products add to cart properly.', 'P0', 'Both', '', '', 79),
(82, 'USER EXPERIENCE', 'Cart updates work correctly', 'after_live', 'QA', 'Quantity changes and removes work.', 'P0', 'Both', '', '', 80),
(83, 'USER EXPERIENCE', 'Mobile responsive design works', 'after_live', 'QA', 'All pages work on mobile.', 'P0', 'Both', '', '', 81),
(84, 'USER EXPERIENCE', 'Mobile navigation works', 'after_live', 'QA', 'Hamburger menu works correctly.', 'P0', 'Both', '', '', 82),
(85, 'USER EXPERIENCE', 'Mobile checkout works', 'after_live', 'QA', 'Checkout flow works on mobile.', 'P0', 'Both', '', '', 83),
(86, 'USER EXPERIENCE', 'Page load time is equal or better', 'after_live', 'QA', 'LCP FCP should match or beat www.', 'P0', 'Both', '', '', 84),
(87, 'USER EXPERIENCE', 'Core Web Vitals are good', 'after_live', 'QA', 'LCP CLS INP within thresholds.', 'P0', 'Both', '', '', 85),
(88, 'USER EXPERIENCE', 'No performance regression over time', 'after_live', 'QA', 'Performance should not degrade.', 'P1', 'Both', '', '', 86),

-- ===== ANALYTICS & EVENTS — AFTER LIVE =====
(89, 'ANALYTICS & EVENTS', 'Analytics - Order Metrics', 'after_live', 'QA', 'Verify order metrics (count, revenue, AOV) flowing into analytics dashboards from live storefront.', 'P1', 'Custom BE', '', '', 87),
(90, 'ANALYTICS & EVENTS', 'Analytics - Session Metrics', 'after_live', 'QA', 'Verify session metrics (visitors, sessions, bounce rate) tracking correctly on live domain.', 'P1', 'Custom BE', '', '', 88),
(91, 'ANALYTICS & EVENTS', 'PostHog Events', 'after_live', 'Product', 'Re-verify PostHog events capturing correctly on live production domain.', 'P1', 'Both', '', '', 89),
(92, 'ANALYTICS & EVENTS', 'Page views fire on all pages', 'after_live', 'QA', 'Every page should trigger page_view event.', 'P0', 'Both', '', '', 90),
(93, 'ANALYTICS & EVENTS', 'view_content fires on PDP', 'after_live', 'QA', 'Product view event with correct product data.', 'P0', 'Both', '', '', 91),
(94, 'ANALYTICS & EVENTS', 'add_to_cart fires correctly', 'after_live', 'QA', 'Cart add event with product and quantity.', 'P0', 'Both', '', '', 92),
(95, 'ANALYTICS & EVENTS', 'remove_from_cart fires correctly', 'after_live', 'QA', 'Cart remove event with product and quantity.', 'P0', 'Both', '', '', 93),
(96, 'ANALYTICS & EVENTS', 'view_cart fires on cart page', 'after_live', 'QA', 'Cart view event with cart contents.', 'P0', 'Both', '', '', 94),
(97, 'ANALYTICS & EVENTS', 'begin_checkout fires correctly', 'after_live', 'QA', 'Checkout initiation event.', 'P0', 'Both', '', '', 95),
(98, 'ANALYTICS & EVENTS', 'add_shipping_info fires if applicable', 'after_live', 'QA', 'Shipping step completion event.', 'P1', 'Both', '', '', 96),
(99, 'ANALYTICS & EVENTS', 'add_payment_info fires if applicable', 'after_live', 'QA', 'Payment step completion event.', 'P1', 'Both', '', '', 97),
(100, 'ANALYTICS & EVENTS', 'purchase event fires on order confirmation', 'after_live', 'QA', 'Order completion event with transaction data.', 'P0', 'Both', '', '', 98),
(101, 'ANALYTICS & EVENTS', 'purchase event has correct revenue', 'after_live', 'QA', 'Transaction value matches actual order value.', 'P0', 'Both', '', '', 99),
(102, 'ANALYTICS & EVENTS', 'purchase event has correct order_id', 'after_live', 'QA', 'Transaction ID matches order in backend.', 'P0', 'Both', '', '', 100),
(103, 'ANALYTICS & EVENTS', 'purchase event fires only once per order', 'after_live', 'QA', 'No duplicate purchase events for same order.', 'P0', 'Both', '', '', 101),
(104, 'ANALYTICS & EVENTS', 'search event fires on site search', 'after_live', 'QA', 'Search query tracking.', 'P1', 'Both', '', '', 102),
(105, 'ANALYTICS & EVENTS', 'view_search_results fires with results', 'after_live', 'QA', 'Search results view with result count.', 'P2', 'Both', '', '', 103),
(106, 'ANALYTICS & EVENTS', 'All client-specific custom events fire', 'after_live', 'QA', 'Any custom events client has defined.', 'P0', 'Both', '', '', 104),
(31, 'ANALYTICS & EVENTS', 'Event volume matches between www and store', 'after_live', 'Product', 'Pro-rata event counts should be similar.', 'P0', 'Both', '', '', 105),
(108, 'ANALYTICS & EVENTS', 'Weekly PageView vs AddToCart Report Comparison', 'after_live', 'Product', 'Compare weekly averages of Page View vs Add to Cart events. If data is consistent and PageViews > AddToCart → healthy. If unusually small margin or large inconsistency/gap → raise a new bug. Pull from GA4 or PostHog weekly.', 'P0', 'Shopify', '', '', 106),

-- ===== PIXELS & TRACKING — AFTER LIVE =====
(109, 'PIXELS & TRACKING', 'Meta Events & Pixel ID', 'after_live', 'QA', 'Re-verify Meta Pixel events firing correctly on live production domain with real traffic.', 'P0', 'Both', '', '', 107),
(110, 'PIXELS & TRACKING', 'GA4 tracking ID is correct', 'after_live', 'QA', 'Correct property ID for client''s GA4.', 'P0', 'Both', '', '', 108),
(111, 'PIXELS & TRACKING', 'GA4 events match schema', 'after_live', 'QA', 'Event names and parameters match existing implementation.', 'P0', 'Both', '', '', 109),
(112, 'PIXELS & TRACKING', 'GA4 ecommerce events are enhanced', 'after_live', 'QA', 'Using GA4 enhanced ecommerce schema.', 'P0', 'Both', '', '', 110),
(113, 'PIXELS & TRACKING', 'GA4 debug mode works', 'after_live', 'QA', 'DebugView shows events correctly.', 'P1', 'Both', '', '', 111),
(114, 'PIXELS & TRACKING', 'Google Ads conversion tag fires', 'after_live', 'QA', 'Conversion tracking for Google Ads.', 'P0', 'Both', '', '', 112),
(115, 'PIXELS & TRACKING', 'Google Ads conversion value is correct', 'after_live', 'QA', 'Revenue is passed correctly to Google Ads.', 'P0', 'Both', '', '', 113),
(116, 'PIXELS & TRACKING', 'Google Ads remarketing tag fires', 'after_live', 'QA', 'Remarketing audience building.', 'P1', 'Both', '', '', 114),
(117, 'PIXELS & TRACKING', 'Meta Pixel ID is correct', 'after_live', 'QA', 'Correct pixel ID for client''s Meta account.', 'P0', 'Both', '', '', 115),
(118, 'PIXELS & TRACKING', 'Meta PageView fires on all pages', 'after_live', 'QA', 'Basic page tracking.', 'P0', 'Both', '', '', 116),
(119, 'PIXELS & TRACKING', 'Meta ViewContent fires on PDP', 'after_live', 'QA', 'Product view event.', 'P0', 'Both', '', '', 117),
(120, 'PIXELS & TRACKING', 'Meta AddToCart fires correctly', 'after_live', 'QA', 'Cart add event.', 'P0', 'Both', '', '', 118),
(121, 'PIXELS & TRACKING', 'Meta InitiateCheckout fires', 'after_live', 'QA', 'Checkout start event.', 'P0', 'Both', '', '', 119),
(122, 'PIXELS & TRACKING', 'Meta Purchase fires correctly', 'after_live', 'QA', 'Purchase conversion event.', 'P0', 'Both', '', '', 120),
(123, 'PIXELS & TRACKING', 'Meta Purchase deduplication works', 'after_live', 'QA', 'No duplicate purchase events.', 'P0', 'Both', '', '', 121),
(124, 'PIXELS & TRACKING', 'Meta CAPI (server-side) is configured', 'after_live', 'QA', 'Conversions API for iOS14+ tracking.', 'P1', 'Both', '', '', 122),
(125, 'PIXELS & TRACKING', 'All client pixels are implemented', 'after_live', 'QA', 'Snapchat TikTok Pinterest Criteo etc.', 'P0', 'Both', '', '', 123),
(126, 'PIXELS & TRACKING', 'Pixel fire timing is correct', 'after_live', 'QA', 'Events fire at right moment in user journey.', 'P1', 'Both', '', '', 124),

-- ===== ROUTER & TRAFFIC ALLOCATION — AFTER LIVE =====
(127, 'ROUTER & TRAFFIC ALLOCATION', 'Router script loads before any content', 'after_live', 'QA', 'Ensure router JS is the first script to execute to prevent flash of wrong content.', 'P0', 'Both', '', '', 125),
(128, 'ROUTER & TRAFFIC ALLOCATION', 'Router respects traffic split percentage', 'after_live', 'Product', 'Verify 10/90 split is accurate over sample of 1000+ sessions.', 'P0', 'Both', '', '', 126),
(129, 'ROUTER & TRAFFIC ALLOCATION', 'Router excludes bot traffic', 'after_live', 'Product', 'Googlebot and other crawlers should always see www (original).', 'P1', 'Both', '', '', 127),
(130, 'ROUTER & TRAFFIC ALLOCATION', 'User stays on same variant for entire session', 'after_live', 'QA', 'Once routed to store.brand.com user should not flip to www mid-session.', 'P0', 'Both', '', '', 128),
(131, 'ROUTER & TRAFFIC ALLOCATION', 'User stays on same variant across sessions (cookie-based)', 'after_live', 'QA', 'Return visitor should see same variant they saw before.', 'P0', 'Both', '', '', 129),
(132, 'ROUTER & TRAFFIC ALLOCATION', 'Router has fallback if store.brand.com is down', 'after_live', 'Product', 'Health check before routing - if OS is down route to www.', 'P0', 'Both', '', '', 130),

-- ===== URL & REDIRECT HANDLING — AFTER LIVE =====
(133, 'URL & REDIRECT HANDLING', 'All www URLs have equivalent store URLs', 'after_live', 'QA', 'Every page on www.brand.com should exist on store.brand.com.', 'P0', 'Both', '', '', 131),
(134, 'URL & REDIRECT HANDLING', 'URL paths are identical between variants', 'after_live', 'QA', '/products/xyz on www = /products/xyz on store.', 'P0', 'Both', '', '', 132),
(135, 'URL & REDIRECT HANDLING', 'Query parameters are preserved during routing', 'after_live', 'QA', '?utm_source=google should persist after routing.', 'P0', 'Both', '', '', 133),
(136, 'URL & REDIRECT HANDLING', 'Internal redirects work correctly', 'after_live', 'QA', 'If www/old-page redirects to www/new-page same should work on store.', 'P0', 'Both', '', '', 134),
(137, 'URL & REDIRECT HANDLING', 'No redirect loops exist', 'after_live', 'QA', 'Routing + redirects should not create infinite loops.', 'P0', 'Both', '', '', 135),
(138, 'URL & REDIRECT HANDLING', 'Redirect from non-www to www works', 'after_live', 'QA', 'brand.com should redirect to www.brand.com before router.', 'P1', 'Both', '', '', 136),
(139, 'URL & REDIRECT HANDLING', 'Shared links work correctly', 'after_live', 'QA', 'If user shares store.brand.com/product link it should work for recipient.', 'P0', 'Both', '', '', 137),

-- ===== UTM & ATTRIBUTION — AFTER LIVE =====
(140, 'UTM & ATTRIBUTION', 'UTM parameters preserved through router', 'after_live', 'QA', 'utm_source utm_medium utm_campaign utm_content utm_term.', 'P0', 'Both', '', '', 138),
(141, 'UTM & ATTRIBUTION', 'UTM parameters preserved through entire session', 'after_live', 'QA', 'UTM should persist from landing to checkout.', 'P0', 'Both', '', '', 139),
(142, 'UTM & ATTRIBUTION', 'UTM stored in cookie/localStorage for attribution', 'after_live', 'QA', 'If user leaves and returns within attribution window UTM should persist.', 'P1', 'Both', '', '', 140),
(143, 'UTM & ATTRIBUTION', 'HTTP Referrer is preserved correctly', 'after_live', 'Product', 'Original referrer (google.com) should be maintained not router URL.', 'P0', 'Both', '', '', 141),
(144, 'UTM & ATTRIBUTION', 'Referrer not lost on cross-domain routing', 'after_live', 'Product', 'Routing from www to store should not lose original referrer.', 'P0', 'Both', '', '', 142),
(145, 'UTM & ATTRIBUTION', 'Google Click ID (gclid) is preserved', 'after_live', 'QA', 'gclid parameter for Google Ads attribution.', 'P0', 'Both', '', '', 143),
(146, 'UTM & ATTRIBUTION', 'Facebook Click ID (fbclid) is preserved', 'after_live', 'QA', 'fbclid parameter for Meta Ads attribution.', 'P0', 'Both', '', '', 144),

-- ===== INFRASTRUCTURE & DEVOPS — AFTER LIVE =====
(147, 'INFRASTRUCTURE & DEVOPS', 'All CDN urls should work - Images should open in new tab', 'after_live', 'QA', 'Re-verify CDN URLs and image delivery working on live production domain.', 'P0', 'Both', '', '', 145),

-- ===== SEO & CONTENT — AFTER LIVE =====
(148, 'SEO & CONTENT', 'Meta Title & Meta desc', 'after_live', 'QA', 'Re-verify meta titles and descriptions correct on all key pages of live storefront.', 'P0', 'Both', '', '', 146),
(149, 'SEO & CONTENT', 'Canonical Tags', 'after_live', 'QA', 'Re-verify canonical tags present and correct on live production domain.', 'P0', 'Both', '', '', 147),

-- ===== GK CHECKOUT — AFTER LIVE =====
(150, 'GK CHECKOUT', 'Merchant info to be sent in payload', 'after_live', 'QA', 'Verify merchant identification info (store ID, merchant name) included in checkout API payload sent to payment gateway.', 'P1', 'Both', '', '', 148),
(151, 'GK CHECKOUT', 'Clarity should be enabled on checkout', 'after_live', 'QA', 'Verify Microsoft Clarity tracking script installed and recording sessions on GK checkout pages.', 'P1', 'Both', '', '', 149),
(152, 'GK CHECKOUT', 'Tags should be passed to shopify', 'after_live', 'QA', 'Verify order tags (source, campaign, variant info) passed through to Shopify order via GK checkout.', 'P1', 'Both', '', '', 150),

-- ===== 3RD PARTY INTEGRATIONS — AFTER LIVE =====
(155, '3RD PARTY INTEGRATIONS', 'Check FE apps - FBT (Frequently Bought Together)', 'after_live', 'QA', 'Verify FBT app renders correctly on PDP, recommendations load, and add-to-cart from FBT widget works on the custom storefront.', 'P1', 'Both', '', '', 151),
(156, '3RD PARTY INTEGRATIONS', 'Check FE apps - Lime Chat', 'after_live', 'QA', 'Verify Lime Chat widget loads, chat opens, messages send/receive, and agent routing works on the custom storefront.', 'P1', 'Both', '', '', 152),
(157, '3RD PARTY INTEGRATIONS', 'Check FE apps - Search APP', 'after_live', 'QA', 'Verify search app renders search bar, returns results, and product click-through works on the custom storefront.', 'P1', 'Both', '', '', 153),
(158, '3RD PARTY INTEGRATIONS', 'Check FE apps - Bundle APP', 'after_live', 'QA', 'Redirection for now on live.', 'P1', 'Both', '', '', 154),
(159, '3RD PARTY INTEGRATIONS', 'Verify all affiliate integration - Moengage - Test with extension', 'after_live', 'QA', 'Verify all affiliate/referral integrations (Impact, ShareASale, GoAffPro) fire tracking pixels and attribute correctly.', 'P1', 'Both', '', '5 Min', 155);
