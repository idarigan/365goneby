# 365 Rooz Gozasht (365 Days Gone By)

A personal year-in-review experience built with React. Look back on the moments, changes, achievements, and unexpected experiences that shaped your year.

365 Rooz Gozasht turns a simple checklist into a personalized year-end reflection. Select the experiences you've been through, discover your yearly verdict, and create a poster worth sharing.

**Live Demo:** [365 Rooz Gozasht](https://365roozgozasht.vercel.app/)

---

## Tech Stack

- React
- JavaScript
- CSS
- JSON
- Vite
- Vercel

---

### Installation

Clone the repository:

```bash
git clone <repository-url>
cd 365-days-gone-by
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

---

## How It Works

1. Enter your name.
2. Choose your occasion: New Year or birthday.
3. Go through the experience checklist.
4. Select the experiences that were part of your year.
5. Receive your personalized verdict.
6. Generate, download, or share your result poster.

---

## Scoring System

Every checklist experience has equal value.

The final percentage is calculated using the number of selected experiences divided by the total number of visible checklist items.

Adult-only items are excluded from the calculation unless the adult content option is enabled.

The final percentage determines the user's verdict:

| Verdict | Minimum Score |
| ------- | ------------- |
| NPC     | 0%            |
| Dev     | 20%           |
| Lore    | 40%           |
| Main    | 60%           |
| Cinema  | 80%           |

Every experience is part of the story. The scoring system measures how many experiences you've checked, not how good or bad your year was.

---

## Internationalization

The application includes English and Persian content dictionaries.

```text
src/content/
├── en/
│   ├── quiz.json
│   └── ui.json
└── fa/
    ├── quiz.json
    └── ui.json
```

Interface text, checklist items, and verdict messages are maintained separately from the application logic.

Persian content supports right-to-left layout.

---

## Development

Run the local development server:

```bash
npm run dev
```

Build the production application:

```bash
npm run build
```

Preview the production build:

```bash
npm run preview
```

---

## License

MIT © 2026 Dara

---

Built with 🖤 by Dara
