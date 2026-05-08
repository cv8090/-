# Blockchain Final Project - Todo DApp

This project satisfies the final assignment requirements for blockchain fundamentals:
- Solidity smart contract with read/write functions, event emission, and `require` checks.
- Smart-contract tests for write function, event, and revert scenario.
- Frontend with MetaMask integration, read/write UI, and transaction status states.

## Project Structure

- `packages/hardhat`: contract + tests + deployment script
- `packages/nextjs`: DApp frontend (Next.js + ethers)

## Run Steps

1. Install all dependencies:

```bash
npm run install:all
```

2. In one terminal, start local node:

```bash
npx hardhat node --config packages/hardhat/hardhat.config.ts
```

3. In another terminal, deploy contract:

```bash
npm run deploy:local -w packages/hardhat
```

4. Copy deployed contract address and create:
- `packages/nextjs/.env.local`
- add:

```env
NEXT_PUBLIC_TODO_CONTRACT_ADDRESS=0x...
```

5. Start frontend:

```bash
npm run dev:web
```

6. Run contract tests:

```bash
npm run test:contract
```

## What To Include In PDF

- Introduction and problem statement
- DApp architecture and implementation details
- Test results (3 tests)
- At least 3 screenshots:
  1) Wallet connection success
  2) Add task transaction success
  3) Mark task as done success
- GitHub repository link in results section
