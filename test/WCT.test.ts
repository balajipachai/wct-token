import { loadFixture } from "@nomicfoundation/hardhat-toolbox/network-helpers";
import { expect } from "chai";
import hre from "hardhat";

describe("WCTDemoToken", function () {
  async function deployWCTFixture() {
    const [owner, admin, pauser, minter, user1, user2] = await hre.ethers.getSigners();

    const WCT = await hre.ethers.getContractFactory("WCTDemoToken");
    const wct = await WCT.deploy(admin.address, pauser.address, minter.address);

    return { wct, owner, admin, pauser, minter, user1, user2 };
  }

  describe("Deployment", function () {
    it("Should set the correct name and symbol", async function () {
      const { wct } = await loadFixture(deployWCTFixture);

      expect(await wct.name()).to.equal("WCT Demo Token");
      expect(await wct.symbol()).to.equal("WCTDemo");
    });

    it("Should assign DEFAULT_ADMIN_ROLE to admin address", async function () {
      const { wct, admin } = await loadFixture(deployWCTFixture);

      const DEFAULT_ADMIN_ROLE = await wct.DEFAULT_ADMIN_ROLE();
      expect(await wct.hasRole(DEFAULT_ADMIN_ROLE, admin.address)).to.be.true;
    });

    it("Should assign PAUSER_ROLE to pauser address", async function () {
      const { wct, pauser } = await loadFixture(deployWCTFixture);

      const PAUSER_ROLE = await wct.PAUSER_ROLE();
      expect(await wct.hasRole(PAUSER_ROLE, pauser.address)).to.be.true;
    });

    it("Should assign MINTER_ROLE to minter address", async function () {
      const { wct, minter } = await loadFixture(deployWCTFixture);

      const MINTER_ROLE = await wct.MINTER_ROLE();
      expect(await wct.hasRole(MINTER_ROLE, minter.address)).to.be.true;
    });

    it("Should start unpaused", async function () {
      const { wct } = await loadFixture(deployWCTFixture);

      expect(await wct.paused()).to.be.false;
    });

    it("Should have zero total supply initially", async function () {
      const { wct } = await loadFixture(deployWCTFixture);

      expect(await wct.totalSupply()).to.equal(0);
    });
  });

  describe("Minting", function () {
    it("Should allow minter to mint tokens", async function () {
      const { wct, minter, user1 } = await loadFixture(deployWCTFixture);

      const mintAmount = hre.ethers.parseEther("1000");
      await wct.connect(minter).mint(user1.address, mintAmount);

      expect(await wct.balanceOf(user1.address)).to.equal(mintAmount);
      expect(await wct.totalSupply()).to.equal(mintAmount);
    });

    it("Should revert when non-minter tries to mint", async function () {
      const { wct, user1, user2 } = await loadFixture(deployWCTFixture);

      const mintAmount = hre.ethers.parseEther("1000");
      const MINTER_ROLE = await wct.MINTER_ROLE();

      await expect(
        wct.connect(user1).mint(user2.address, mintAmount)
      ).to.be.revertedWithCustomError(wct, "AccessControlUnauthorizedAccount")
        .withArgs(user1.address, MINTER_ROLE);
    });

    it("Should allow multiple mints", async function () {
      const { wct, minter, user1 } = await loadFixture(deployWCTFixture);

      const mintAmount1 = hre.ethers.parseEther("500");
      const mintAmount2 = hre.ethers.parseEther("300");

      await wct.connect(minter).mint(user1.address, mintAmount1);
      await wct.connect(minter).mint(user1.address, mintAmount2);

      expect(await wct.balanceOf(user1.address)).to.equal(mintAmount1 + mintAmount2);
    });

    it("Should revert when minting while paused", async function () {
      const { wct, minter, pauser, user1 } = await loadFixture(deployWCTFixture);

      await wct.connect(pauser).pause();

      const mintAmount = hre.ethers.parseEther("1000");
      await expect(
        wct.connect(minter).mint(user1.address, mintAmount)
      ).to.be.revertedWithCustomError(wct, "EnforcedPause");
    });
  });

  describe("Pausable", function () {
    it("Should allow pauser to pause the contract", async function () {
      const { wct, pauser } = await loadFixture(deployWCTFixture);

      await wct.connect(pauser).pause();

      expect(await wct.paused()).to.be.true;
    });

    it("Should allow pauser to unpause the contract", async function () {
      const { wct, pauser } = await loadFixture(deployWCTFixture);

      await wct.connect(pauser).pause();
      await wct.connect(pauser).unpause();

      expect(await wct.paused()).to.be.false;
    });

    it("Should revert when non-pauser tries to pause", async function () {
      const { wct, user1 } = await loadFixture(deployWCTFixture);

      const PAUSER_ROLE = await wct.PAUSER_ROLE();

      await expect(
        wct.connect(user1).pause()
      ).to.be.revertedWithCustomError(wct, "AccessControlUnauthorizedAccount")
        .withArgs(user1.address, PAUSER_ROLE);
    });

    it("Should revert when non-pauser tries to unpause", async function () {
      const { wct, pauser, user1 } = await loadFixture(deployWCTFixture);

      await wct.connect(pauser).pause();

      const PAUSER_ROLE = await wct.PAUSER_ROLE();

      await expect(
        wct.connect(user1).unpause()
      ).to.be.revertedWithCustomError(wct, "AccessControlUnauthorizedAccount")
        .withArgs(user1.address, PAUSER_ROLE);
    });

    it("Should emit Paused event", async function () {
      const { wct, pauser } = await loadFixture(deployWCTFixture);

      await expect(wct.connect(pauser).pause())
        .to.emit(wct, "Paused")
        .withArgs(pauser.address);
    });

    it("Should emit Unpaused event", async function () {
      const { wct, pauser } = await loadFixture(deployWCTFixture);

      await wct.connect(pauser).pause();

      await expect(wct.connect(pauser).unpause())
        .to.emit(wct, "Unpaused")
        .withArgs(pauser.address);
    });
  });

  describe("Transfers", function () {
    it("Should allow transfers when not paused", async function () {
      const { wct, minter, user1, user2 } = await loadFixture(deployWCTFixture);

      const mintAmount = hre.ethers.parseEther("1000");
      await wct.connect(minter).mint(user1.address, mintAmount);

      const transferAmount = hre.ethers.parseEther("300");
      await wct.connect(user1).transfer(user2.address, transferAmount);

      expect(await wct.balanceOf(user1.address)).to.equal(mintAmount - transferAmount);
      expect(await wct.balanceOf(user2.address)).to.equal(transferAmount);
    });

    it("Should block transfers when paused", async function () {
      const { wct, minter, pauser, user1, user2 } = await loadFixture(deployWCTFixture);

      const mintAmount = hre.ethers.parseEther("1000");
      await wct.connect(minter).mint(user1.address, mintAmount);

      await wct.connect(pauser).pause();

      const transferAmount = hre.ethers.parseEther("300");
      await expect(
        wct.connect(user1).transfer(user2.address, transferAmount)
      ).to.be.revertedWithCustomError(wct, "EnforcedPause");
    });

    it("Should allow transfers after unpausing", async function () {
      const { wct, minter, pauser, user1, user2 } = await loadFixture(deployWCTFixture);

      const mintAmount = hre.ethers.parseEther("1000");
      await wct.connect(minter).mint(user1.address, mintAmount);

      await wct.connect(pauser).pause();
      await wct.connect(pauser).unpause();

      const transferAmount = hre.ethers.parseEther("300");
      await wct.connect(user1).transfer(user2.address, transferAmount);

      expect(await wct.balanceOf(user2.address)).to.equal(transferAmount);
    });
  });

  describe("Access Control", function () {
    it("Should allow admin to grant MINTER_ROLE", async function () {
      const { wct, admin, user1 } = await loadFixture(deployWCTFixture);

      const MINTER_ROLE = await wct.MINTER_ROLE();

      await wct.connect(admin).grantRole(MINTER_ROLE, user1.address);

      expect(await wct.hasRole(MINTER_ROLE, user1.address)).to.be.true;
    });

    it("Should allow admin to revoke MINTER_ROLE", async function () {
      const { wct, admin, minter } = await loadFixture(deployWCTFixture);

      const MINTER_ROLE = await wct.MINTER_ROLE();

      await wct.connect(admin).revokeRole(MINTER_ROLE, minter.address);

      expect(await wct.hasRole(MINTER_ROLE, minter.address)).to.be.false;
    });

    it("Should allow admin to grant PAUSER_ROLE", async function () {
      const { wct, admin, user1 } = await loadFixture(deployWCTFixture);

      const PAUSER_ROLE = await wct.PAUSER_ROLE();

      await wct.connect(admin).grantRole(PAUSER_ROLE, user1.address);

      expect(await wct.hasRole(PAUSER_ROLE, user1.address)).to.be.true;
    });

    it("Should allow admin to revoke PAUSER_ROLE", async function () {
      const { wct, admin, pauser } = await loadFixture(deployWCTFixture);

      const PAUSER_ROLE = await wct.PAUSER_ROLE();

      await wct.connect(admin).revokeRole(PAUSER_ROLE, pauser.address);

      expect(await wct.hasRole(PAUSER_ROLE, pauser.address)).to.be.false;
    });

    it("Should not allow non-admin to grant roles", async function () {
      const { wct, user1, user2 } = await loadFixture(deployWCTFixture);

      const MINTER_ROLE = await wct.MINTER_ROLE();
      const DEFAULT_ADMIN_ROLE = await wct.DEFAULT_ADMIN_ROLE();

      await expect(
        wct.connect(user1).grantRole(MINTER_ROLE, user2.address)
      ).to.be.revertedWithCustomError(wct, "AccessControlUnauthorizedAccount")
        .withArgs(user1.address, DEFAULT_ADMIN_ROLE);
    });

    it("Should emit RoleGranted event", async function () {
      const { wct, admin, user1 } = await loadFixture(deployWCTFixture);

      const MINTER_ROLE = await wct.MINTER_ROLE();

      await expect(wct.connect(admin).grantRole(MINTER_ROLE, user1.address))
        .to.emit(wct, "RoleGranted")
        .withArgs(MINTER_ROLE, user1.address, admin.address);
    });

    it("Should emit RoleRevoked event", async function () {
      const { wct, admin, minter } = await loadFixture(deployWCTFixture);

      const MINTER_ROLE = await wct.MINTER_ROLE();

      await expect(wct.connect(admin).revokeRole(MINTER_ROLE, minter.address))
        .to.emit(wct, "RoleRevoked")
        .withArgs(MINTER_ROLE, minter.address, admin.address);
    });
  });

  describe("ERC20 Standard Compliance", function () {
    it("Should return correct decimals", async function () {
      const { wct } = await loadFixture(deployWCTFixture);

      expect(await wct.decimals()).to.equal(18);
    });

    it("Should handle approve and transferFrom", async function () {
      const { wct, minter, user1, user2 } = await loadFixture(deployWCTFixture);

      const mintAmount = hre.ethers.parseEther("1000");
      await wct.connect(minter).mint(user1.address, mintAmount);

      const approveAmount = hre.ethers.parseEther("500");
      await wct.connect(user1).approve(user2.address, approveAmount);

      expect(await wct.allowance(user1.address, user2.address)).to.equal(approveAmount);

      const transferAmount = hre.ethers.parseEther("200");
      await wct.connect(user2).transferFrom(user1.address, user2.address, transferAmount);

      expect(await wct.balanceOf(user2.address)).to.equal(transferAmount);
      expect(await wct.balanceOf(user1.address)).to.equal(mintAmount - transferAmount);
    });

    it("Should emit Transfer event on mint", async function () {
      const { wct, minter, user1 } = await loadFixture(deployWCTFixture);

      const mintAmount = hre.ethers.parseEther("1000");

      await expect(wct.connect(minter).mint(user1.address, mintAmount))
        .to.emit(wct, "Transfer")
        .withArgs(hre.ethers.ZeroAddress, user1.address, mintAmount);
    });

    it("Should emit Transfer event on transfer", async function () {
      const { wct, minter, user1, user2 } = await loadFixture(deployWCTFixture);

      const mintAmount = hre.ethers.parseEther("1000");
      await wct.connect(minter).mint(user1.address, mintAmount);

      const transferAmount = hre.ethers.parseEther("300");

      await expect(wct.connect(user1).transfer(user2.address, transferAmount))
        .to.emit(wct, "Transfer")
        .withArgs(user1.address, user2.address, transferAmount);
    });

    it("Should emit Approval event", async function () {
      const { wct, minter, user1, user2 } = await loadFixture(deployWCTFixture);

      const mintAmount = hre.ethers.parseEther("1000");
      await wct.connect(minter).mint(user1.address, mintAmount);

      const approveAmount = hre.ethers.parseEther("500");

      await expect(wct.connect(user1).approve(user2.address, approveAmount))
        .to.emit(wct, "Approval")
        .withArgs(user1.address, user2.address, approveAmount);
    });
  });
});
