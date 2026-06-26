// winnings.js
const userWinnings = {}; 

function addWinnings(userAddress, amount) {
  if (!userWinnings[userAddress]) userWinnings[userAddress] = 0;
  userWinnings[userAddress] += amount;
  console.log(`Added ${amount.toFixed(4)} winnings to ${userAddress}`);
}

function getWinnings(userAddress) {
  return userWinnings[userAddress] || 0;
}

function deductWinnings(userAddress, amount) {
  if (!userWinnings[userAddress]) return 0;
  userWinnings[userAddress] = Math.max(0, userWinnings[userAddress] - amount);
  console.log(`Deducted ${amount.toFixed(4)} winnings from ${userAddress}. Remaining: ${userWinnings[userAddress].toFixed(4)}`);
}

function clearWinnings(userAddress) {
  userWinnings[userAddress] = 0;
}

module.exports = { addWinnings, getWinnings, deductWinnings, clearWinnings };