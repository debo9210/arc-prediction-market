// payout.js
const { ethers } = require('ethers');
const { addWinnings } = require('./winnings');

const USDC_ADDRESS = '0x3600000000000000000000000000000000000000';
const ERC20_ABI = ['function transfer(address to, uint256 amount) returns (bool)'];

async function settleMarket(market, wallet) {
  if (!market.resolved || !market.outcome) return;

  const totalPool = market.yesPool + market.noPool;
  if (totalPool === 0) return;

  const isYesWin = market.outcome === "yes";
  const winningBets = isYesWin ? market.yesBets : market.noBets;
  const winningPool = isYesWin ? market.yesPool : market.noPool;

  console.log(`Settling Market ${market.id} - Total Pool: ${totalPool} USDC`);

  for (let [userAddress, betAmount] of Object.entries(winningBets)) {
    if (betAmount > 0) {
      const share = (betAmount / winningPool) * totalPool;
      try {
        await new Promise(resolve => setTimeout(resolve, 5000));

        const contract = new ethers.Contract(USDC_ADDRESS, ERC20_ABI, wallet);
        const amountInUnits = ethers.parseUnits(share.toFixed(6), 6);
        const tx = await contract.transfer(userAddress, amountInUnits);
        await tx.wait(1);

        addWinnings(userAddress, share);   // ← Save winnings
        console.log(`✅ Paid ${share.toFixed(4)} USDC to ${userAddress}`);
      } catch (e) {
        console.error(`❌ Payout failed for ${userAddress}:`, e.message);
      }
    }
  }
}

module.exports = { settleMarket };