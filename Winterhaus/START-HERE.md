# Season’s Cheatings • Winterhaus website artwork

Copy the assets folder into the site's static files. Paths in assets.json are relative to this handoff folder. Each entry includes intrinsic dimensions and alt text. content.json holds visitor-facing copy, the four guest records and timeline lengths. theme.css supplies colours and optional RSVP, ribbon and switch styles.

## Build order

1. **Invitation.** Crossfade invitation/sealed to invitation/open on “Break the seal”. Use the four rsvp/ graphics as individual clickable slips in reading order Rory, Jihan, Iker, Laurence. On phones show the slips below the envelope for legible names. The signed vertical poster in brand/invitation-cover is a separate promotional asset.
2. **Meet the guests.** Each slip opens guests/{id}, the matching content record and the personal keepsake. Crossfade keepsakes/{id}-closed to -open. The Iker reveal enlarges his family photograph. Overlay Laurence’s line from the reveal field as live text. Give Saskia her own host note and portrait. Keep the emotional aftermath behind a visitor action.
3. **The estate.** Lead with estate/exterior. The engraved estate/directory is a visitor illustration. Put the great-room target upstairs, then mudroom, kitchen, dining-room and library from left to right downstairs. Offer the same five room names as buttons. Swap rooms/{room}-day and -night with the “After dark” switch. Use the matched mobile views on narrow screens where supplied. Frame changes as cuts or short dissolves.
4. **Four versions of Christmas.** All four ribbons end on 23 December 2026. Set --months on each ribbon using the guest record; one full row represents 21 months. Each button opens its promise. Durations are approximate and do not establish exact starting dates.
5. **The alibi.** Use host/empty-chair with the four allegation fields. Attribute each claim to Saskia and keep the player free to respond. Saskia's welcome and the keepsake captions are original promotional copy.
6. **Your place at the table.** Use invitation/place-card. Set the front and back copy as live text; on mobile it can sit in a card below the picture. End on finalLine and playButton. Set playUrl to the creator's verified DreamJourney listing before launch.
7. **Galleries.** Use estate/confrontation and stories/ for the lead-up, heartbreak/ and host/ for the aftermath, and morning/ as a separate optional gallery. slides/02 through slides/11 plus brand/invitation-cover are the vertical promotional collection.

Use brand/ensemble for a static cover and brand/animated-cover for falling snow and blinking lights. Prefer the static image for reduced motion. Keep the original composition of each portrait when opening the full-size viewer. In mobile layouts the room and keepsake crops work as cards; the directory illustration needs its full width. Keep the relative paths and filenames lowercase when importing into GitHub Pages.
