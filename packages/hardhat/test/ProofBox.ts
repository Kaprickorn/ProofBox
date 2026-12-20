import { expect } from "chai";
import { network } from "hardhat";

const { ethers } = await network.connect();

describe("ProofBox", function () {
  async function deployProofBox() {
    const [owner, otherUser] = await ethers.getSigners();

    const factory = await ethers.getContractFactory("ProofBox");
    const proofBox = await factory.deploy();

    await proofBox.waitForDeployment();

    const documentHash = ethers.sha256(ethers.toUtf8Bytes("Original document"));

    const modifiedHash = ethers.sha256(ethers.toUtf8Bytes("Modified document"));

    return {
      proofBox,
      owner,
      otherUser,
      documentHash,
      modifiedHash,
    };
  }

  it("01 - Registers a new document", async function () {
    const { proofBox, owner, documentHash } = await deployProofBox();

    await proofBox.registerDocument(documentHash);

    const doc = await proofBox.getDocument(documentHash);

    expect(doc.owner).to.equal(owner.address);
    expect(doc.exists).to.equal(true);
    expect(doc.revoked).to.equal(false);
    expect(doc.registeredAt).to.be.gt(0n);
    expect(doc.revokedAt).to.equal(0n);
  });

  it("02 - Emits DocumentRegistered event", async function () {
    const { proofBox, owner, documentHash } = await deployProofBox();

    const tx = await proofBox.registerDocument(documentHash);
    const receipt = await tx.wait();

    const block = await ethers.provider.getBlock(receipt!.blockNumber);

    await expect(tx)
      .to.emit(proofBox, "DocumentRegistered")
      .withArgs(documentHash, owner.address, BigInt(block!.timestamp));
  });

  it("03 - Verifies a registered document", async function () {
    const { proofBox, documentHash } = await deployProofBox();

    await proofBox.registerDocument(documentHash);

    expect(await proofBox.verifyDocument(documentHash)).to.equal(true);
  });

  it("04 - Rejects an unknown or modified document", async function () {
    const { proofBox, documentHash, modifiedHash } = await deployProofBox();

    await proofBox.registerDocument(documentHash);

    expect(await proofBox.verifyDocument(modifiedHash)).to.equal(false);
  });

  it("05 - Rejects duplicate registration", async function () {
    const { proofBox, documentHash } = await deployProofBox();

    await proofBox.registerDocument(documentHash);

    await expect(proofBox.registerDocument(documentHash)).to.be.revertedWith("Document already registered");
  });

  it("06 - Rejects a zero document hash", async function () {
    const { proofBox } = await deployProofBox();

    await expect(proofBox.registerDocument(ethers.ZeroHash)).to.be.revertedWith("Invalid document hash");
  });

  it("07 - Allows the owner to revoke registration", async function () {
    const { proofBox, documentHash } = await deployProofBox();

    await proofBox.registerDocument(documentHash);
    await proofBox.revokeDocument(documentHash);

    const doc = await proofBox.getDocument(documentHash);

    expect(doc.revoked).to.equal(true);
    expect(doc.revokedAt).to.be.gt(0n);

    expect(await proofBox.verifyDocument(documentHash)).to.equal(false);
  });

  it("08 - Emits DocumentRevoked event", async function () {
    const { proofBox, owner, documentHash } = await deployProofBox();

    await proofBox.registerDocument(documentHash);

    const tx = await proofBox.revokeDocument(documentHash);
    const receipt = await tx.wait();

    const block = await ethers.provider.getBlock(receipt!.blockNumber);

    await expect(tx)
      .to.emit(proofBox, "DocumentRevoked")
      .withArgs(documentHash, owner.address, BigInt(block!.timestamp));
  });

  it("09 - Prevents unauthorized revocation", async function () {
    const { proofBox, otherUser, documentHash } = await deployProofBox();

    await proofBox.registerDocument(documentHash);

    await expect(proofBox.connect(otherUser).revokeDocument(documentHash)).to.be.revertedWith("Only document owner");
  });

  it("10 - Preserves registration history after revocation", async function () {
    const { proofBox, documentHash } = await deployProofBox();

    await proofBox.registerDocument(documentHash);

    const before = await proofBox.getDocument(documentHash);

    await proofBox.revokeDocument(documentHash);

    const after = await proofBox.getDocument(documentHash);

    expect(after.owner).to.equal(before.owner);
    expect(after.registeredAt).to.equal(before.registeredAt);
    expect(after.exists).to.equal(true);
    expect(after.revoked).to.equal(true);
    expect(after.revokedAt).to.be.gte(before.registeredAt);
  });

  it("11 - Prevents registration after revocation", async function () {
    const { proofBox, documentHash } = await deployProofBox();

    await proofBox.registerDocument(documentHash);
    await proofBox.revokeDocument(documentHash);

    await expect(proofBox.registerDocument(documentHash)).to.be.revertedWith("Document already registered");
  });

  it("12 - Rejects invalid revocation attempts", async function () {
    const { proofBox, documentHash } = await deployProofBox();

    await expect(proofBox.revokeDocument(documentHash)).to.be.revertedWith("Document not found");

    await proofBox.registerDocument(documentHash);
    await proofBox.revokeDocument(documentHash);

    await expect(proofBox.revokeDocument(documentHash)).to.be.revertedWith("Document already revoked");
  });
});
