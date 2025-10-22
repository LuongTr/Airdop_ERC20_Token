# 🚀 Airdrop DApp (ERC20) – Quick Start Guide

A simplified summary for running and testing the **Blockchain Airdrop Project** using **Hardhat** and **MetaMask** on **Sepolia Testnet**.

---

## 🧩 Project Summary

| Component           | Description                                                  |
|---------------------|--------------------------------------------------------------|
| **Smart Contracts** | `MockToken.sol` (ERC20 token), `Airdrop.sol` (Airdrop logic) |
| **Frontend**        | HTML + JS + Ethers.js for user/admin interaction             |
| **Network**         | Sepolia Testnet                                              |
| **Framework**       | Hardhat + TypeScript                                         |
| **Admin Role**      | Deploys, funds, sets airdrop, and withdraws tokens           |
| **User Role**       | Connects wallet and claims assigned tokens                   |
| **Token Symbol**    | `MTK`                                                        |

---

## ⚙️ Setup & Environment

Create `.env` file:
```bash
PRIVATE_KEY=<YOUR_WALLET_PRIVATE_KEY>
SEPOLIA_RPC=
ETHERSCAN_API_KEY=<YOUR_ETHERSCAN_API_KEY>
REPORT_GAS=true
AIRDROP_TOKEN=<SET_AFTER_MOCKTOKEN_DEPLOY>
```

---

# Install dependencies
```bash
npm install
```

# Compile contracts
```bash
npx hardhat compile
```

# Run tests
```bash
npx hardhat test
```

# Deploy MockToken (ERC20)
```bash
npx hardhat deploy --network sepolia --tags MockToken
```
After deploy, copy the token address printed in console and add to .env:
```bash
AIRDROP_TOKEN=...
```

# Deploy Airdrop
```bash
npx hardhat deploy --network sepolia --tags airdrop
```
After deploy, copy the airdrop address printed in console and add to .env:
```bash
AIRDROP_ADDRESS=...
```

# Verify contract
```bash
npx hardhat verify --network sepolia <AIRDROP_ADDRESS> <AIRDROP_TOKEN>
```

# Fund Airdrop contract
Send tokens from deployer to airdrop contract:
```bash
npx hardhat run --network sepolia scripts/transfer_token.ts 
```

# Launch UI
Run live server


