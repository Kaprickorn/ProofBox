import { deployScript, artifacts } from "../rocketh/deploy.js";

export default deployScript(
  async env => {
    const { deployer } = env.namedAccounts;

    await env.deploy("ProofBox", {
      account: deployer,
      artifact: artifacts.ProofBox,
      args: [],
    });

    console.log("ProofBox deployed successfully");
  },
  {
    tags: ["ProofBox"],
  },
);
