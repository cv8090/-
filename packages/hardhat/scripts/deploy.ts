import { ethers } from "hardhat";

async function main() {
  const factory = await ethers.getContractFactory("TodoDapp");
  const contract = await factory.deploy();
  await contract.waitForDeployment();

  console.log("TodoDapp deployed to:", await contract.getAddress());
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
