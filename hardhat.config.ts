import { HardhatUserConfig } from "hardhat/config";
import "@nomicfoundation/hardhat-toolbox";
require("./tasks/lock");

import dotenv from "dotenv";

dotenv.config();

const { ACCOUNT_PRIVATE_KEY } = process.env;

const config: HardhatUserConfig = {
  solidity: {
    version: "0.8.24",
    settings: {
      optimizer: {
        enabled: true,
        runs: 200,
      },
    },
  },
  paths: {
    artifacts: "./artifacts",
    cache: "./cache",
    sources: "./contracts",
    tests: "./test",
  },
  networks: {
    hardhat: {
      accounts: {
        count: 120,
      },
    },
    local: {
      url: "http://127.0.0.1:8545",
      chainId: 31337,
      accounts: [`${ACCOUNT_PRIVATE_KEY}`],
    },
    puppynet: {
      url: "https://puppynet.shibrpc.com/",
      chainId: 157,
      accounts: [`${ACCOUNT_PRIVATE_KEY}`],
    },
    shibarium: {
      url: "https://www.shibrpc.com/",
      chainId: 109,
      accounts: [`${ACCOUNT_PRIVATE_KEY}`],
    },
  },
  typechain: {
    outDir: "typechain",
    target: "ethers-v6",
  },
  defaultNetwork: "hardhat",
  etherscan: {
    apiKey: {
      shibarium: "abc", //literally anything here will work
      puppynet: "abc",
    },
    customChains: [
      {
        network: "shibarium",
        chainId: 109,
        urls: {
          apiURL: "https://www.shibariumscan.io/api/",
          browserURL: "https://www.shibariumscan.io/",
        },
      },
      {
        network: "puppynet",
        chainId: 157,
        urls: {
          apiURL: "https://puppyscan.shib.io/api/",
          browserURL: "https://puppyscan.shib.io/",
        },
      },
    ],
  },
  sourcify: {
    enabled: false,
  },
};

export default config;
