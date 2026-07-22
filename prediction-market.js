require('dotenv').config();
const express = require('express');
const { ethers } = require('ethers');
const { fundAccount } = require('./funding');
const { placeBet } = require('./betting');
const { withdrawWinnings } = require('./withdrawal');
const { startAutoResolution, setMarkets, getCountdownHTML, BETTING_DURATION_MINUTES } = require('./resolution');
const { getBalance } = require('./accounts');
const { getWinnings } = require('./winnings');

const app = express();
app.use(express.static('public'));
const PORT = 3000;

const provider = new ethers.JsonRpcProvider(process.env.ARC_TESTNET_RPC_URL);
const wallet = new ethers.Wallet(process.env.PRIVATE_KEY, provider);

let markets = [
  {
    id: 1,
    question: "Will ETH reach $3000 by end of June 2026?",
    yesPool: 0,
    noPool: 0,
    resolved: false,
    outcome: null,
    endTime: Date.now() + BETTING_DURATION_MINUTES * 60 * 1000,
    yesBets: {},
    noBets: {}
  },
  {
    id: 2,
    question: "Will Bitcoin hit $100,000 in 2026?",
    yesPool: 0,
    noPool: 0,
    resolved: false,
    outcome: null,
    endTime: Date.now() + BETTING_DURATION_MINUTES * 60 * 1000,
    yesBets: {},
    noBets: {}
  }
];

setMarkets(markets);
startAutoResolution(wallet);

app.use(express.urlencoded({ extended: true }));

app.get('/', (req, res) => {
  let html = `
    <html>
      <head>
        <title>Arc Prediction Market</title>
        <meta http-equiv="refresh" content="8">
        <style>
          body { font-family: Arial, sans-serif; padding: 25px; background: #0f172a; color: #e2e8f0; margin: 0; }
          h1 { color: #60a5fa; }
          .market { background: #1e2937; padding: 20px; margin: 15px 0; border-radius: 12px; border: 1px solid #334155; }
          .panel { background: #1e2937; padding: 20px; margin: 15px 0; border-radius: 12px; border: 1px solid #334155; }
          .countdown { font-size: 19px; font-weight: bold; color: #60a5fa; }
          button { padding: 10px 18px; margin: 5px; border: none; border-radius: 8px; cursor: pointer; font-weight: bold; }
          button:hover { opacity: 0.9; }
          input { padding: 8px; margin: 5px; border-radius: 6px; border: 1px solid #475569; background: #334155; color: white; }
          .green { color: #4ade80; }
          .connect-btn { background: #3b82f6; color: white; padding: 12px 24px; font-size: 16px; }
        </style>
      </head>
      <body>
        <h1>🔮 Arc Prediction Market</h1>
        <button class="connect-btn" onclick="connectWalletUI()">🔗 Connect Wallet (MetaMask)</button>
        <p id="walletAddress" style="margin-top:10px; color:#60a5fa; font-weight:bold;"></p>

        <!-- My Account -->
        <div class="panel">
          <h3>👤 My Account</h3>
          <input type="text" id="checkAddressInput" placeholder="Enter your address (0x...)" style="width:380px; margin-bottom:8px;">
          <button onclick="checkBalance()">Check Balance</button>
          <div id="balanceResult" style="margin-top:15px; padding:10px; background:#1e2937; border-radius:8px;"></div>
        </div>
  `;

  // Markets
  markets.forEach(market => {
    const total = market.yesPool + market.noPool;
    const yesPercent = total > 0 ? (market.yesPool / total * 100).toFixed(1) : 50;
    const noPercent = total > 0 ? (market.noPool / total * 100).toFixed(1) : 50;

    let statusHTML = market.resolved 
      ? (total === 0 
          ? `<p class="yellow"><strong>Status:</strong> No bets placed - Market ended</p>` 
          : `<p class="green"><strong>Resolved:</strong> ${market.outcome.toUpperCase()}</p>`)
      : getCountdownHTML(market);

    html += `
      <div class="market">
        <h3>${market.question}</h3>
        <p><strong>Total Pool:</strong> ${total.toFixed(2)} USDC</p>
        <p>Yes (${yesPercent}%) — ${market.yesPool.toFixed(2)} USDC</p>
        <p>No (${noPercent}%) — ${market.noPool.toFixed(2)} USDC</p>
        
        ${statusHTML}
        
        ${!market.resolved ? `
        <button onclick="placeBet(${market.id}, 'yes')">Bet YES</button>
        <button onclick="placeBet(${market.id}, 'no')">Bet NO</button>` : ''}
      </div>`;
  });

  // Fund & Withdraw
  html += `
    <div class="panel">
      <h3>💰 Fund Account</h3>
      <form action="/fund" method="POST">
        <input type="text" name="toAddress" placeholder="Recipient Address (0x...)" style="width:300px;" required>
        <input type="number" name="amount" placeholder="USDC Amount" step="0.01" required>
        <button type="submit" style="background:#3b82f6;">Fund</button>
      </form>
    </div>

    <div class="panel">
      <h3>💸 Withdraw Winnings</h3>
      <p><strong>Current Winnings:</strong> <span style="color:#4ade80; font-weight:bold;">${getWinnings('').toFixed(2)} USDC</span></p>
      <form action="/withdraw" method="POST" id="withdrawForm">
        <input type="text" name="userAddress" placeholder="Your Address (0x...)" style="width:300px;" required>
        <input type="number" name="amount" placeholder="Amount (leave empty for all)" step="0.01">
        <button type="submit" style="background:#eab308;color:black;">Withdraw</button>
      </form>
    </div>
  `;

  html += `
    <script src="https://cdnjs.cloudflare.com/ajax/libs/ethers/5.7.2/ethers.umd.min.js"></script>
    <script src="/script.js"></script>
  `;

  html += `</body></html>`;
  res.send(html);
});

app.post('/fund', (req, res) => fundAccount(req, res, wallet));
app.post('/bet', (req, res) => placeBet(req, res, markets, wallet));
app.post('/withdraw', (req, res) => withdrawWinnings(req, res, wallet, markets));

app.listen(PORT, () => {
  console.log(`🌐 Prediction Market running at http://localhost:${PORT}`);
});