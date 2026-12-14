# KMJ Catering & Events — Website

A modern, animated single-page website for **KMJ Catering & Events**, a premier catering and event planning service based in Nigeria.

---

## Tech Stack

- **HTML5 / CSS3** — semantic markup, custom keyframe animations
- **Tailwind CSS** (CDN v3) — utility-first styling and responsive layout
- **Vanilla JavaScript** — no frameworks, all interactions built from scratch
- **Font Awesome 6** — icons
- **Google Fonts** — Poppins + Playfair Display

---

## Features

### Animations & Interactions
- **Hero background carousel** — 3 images crossfade every 5 seconds with clickable dot indicators
- **Hero text entrance** — title, subtitle, and buttons stagger-animate in on load
- **Scroll-reveal** — every section fades/slides into view via `IntersectionObserver` (fade-up, fade-left, fade-right, zoom-in)
- **Staggered grid entrances** — service cards, menu items, and gallery items animate in with per-item delays
- **Testimonials carousel** — auto-scrolling with prev/next controls and dot indicators; responsive (1→2→3 columns)
- **Floating service icons** — icon circles gently bob on a continuous loop
- **Animated counters** — stats count up from 0 when the About section scrolls into view
- **Active nav underline** — a pink underline tracks the current section as you scroll
- **Pulse button** — "Book Your Event" CTA has a continuous glow pulse

### Pages / Sections
- Home (Hero)
- Services
- Signature Menu
- Gallery
- Testimonials
- About
- Contact (enquiry form with WhatsApp handoff)

### Other
- Dark mode toggle (persisted via `localStorage`)
- Responsive mobile menu
- Smooth-scroll navigation

---

## Project Structure

```
kmj-website/
├── index.html   # All markup + inline Tailwind config + CSS animations
├── enquiry.js   # Pure enquiry validation + WhatsApp message building (testable in Node)
└── script.js    # All interactivity (carousels, observers, counters, form)
```

---

## Contact Form

The enquiry form collects name, email, phone, event type, proposed date, guest count, dietary needs and a message. It validates in the browser, shows the visitor a summary of what they filled in, and then offers a WhatsApp button with those details prefilled to KMJ's number. Nothing is sent by the site itself; the visitor presses send in WhatsApp.

Note: the form previously called EmailJS, but no EmailJS public key or `emailjs.init(...)` call existed anywhere in the repo, so submissions could only fail. If email delivery is wanted again, it needs a real EmailJS account, a public key, and template fields for the new date, guest count and dietary values.
