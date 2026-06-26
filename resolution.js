// resolution.js
const { settleMarket } = require('./payout');

let markets = [];
const BETTING_DURATION_MINUTES = 2;   // ← Change here only

function startAutoResolution(wallet) {
  setInterval(() => {
    markets.forEach(market => {
      if (market.resolved) return;

      if (Date.now() > market.endTime) {
        const total = market.yesPool + market.noPool;

        if (total === 0) {
          market.resolved = true;
          market.outcome = null;
          console.log(`Market ${market.id} ended with no bets.`);
        } else {
          market.outcome = Math.random() > 0.5 ? "yes" : "no";
          market.resolved = true;
          console.log(`Market ${market.id} resolved: ${market.outcome}`);

          settleMarket(market, wallet);
        }

        // Reset after 8 seconds
        setTimeout(() => {
          market.yesPool = 0;
          market.noPool = 0;
          market.resolved = false;
          market.outcome = null;
          market.endTime = Date.now() + BETTING_DURATION_MINUTES * 60 * 1000;
          console.log(`Market ${market.id} reset for new round`);
        }, 8000);
      }
    });
  }, 3000);
}

function getCountdownHTML(market) {
  return `
    <p class="countdown" id="countdown-${market.id}">Time Left: Calculating...</p>
    <script>
      function startCountdown(id, endTime) {
        var el = document.getElementById('countdown-' + id);
        var interval = setInterval(function() {
          var timeLeft = Math.floor((endTime - Date.now()) / 1000);
          if (timeLeft <= 0) {
            el.innerHTML = "Resolving...";
            clearInterval(interval);
          } else {
            var min = Math.floor(timeLeft / 60);
            var sec = timeLeft % 60;
            el.innerHTML = "Time Left: " + min + "m " + sec + "s";
          }
        }, 1000);
      }
      startCountdown(${market.id}, ${market.endTime});
    </script>`;
}

module.exports = {
  startAutoResolution,
  setMarkets: (m) => { markets = m; },
  getCountdownHTML,
  BETTING_DURATION_MINUTES
};