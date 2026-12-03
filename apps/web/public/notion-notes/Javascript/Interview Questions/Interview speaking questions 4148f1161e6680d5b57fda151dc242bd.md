# Interview speaking questions

# Nirupma — interview prep: questions and answers

Written 10 Nov 2026. Every claim comes from `Nirupma_Singh_Resume.tex`. Nothing here adds skills, numbers or work she has not done.

**How to use this.** Read a project's brief out loud twice. Then cover the answers, ask yourself the questions out loud, and check. The answers are written the way you'd *say* them, not the way a textbook writes them — if a sentence doesn't feel like yours, change the words and keep the meaning.

**Answer length.** Project questions: 30–60 seconds. Technical questions: 20–30 seconds, then stop. Don't keep talking to fill a silence — a short correct answer beats a long one, and interviewers read rambling as uncertainty.

**`[CHECK]`** marks the answers that depend on something only you know — which bug you really fixed, what the data source really was. The shape is there; fill in your real detail and stick to it.

**Four rules for the whole interview**

1. Ringopus stays at the UI level. The calling engine (SIP, WebRTC), the desktop app and the backend are other developers' work. Say so plainly if asked.
2. No TypeScript claims. "I work in JavaScript. I haven't used TypeScript on a project yet, and I'd be happy to pick it up."
3. Experience is 1.5 years. Don't round it to 2.
4. No invented numbers. Your résumé has no percentages, so don't produce any.

---

# 1. The opener

## "Tell me about yourself." (~1 minute, approved wording)

> Hi, I'm Nirupma. I'm a frontend developer with around one and a half years of experience. I've been working at Rirabh Consulting in Noida since April 2025.
> 
> 
> My main project there is Ringopus, a calling application for businesses. I work on its frontend in React, and I created reusable components that we use across the app. Since it's a calling app, the data is very dynamic. A call goes from ringing to connected to on hold in seconds, and the UI has to update right away. I handled that with Redux, so every screen stays in sync with the live call state. I also integrated the REST APIs for login and user data, and handled the loading and error cases. To keep things smooth, I used memoization and lazy loading.
> 
> I've also worked on a few Next.js projects, where I implemented Figma designs exactly as designed and made sure everything worked across browsers.
> 
> I've done my MCA from Galgotias University. Now I'm looking for a role where I can go deeper into React and grow as a frontend developer.
> 

## "Walk me through your projects." (30 seconds, the map)

> I've worked on four main things. Ringopus is a business calling app — that's my main React work. CallerSpot is a Next.js web application built from Figma designs. And before that, two websites in plain HTML, CSS, JavaScript and Bootstrap: an online flight reservation site and CruiseBite, a travel website.
> 

Then stop. Let them pick which one they want to hear about.

---

# 2. Ringopus — Business VoIP Softphone

*React, JavaScript (ES6+), Zustand, REST APIs*

## "Tell me about this project." (~75 seconds)

> Ringopus is a softphone for businesses — a calling app that teams use instead of desk phones. I work on the frontend in React.
> 
> 
> I built the softphone screens as reusable components: the dialer keypad, the incoming and outgoing call screens, and the in-call controls for hold, mute and transfer. I also built the call-history view and a live status indicator that shows whether a teammate is available or on a call.
> 
> The interesting part is that the data changes very fast. A call goes from ringing to connected to on hold in a few seconds, and the same call shows up on more than one screen. If each screen kept its own copy, they could show different things. So I kept the shared data — the active call, the call status, the logged-in user — in a Redux store, and every screen reads from that one place. They all update together, and there's no prop drilling.
> 
> I also integrated the REST APIs for login and user data, handled the loading and error states, and kept the user signed in across a page refresh. For smoothness I used memoization and lazy loading.
> 

## Questions and answers

**1. Why Zustand and not Redux or Context?**

> Three reasons. Context re-renders every component that consumes it whenever the value changes, and our call state changes every few seconds, so that would be a lot of re-rendering for screens that didn't care. Redux would work, but it's more setup — actions, reducers, boilerplate — than this needed. Zustand is a small store: I create it once, and each component picks just the piece it needs with a selector, so it only re-renders when that piece changes.
> 

**2. What exactly is in your store?**

> The active call, the call status, and the logged-in user. So: which call is happening right now, what state it's in — ringing, connected, on hold — and who's signed in. Anything more than one screen needs goes in the store; anything only one component uses stays local state in that component.
> 

**3. What happens in the UI when a call goes from ringing to connected? Walk me through it.**

> The status in the store changes from ringing to connected. Every screen subscribed to that status re-renders: the incoming call screen swaps out for the in-call screen, the call timer starts, and the in-call controls — hold, mute, transfer — become active. Because they're all reading the same value, they switch together instead of one screen lagging behind another.
> 

**4. Who tells the frontend that the call status changed?**

> That comes from the calling layer. Other developers built the calling engine and the backend — I work on the frontend. My side is: when that state arrives, it goes into the store, and the screens update from there.
> 

Say this plainly and without apology. Being clear about where your work ends reads as honest, not as a gap.

**5. How did you stop the whole app re-rendering every time the call status changed?**

> Mainly by subscribing narrowly. In Zustand each component selects only the slice it uses, so a component that only needs the user doesn't re-render when the call status changes. On top of that I used `React.memo` on components that were re-rendering with the same props, `useCallback` for handlers I pass down to those components so the prop reference stays stable, and `useMemo` where I was recalculating something on every render that didn't need to be. I also lazy-loaded parts that aren't needed on first paint.
> 

**6. Which components did you make reusable, and what made them reusable?**

> The dialer keypad, the call screens and the in-call control buttons. What makes them reusable is that nothing specific is hardcoded inside them — the label, the icon, the active state and the click handler all come in as props, so the same button component works for mute, hold and transfer. The component handles how it looks and behaves; the screen decides what it does.
> 

**7. How does the in-call control for hold or transfer work from the UI side?**

> The button's handler fires, which calls the action for that control. The call status in the store updates — so hold sets the call to on-hold — and every screen reading that status reflects it: the button shows its active state, and the call screen shows the call is held. The actual signalling is handled below my layer; from the UI side it's: press, action, state change, screens update.
> 

**8. How did you keep the user signed in across a page refresh?**

> A refresh wipes React state, so if you only keep the user in memory they get thrown back to login. So the token is persisted on the client, and on app load I read it back and rehydrate the user into the store before the app renders the protected screens. While that check is happening I show a loading state rather than flashing the login page — otherwise you see a login screen for a split second on every refresh, which looks broken.
> 

`[CHECK]` If asked exactly *where* it's persisted, say what's true (most likely `localStorage`). If they push on security: "localStorage is readable by any script on the page, so an httpOnly cookie is the safer option — that's a backend decision and worth raising."

**9. What do you show while an API call is in flight, and what do you show when it fails?**

