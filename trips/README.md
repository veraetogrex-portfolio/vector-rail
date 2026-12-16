# VECTOR Rail — Departures, Seats & Tickets

**Switch to the 09:10 train and watch the route redraw.**

![VECTOR Rail — Departures, Seats & Tickets preview](preview.gif)

**Live demo:** [veraetogrex-portfolio.github.io/vector-rail/trips](https://veraetogrex-portfolio.github.io/vector-rail/trips/) · **Mockup:** [full-screen version](https://veraetogrex-portfolio.github.io/vector-rail/trips/mockup/vector-rail-trips.html)

An interactive intercity train app: a departures list linked to a route map where the selected train redraws its line between two branches, coach plans that rebuild between 2+2 and 2+1 layouts, and a stack of passenger tickets. Vanilla HTML/CSS/JS, zero dependencies.

## Try it

- The app opens on Departures for Mina Park: Northport → Westhaven, Sat, Dec 19, two adults. Six trains are listed, 08:20 · VR102 via Pine Junction is selected, and on the map its amber line runs along the inland branch with a photo callout over Pine Junction at 09:16. Both lines split at Ellery and meet again at Westhaven.
- Click 09:10 · VR204: the amber line fades from the inland branch and grows from Northport along the coast at a steady speed. When it reaches Bay Point, the callout opens there — 10:05, a platform by the sea — and the line runs on to Westhaven at 11:42. The stops, the price, the station photo and the times on the map switch to VR204. The other trains work the same way; trains on the same line keep the line and only change their times.
- Open Seats: the six coaches of VR204 with the direction of travel. Coach 03 · Standard is open — a 2+2 plan with your seats 07A and 07B in amber. Click Coach 04: the frame moves to First and the plan folds row by row and opens again as 2+1 — single window seats on one side, a wider aisle. The photo, features and price switch to First class. Coach 05 is the café and has no plan.
- Open Tickets: booking VR-7Q4K, two passengers and a stack of two tickets with Alex Park's in front — Coach 03 · Seat 07B · Aisle. Click Mina Park: Alex's ticket goes back into the stack and hers comes out from under it — Coach 03 · Seat 07A · Window.
- Click Departures in the sidebar to start over: VR102 via Pine Junction, Coach 03, Alex's ticket in front.

## Use it

Three files, no build step, no dependencies:

```
index.html   markup
style.css    styles
script.js    logic
```

Download the repo and open `trips/index.html`, or copy the three files from `trips/` into your project.

## License

MIT
