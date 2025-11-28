import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

const WCTModule = buildModule("WCTModule", (m) => {
  // You can customize these addresses or use environment variables
  // For Sepolia deployment, these will typically be the deployer address
  // or specific addresses you want to grant roles to
  const defaultAdmin = m.getParameter("defaultAdmin");
  const pauser = m.getParameter("pauser");
  const minter = m.getParameter("minter");

  const wct = m.contract("WCTDemoToken", [defaultAdmin, pauser, minter]);

  return { wct };
});

export default WCTModule;
