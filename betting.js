// betting.js
const { deductBalance } = require('./accounts');

async function placeBet(req, res, markets, wallet) {
  const marketId = parseInt(req.body.marketId);
  const side = req.body.side;
  const amount = parseFloat(req.body.amount);
  const userAddress = req.body.userAddress || wallet.address;

  if (!amount || amount <= 0) {
    return res.send("Invalid bet amount");
  }

  const market = markets.find(m => m.id === marketId);
  if (!market) return res.send("Market not found");
  if (market.resolved) return res.send("Market already resolved");

  try {
    // Real deduction from user balance
    deductBalance(userAddress, amount);

    // Record bet
    if (side === "yes") {
      market.yesPool += amount;
      market.yesBets[userAddress] = (market.yesBets[userAddress] || 0) + amount;
    } else {
      market.noPool += amount;
      market.noBets[userAddress] = (market.noBets[userAddress] || 0) + amount;
    }

    console.log(`✅ Real bet: ${amount} USDC on ${side} by ${userAddress}`);
    res.redirect('/');
  } catch (error) {
    res.send(error.message || "Bet failed - insufficient balance");
  }
}

module.exports = { placeBet };