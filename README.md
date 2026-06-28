# Jeanny Funnel Studio
### Business Funnel Package · jeannystudio.co.nz

An AI-powered funnel strategy tool for Queenstown local businesses.  
Built with Node.js + Express + Claude AI (Anthropic).

---

## What this tool does

**Funnel Strategy Generator**  
Enter a business's details and get a complete funnel strategy:
- Ideal customer profile (who, pain point, where to find them)
- All 5 funnel stage tactics (Awareness → Purchase)
- A lead magnet idea with description
- A 3-email welcome sequence (ready to copy and paste)
- Instagram and Facebook content (hook + caption + hashtags)
- Landing page headline, benefits, social proof, and CTA
- 3 quick wins to do this week
- Revenue projection

**Sales Pitch Builder**  
Enter a prospect's business name and generate a personalised one-page sales pitch to show at a client meeting or print and leave behind.

---

## Folder structure

```
jeanny-funnel-studio/
├── server/
│   └── index.js          ← Node.js backend server (fully commented)
├── public/
│   ├── index.html        ← Front-end UI (what the browser loads)
│   ├── css/
│   │   └── styles.css    ← All styling (Jeanny brand: navy + gold)
│   └── js/
│       └── app.js        ← All front-end JavaScript
├── docs/                 ← (optional: save client pitch PDFs here)
├── .env                  ← YOUR SECRET API KEY (never share or upload)
├── .env.example          ← Template showing what .env needs
├── .gitignore            ← Keeps .env and node_modules off GitHub
├── package.json          ← Node.js dependencies
├── README.md             ← This file
├── START-WINDOWS.bat     ← Double-click to start (Windows)
└── START-MAC.command     ← Double-click to start (Mac)
```

---

## Setup steps

### Step 1 — Install Node.js
If you haven't already, download Node.js from:  
👉 https://nodejs.org (choose the LTS version)

Check it worked by opening a terminal and typing:
```
node --version
```
You should see something like `v20.x.x`

---

### Step 2 — Get your Anthropic API key
1. Go to https://console.anthropic.com
2. Sign in or create an account
3. Click **API Keys** in the sidebar
4. Click **Create Key** and copy it

---

### Step 3 — Set up your .env file
1. In the project folder, find the file called `.env.example`
2. Make a copy of it and rename the copy to `.env` (no `.example`)
3. Open `.env` in Notepad or VS Code
4. Replace `your-api-key-here` with your actual Anthropic API key:
```
ANTHROPIC_API_KEY=sk-ant-api03-xxxxxxxxxxxxxxxxxxxxxxxx
PORT=3000
```
5. Save the file

⚠️ **IMPORTANT**: Never share your `.env` file. Never upload it to GitHub.  
The `.gitignore` file already protects it — but be careful.

---

### Step 4 — Start the app

**Windows:**  
Double-click `START-WINDOWS.bat`

**Mac:**  
Double-click `START-MAC.command`  
(First time: right-click > Open, then click Open again to allow it)

**Or use the terminal:**
```bash
cd jeanny-funnel-studio
npm install
npm start
```

---

### Step 5 — Open in browser

Once you see the startup message, open your browser and go to:  
👉 **http://localhost:3000**

---

## Using the tool

### Funnel Strategy Generator
1. Click **"Load Jeanny Studio demo"** to see it with your own business as an example
2. Or fill in a client's details
3. Click **Generate my funnel strategy**
4. Wait 15–30 seconds (the AI is building the full strategy)
5. Scroll down to see results
6. Click any funnel stage to expand its tactics
7. Use the **Copy** buttons to copy email/social content
8. Click **Print / Save PDF** to save for the client

### Sales Pitch Builder
1. Switch to the **Sales Pitch Builder** tab
2. Enter the prospect's business name, type, location, and pain point
3. Click **Generate sales pitch**
4. Print it or show it on your laptop at the meeting

---

## Deploying to Railway (optional)

This app is ready to deploy to Railway for online access:

1. Push the project to a GitHub repo (`.env` is gitignored — safe)
2. Go to https://railway.app and connect your GitHub
3. Add your `ANTHROPIC_API_KEY` as an Environment Variable in Railway
4. Railway auto-detects Node.js and deploys
5. You'll get a public URL like `jeanny-funnel-studio.railway.app`

---

## Customising

- **Brand colours**: Edit `public/css/styles.css` → change `--navy` and `--gold` at the top
- **AI prompts**: Edit `server/index.js` → change the prompt strings to adjust the AI's output
- **Pricing**: Update the default pricing in the sales pitch route
- **Business types**: Add more options to the `<select>` in `public/index.html`

---

## Tech stack

| Layer       | Technology                    |
|-------------|-------------------------------|
| Backend     | Node.js + Express             |
| AI          | Anthropic Claude (claude-sonnet-4-6) |
| Frontend    | Vanilla HTML + CSS + JS       |
| Styling     | Custom CSS (Jeanny brand)     |
| Deploy      | Railway / Netlify / any Node host |

---

## Selling this to clients

This tool **is** the product you sell.

**The Business Funnel Package pitch:**
- Use the Funnel Strategy Generator to create a live funnel for a prospect's business
- Use the Sales Pitch Builder to generate a personalised pitch PDF
- Show both in real time at a meeting — it's your demo and your deliverable

**Suggested pricing (NZD):**
- Setup fee: $1,500–$2,500 (one-time)
- Monthly management: $250–$500/month
- 10 clients × $350/month = $3,500 MRR

---

## Support

Built by Jeanny Studio — Queenstown, New Zealand  
📧 hello@jeannystudio.co.nz  
🌐 jeannystudio.co.nz  
💻 github.com/jeanz888
