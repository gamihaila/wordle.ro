# Cuvântul 🇷🇴

Jocul Românesc de Cuvinte — Romanian Wordle.

## Development

```bash
npm install
npm run dev
```

## Deploy to Netlify

This repo is configured for Netlify auto-deploy.

1. Push to GitHub
2. Go to [netlify.com](https://netlify.com) → Add new site → Import from GitHub
3. Select this repo — build settings are pre-configured in `netlify.toml`
4. Deploy!

## Word list

The valid word list comes from the Hunspell Romanian dictionary (`ro_RO`).
To update it, run `build_ro_wordlist.py` and paste the new `ro_words.js` into `src/App.jsx`.
