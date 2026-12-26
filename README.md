# Little Lemon | Chicago
A React dinner reservation demo for the Meta Front-End Developer Capstone. Built with AI assistance. No live restaurant, payment or messaging service is connected.

## Run
Use Node.js 22 LTS and npm. From the folder containing package.json:
1. npm ci
2. npm start
3. Open the local URL printed by Vite.

Run npm test for the Vitest and React Testing Library suite. Run npm run build to generate dist. The separate LittleLemon.html preview runs without npm.

## Review walkthrough
- Open the menu and About page. Return home and choose Reserve a table.
- Select a dinner time and change the date. The previous time clears. Dates are in Chicago time.
- Try 11 guests, an empty name and an invalid email, then correct the errors. Use sample details.
- Reserve a time and note the confirmation reference. Revisit that date in the same browser. The booked time is no longer offered.
- Use Tab and Enter to check keyboard navigation. At narrow widths the columns stack.

## Implementation
HashRouter supports static hosting. BookingForm uses controlled fields, HTML constraints, accessible inline feedback and explicit JavaScript validation. BookingPage uses useReducer and a local fetchAPI/submitAPI simulation. Each time represents one table. Browser storage keeps slot keys and random references only. Storage must be enabled. Clear site data to reset the demo. This is not a multi-user backend. The confirmation route uses navigation state.
The automatic tests use jsdom. They cover availability, date changes, native constraints, invalid input, confirmation and duplicate prevention.

## Photo credits
Unsplash photos served from images.unsplash.com and packaged locally:
- https://images.unsplash.com/photo-1473093295043-cdd812d0e601
- https://images.unsplash.com/photo-1512621776951-a57141f2eefd
- https://images.unsplash.com/photo-1565958011703-44f9829ba187
- https://images.unsplash.com/photo-1517248135467-4c7edcad34c4
