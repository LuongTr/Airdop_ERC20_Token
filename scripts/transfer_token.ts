import { ethers } from "hardhat";
import "dotenv/config";

async function main() {
  // === Cấu hình ===
  const tokenAddress = process.env.AIRDROP_TOKEN as string; // MockToken đã deploy
  const airdropAddress = process.env.AIRDROP_ADDRESS as string; // Airdrop đã deploy
  const amount = 1000n * 10n ** 18n; //1000 token

  console.log("==== Funding Airdrop contract...");
  console.log(`Token:   ${tokenAddress}`);
  console.log(`Airdrop: ${airdropAddress}`);
  console.log(`Amount:  ${ethers.formatEther(amount)} MTK`);

  // === Lấy account deployer ===
  const [deployer] = await ethers.getSigners();
  console.log(`Deployer: ${deployer.address}`);

  // === Lấy instance của token contract ===
  const token = await ethers.getContractAt("ERC20", tokenAddress);

  // === Thực hiện transfer ===
  const tx = await token.connect(deployer).transfer(airdropAddress, amount);
  console.log("⏳ Sending transaction...");
  await tx.wait();

  console.log(`✅ Transferred ${ethers.formatEther(amount)} MTK to Airdrop`);
  console.log(`✅ Tx hash: ${tx.hash}`);
}

// Gọi main() và handle lỗi
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
