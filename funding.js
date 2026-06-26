// funding.js
const { addBalance } = require('./accounts');
const { ethers } = require('ethers');

const USDC_ADDRESS = '0x3600000000000000000000000000000000000000';
const ERC20_ABI = ['function transfer(address to, uint256 amount) returns (bool)'];

async function fundAccount(req, res, wallet) {
  const amount = parseFloat(req.body.amount);
  const toAddress = req.body.toAddress;

  if (!amount || amount <= 0) return res.send("Invalid amount");
  if (!toAddress || !toAddress.startsWith('0x')) return res.send("Invalid address");

  try {
    const contract = new ethers.Contract(USDC_ADDRESS, ERC20_ABI, wallet);
    const amountInUnits = ethers.parseUnits(amount.toString(), 6);

    const tx = await contract.transfer(toAddress, amountInUnits);
    await tx.wait();

    addBalance(toAddress, amount);

    console.log(`✅ Real transfer: ${amount} USDC → ${toAddress}`);
    res.send(`✅ Funded ${amount} USDC to ${toAddress}`);
  } catch (error) {
    console.error(error);
    res.send("Funding failed. Check console and balance.");
  }
}

module.exports = { fundAccount };