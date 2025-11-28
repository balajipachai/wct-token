import dotenv from "dotenv";
import { ethers, Wallet } from "ethers";
dotenv.config();

import { task } from "hardhat/config";
import { HardhatRuntimeEnvironment } from "hardhat/types";

let owner: Wallet;

task("lock:deploy", "Deploy the lock contract").setAction(
  async (taskArgs, hre: HardhatRuntimeEnvironment) => {
    owner = new Wallet(process.env.OWNER_PRIVATE_KEY!, hre.ethers.provider);

    const unlockTime = Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 30; // 30 days from now
    const amount = ethers.parseEther("1000");

    console.log("Deploying Lock...");
    const lock = await hre.ethers.deployContract("Lock", [unlockTime], {
      signer: owner,
      value: amount,
    });
    console.log("Lock deployed at", lock.target);
  }
);

task("lock:withdraw", "Withdraw from the lock contract")
  .addParam("lockAddress", "The address of the lock contract")
  .setAction(async (taskArgs, hre: HardhatRuntimeEnvironment) => {
    console.log("Withdrawing from the lock contract...");
    const lock = await hre.ethers.getContractAt("Lock", taskArgs.lockAddress);
    await lock.withdraw();
    console.log("Withdrawal successful");
  });
