// public/script.js
let signer = null;
let userAddress = null;

async function connectWalletUI() {
  if (typeof window.ethereum === 'undefined') {
    alert("Please install MetaMask or another wallet");
    return;
  }

  try {
    const provider = new ethers.providers.Web3Provider(window.ethereum);
    await provider.send("eth_requestAccounts", []);
    signer = provider.getSigner();
    userAddress = await signer.getAddress();

    document.getElementById('walletAddress').innerHTML = 
      '✅ Connected: ' + userAddress.substring(0,8) + '...' +
      ' <button onclick="disconnectWallet()" style="background:#ef4444;color:white;font-size:12px;padding:4px 8px;">Disconnect</button>';
    
    console.log("Wallet connected:", userAddress);
  } catch (error) {
    console.error(error);
    alert("Failed to connect wallet. Check console (F12)");
  }
}

function disconnectWallet() {
  signer = null;
  userAddress = null;
  document.getElementById('walletAddress').innerHTML = '';
}



async function placeBet(marketId, side) {
  if (!signer || !userAddress) {
    alert("Please connect your wallet first");
    return;
  }

  const amount = prompt("Enter bet amount in USDC:");
  if (!amount || parseFloat(amount) <= 0) {
    alert("Invalid amount");
    return;
  }

  try {
    const USDC_ADDRESS = '0x3600000000000000000000000000000000000000';
    const ERC20_ABI = ['function transfer(address to, uint256 amount) returns (bool)'];

    const contract = new ethers.Contract(USDC_ADDRESS, ERC20_ABI, signer);
    const amountInUnits = ethers.utils.parseUnits(amount, 6);

    // Send to platform wallet (change this to your admin address)
    const PLATFORM_ADDRESS = '0xYOUR_PLATFORM_WALLET_ADDRESS_HERE'; 

    const tx = await contract.transfer(PLATFORM_ADDRESS, amountInUnits);
    await tx.wait();

    alert(`✅ Bet placed: ${amount} USDC on ${side} for market ${marketId}\nTx Hash: ${tx.hash}`);
    window.location.reload(); // Refresh to update pools
  } catch (error) {
    console.error(error);
    alert("Bet failed. Check console (F12)");
  }
}

// Show current winnings in the My Account panel (if you want)
async function checkBalance() {
  const address = document.getElementById('checkAddressInput').value.trim();
  if (!address) {
    alert("Enter an address");
    return;
  }
  // You can expand this to show balance from on-chain if you want
  alert("Balance check for " + address + " (extend this function later)");
}