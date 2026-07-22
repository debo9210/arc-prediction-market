// wallet.js
let signer = null;
let userAddress = null;

async function connectWallet() {
  if (typeof window.ethereum === 'undefined') {
    alert("Please install MetaMask or another wallet");
    return null;
  }

  try {
    const provider = new ethers.providers.Web3Provider(window.ethereum);
    await provider.send("eth_requestAccounts", []);
    signer = provider.getSigner();
    userAddress = await signer.getAddress();

    console.log("Wallet connected:", userAddress);
    return userAddress;
  } catch (error) {
    console.error("Wallet connection error:", error);
    alert("Failed to connect wallet");
    return null;
  }
}

async function getSigner() {
  if (!signer) {
    alert("Please connect your wallet first");
    return null;
  }
  return signer;
}

module.exports = { connectWallet, getSigner, getUserAddress: () => userAddress };