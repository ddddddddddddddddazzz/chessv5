CHESS EDIT V5 — ACCOUNTS + DEATH NOTE EXPANSION

Run:
1. Install Node.js 18 or newer.
2. Open a terminal in this folder.
3. Run: npm install
4. Run: npm start
5. Open http://localhost:8787

The app keeps the original V5 board, practice puzzles, edit studio, videos, brilliant move effects and private PeerJS rooms.

New:
- Account registration/login (unique usernames, password hashes using bcrypt).
- Player lookup and challenge requests with accept/decline.
- Account profile starts at 1200 ELO.
- Server ELO endpoint uses the standard expected-score formula (K=32).
- Death Note side panel with Light Yagami, Misa Amane, Teru Mikami and Kyosuke Higuchi bots.
- Capture effects use a synthesized impact plus spoken “DELETE” cue (not an original show audio recording).
- If a Death Note bot checkmates you, a dramatic scene writes your account username.

IMPORTANT LIMITATIONS:
- This is an early prototype. Player challenges currently create/accept challenge invitations; accepted invitations do not yet establish a live game automatically. Use the existing private room feature to play online.
- ELO updates are exposed through an authenticated server endpoint but are not yet automatically submitted after online games. Do not treat ratings as verified competitive ratings.
- The Death Note opponents are lightweight local move-selection bots, not advanced chess engines. Difficulty labels are approximate.
- Server sessions are in-memory and reset on restart. The JSON database stores password hashes, never plaintext passwords. Use HTTPS, persistent session storage, rate limiting, backups and server-side chess validation before public deployment.
- No Death Note character, show audio or official assets are included; the theme is an unofficial fan-made homage.
