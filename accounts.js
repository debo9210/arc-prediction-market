// accounts.js
const { ethers } = require('ethers');

const userAccounts = {}; // address -> { privateKey, balance, wallet }

// Create or get user account
function getOrCreateUser(userAddress) {
  if (!userAccounts[userAddress]) {
    // For demo: If no private key provided, generate one
    const wallet = ethers.Wallet.createRandom();
    userAccounts[userAddress] = {
      privateKey: wallet.privateKey,
      balance: 0,
      wallet: wallet
    };
    console.log(`New user account created: ${userAddress}`);
  }
  return userAccounts[userAddress];
}

// Get user wallet
function getUserWallet(userAddress) {
  const account = getOrCreateUser(userAddress);
  return new ethers.Wallet(account.privateKey, 
    new ethers.JsonRpcProvider(process.env.ARC_TESTNET_RPC_URL));
}

// Add balance (for funding)
function addBalance(userAddress, amount) {
  const account = getOrCreateUser(userAddress);
  account.balance += amount;
  console.log(`Added ${amount} USDC to ${userAddress}. New balance: ${account.balance}`);
  return account.balance;
}

// Deduct balance (for betting)
function deductBalance(userAddress, amount) {
  const account = getOrCreateUser(userAddress);
  if (account.balance < amount) {
    throw new Error(`Insufficient balance. Current: ${account.balance}`);
  }
  account.balance -= amount;
  console.log(`Deducted ${amount} USDC from ${userAddress}. Remaining: ${account.balance}`);
  return account.balance;
}

// Get current balance
function getBalance(userAddress) {
  const account = getOrCreateUser(userAddress);
  return account.balance;
}

module.exports = {
  getOrCreateUser,
  getUserWallet,
  addBalance,
  deductBalance,
  getBalance,
  userAccounts // for debugging only
};