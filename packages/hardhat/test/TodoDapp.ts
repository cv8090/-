import { expect } from "chai";
import { ethers } from "hardhat";

describe("TodoDapp", function () {
  async function deployFixture() {
    const [owner, other] = await ethers.getSigners();
    const factory = await ethers.getContractFactory("TodoDapp");
    const todo = await factory.deploy();
    await todo.waitForDeployment();
    return { todo, owner, other };
  }

  it("writes task with addTask", async function () {
    const { todo, owner } = await deployFixture();
    await expect(todo.addTask("Finish blockchain report")).to.not.be.reverted;

    expect(await todo.getTaskCount()).to.equal(1n);
    const task = await todo.getTask(0);
    expect(task.id).to.equal(0n);
    expect(task.text).to.equal("Finish blockchain report");
    expect(task.done).to.equal(false);
    expect(task.owner).to.equal(owner.address);
  });

  it("emits event on markDone", async function () {
    const { todo, owner } = await deployFixture();
    await todo.addTask("Prepare slides");

    await expect(todo.markDone(0))
      .to.emit(todo, "TaskMarkedDone")
      .withArgs(0n, owner.address);
  });

  it("reverts when non-owner marks task done", async function () {
    const { todo, other } = await deployFixture();
    await todo.addTask("Only owner should close me");

    await expect(todo.connect(other).markDone(0)).to.be.revertedWith("Not task owner");
  });
});