> While it's loading, a loading state on that part of the UI — a spinner or a skeleton — and I disable the button that triggered it so it can't be double-submitted. On failure, a readable message in place of the data, not a raw error, and a way out: retry, or go back. The three states I always handle are loading, error and empty, because empty gets forgotten and then users stare at a blank panel wondering if it's broken.
> 

**10. How does the live availability indicator get its data, and what did you do when the data was stale or missing?**

> It reads the status data for the team and shows available, on a call, or offline. When a status hasn't come through yet I don't guess — I show it as unknown or offline rather than falsely showing someone as available, because the wrong answer there means a colleague gets a call they can't take.
> 

**11. What was the hardest bug you hit on Ringopus?** `[CHECK] — your real example`

Four beats, with a fill-in. One that genuinely happened is worth ten rehearsed ones.

> **What I saw:** one screen was showing the old call status while another showed the new one.
**How I found it:** I logged the store updates and the component renders, and saw the stale screen wasn't re-rendering at all — it was holding a value it had copied into its own state instead of reading from the store.
**The fix:** it read from the store directly, so there was a single source of truth.
**What I learned:** the moment you copy shared state into local state, the two can drift apart.
> 

If your real bug was different, keep the four beats and swap the content. What the question actually tests is the *narrowing down*, not the bug.

**12. If you had to build this again, what would you do differently?**

> Two things. I'd write tests for the state logic — we tested manually, and with state changing this fast, automated tests would catch things earlier. And I'd agree the shape of the store up front with the team, because a couple of pieces were added to it along the way that could have been structured better from the start.
> 

**13. How did you test it?**

> Manually, in the browser — I'd run through the call flows and check the states, and I checked it across Chrome, Firefox, Edge and Safari. Plus code reviews with the team, which caught a fair amount. We didn't have automated frontend tests on it, which is honestly something I'd like to work with.
> 

Never claim Jest, React Testing Library or Cypress.

**14. How many people worked on it, and what was your part?**

> It's a team product. My part is the frontend — the softphone screens, the reusable components and the shared state. Other developers handled the calling engine and the backend APIs. I integrated the APIs they built on the frontend side.
> 

## Careful with

Anything about SIP, WebRTC, the desktop app, or the server side. Line to use: "Other developers built the calling engine and the backend. I built the screens and managed the state on the frontend."

---

# 3. CallerSpot — Next.js web application

*Next.js, JavaScript, HTML, CSS, Bootstrap*

## "Tell me about this project." (~60 seconds)

> CallerSpot is a web application I built in Next.js. I got the designs in Figma, and my job was to turn them into working pages — matching the design exactly, working on desktop, tablet and mobile, and loading fast.
> 
> 
> The first thing I did was break the design into reusable components, so the same pieces get used across pages instead of being rebuilt each time. That made the app easier to maintain and faster to add pages to later. I set up dynamic routing for the pages that needed it.
> 
> For speed and SEO I optimised the images, cut out rendering that wasn't needed, and followed the Next.js performance practices. Then I checked every layout on different screen sizes and on Chrome, Firefox, Edge and Safari.
> 
> It ended up matching the design on every screen size, loading faster, and new pages became quicker to build because the components were already there.
> 

## Questions and answers

**1. What is dynamic routing in Next.js? Give an example from this project.**

> Instead of a file per page, you make one file with a dynamic segment in square brackets — like `[slug].js` — and it serves every page that matches that pattern. The value in the URL comes through as a route parameter, and the page uses it to fetch and render the right content. So one component handles a whole set of pages rather than me creating a file for each one.
> 

**2. SSR, SSG and client-side rendering — what's the difference, and which did your pages use?**

> SSG builds the HTML at build time, so every visitor gets the same prebuilt page — fastest, best for content that doesn't change per request. SSR builds the HTML on the server on each request, which you want when the content depends on the request or changes often. Client-side rendering sends a mostly empty page and React fills it in the browser — fine for things behind a login, bad for SEO.
> 
> 
> `[CHECK]` For CallerSpot the marketing and content pages were prerendered, which is what gave us the speed and the SEO; anything that depended on live data was fetched on the client.
> 

**3. Why does Next.js help with SEO compared with a plain React app?**

> A plain React app ships an almost empty HTML file and builds the page in the browser, so a crawler can get very little. Next.js renders the HTML on the server or at build time, so the content and the meta tags are in the response itself. You also get easy control of titles, meta descriptions and image optimisation, which all feed into ranking.
> 

**4. How did you optimise images?**

> I used the Next.js image component, which serves the right size for the device and modern formats, and lazy-loads anything below the fold. I set width and height so the space is reserved and the layout doesn't jump while the image loads. And I compressed the source files — designers export at full size, and a 2 MB hero image will undo everything else you did for speed.
> 

**5. What SEO work did you actually do?**

> On-page work: a unique title and meta description per page, headings in the right order with one h1, semantic HTML instead of divs everywhere, alt text on images, and clean URLs. Plus the speed side, because page speed affects ranking — image optimisation and cutting unnecessary rendering. Keyword research and link building weren't my side of it.
> 

That last sentence matters. It stops a frontend SEO claim turning into a marketing SEO claim you can't defend.

**6. How did you "reduce unnecessary rendering"? Name something concrete.**

> The main one: not re-rendering lists and sections when nothing about them changed. I kept state as low in the tree as it could go, so typing in one field didn't re-render a whole page, memoized components that were getting the same props every time, and avoided creating new object and function props on every render, because a new reference looks like a change to React even when the value is identical.
> 

**7. How do you make sure a build matches the Figma design pixel for pixel?**

> I take the actual values out of Figma rather than eyeballing them — spacing, font sizes, line heights, colours — and set them up as reusable styles so the same scale is used everywhere. Then I compare the built page against the design side by side, usually by overlaying a screenshot, and check the states the design shows: hover, focus, error, empty. Anything the design doesn't cover — a very long name, a missing image — I raise with the designer instead of inventing it.
> 

**8. What do you do when a Figma design can't work as drawn on mobile?**

> I go back to the designer with the specific problem and a suggestion, rather than guessing or shipping something broken. Usually it's a table or a wide layout that can't hold at 375 pixels, so the question is what gets stacked, hidden or scrolled. It's a two-minute conversation that saves a round of rework.
> 

**9. How did you make the layouts responsive?**

> Flexbox for one-dimensional layouts, CSS grid where it's rows and columns together, and media queries at the breakpoints the design defined. Relative units rather than fixed pixel widths, so things scale. And I build mobile-first — the base styles are the small screen, then I add on for larger — because it's much easier than cutting a desktop layout down.
> 

**10. Which browser gave you the most trouble, and what broke?** `[CHECK] — your real example`

> Safari, usually. It's the one where something that works everywhere else behaves differently.
> 

