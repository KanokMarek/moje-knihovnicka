# 📚 Moje knihovnička

Roztomilá aplikace na sledování přečtených knih – kolik knih a stran za rok, hodnocení,
vlastní poznámky a hezká **knihovnička**, jejíž vzhled se mění podle oblíbeného žánru
(fantasy, sci-fi, detektivka, romance…).

Je to **PWA** (Progressive Web App): běží v prohlížeči a dá se nainstalovat na plochu
telefonu jako normální appka – zdarma, bez App Store, s okamžitými aktualizacemi.

## ✨ Co umí (V1)

- Roční počítadla **přečtených knih a stran** (strany se připíšou při dočtení knihy).
- Přidávání knih ručně i **vyhledáním** (Open Library + Google Books, s obálkou a počtem stran).
- **Hvězdičkové hodnocení**, recenze a **poznámky / citáty** ke každé knize.
- Vizuální **knihovnička** – každá dočtená kniha je hřbet, jehož výška odpovídá počtu stran.
- **Žánrové motivy** – jedním klikem přebarvíš celou poličku.
- Stavy knih (chci si přečíst / právě čtu / přečteno), přepínání roků.
- Statistiky (knihy po měsících, roční cíl, průměrné hodnocení) a **záloha/obnova** dat.
- Funguje **offline** a **instaluje se na plochu**.

## 🚀 Spuštění lokálně

```bash
npm install
npm run dev
```

Otevři adresu, kterou Vite vypíše (typicky `http://localhost:5173`).

Build pro produkci:

```bash
npm run build
npm run preview
```

## 🗂️ Dva režimy

Aplikace běží ve dvou režimech podle toho, zda je nastavený Supabase:

### Lokální režim (výchozí, bez konfigurace)
Data se ukládají jen do prohlížeče na zařízení (localStorage). Ideální pro jednoho
uživatele. Pravidelně si dělej **Export** v Nastavení, ať o data nepřijdeš.

### Cloudový režim s účty (volitelně)
Zapne přihlašování a synchronizaci do cloudu – veřejný produkt pro více uživatelů.

1. Založ si zdarma projekt na <https://supabase.com>.
2. V **Project Settings → API** zkopíruj `Project URL` a `anon public` klíč.
3. Zkopíruj `.env.example` jako `.env` a vyplň:
   ```
   VITE_SUPABASE_URL=...
   VITE_SUPABASE_ANON_KEY=...
   ```
4. V Supabase otevři **SQL Editor** a spusť obsah souboru
   [`supabase/migrations/0001_init.sql`](supabase/migrations/0001_init.sql).
5. (Volitelně) V **Authentication → Providers** zapni e-mail / Google přihlášení.
6. Restartuj `npm run dev`. Aplikace teď bude vyžadovat přihlášení a synchronizovat data.

## ☁️ Nasazení zdarma (Vercel / Netlify)

1. Pushni repo na GitHub (už hotovo).
2. Na [Vercel](https://vercel.com) nebo [Netlify](https://netlify.com) naimportuj repozitář.
   - Build command: `npm run build`
   - Output directory: `dist`
3. Pokud chceš cloudový režim, přidej tam stejné `VITE_SUPABASE_*` proměnné prostředí.
4. Pošli manželce/uživatelům odkaz → na iPhonu **Sdílet → Přidat na plochu**.

## 🧱 Technologie

- **React + Vite + TypeScript**
- **vite-plugin-pwa** (offline, instalace na plochu)
- **Supabase** (Postgres + Auth + Row Level Security) pro cloudový režim
- Metadata knih: **Open Library** a **Google Books** API
- Bez vlastního serveru, hostovatelné na statickém free hostingu

## 🛣️ Nápady na další verze

- Skenování čárového kódu (ISBN) fotoaparátem.
- „Rok ve čtení“ – sdílitelná shrnující kartička.
- Odznáčky, rostlinka rostoucí s každou knihou, oslava při dočtení.
- Sdílení poličky, sledování přátel, společné výzvy.
- Více motivů a sezónní dekorace.

---

Vytvořeno s ❤️ jako dárek pro jednu konkrétní čtenářku.
