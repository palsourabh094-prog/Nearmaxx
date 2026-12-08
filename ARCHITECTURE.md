# Architecture

## Application

The Next.js App Router serves landing, marketplace, booking and role-workspace URLs. The route table in `app/[[...path]]/page.tsx` validates section URLs and returns the application shell. Public discovery and all three workspaces can run from the same local Next.js server, independent of external map, payment, authentication and asset services.

- `components/` owns the view layer, form interactions, shared card and panel primitives, navigation and chart presentation.
- `lib/types.ts` describes entities for profiles, services, schedules, bookings, reviews, conversations, notifications and disputes.
- `lib/catalog.ts` and `lib/seed.ts` define the launch geography, categories and related fictional activity.
- `lib/logic.ts` owns distance, matching, eligible slots, rating and financial summaries.
- `lib/actions.ts` applies booking and review rules and records their messages and notifications.
- `lib/repository.ts` defines the storage contract and the browser adapter. One snapshot backs all roles via React’s external store subscription API.

A new tab on the same site reads the shared localStorage snapshot and receives changes via the browser storage event. Writes validate against the current snapshot and replace it after a successful mutation. If storage is unavailable, the session falls back to memory. Simultaneous cross-tab writes are not transactional. Production migration would move business commands and transactional persistence behind server-side authorization, leaving the repository contract as a boundary for the client.

## Booking and money

A booking stores a snapshot of the service name, price, duration and commission when requested. Time slots use Bengaluru working days and hours and exclude overlaps with active bookings. A reschedule replaces the appointment and records a timeline event. A cancellation releases the slot. Allowed progression is **Pending → Accepted → Scheduled or In Progress → Completed**, with cancellation before work begins. The optional scheduling action records a separate status; it is also valid to start an accepted booking directly.

Completed bookings count toward GMV, commission and net earnings. Pending, cancelled and other active bookings appear in operations totals but contribute zero recognised revenue. Commission is rounded to the nearest paise for each completed booking. The platform fee comes out of the posted service price and provider net is the remainder. One review is allowed per completed booking, by its customer. Hiding a review also removes it from the public rating calculation.

## Demo assets

The built-in image generator produced the source artwork. The final compressed crops are stored in `public/images/` as `hero-electrician.webp`, `home-repair.webp`, `beauty-grooming.webp`, `fitness.webp`, and `pro-1.webp` through `pro-36.webp`. The electrician's profile photo is cropped from the hero artwork to keep the two views consistent.

<details>
<summary>Image generation prompts</summary>

**Hero**

> Photorealistic natural editorial photography, landscape 3:2, for NEARMAXX Bengaluru local services marketplace hero. Friendly confident 35-year-old Indian male electrician with neatly trimmed beard, natural skin texture, wearing a navy lightweight utility overshirt over a neutral tee, standing chest up slightly RIGHT OF CENTER with folded arms in a contemporary warm Indian apartment workshop, tool shelf blurred behind him, warm amber afternoon light from right. Gentle approachable smile and eye contact, open space to his left for UI added later. Warm chestnut and navy tones, authentic commercial editorial, no type, no logos, no watermark.

**Categories**

> Generate ONE photorealistic horizontal 3:2 contact sheet for a Bengaluru services marketplace, exactly THREE equal full-height vertical photo panels side by side, clean straight edges with zero borders or gaps. Left third: candid Indian electrician in dark workwear checking wall equipment with screwdriver, warm apartment, tools. Middle third: Indian woman hairstylist trimming dark hair in elegant modern Bangalore salon, natural warm daylight, tan walls. Right third: fit Indian woman in charcoal activewear coaching a dumbbell exercise in a sunlit modern studio with dark green accents. Bold cinematic editorial compositions, subjects centered in their thirds, visually distinct settings, no logos or text.

**Profile portraits**

> Single SQUARE contact sheet of EXACTLY six columns by six rows (36 equal-sized independent square photo cells, no borders, no gutters, no text). Each cell is a centered waist or chest-up portrait of a DIFFERENT fictional Indian adult professional, men and women ages 26 to 57, distinct hair, faces and looks. Complete even grid, heads centered in cells. Upper two rows: home repair technicians in olive, tan or navy workwear in bright home workshops. Middle two rows: beauty and grooming specialists, men and women in smart dark and earth tone clothes in airy salons. Bottom two rows: men and women fitness trainers in workout gear in contemporary Bengaluru gyms and yoga studios. Thoughtful authentic editorial photography, warm natural color and face clearly visible, each square separately usable as a profile image. No grid lines, logos, watermark, typographic material, or graphic overlays.

</details>

## Deployment boundary

The build has no secrets or external runtime dependencies. Role switching is an explicit demo UX and no production authentication is configured. Live multi-user operation would require a server-backed database, authenticated roles, secure media uploads, a delivery service for notifications, and dedicated verification and payment integrations.