Fill in the real one. If you genuinely can't remember a specific break: "Mostly Safari, with layout and styling differences. I check all four browsers as part of finishing a page, so I tend to catch them before they become bugs." Honest, and it still answers the question.

**11. How did you decide what became a component and what stayed page-specific?**

> If it appeared more than once, or looked like it would, it became a component. If it existed on one page and carried that page's logic, it stayed there. I tried not to make a component out of something used once just to have components — that adds a layer without a payoff.
> 

**12. How did you measure that it loaded faster?**

> Lighthouse and the browser dev tools, before and after — load time, the largest element's paint time, and the network panel to see what was heaviest. The images were the big win.
> 

No percentages. If they ask for a number: "I didn't record the figures, I was checking the before and after in Lighthouse."

---

# 4. Online Flight Reservation — flight booking website

*HTML, CSS, JavaScript, Bootstrap*

## "Tell me about this project." (~45 seconds)

> This is a flight reservation website — search for a flight, pick one, and go through the booking steps. I built it in HTML, CSS, JavaScript and Bootstrap.
> 
> 
> The focus was the booking flow: making search, selection and navigation simple enough that you don't get lost between steps. I built reusable UI components with consistent styling, so the pages looked the same and I wasn't rewriting the same markup. And I made sure it worked responsively across screen sizes and across browsers, with the SEO basics and page-load speed looked after.
> 

## Questions and answers

**1. Walk me through the booking flow you built, screen by screen.**

> It starts on search — from, to, dates, passengers. That takes you to the results, where you pick a flight. Then the booking step, where passenger details are filled in and validated. Then a confirmation summary of what you've chosen before anything is submitted. The thing I cared about was that at every step you can see where you are and get back without losing what you'd entered.
> 

**2. Where did the flight data come from?** `[CHECK]`

> It wasn't a live airline API — the flight data was static data in the project. The work was the interface and the booking flow on top of it.
> 

Say this plainly if it's true. Claiming a live API invites questions you can't answer, and "static data, the work was the UI" is a perfectly normal answer for a project at that level.

**3. How did you validate the booking form?**

> In JavaScript, on the field and again before submit. Required fields can't be empty, the email and phone have to be the right shape, and the dates have to make sense — no past dates, and no return before departure. Errors show next to the field that's wrong, in words that say what to do, and submit stays blocked until it's valid. I also used the HTML input types and the `required` attribute, so the browser helps rather than doing it all in JavaScript.
> 

**4. How do you do reusable components without React?**

> Shared CSS classes, so a button or card looks the same everywhere from one definition; Bootstrap's components for the common pieces; and small JavaScript functions that build repeated markup from data, so a results list comes from a loop over the flights rather than hand-written HTML per row. It's the same idea as components — one definition, many uses — just without a framework.
> 

**5. What JavaScript did you write here — show me the trickiest part.**

> The date handling, and keeping the state of the booking across the steps. Dates because you're comparing them, formatting them and validating one against another, and JavaScript dates are fiddly. State because what you picked on the search step has to still be there on the booking step, so it has to be stored and read back rather than living in the DOM.
> 

**6. How did you handle dates — for example stopping someone picking a return before departure?**

> I set the departure date as the minimum allowed value on the return field, so the picker won't offer an earlier one, and I checked it again in JavaScript before submit, because a min attribute alone can be got around. If someone changes the departure to after the return they've already picked, the return gets cleared rather than left in an impossible state.
> 

**7. What did you use Bootstrap's grid for, and where did you write your own CSS instead?**

> The grid for page structure — rows and columns, and the responsive behaviour at each breakpoint, which saves a lot of media queries. My own CSS for anything that had to match the design specifically: spacing, typography, colours and the custom components. I avoided fighting Bootstrap's defaults; where it didn't fit, I wrote the component myself rather than overriding it five times.
> 

**8. If you rebuilt this today in React or Next.js, what would change?**

> The repeated markup becomes real components, and the booking state lives in one place instead of being passed around — probably a store, the way I do it on Ringopus. Next.js would give me routing per step and prerendered pages for the search and content pages, so it'd be faster and better for SEO. The validation would move into a form library rather than hand-written checks.
> 

**9. What would you add if you had another week on it?**

> Accessibility properly — keyboard navigation through the whole booking flow and labels tied to every field. Better error and empty states, like what the results page shows when nothing matches. And I'd check the performance with Lighthouse and fix what it flagged.
> 

---

# 5. CruiseBite — travel website

*HTML, CSS, JavaScript, Bootstrap*

## "Tell me about this project." (~40 seconds)

> CruiseBite is a travel website. I designed and built it in HTML, CSS, JavaScript and Bootstrap, with interactive UI components so it's easy to browse — the sort of thing where someone should be able to look through options without having to think about it.
> 
> 
> I built the layouts responsive using modern frontend practices, worked on bringing down the page load time, and paid attention to accessibility and cross-browser compatibility so it behaves the same on desktop and mobile.
> 

## Questions and answers

**1. Which interactive components did you build?** `[CHECK] — name the real ones`

> The ones you'd expect on a travel site: an image carousel for the destinations, a navigation that collapses to a menu on mobile, cards for the listings, and a modal for the details.
> 

Name only what you actually built — they may ask you how you built it.

**2. What accessibility work did you do?**

> The basics, done properly: semantic HTML so the structure means something — header, nav, main, section, instead of divs everywhere; headings in order; alt text on images that carry information, and empty alt on the decorative ones; labels tied to form fields; and checking colour contrast on text over images, which is where a travel site usually fails. Also that you can get through the page on a keyboard and see where the focus is.
> 

**3. How do you test for accessibility?**

> I go through the page with just the keyboard — Tab through everything, check the focus is visible and the order makes sense, and that nothing is reachable by mouse only. Then the Lighthouse accessibility check in Chrome dev tools for the things a tool can catch: contrast, missing alt text, missing labels. The tool doesn't catch everything, which is why the keyboard pass matters.
> 

**4. How did you reduce page load time?**

> Images, first — a travel site is mostly photographs, so compressing them, serving sensible sizes and lazy-loading what's below the fold is most of the win. Then fewer requests, keeping CSS and JavaScript lean and not pulling in a library for one small thing, and loading scripts so they don't block the page rendering.
> 

**5. What is semantic HTML and why does it matter?**

> It's using the tag that describes what the thing is — nav for navigation, button for a button, h1 and h2 for headings — instead of a div with a class. It matters because screen readers and search crawlers read the structure, not your class names. A div with a click handler isn't a button: it isn't focusable, it isn't announced as a button, and Enter won't trigger it, so you end up adding back by hand everything the right tag gave you for free.
> 

**6. This and the flight site look similar on paper — what's different about them?**

> Different problems. The flight site is a multi-step flow: state carried across steps, form validation, dates validated against each other. CruiseBite is content browsing: interactive components like the carousel, image-heavy pages so load time mattered more, and the accessibility work. One is a transaction, one is a catalogue.
> 

