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
          .yellow { color: #fbbf24; }
        </style>
      </head>
      <body>
        <h1>🔮 Arc Prediction Market</h1>
  `;

   // === My Balance & Winnings Panel ===
  // === My Account Panel ===
  html += `
    <div class="panel">
      <h3>👤 My Account</h3>
      <form action="/" method="GET" id="balanceForm" style="margin-bottom:15px;">
        <input type="text" name="checkAddress" id="checkAddress" 
               placeholder="Enter your address (0x...)" 
               style="width:380px;" 
               value="${req.query.checkAddress || ''}">
        <button type="submit">Check Balance</button>
      </form>
  `;

  const checkAddress = req.query.checkAddress;
  if (checkAddress) {
    const balance = getBalance(checkAddress);
    const winnings = getWinnings(checkAddress);
    html += `
      <p><strong>Balance:</strong> <span class="green">${balance.toFixed(2)} USDC</span></p>
      <p><strong>Available Winnings:</strong> <span class="green">${winnings.toFixed(2)} USDC</span></p>
    `;
  } else {
    html += `<p style="color:#94a3b8;">Enter your address to view balance & winnings</p>`;
  }

  html += `</div>`;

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
        <form action="/bet" method="POST" style="display:inline;">
          <input type="hidden" name="marketId" value="${market.id}">
          <input type="hidden" name="side" value="yes">
          <input type="text" name="userAddress" placeholder="Your Address (0x...)" style="width:260px;" required>
          <input type="number" name="amount" placeholder="Amount" step="0.01" required>
          <button type="submit" style="background:#22c55e;color:black;">Bet YES</button>
        </form>
        <form action="/bet" method="POST" style="display:inline;">
          <input type="hidden" name="marketId" value="${market.id}">
          <input type="hidden" name="side" value="no">
          <input type="text" name="userAddress" placeholder="Your Address (0x...)" style="width:260px;" required>
          <input type="number" name="amount" placeholder="Amount" step="0.01" required>
          <button type="submit" style="background:#ef4444;color:white;">Bet NO</button>
        </form>` : ''}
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
      <p><strong>Current Winnings:</strong> <span style="color:#4ade80; font-weight:bold;">${getWinnings(checkAddress || '').toFixed(2)} USDC</span></p>
      <form action="/withdraw" method="POST" id="withdrawForm">
        <input type="text" name="userAddress" placeholder="Your Address (0x...)" style="width:300px;" required>
        <input type="number" name="amount" placeholder="Amount (leave empty for all)" step="0.01">
        <button type="submit" style="background:#eab308;color:black;">Withdraw</button>
      </form>
    </div>
  `;

  html += `
        <script>
      // Clear Check Balance form + clean URL
      const balanceForm = document.getElementById('balanceForm');
      if (balanceForm) {
        balanceForm.addEventListener('submit', function(e) {
          // Let the form submit first, then clean
          setTimeout(() => {
            document.getElementById('checkAddress').value = '';
            if (window.history.replaceState) {
              window.history.replaceState({}, document.title, window.location.pathname);
            }
          }, 700);
        });
      }

      // Clear Withdrawal form
      const withdrawForm = document.getElementById('withdrawForm');
      if (withdrawForm) {
        withdrawForm.addEventListener('submit', function() {
          setTimeout(() => this.reset(), 500);
        });
      }
    </script>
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