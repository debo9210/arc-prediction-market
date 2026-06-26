// withdrawal.js
const { ethers } = require('ethers');
const { getWinnings, deductWinnings } = require('./winnings');

const USDC_ADDRESS = '0x3600000000000000000000000000000000000000';
const ERC20_ABI = ['function transfer(address to, uint256 amount) returns (bool)'];

async function withdrawWinnings(req, res, wallet) {
  const userAddress = req.body.userAddress || wallet.address;
  let requestedAmount = parseFloat(req.body.amount);
  const available = getWinnings(userAddress);

  console.log(`Withdrawal attempt by ${userAddress} | Available: ${available.toFixed(4)} | Requested: ${requestedAmount || 'ALL'}`);

  if (available <= 0) {
    return res.send("No winnings available to withdraw.");
  }

  if (!requestedAmount || requestedAmount <= 0) {
    requestedAmount = available;
  }

  if (requestedAmount > available) {
    return res.send(`Requested amount (${requestedAmount}) exceeds available winnings (${available.toFixed(4)})`);
  }

  try {
    const contract = new ethers.Contract(USDC_ADDRESS, ERC20_ABI, wallet);
    const amountInUnits = ethers.parseUnits(requestedAmount.toFixed(6), 6);
    const tx = await contract.transfer(userAddress, amountInUnits);
    await tx.wait(1);

    deductWinnings(userAddress, requestedAmount);

    console.log(`✅ Withdrawn ${requestedAmount.toFixed(4)} USDC | Tx: ${tx.hash}`);
    res.send(`
      ✅ Successfully withdrawn ${requestedAmount.toFixed(4)} USDC<br>
      <strong>Transaction Hash:</strong> <a href="https://testnet.arcscan.app/tx/${tx.hash}" target="_blank">${tx.hash.substring(0,12)}...</a>
    `);
  } catch (error) {
    console.error(error);
    res.send("Withdrawal failed. Check console.");
  }
}

module.exports = { withdrawWinnings };