**7. Was this a college project or client work?** `[CHECK]`

> Answer truthfully in one sentence, then move straight to the work: "It was a [college / client] project — what I built was …". Interviewers don't mark you down for a college project; they mark you down for being evasive about it.
> 

---

# 6. Skills — questions and answers

## JavaScript (the most likely round)

**`var`, `let`, `const` — differences, and what's hoisted.**

> `var` is function-scoped and gets hoisted, so it exists as `undefined` before the line that declares it. `let` and `const` are block-scoped — they only exist inside the nearest braces — and although they're hoisted too, you can't touch them before the declaration; that's the temporal dead zone, and you get a ReferenceError. `const` means the binding can't be reassigned, but if it's an object or array you can still change what's inside it. I use `const` by default and `let` when it has to change.
> 

**`==` vs `===`**

> `===` compares value and type with no conversion. `==` converts first, so `"5" == 5` is true and `"5" === 5` is false. I always use `===`, because `==`'s conversion rules have surprises in them — `null == undefined` is true, for instance. The one place `==` is handy is checking for null and undefined together.
> 

**What is a closure? Give an example where you used one.**

> A closure is when a function keeps access to the variables from where it was defined, even after that outer function has finished. The inner function holds onto that scope.
> 
> 
> Where I use it: a debounce function. The debounce holds a timer variable in its outer scope, and the inner function it returns keeps using that same timer across calls — that's what lets it know whether a previous call is still pending. Every event handler that remembers something between calls is a closure.
> 

**Promises, `async`/`await`, and how you catch an error in each.**

> A promise is an object for a value that isn't there yet — pending, then fulfilled or rejected. With promises you chain `.then()` for success and `.catch()` for failure. `async`/`await` is the same thing written to read like normal top-to-bottom code: you `await` the promise and the next line waits for it. For errors you wrap it in `try`/`catch`. I use `async`/`await` because it's easier to read, especially with a few calls in sequence, and `.then()` chains get nested.
> 

**`map`, `filter`, `reduce`, `find` — and what each returns.**

> `map` returns a new array of the same length with each item transformed — that's the one I use most, for rendering a list. `filter` returns a new array with only the items that pass the test, so it can be shorter or empty. `find` returns the first matching item itself, or `undefined` — not an array. `reduce` boils the array down to a single value: a total, or an object built up from the list. None of them change the original array.
> 

**Spread and rest, destructuring, template literals, optional chaining.**

> Spread spreads a thing out — copying an array or object, or merging. Rest collects the leftovers into one array or object, same three dots in the other direction. Destructuring pulls values out by name or position in one line, which is what you're doing when you pull props out in a component. Template literals are the backtick strings where you put values inline with `${}`, and they can span lines. Optional chaining is `?.` — it reads a nested property and gives `undefined` instead of throwing when something in the middle is null, which is very useful with API data that may not have every field.
> 

**Arrow functions vs normal functions, and `this`.**

> Two real differences. Arrow functions don't have their own `this` — they take it from the surrounding scope, which is why they're what you want inside a class or a callback where a normal function would lose it. And they can't be used as constructors, and have no `arguments` object. Also hoisting: a `function` declaration is hoisted and callable before its line, an arrow function assigned to a `const` isn't.
> 

**Event bubbling, and event delegation.**

> When you click an element, the event fires on it and then travels up through its parents — that's bubbling. Delegation uses it on purpose: instead of a listener on every item in a list, you put one listener on the container and check `event.target` to see which item was actually clicked. One listener instead of hundreds, and it keeps working for items added later. `event.stopPropagation()` stops the bubbling when you don't want it.
> 

**`null` vs `undefined`**

> `undefined` means no value has been set — a variable that's been declared but not assigned, or a property that isn't there. `null` is a value you set deliberately to mean "nothing here". So `undefined` usually happens to you, and `null` is a choice. `typeof undefined` is `"undefined"`; `typeof null` says `"object"`, which is a long-standing quirk of the language.
> 

**Synchronous vs asynchronous — what the event loop does, in plain words.**

> JavaScript runs one thing at a time on one thread. Synchronous code blocks — the next line waits. Asynchronous work, like a network call or a timer, is handed off, and the callback goes into a queue to be run later.
> 
> 
> The event loop is what empties those queues: when the call stack is empty it takes the next job. Promise callbacks sit in the microtask queue, which gets drained before the timer queue, so a resolved promise's `.then()` runs before a `setTimeout` of zero. The practical consequence: if you write a long loop, nothing else runs — the UI freezes — because there's only one thread.
> 

**Deep copy vs shallow copy.**

> A shallow copy copies the top level, so nested objects are still the same references — change one and you've changed both. That's what spread and `Object.assign` give you. A deep copy copies all the way down, so they're fully independent; `structuredClone` does it, and the old trick was `JSON.parse(JSON.stringify())`, which works but loses dates, functions and undefined. It matters in React: if you mutate nested state in place, React may not see a change, and you get a component that doesn't update.
> 

**Debounce and throttle — where you'd use each in a UI.**

> Debounce waits until the events stop — it runs once, after a pause. That's what you want for a search input: fire the request when the user stops typing, not on every keystroke. Throttle runs at most once per interval while the events keep coming — that's for scroll and resize handlers, where you want updates but not hundreds a second. Debounce: one call at the end. Throttle: a steady drip.
> 

## React

**Props vs state.**

> Props come in from the parent and the component doesn't change them — they're read-only. State belongs to the component, and when you update it the component re-renders. If data comes from above, props; if the component owns it and changes it, state. If two components need the same thing, it moves up to a common parent or into a store.
> 

**`useState`, `useEffect` (dependency array and cleanup), `useRef`.**

> `useState` gives you a value and a setter, and setting it re-renders. `useEffect` runs code after render for things outside React — fetching data, subscriptions, timers; the dependency array controls when it runs, an empty array means once on mount, and the function you return is the cleanup, which runs on unmount or before the effect runs again. Forgetting the cleanup on a timer or a subscription is a standard memory leak. `useRef` holds a value that survives re-renders without causing one — mostly for getting at a DOM element, like focusing an input.
> 

**`useMemo`, `useCallback`, `React.memo` — what each one prevents.**

> `useMemo` caches a computed value so you don't recalculate it on every render. `useCallback` caches a function so its reference stays the same between renders. `React.memo` wraps a component so it skips re-rendering when its props haven't changed by a shallow comparison.
> 
> 
> They work together: `React.memo` is defeated by a new function prop on every render, so you pair it with `useCallback`. And they're not free — they cost memory and comparison — so I use them where there's an actual problem, like a list that re-renders when it doesn't need to, not on everything by default.
> 

**Why keys matter in a list, and why the array index is a poor key.**

