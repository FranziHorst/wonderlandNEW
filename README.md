# Studio Wonderland – Website

Eigenständig entwickelte One-Page-Website für **Studio Wonderland by Franziska Horst**.
Aufbau, Farbwelt, Typografie-Skala und Interaktionsmuster orientieren sich am
Sonido-Studios-Layout, der gesamte Code (HTML, CSS, JS) ist eine eigene Implementierung.

## Struktur

- `index.html` – Markup aller Sektionen (Hero, Leistungen, Statement, Arbeiten, Logos,
  Leistungsliste, Warum Wonderland, Team, Testimonials, Showcase, Zahlen, Preise, FAQ, News, Footer)
- `css/style.css` – Design-Tokens, Typografie (vw-basiert), Layout, Hover-States, Responsive
- `js/main.js` – Preloader, Buchstaben-Reveal, Scroll-Animationen (GSAP + ScrollTrigger),
  Smooth Scroll (Lenis), Highlight-Text, Zähler, FAQ-Akkordeon, Testimonial-Slider, Mobile-Menü

## Fonts

- Host Grotesk (Google Fonts) – Wortmarke
- Satoshi (Fontshare, kostenlos für kommerzielle Nutzung) – Fließtext

## Bilder

Alle Bilder sind Platzhalter von picsum.photos und sollten durch eigene Fotos ersetzt werden.

## Lokal ansehen

```bash
python3 -m http.server 8765
```

Dann `http://localhost:8765` im Browser öffnen.
