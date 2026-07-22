# Arc Prediction Market

A fully functional prediction market built on the **Arc Testnet** with real USDC betting.

## Features

- **Real USDC Betting** – Place Yes/No bets with actual testnet USDC
- **Auto-Resolution** – Markets resolve automatically after the timer ends
- **Non-Custodial** – Connect your own wallet (MetaMask)
- **Partial & Full Withdrawal** – Withdraw winnings anytime
- **Live Dashboard** – Real-time pools, countdowns, and balance tracking
- **Modular Architecture** – Clean separation of concerns

## Tech Stack

- Node.js + Express
- ethers.js
- Arc Testnet (EVM L1 with native USDC)
- MetaMask wallet integration

## How to Run Locally

1. Clone the repo
2. Install dependencies:
   ```bash
   npm install

3. Create .env file:
ARC_TESTNET_RPC_URL=https://rpc.testnet.arc.network
PRIVATE_KEY=your_testnet_private_key_here

4. Run the server:
node prediction-market.js

5. Open http://localhost:3000


Project Structureprediction-market.js – Main server and dashboard
funding.js – Real USDC funding
betting.js – Bet placement logic
resolution.js – Auto-resolution and timer
withdrawal.js – Winnings withdrawal
accounts.js – User balance tracking
winnings.js – Winnings management
public/script.js – Client-side wallet connection


Live Demo(Deployed link will go here after Render deployment)

Future ImprovementsFull non-custodial betting flow
Event-based updates (no meta refresh)
Leaderboard
Multiple market categories




Built as part of the Arc Architects Program for learning and portfolio purposes.






