import { DeployFunction } from "hardhat-deploy/types";
import { HardhatRuntimeEnvironment } from "hardhat/types";

const func: DeployFunction = async function (hre: HardhatRuntimeEnvironment) {
  const { deployments, getNamedAccounts } = hre;
  const { deploy, log } = deployments;
  const { deployer } = await getNamedAccounts();

  log("----------------------------------------------------");
  log("Deploying MockToken...");

  const deployment = await deploy("MockToken", {
    from: deployer,
    args: [],
    log: true,
  });

  log(`MockToken deployed at: ${deployment.address}`);
  log("----------------------------------------------------");
};

export default func;

func.tags = ["MockToken"];
