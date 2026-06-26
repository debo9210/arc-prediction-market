// marketUtils.js
let markets = [
  {
    id: 1,
    question: "Will ETH reach $3000 by end of June 2026?",
    yesPool: 0,
    noPool: 0,
    resolved: false,
    outcome: null,
    endTime: Date.now() + 5 * 60 * 1000,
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
    endTime: Date.now() + 5 * 60 * 1000,
    yesBets: {},
    noBets: {}
  }
];

module.exports = {
  markets,
  getMarket: (id) => markets.find(m => m.id === id),
  saveMarket: (updatedMarket) => {
    const index = markets.findIndex(m => m.id === updatedMarket.id);
    if (index !== -1) markets[index] = updatedMarket;
  }
};