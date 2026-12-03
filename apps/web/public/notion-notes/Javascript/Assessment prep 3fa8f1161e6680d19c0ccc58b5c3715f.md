# Assessment prep:

# **Lenskart AI interview: prep sheet (Nirupma)**

Written 2026-10-15. Every project claim below comes from `Nirupma_Singh_Resume.tex`. The Lenskart role is not on record yet.

---

## **How it works**

- The link most likely runs on Ainterviews, which lists Lenskart as a client. An AI avatar asks questions on video, and you answer out loud.
- Start talking when the avatar stops and the **Submit** button turns green.
- **The answer submits itself if you go quiet.** If you need a moment, say "Let me think for a second" out loud instead of going silent.
- Vague answers get a follow-up question.
- Expect about 5–20 minutes. Lenskart sets how many attempts you get, so treat it as one.
- It takes an ID photo at the start. Looking away, a second person in frame, and switching tabs are all flagged.
- The recording is scored, then a recruiter reviews it.

## **Setup checklist**

- Laptop, Chrome, charger plugged in.
- Home Wi-Fi or a phone hotspot. **Not the office Wi-Fi, and no VPN.**
- A quiet room, alone, with light in front of you.
- Test the camera and mic first. Close other tabs and apps. Put your phone on silent.
- Keep notes off the screen. Look at the avatar, not down.
- Do it well before the deadline in the invite.

## **How to answer**

- About a minute per answer: what the problem was, what you did, how it turned out.
- Talk the way you normally talk. Don't try to sound polished.
- Only give numbers that are on your résumé.

---

## **60-second intro**

This is the approved script from `intro_script.md`, unchanged.

> Hi, I'm Nirupma. I'm a frontend developer with around one and a half years of experience. I've been working at Rirabh Consulting in Noida since April 2025.
> 
> 
> My main project there is Ringopus, a calling application for businesses. I work on its frontend in React, and I created reusable components that we use across the app. Since it's a calling app, the data is very dynamic. A call goes from ringing to connected to on hold in seconds, and the UI has to update right away. I handled that with Zustand, so every screen stays in sync with the live call state. I also integrated the REST APIs for login and user data, and handled the loading and error cases. To keep things smooth, I used memoization and lazy loading.
> 
> I've also worked on a few Next.js projects, where I implemented Figma designs exactly as designed and made sure everything worked across browsers.
> 
> I've done my MCA from Galgotias University. Now I'm looking for a role where I can go deeper into React and grow as a frontend developer.
> 

---

## **Story 1: Ringopus, keeping every screen in sync with the call**

Use it for: a project you're proud of, state management, React questions.

> **The problem.** Ringopus is a calling app, so the data changes really fast. A call goes from ringing to connected to on hold in a few seconds. And the same call shows up in more than one place: the incoming and outgoing call screens, and the in-call buttons for hold, mute and transfer. If every screen kept its own copy, they could show different things. Passing the data through props from screen to screen would also get messy.
> 
> 
> **What I did.** I put the shared data in a Zustand store: the active call, the call status, and the logged-in user. Every screen reads from that one place, so when the status changes they all update together. I also used memoization so only the parts that need to change re-render.
> 
> **How it turned out.** The screens stay in sync with the live call, and there's no prop drilling.
> 
> **What I learned.** When data changes this fast, keep it in one place and let the screens read from there.
> 

## **Story 2: CallerSpot, Figma designs to a fast Next.js site**

Use it for: Next.js, Figma, responsive design, performance, SEO. Speed, SEO and mobile matter a lot for a shopping site like Lenskart's, so this one fits well.

> **The task.** CallerSpot is a Next.js web app. I had to build its pages from Figma designs, so they match the design exactly, work on desktop, tablet and mobile, and load fast.
> 
> 
> **What I did.** First I broke the design into reusable components, so the same pieces get used across pages. I set up dynamic routing. For speed and SEO, I optimized the images, cut down unnecessary re-rendering, and followed the Next.js performance practices. Then I checked the layouts on different screen sizes, and on Chrome, Firefox, Edge and Safari.
> 
> **How it turned out.** The pages match the design, work on every screen size, and load faster. New pages are quicker to build because the components are already there.
> 
> **What I learned.** Breaking the design into components first saves a lot of time later.
> 

---

## **Likely questions**

| **Question** | **What to use** |
| --- | --- |
| Tell me about yourself. | The intro above. |
| Why Lenskart? Why are you looking for a change? | Keep it simple: you want to go deeper into React and Next.js, on a product a lot of people use. Say nothing negative about Rirabh. |
| A project you're proud of. | Story 1 or Story 2. |
| A difficult bug you fixed. | Your own real example, for instance a layout that broke in one browser, or an error case in the login flow. Only use one that really happened. |
| A decision that was harder because it was right for the user. A Lenskart candidate reported being asked this. | A real example from your work. Places to look: handling loading and error states so users never get stuck, or keeping users signed in across a page refresh. |
| How do you work with designers and backend developers? | You get the designs in Figma, build them, and work with the backend team through Git and code reviews. |
| A tight deadline. | Your own real example. |
| Quick tech checks | **React:** useState, useEffect, useMemo, useCallback, React.memo. **Zustand:** why it instead of Context or Redux. **Next.js:** SSR vs SSG vs client rendering, dynamic routes, image optimization. **CSS:** flexbox, grid, media queries, the Bootstrap grid. **SEO:** title and meta tags, semantic HTML, alt text. **JavaScript:** let/const/var, closures, promises and async/await, == vs ===. **APIs:** how you show loading and error states, and how you kept users signed in after a refresh. |
| Do you know TypeScript? | Be honest: "I work in JavaScript. I haven't used TypeScript in a project yet, but I'm happy to pick it up." |
| Have you done backend work? | "I integrate REST APIs on the frontend. The APIs were built by our backend developers." |
| Screening questions | Current salary: ₹3 LPA (₹25,000 a month). Expected: ₹4.8–5.4 LPA (₹40,000–45,000 a month). Notice: immediate joiner. Current city: Noida. Locations: Delhi, Noida or Gurugram only. Work mode: on-site, hybrid or remote. |

---

## **Be careful with**

- **Keep Ringopus at the UI level.** The calling engine (SIP, WebRTC), the desktop app internals and the backend aren't your work. If asked: "Other developers built the calling engine and the backend. I built the screens and managed the state."
- **No TypeScript claims.**
- **Experience is 1.5 years.** Don't round it up.
- **Numbers.** Your résumé has no percentages, so don't make any up.
- If the role turns out to be outside Delhi, Noida or Gurugram, decide before the interview what you'll say about relocating.