> The key is how React tells which item is which between renders, so it can move and reuse elements instead of rebuilding them. With the array index as the key, inserting or removing from the top shifts every index — so React thinks item 0 changed when actually a new one arrived, and any state inside those items ends up attached to the wrong row. Classic symptom: you delete a row and the checkbox state jumps to its neighbour. A stable id from the data is the right key.
> 

**Controlled vs uncontrolled inputs.**

> Controlled: the value comes from React state and an onChange updates it, so React is the source of truth and you can validate or transform as they type. Uncontrolled: the DOM holds the value and you read it when you need it, with a ref. I use controlled for anything with validation or dependent fields, and uncontrolled is fine for a simple form or a file input.
> 

**What causes a re-render, and how do you find out why something re-rendered?**

> A state change, a props change, a context value change, or the parent re-rendering. A component re-rendering doesn't mean the DOM changes — React compares and updates only what differs — so a re-render isn't automatically a bug.
> 
> 
> To find out why: React DevTools' profiler, with "highlight updates" on, shows what's rendering and what triggered it. Usually the cause is a new object or function being created on every render and passed down as a prop.
> 

**Lifting state up, prop drilling — and what you did instead.**

> Lifting state up is moving state to the nearest common parent when two children need it. Prop drilling is when that parent is several levels above, and you end up passing a prop through components that don't use it. On Ringopus I used a Zustand store instead, so the screens that need the call state read it directly, and nothing in between has to carry it.
> 

**Conditional rendering, and rendering a list.**

> Conditional rendering: a ternary when there are two options, `&&` when it's show-or-nothing, or an early return for loading and error states before the main markup. One trap — `&&` with a number: if the value is `0`, React renders the `0` on the page, so I check length explicitly. A list is `map` over the array returning JSX, with a stable key, and a separate empty state when there's nothing to show.
> 

**How do you structure a component folder?**

> By feature rather than by file type. Each feature has its components together, with shared UI pieces — buttons, inputs, modals — in a common folder, and the store and API calls separate from the components. One component per file, named the same as the component. The test of whether it's right: when you change a feature, are the files you touch in one place?
> 

**What is a custom hook, and have you written one?**

> A custom hook is a function starting with `use` that holds reusable logic using other hooks — so logic gets shared between components, which a component can't do. The standard example is a `useFetch` that holds the data, loading and error state so every screen doesn't repeat it.
> 
> 
> If you haven't written one, say so and say where it would have helped: *"I haven't built one on a project yet. The place it would've helped on Ringopus is the loading-and-error pattern around API calls — that repeated in a few places and would have been better as one hook."*
> 

## Zustand (expect depth here — it's unusual on a junior résumé, so interviewers poke at it)

**How do you create a store and read from it in a component?**

> You call `create` with a function that returns the initial state and the actions that change it — the actions use `set`. Then any component calls the store hook with a selector for the piece it wants. No provider to wrap the app in, which is one of the differences from Context and Redux.
> 

**How does a component subscribe to one slice instead of the whole store?**

> By passing a selector instead of taking the whole store — you select just the field you need. Then the component re-renders only when that field changes. If you take the whole store, you re-render on every change, which gives away the main benefit. For selecting more than one field at once you use a shallow comparison, otherwise the new object counts as a change every time.
> 

**Zustand vs Context vs Redux, in one sentence each.**

> Context is React's built-in way to pass a value down without props, but every consumer re-renders when the value changes, so it suits things that rarely change — a theme, the current user. Redux is a full state container with actions, reducers and middleware — powerful, worth it on a big app with complex flows, heavy for a small one. Zustand is a small store with a hook and selectors, no provider and very little boilerplate, which is why it fitted fast-changing call state well.
> 

**Does a Zustand update re-render components that didn't use the changed value?**

> No, as long as they're selecting. That's the point of the selector — the store notifies subscribers, each one compares its selected value, and only the ones whose value actually changed re-render. If a component grabs the whole store it will re-render, but that's the component's doing, not the store's.
> 

**Where did you put the call-status logic — in the store or in the component?**

> The logic goes in the store, as actions. The component just calls the action; it doesn't work out what the next state should be. That way the rules live in one place and every screen behaves the same, and the components stay about presentation. Components keep only state nobody else needs, like whether a dropdown is open.
> 

## Next.js

**Pages router vs app router — which did this project use?**

> The pages router is the original: a file per route in `pages`, with `getStaticProps` and `getServerSideProps` for data. The app router is the newer one in an `app` folder, built on server components, with layouts and `loading.js` and `error.js` files, and data fetched in the component itself.
> 
> 
> `[CHECK]` Say which one your project used, and don't claim the other. If it was the pages router: *"We were on the pages router. I've read about the app router and server components but haven't built on it yet."*
> 

**SSR, SSG, ISR, CSR — what each is for.**

> SSG: HTML built at build time, same for everyone, fastest — marketing and content pages. SSR: HTML built per request on the server, for content that changes or depends on the user, while staying crawlable. ISR: built statically but regenerated in the background after a set time, so you get static speed with content that still updates. CSR: rendered in the browser, fine behind a login where SEO doesn't matter.
> 

**Dynamic routes, and `getStaticProps` / `getServerSideProps`.**

> A dynamic route is a bracketed filename — `[id].js` — that serves many pages from one component. `getStaticProps` runs at build time and gives the page its props as static HTML; with a dynamic route you pair it with `getStaticPaths` to say which paths to build. `getServerSideProps` runs on every request, so you use it when the data has to be fresh or depends on the request. Both run on the server only, never in the browser — so they can hold a secret or an API key, which client code can't.
> 

**`next/image` and `next/link` — what do they do for you?**

> `next/image` resizes and serves images in modern formats per device, lazy-loads what's off screen, and reserves the space so the layout doesn't shift while loading. `next/link` does client-side navigation between routes instead of a full page reload, and prefetches the linked page, so moving around feels instant.
> 

**How does Next.js help SEO?**

> The content is in the HTML the server sends, so crawlers see it without running JavaScript. Per-page titles and meta descriptions are easy to set. Page speed is better out of the box with image optimisation and code splitting, and speed feeds into ranking. Plus clean routing and proper URLs from the file structure.
> 

**What goes in the page `head`?**

> A unique title and meta description for the page, the viewport meta tag, a canonical URL, and the Open Graph tags so links preview properly when shared. In the pages router that's the `Head` component from `next/head`; in the app router it's the metadata export.
> 

## CSS, HTML, Bootstrap

**Flexbox vs grid, and when to pick which.**

> Flexbox for one direction: a row of buttons, a nav bar, centring something, spacing items along a line. Grid when you're placing things in rows and columns together — a card layout, a page shell with a header, sidebar and content. Rule of thumb: flex when the content decides the layout, grid when the layout is defined up front. They get used together all the time — grid for the page, flex inside the pieces.
> 

**The box model; `margin` vs `padding`.**

