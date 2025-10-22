import { expect } from "chai";
import { ethers } from "hardhat";
import { Airdrop, MockToken } from "../typechain-types";
import { Signer } from "ethers";

describe("Airdrop", function () {
  let owner: Signer;
  let user1: Signer;
  let user2: Signer;

  let token: MockToken;
  let airdrop: Airdrop;

  beforeEach(async () => {
    // Lấy 3 account: owner và 2 user
    [owner, user1, user2] = await ethers.getSigners();

    // 1. Deploy MockToken (ERC20)
    const MockTokenFactory = await ethers.getContractFactory("MockToken");
    token = (await MockTokenFactory.connect(owner).deploy()) as MockToken;

    // 2. Deploy Airdrop (constructor nhận token address)
    const AirdropFactory = await ethers.getContractFactory("Airdrop");
    airdrop = (await AirdropFactory.connect(owner).deploy(token.target)) as Airdrop;

    // 3. Owner chuyển 1,000 token cho Airdrop contract để làm quỹ
    // (Trong MockToken, owner đã có 1,000,000 token)
    await token.connect(owner).transfer(
      airdrop.target,
      ethers.parseEther("1000")
    );
  });

  it("should set airdrop amount by owner", async () => {
    // Owner set 100 token cho user1
    await airdrop.connect(owner).setAirdropAmount(await user1.getAddress(), ethers.parseEther("100"));

    const amount = await airdrop.airdropAmounts(await user1.getAddress());
    expect(amount).to.equal(ethers.parseEther("100"));
  });

  it("should not allow non-owner to set amount", async () => {
    await expect(
      airdrop
        .connect(user1)
        .setAirdropAmount(await user2.getAddress(), ethers.parseEther("50"))
    ).to.be.revertedWith("Ownable: caller is not the owner");
  });

  it("user can claim if set correctly", async () => {
    const userAddr = await user1.getAddress();

    // Owner set 200 token cho user1
    await airdrop.connect(owner).setAirdropAmount(userAddr, ethers.parseEther("200"));

    // user1 claim
    await airdrop.connect(user1).claim();

    // Kiểm tra số dư user1
    const balance = await token.balanceOf(userAddr);
    expect(balance).to.equal(ethers.parseEther("200"));

    // Kiểm tra hasClaimed
    const claimed = await airdrop.hasClaimed(userAddr);
    expect(claimed).to.equal(true);
  });

  it("should not allow user to claim twice", async () => {
    const userAddr = await user1.getAddress();

    await airdrop.connect(owner).setAirdropAmount(userAddr, ethers.parseEther("200"));
    await airdrop.connect(user1).claim();

    // Claim lần 2 => revert
    await expect(airdrop.connect(user1).claim()).to.be.revertedWith("Already claimed");
  });

  it("should revert if user has no tokens to claim", async () => {
    // user2 không có amount => revert
    await expect(airdrop.connect(user2).claim()).to.be.revertedWith("No tokens to claim");
  });

  it("owner can withdraw unused tokens", async () => {
    // Owner set 100 cho user1 nhưng user1 chưa claim
    await airdrop
      .connect(owner)
      .setAirdropAmount(await user1.getAddress(), ethers.parseEther("100"));

    // Owner rút 500 token khỏi contract
    await airdrop.connect(owner).withdrawToken(ethers.parseEther("500"));

    const ownerBalance = await token.balanceOf(await owner.getAddress());
    // Lúc đầu owner có 1,000,000 => trừ 1,000 => còn 999,000
    // Sau khi withdraw 500 => owner = 999,500
    expect(ownerBalance).to.equal(ethers.parseEther("999500"));
  });

  it("non-owner cannot withdraw", async () => {
    await expect(
      airdrop.connect(user1).withdrawToken(ethers.parseEther("10"))
    ).to.be.revertedWith("Ownable: caller is not the owner");
  });
});
