# NEARMAXX presentation guide

## Start the demo

Run `npm ci` once, then `npm run dev` and open [http://localhost:3000](http://localhost:3000). Use the same browser and tab for the role changes so the audience can follow one transaction. The demo is set in Bengaluru and uses Indian Standard Time.

**Demo mode** is available in the header. **Explore as Customer** opens Ananya Rao unless you selected a different demo customer. **Explore as Professional** opens the provider for the most recent booking made by the active demo customer when one exists. The selector in the professional sidebar lets you choose any fictional provider. **Explore as Admin** opens marketplace operations. **Sign In** also lets you choose a demo customer such as Ananya at `ananya@example.test`. Demo accounts use an account picker without passwords.

## Walk through one completed transaction

1. From the landing page, search **Electrician near me** in **Indiranagar**.
2. Set **Distance** to **Within 2 km**. On a phone, expand **Filters** first.
3. Select **Compare Arjun Mehta** and **Compare Neha Kulkarni**, then open **Compare now**. Look at experience, prices, availability and verification.
4. Open **Arjun Mehta**. Show his portfolio, services, calendar and completed-booking reviews.
5. Select **Home wiring diagnosis** at **₹1,000**. Choose an available date and time. The address field is prefilled with a fictional address when using Ananya.
6. Review **₹1,000** customer total, **₹100** commission and **₹900** provider net at the default 10%. Choose **Demo UPI** and **Confirm booking**. Keep the booking ID handy.
7. In **Demo mode**, choose **Explore as Professional**. The newest request appears first in **Requests & appointments**. Open the row with the same ID.
8. Choose **Accept request**, **Start service** and **Mark completed**. **Mark scheduled** is optional between acceptance and starting. Open **Earnings** to see the ₹900 net increase and the new completed transaction.
9. Switch to **Customer**, open **Bookings**, and select the booking by ID. Choose a rating and enter at least ten characters of feedback. The published review appears on Arjun’s profile.
10. Switch to **Admin**. Show that completed GMV, platform fee revenue and provider net increased by ₹1,000, ₹100 and ₹900 respectively. In **Bookings**, inspect the same ID and transaction breakdown.

## Additional scenarios

- Search **AC repair**, **Hairstylist**, **Personal trainer** or **Yoga instructor**. Try changing the neighbourhood to see straight-line distances update.
- Message a provider from their profile, switch to their professional account, and reply from **Messages** or **Notifications**.
- From **Become a Professional**, start onboarding and choose **Use sample details**. Continue to preview and publish, then approve the identity and qualifications in **Admin → Verification**.
- Report a professional or booking issue. Open **Admin → Trust & disputes** and change the report status.
- Adjust the illustrative commission in **Admin → Settings**. A new booking uses the new rate. Existing bookings keep the rate agreed at creation.

## Reset and limitations

Choose **Demo mode → Reset demo**, then confirm. This restores the seeded marketplace and clears changes for this browser and local origin.

The prototype simulates account access, verification, payments, conversations, and notifications. Messages are shared between demo roles in this browser. There is no remote delivery or payment collection. Distances use seeded coordinates and the map is illustrative. Proposed memberships, paid visibility and qualified lead fees appear as previews. Use fictional names, addresses and sample photos or documents during the demo.