> An element is content, then padding, then border, then margin. Padding is inside the border — it pushes the content in and takes the background colour. Margin is outside — it pushes other elements away and is transparent. The one thing worth adding: `box-sizing: border-box`, so width includes padding and border. Without it, a 200-pixel-wide box with 20 of padding is actually 240 wide and your layout breaks. I set it globally.
> 

**`position: relative / absolute / fixed / sticky`**

> `relative` keeps the element in the flow but lets you offset it, and makes it the reference point for absolute children. `absolute` takes it out of the flow and positions it against the nearest positioned ancestor — that's how you put a badge on a corner. `fixed` positions against the viewport and doesn't scroll. `sticky` is normal until it reaches a scroll offset and then stays there, for a header that sticks on scroll.
> 

**Media queries, and mobile-first vs desktop-first.**

> A media query applies styles conditionally, usually on width. Mobile-first means the base styles are the small screen and you add with `min-width` as the screen grows; desktop-first is the reverse with `max-width`. I work mobile-first, because adding to a simple layout is easier than unpicking a complex one, and the small screen is where constraints actually bite. I take the breakpoints from the design rather than inventing them.
> 

**Specificity, and why `!important` is a last resort.**

> More specific selectors win: inline styles, then ids, then classes, attributes and pseudo-classes, then elements. Same specificity, last one wins. `!important` overrides all of it, which is why it's a last resort — the next person who needs to override it has to use `!important` too, and you end up with a file nobody can change safely. If I need it, usually the real problem is a selector that's too specific somewhere else.
> 

**`rem` vs `em` vs `px` vs `%`**

> `px` is fixed. `em` is relative to the element's own font size, so it compounds when nested, which catches people out. `rem` is relative to the root font size, so it's predictable and it respects a user who's set a bigger default size in their browser — that's an accessibility point. `%` is relative to the parent. I use `rem` for type and spacing, `%` and viewport units for layout widths, and `px` for things that genuinely shouldn't scale, like a 1-pixel border.
> 

**Bootstrap's grid and breakpoints; when do you override Bootstrap?**

> The grid is twelve columns inside a row inside a container, with classes per breakpoint — so `col-12 col-md-6` is full width on mobile and half from the medium breakpoint up. The breakpoints are sm, md, lg, xl and xxl, and they're min-width, so mobile-first. I override when the design doesn't match Bootstrap's defaults — spacing, typography, colours, custom components. If I find myself overriding the same component repeatedly, I write it myself instead; fighting a framework is worse than not using it for that piece.
> 

**How do you centre a div?** (expect it)

> Flexbox: on the parent, `display: flex; justify-content: center; align-items: center;` — horizontal and vertical. Grid is shorter: `display: grid; place-items: center;`. For just horizontal on a block element with a width, `margin: 0 auto`. And for text, `text-align: center`.
> 

**Semantic HTML tags and why they matter.**

> Tags that say what the content is: `header`, `nav`, `main`, `section`, `article`, `footer`, `button`, `label`, and headings in order. They matter because screen readers navigate by them — a user can jump between headings or to the main content — and crawlers read structure from them. And you get behaviour for free: a real `button` is focusable, announced as a button, and works with Enter and Space. A div never gives you that.
> 

## REST APIs

**GET, POST, PUT, PATCH, DELETE.**

> GET reads and changes nothing. POST creates. PUT replaces a whole resource. PATCH updates part of one. DELETE removes it. GET is safe to repeat; POST isn't, which is why you disable the submit button while a POST is in flight.
> 

**Status codes you'd handle.**

> 200 OK and 201 Created on success. 400 means the request was wrong — usually show the validation errors on the form. 401 means not authenticated — send them to login. 403 means authenticated but not allowed — show a no-access message, don't redirect to login, because that's just confusing. 404 not found — an empty or not-found state. 500 is the server's problem — a generic message and a retry, because there's nothing the user can fix.
> 

**`fetch` vs axios, and which did you use?**

> `fetch` is built into the browser with nothing to install. Axios is a library that parses JSON for you, lets you set a base URL and default headers, and has interceptors, which are handy for attaching an auth token to every request or catching a 401 in one place.
> 
> 
> The difference that bites: `fetch` doesn't reject on a 404 or 500 — the promise resolves and you have to check `response.ok` yourself. Axios throws. People get caught by that and think their error handling works when it doesn't.
> 
> `[CHECK]` Say which you used on the project.
> 

**How do you show loading, empty and error states?**

> Three separate states, every time. Loading: a spinner or skeleton in that area and the triggering button disabled. Error: a readable message and a retry, never a raw error object. Empty: a successful call with nothing in it, which needs its own message, because a blank panel looks broken. I handle them before writing the success markup, otherwise empty is the one that gets forgotten.
> 

**Where does the auth token live, and how does the session survive a refresh?**

> It's persisted on the client, and on app load I read it back and put the user into the store before rendering the protected screens, with a loading state while that happens. On a 401 I clear it and send them to login.
> 
> 
> If they push on security: "localStorage can be read by any script on the page, so an httpOnly cookie is safer against XSS. That's a backend decision, and I'd raise it."
> 

**What do you do when an API is slow or returns a shape you didn't expect?**

> Slow: keep the loading state honest, and if it's a known-slow call say so rather than leaving a spinner forever — a timeout and a retry is better than hanging. Unexpected shape: don't assume fields exist. Optional chaining and fallbacks, so one missing field doesn't blank the page, and check the actual response in the network tab before changing code — half the time the frontend is handling it correctly and the data really is wrong. Then it's a conversation with the backend developer about what the contract is.
> 

## Performance and SEO

**What do you check first when a page is slow?**

> The network tab, to see what's actually heavy and how much is being loaded — it's usually images, or a big bundle, or too many requests. Then Lighthouse for a prioritised list, and the performance profiler if the problem is after load rather than during it. Measure before changing anything; otherwise you optimise the wrong thing.
> 

**Lazy loading, code splitting, image optimisation.**

> Lazy loading: don't load it until it's needed — images below the fold, components for a route you're not on. Code splitting: break the bundle so a page ships its own code instead of the whole app, which Next.js does per route by default. Image optimisation: right dimensions, compressed, modern formats, with width and height set so nothing shifts. On image-heavy pages that last one is almost always the biggest win.
> 

**Core Web Vitals in plain words — LCP, CLS, INP.**

> LCP — how long until the biggest thing on the screen has loaded, usually the hero image or heading; you want under about two and a half seconds. CLS — how much the layout jumps around while loading, which is what happens when images or ads come in without reserved space; you want it near zero. INP — how quickly the page responds when you interact with it. So: did it load, did it stay still, does it respond.
> 

**On-page SEO.**

> A unique title and meta description per page. One h1, then headings in order. Semantic HTML. Alt text on meaningful images. Clean descriptive URLs. Good page speed and a working mobile layout, because mobile is what gets indexed. And content rendered server-side so crawlers get it without running JavaScript.
> 

