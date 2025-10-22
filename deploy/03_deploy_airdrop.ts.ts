import { HardhatRuntimeEnvironment } from "hardhat/types";
import { DeployFunction } from "hardhat-deploy/types";
import "dotenv/config";

const func: DeployFunction = async function (hre: HardhatRuntimeEnvironment) {
    const { deployments, getNamedAccounts } = hre;
    const { deploy, log } = deployments;

    // Lấy địa chỉ deployer từ hardhat.config (namedAccounts)
    const { deployer } = await getNamedAccounts();

    // Lấy token address từ .env
    const tokenAddress = process.env.AIRDROP_TOKEN;
    if (!tokenAddress) {
        throw new Error("Missing AIRDROP_TOKEN in .env file");
    }

    log("----------------------------------------------------");
    log("Deploying Airdrop contract...");

    const airdrop = await deploy("Airdrop", {
        from: deployer,
        args: [tokenAddress],   // constructor(tokenAddress)
        log: true,
        waitConfirmations: 1,   // có thể tăng lên 2-3 nếu muốn chắc chắn
    });

    log(`Airdrop deployed at: ${airdrop.address}`);
    log("----------------------------------------------------");

    // Gợi ý verify (sẽ làm ở bước scripts verify riêng)
    log(`To verify, run:`);
    log(`npx hardhat verify --network <network> ${airdrop.address} ${tokenAddress}`);
};

export default func;

func.tags = ["airdrop"];
