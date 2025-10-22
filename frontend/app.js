const AIRDROP_ADDRESS = process.env.AIRDROP_ADDRESS;
const AIRDROP_ABI = [
  "function token() view returns (address)",
  "function owner() view returns (address)",
  "function airdropAmounts(address) view returns (uint256)",
  "function hasClaimed(address) view returns (bool)",
  "function claim()",
  "function setAirdropAmount(address,uint256)",
  "function withdrawToken(uint256)",
  "function withdrawETH(uint256)",
  "event AirdropClaimed(address indexed user,uint256 amount)",
  "event Withdraw(address indexed to,uint256 amount)"
];
const TOKEN_ABI = ["function balanceOf(address) view returns (uint256)"];

let provider, signer, contract, tokenContract;
let currentAccount = "";
let ownerAddress = "";
let totalClaimed = 0n;

const connectBtn = document.getElementById("connectBtn");
const switchBtn = document.getElementById("switchBtn");
const walletAddress = document.getElementById("walletAddress");
const claimAmount = document.getElementById("claimAmount");
const claimStatus = document.getElementById("claimStatus");
const userBalance = document.getElementById("userBalance");
const claimBtn = document.getElementById("claimBtn");
const adminSection = document.getElementById("adminSection");

// admin fields
const ownerBalanceEl = document.getElementById("ownerBalance");
const contractBalanceEl = document.getElementById("contractBalance");
const totalClaimedEl = document.getElementById("totalClaimed");
const remainingEl = document.getElementById("remaining");

const airdropUser = document.getElementById("airdropUser");
const airdropAmount = document.getElementById("airdropAmount");
const setAirdropBtn = document.getElementById("setAirdropBtn");
const withdrawTokenAmount = document.getElementById("withdrawTokenAmount");
const withdrawTokenBtn = document.getElementById("withdrawTokenBtn");
const withdrawETHAmount = document.getElementById("withdrawETHAmount");
const withdrawETHBtn = document.getElementById("withdrawETHBtn");

async function connectWallet() {
  if (!window.ethereum) {
    alert("Please install MetaMask!");
    return;
  }
  provider = new ethers.BrowserProvider(window.ethereum);
  const accounts = await provider.send("eth_requestAccounts", []);
  currentAccount = accounts[0];
  walletAddress.textContent = currentAccount;
  switchBtn.style.display = "inline-block";

  signer = await provider.getSigner();
  contract = new ethers.Contract(AIRDROP_ADDRESS, AIRDROP_ABI, signer);

  const tokenAddress = await contract.token();
  tokenContract = new ethers.Contract(tokenAddress, TOKEN_ABI, provider);

  ownerAddress = await contract.owner();

  listenEvents();
  await refreshUI();
}

async function switchAccount() {
  const accounts = await provider.send("eth_requestAccounts", []);
  currentAccount = accounts[0];
  walletAddress.textContent = currentAccount;
  await refreshUI();
}

async function refreshUI() {
  await checkOwner();
  await loadUserData();
  await loadAdminData();
}

async function checkOwner() {
  if (ownerAddress.toLowerCase() === currentAccount.toLowerCase()) {
    adminSection.style.display = "block";
    document.querySelector(".section").style.display = "none"; // Hide user panel
  } else {
    adminSection.style.display = "none";
    document.querySelector(".section").style.display = "block"; // Show user panel
  }
}

async function loadUserData() {
  try {
    const amount = await contract.airdropAmounts(currentAccount);
    const hasClaim = await contract.hasClaimed(currentAccount);
    claimAmount.textContent = ethers.formatEther(amount);
    claimStatus.textContent = hasClaim ? "Claimed" : "Not Claimed";
    claimBtn.disabled = hasClaim || amount == 0n;

    if (hasClaim) {
        claimStatus.textContent = "✅ Already claimed";
        claimAmount.textContent = "0";
        claimBtn.disabled = true;
    } else if (amount == 0n) {
        claimStatus.textContent = "No airdrop assigned";
        claimBtn.disabled = true;
    } else {
        claimStatus.textContent = "Available to claim";
        claimBtn.disabled = false;
    }


    const tokenBal = await tokenContract.balanceOf(currentAccount);
    userBalance.textContent = ethers.formatEther(tokenBal);
  } catch (err) {
    console.error(err);
  }
}

async function loadAdminData() {
  try {
    const ownerBal = await tokenContract.balanceOf(ownerAddress);
    const contractBal = await tokenContract.balanceOf(AIRDROP_ADDRESS);
    ownerBalanceEl.textContent = ethers.formatEther(ownerBal);
    contractBalanceEl.textContent = ethers.formatEther(contractBal);

    totalClaimedEl.textContent = ethers.formatEther(totalClaimed);
    const remaining = contractBal;
    remainingEl.textContent = ethers.formatEther(remaining);
  } catch (err) {
    console.error(err);
  }
}

async function claim() {
  try {
    const tx = await contract.claim();
    await tx.wait();
    alert("✅ Claimed successfully!");
    // Reset claimable amount immediately
    claimAmount.textContent = "0";
    claimStatus.textContent = "Claimed";
    claimBtn.disabled = true;
    await loadUserData(); // reload token balance, etc.
  } catch (err) {
    console.error(err);
    alert("❌ Claim failed!");
  }
}

async function setAirdrop() {
  try {
    const user = airdropUser.value;
    const amount = ethers.parseEther(airdropAmount.value);
    const tx = await contract.setAirdropAmount(user, amount);
    await tx.wait();
    alert("✅ Airdrop amount set!");
  } catch (err) {
    console.error(err);
    alert("❌ Set airdrop failed!");
  }
}

async function withdrawToken() {
  try {
    const amount = ethers.parseEther(withdrawTokenAmount.value);
    const tx = await contract.withdrawToken(amount);
    await tx.wait();
    alert("✅ Token withdrawn!");
    await refreshUI();
  } catch (err) {
    console.error(err);
    alert("❌ Withdraw token failed!");
  }
}

async function withdrawETH() {
  try {
    const amount = ethers.parseEther(withdrawETHAmount.value);
    const tx = await contract.withdrawETH(amount);
    await tx.wait();
    alert("✅ ETH withdrawn!");
  } catch (err) {
    console.error(err);
    alert("❌ Withdraw ETH failed!");
  }
}

function listenEvents() {
  contract.on("AirdropClaimed", async (user, amount) => {
    console.log(`Event: ${user} claimed ${ethers.formatEther(amount)} MTK`);
    totalClaimed += amount;
    await refreshUI();
  });

  contract.on("Withdraw", async (to, amount) => {
    console.log(`Event: Withdraw ${ethers.formatEther(amount)} to ${to}`);
    await refreshUI();
  });
}

// Bind buttons
connectBtn.onclick = connectWallet;
switchBtn.onclick = switchAccount;
claimBtn.onclick = claim;
setAirdropBtn.onclick = setAirdrop;
withdrawTokenBtn.onclick = withdrawToken;
withdrawETHBtn.onclick = withdrawETH;