## Git

**The commands you use.**

> `clone` to copy the repo down. `branch` and `checkout` — or `switch` — to create and move between branches. `add` to stage, `commit` to save with a message, `push` to send it up, `pull` to bring others' work down, `merge` to combine branches. Day to day: branch off, commit as I go, pull the main branch in to stay current, push and raise it for review. Also `status` and `log` constantly, and `stash` when I need to switch branches mid-change.
> 

**How do you resolve a merge conflict?**

> Git marks the conflicting sections in the file with both versions. I open each one and decide what the result should be — keep mine, keep theirs, or combine, and that's a judgement about the code, not just picking a side. If I don't understand the other change I ask whoever wrote it instead of guessing. Then remove the markers, run the app to check it actually works, stage and commit. Pulling the main branch in often is what keeps conflicts small.
> 

**What do you do in a code review, as author and as reviewer?**

> As the author: keep it small enough to actually review, write what changed and why, and respond to comments rather than taking them personally. As a reviewer: read what it's trying to do first, then look for whether it works, whether the edge cases are handled — loading, error, empty — whether it's readable, and whether it's reusing what already exists. I ask rather than instruct — "what happens if this is empty?" is better than "this is wrong" — and I say what I'd change versus what's just a preference.
> 

## C#, [ASP.NET](http://asp.net/), SQL — MCA coursework, not work experience

**Where did you use these?**

> I learned C#, [ASP.NET](http://asp.net/) and SQL during my MCA and built coursework projects with them. My professional work so far has been frontend.
> 

Then stop. Don't volunteer a number of years, and don't say "experience" — coursework is the word. If asked how long: "it was part of my MCA, over the two years of the course." If asked whether it's professional: "no, not yet — my work has been React and Next.js." **On forms, professional years for C#, [ASP.NET](http://asp.net/) and SQL = 0.** Don't round up.

Expect basic SQL questions anyway, because it's on the résumé. Worth half an hour of revision before any interview where the job mentions .NET or SQL.

**SELECT with WHERE, ORDER BY, GROUP BY.**

> `SELECT` the columns you want `FROM` the table, `WHERE` filters the rows, `ORDER BY` sorts them — ascending by default, `DESC` for descending. `GROUP BY` collapses rows that share a value so you can aggregate them — count per city, total per customer. `WHERE` filters before grouping; `HAVING` filters after, so a condition on a count goes in `HAVING`.
> 

**INNER vs LEFT JOIN.**

> INNER JOIN returns only rows with a match on both sides. LEFT JOIN returns every row from the left table, with nulls where the right table has no match. So if you want customers with orders, inner; if you want all customers whether or not they've ordered, left — and that's how you find the ones who haven't, by checking for nulls.
> 

**Primary key vs foreign key.**

> A primary key uniquely identifies a row in its table — unique, never null, one per table. A foreign key is a column pointing at another table's primary key, which is what links the two and stops you referencing a row that doesn't exist.
> 

**What does an index do?**

> It's a lookup structure that lets the database find rows without scanning the whole table, so reads on that column get much faster. The cost is space, and slower writes, because every insert and update has to maintain the index. So you index what you search and join on, not every column.
> 

**What is a JOIN, in plain words?**

> Combining rows from two tables by matching a value they share — usually a foreign key against a primary key — so you can get related data back in one result instead of querying twice and stitching it together yourself.
> 

## AI tools (Claude Code, Cursor AI — both on your résumé)

**What do you use them for?**

> Mostly three things: boilerplate I'd otherwise type out, understanding a part of the codebase I haven't worked in, and a second opinion when I'm stuck on a bug. They're quick at the repetitive parts, which leaves me more time on the parts that need thinking about.
> 

**Do you understand the code they write?**

> Yes — I read it before it goes anywhere. I treat it like code from another developer: it still needs reviewing, and if I can't explain what a line does, it doesn't go in. That's also how you catch the plausible-looking code that's subtly wrong.
> 

**Where have they been wrong, and what did you do?** `[CHECK] — your real example`

> They're confident even when they're wrong. The pattern I watch for is code that looks right and uses an API that doesn't exist, or that misses an edge case — the empty state, the error path. When that happens I check the documentation, fix it myself, and move on.
> 

Fill in one real instance. A specific one lands much better than the general version.

---

# 7. Experience and behavioural — questions and answers

Three beats each: situation → what you did → result. About a minute.

**1. Tell me about your role at Rirabh. What does a normal week look like?**

> I'm a frontend developer, and I've been there since April 2025. A normal week: I pick up features for the product I'm on — mostly Ringopus, which is our business calling app, and the Next.js projects. Designs come to me in Figma, I build them as components, integrate the APIs our backend developers provide, and handle the states around them. Then checking it across browsers and screen sizes, code review with the team through Git, and fixing whatever comes back. Some weeks are more debugging than building.
> 

**2. What are you most proud of in the last year?**

> The state handling on Ringopus. The call data changes within seconds and shows up on several screens, and getting it to the point where every screen stays in sync without prop drilling made the whole app easier to work on. It's also the thing I learned the most from.
> 

**3. Tell me about a difficult bug and how you tracked it down.** `[CHECK] — your real one, rehearsed`

> 
> 
> 
> One that took me a while was on Ringopus, with staying signed in.
> 
> When you refresh the page, React state is empty, so for that first moment the app doesn’t know who’s logged in. We were saving the token, and I was reading it back and putting the user into the store — but the screens were already rendering by then. So on a refresh login screen came up for split second, and sometimes you’d actually get sent to login and have to sign in again. It looked like the session wasn’t being saved at all.
> 
> What made it confusing was that the token *was* there — I could see it. So it wasn’t a storage problem. I added logs for the order things were happening in, and that’s what showed it: the routes were deciding where to send you before the token had been read back. The check hadn’t finished yet, so “I don’t know who this is yet” and “nobody is logged in” looked exactly the same to the app.
> 
> The fix was to stop treating it as a yes or no. I made it three states — checking, signed in, signed out — and while it’s checking, the app shows a loading state instead of deciding anything. Once the user is in the store, the routes decide. After that, a refresh keeps you where you were.
> 
> What I took from it is that when something is loaded asynchronously, “I don’t know yet” has to be its own state. If you fold it in with “no”, the app acts on an answer it doesn’t have.
> 

Ek problem thi Ringopus mein, logged-in rehne ko lekar — usme mujhe thoda time laga.

Jab aap page refresh karte ho, React ka state khaali ho jaata hai, to us pehle moment mein app ko pata hi nahi hota ki kaun logged in hai. Hum token save kar rahe the, aur main usse wapas padh ke user ko store mein daal rahi thi — lekin tab tak screens render ho chuki hoti thi. To refresh karne pe ek second ke liye login screen dikh jaati thi, aur kabhi kabhi aapko actually login pe bhej deta tha aur dobara sign in karna padta tha. Lagta tha ki session save hi nahi ho raha.

