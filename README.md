# Local Chess

A browser-based pass-and-play chess game for two people sharing one device. The
React frontend renders the board and move history; the Spring Boot backend
validates moves and tracks each game's rules and result.

## Features

- Click-to-move and drag-and-drop controls
- Turn enforcement and legal move validation
- Check, checkmate, and stalemate detection
- Castling, en passant, and promotion to queen, rook, bishop, or knight
- Draw detection for threefold repetition, the 50-move rule, and insufficient
  material
- Move history, reset, and responsive board layout

Online multiplayer, computer opponents, accounts, and persistent game storage
are not included. Games are held in backend memory and reset when the backend
restarts.

## Requirements

- Java 23 or newer
- Node.js and npm

No database is required.

## Run locally

Start the backend:

```bash
cd Chess-BackEnd/demo
./mvnw spring-boot:run
```

In another terminal, start the frontend:

```bash
cd Chess-FrontEnd
npm ci
npm run dev
```

Open the Vite URL printed in the terminal (normally `http://localhost:5173`).
The frontend connects to `http://localhost:8080/api` by default. To use another
backend URL, set `VITE_API_URL` before building or starting Vite.

## Verify

```bash
cd Chess-FrontEnd
npm run build
npm run lint
```

```bash
cd Chess-BackEnd/demo
./mvnw test
```