Confusing baat ye thi ki token tha wahan — mujhe dikh raha tha. To ye storage ka issue nahi tha. Maine logs lagaye ki cheezein kis order mein ho rahi hain, aur usi se pata chala: routes decide kar rahe the ki aapko kahan bhejna hai, usse pehle hi ki token padha jaata. Check abhi complete hua hi nahi tha, to app ke liye “abhi pata nahi hai ye kaun hai” aur “koi logged in nahi hai” — dono ek jaise lag rahe the.

Fix ye tha ki isse yes-ya-no treat karna band kiya. Maine teen states bana diye — checking, signed in, signed out — aur jab tak checking chal rahi hai, app ek loading state dikhata hai, kuch decide nahi karta. User store mein aa jaaye, phir routes decide karte hain. Uske baad refresh karne pe aap wahin rehte ho jahan the.

Isse maine ye seekha ki jab kuch asynchronously load ho raha ho, to “abhi pata nahi” ko apna alag state hona chahiye. Agar aap usse “nahi” ke saath mila doge, to app aise answer pe act karega jo uske paas hai hi nahi.

This gets asked almost every interview. Pick one and rehearse it.

**4. A time a design and the code disagreed, or a design couldn't work as drawn.**

> It's usually a desktop design that can't hold on a small screen — a wide layout or a table at 375 pixels. What I do is go back to the designer with the specific problem and a suggestion for what should stack or scroll, rather than guessing or shipping something cramped. We agree it in a couple of minutes and I build that.
> 

**5. How do you work with designers and backend developers?**

> With designers, through Figma — I build what's there, and I go back to them on anything the design doesn't cover: a very long name, an empty list, an error state. With backend developers, I work against the APIs they build, and if a response doesn't have what the screen needs or the shape is awkward, I raise it early rather than working around it. And everything goes through Git with code reviews, so there's a conversation on the code itself.
> 

**6. A tight deadline, and what you cut or pushed back on.**

> Build this from your own work. The honest shape: what mattered was the main path working properly — the screens it actually goes through, with the loading and error states — and I flagged what wouldn't be ready rather than quietly leaving it half done. The point to land: you said what was at risk *before* the deadline, not after.
> 

**7. Feedback from a code review that changed how you write code.**

> From your own reviews. Two that would be true for your work: feedback about components doing too much, so you split them so each has one job; or repeating the loading-and-error pattern in several places instead of sharing it. Name the feedback, what you changed, and that you now do it by default.
> 

**8. Something you had to learn fast, and how you learned it.**

> Zustand on Ringopus is the honest one. I hadn't used it before; the app needed shared state that changed quickly, so I read the documentation, built one small piece with it — the call status — saw it work, and then moved the rest of the shared state over. I learn by building something small that works and then widening it, rather than reading everything first.
> 

**9. A disagreement with a teammate.**

> Keep it technical, not personal, and end with the decision. The shape: we disagreed about an approach, I explained why I'd done it my way, listened to the objection, and where they had a point I changed it — and where I still thought mine was right, we took it to a third person rather than going in circles.
> 

Never tell a story where the other person is the problem.

**10. How do you decide something is done?**

> It matches the design; it works at the screen sizes and on the browsers we support; the loading, error and empty states are handled, not just the happy path; there's nothing left in the console; and it's been through code review. If I can't tick those, it isn't done, it's nearly done — and I say which.
> 

**11. Why are you looking for a change?**

> I want to go deeper into React and Next.js on a product with more users, and work in a bigger frontend team where I can learn from people more experienced than me. I've had a good run at Rirabh and learned a lot there — I'm looking for the next level of it.
> 

Nothing negative about Rirabh, your manager or a colleague. Ever. Interviewers read complaining as a preview.

**12. Why this company?**

> This has to be real, so read their product the night before and name one specific thing: something about the product itself, their stack if it's public, or the kind of problem the team works on. One honest sentence about something real beats three sentences of flattery, and they can tell the difference immediately.
> 

**13. Where do you want to be in two years?**

> A stronger frontend developer — properly deep in React and Next.js rather than just comfortable, TypeScript as a normal part of how I work, and enough experience to own a feature end to end and help someone newer. I'm not in a hurry to stop writing code.
> 

**14. What are you weak at?**

> TypeScript — I work in JavaScript and I haven't used TypeScript on a project yet, and it's the first thing I want to pick up, because almost every React codebase I see uses it. The other one is automated testing: we tested manually and through code review, and I'd like to work somewhere that writes tests so I learn to do it properly.
> 

Both are true, both are specific, and both come with what you're doing about it. Don't use a fake weakness like "I work too hard" — it's the oldest answer there is.

**15. Do you have any questions for us?**

> Always have two or three ready (section 8). Never say "no, I think you've covered everything" — it reads as not being that interested.
> 

## Screening answers (keep these consistent everywhere)

- Current: ₹3 LPA (₹25,000 a month). Expected: ₹4.8–5.4 LPA (₹40,000–45,000 a month).
- Notice period: immediate joiner.
- Current city: Noida. Will work in Delhi, Noida or Gurugram. On-site, hybrid or remote.
- Experience: 1.5 years, one continuous job since April 2025, no gaps.
- Education: MCA, Galgotias University (2023–2025); BCA, R.N. College, Hajipur (2019–2022).
- Not on record — say you'll confirm and follow up rather than guessing: marital status, MCA and BCA marks, class 10 and 12 details, PIN code.

---

# 8. Questions for you to ask them

Pick two or three, not all. What's in italics is what you're listening for.

- **What does the frontend team look like, and who would I work with day to day?** *You want to hear there's someone senior on frontend. A team of one junior means nobody to learn from.*
- **Is the codebase React or Next.js, and JavaScript or TypeScript?** *If TypeScript, say you're keen to pick it up — it's a signal, not a problem.*
- **How do designs reach developers — Figma with a design system, or something looser?** *"Figma with a design system" means organised. "It varies" means you'll be guessing a lot.*
- **How do code reviews and releases work here?** *Reviews on every change, and releases that aren't dramatic, is a healthy team.*
- **What would you want me to have done well in my first three months?** *A clear answer means they've thought about the role. A vague one is worth noticing.*

---

# 9. What not to say

- Don't claim TypeScript, Redux, or any testing framework as something you've used.
- Don't claim the Ringopus calling engine, WebRTC, SIP, the desktop app, or any backend service.
- Don't say "2 years".
- Don't give a percentage or a user number that isn't on your résumé.
- Don't present C#, [ASP.NET](http://asp.net/) or SQL as work experience — they're MCA coursework, and professional years are 0.
- Don't say anything negative about Rirabh or a colleague.