# Smart Contract Template Repository

This repository serves as a template for creating new smart contract projects. It provides a basic structure and configuration for developing, testing, and deploying smart contracts using Hardhat.

## Prerequisites

- Node.js (v16.x or later recommended)
- npm or yarn
- Git

## Getting Started

1. Create a new repository using this template:

   ```bash
   git clone <your-new-repository-url>
   cd <your-repository-name>
   ```

2. Install dependencies:

   ```bash
   npm install
   # or
   yarn install
   ```

3. Set up environment variables:
   ```bash
   cp .env.example .env
   ```
   Update the `.env` file with your configuration:
   - `ACCOUNT_PRIVATE_KEY`: Private key for deployment account
   - `OWNER_PRIVATE_KEY`: Private key for contract owner account

## Project Structure

├── contracts/ # Smart contract source files
├── tasks/ # Hardhat tasks for contract interaction
├── test/ # Test files
├── scripts/ # Deployment and other scripts
├── .env.example # Example environment variables
├── hardhat.config.ts # Hardhat configuration
└── tsconfig.json # TypeScript configuration

## Available Commands

### Linting

```bash
npm run lint-contracts
```

### Compiling

```bash
npm run compile
```

### Testing

```bash
npm run test
```

### Coverage

```bash
npm run coverage
```

### Deploying

```bash
npm run deploy:puppynet
npm run deploy:shibarium
```

```bash
npm run deploy:local
```

### Running local node

```bash
npx hardhat node
```

## Adding New Contracts

1. Create a new contract file in the `contracts/` directory:

   ```solidity
   // contracts/YourContract.sol
   // SPDX-License-Identifier: MIT
   pragma solidity ^0.8.24;

   contract YourContract {
       // Your contract code
   }
   ```

2. Create corresponding test file in `test/` directory:

   ```typescript
   // test/YourContract.test.ts
   import { expect } from "chai";
   import { ethers } from "hardhat";

   describe("YourContract", function () {
     // Your test cases
   });
   ```

## Creating Tasks

1. Create a new task file in the `tasks/` directory:

   ```typescript
   // tasks/your-task.ts
   import { task } from "hardhat/config";

   task("task-name", "Task description")
     .addParam("param", "Parameter description")
     .setAction(async (taskArgs, hre) => {
       // Task implementation
     });
   ```

2. Register the task in `hardhat.config.ts`:
   ```typescript
   require("./tasks/your-task");
   ```

## Networks Configuration

The template supports multiple networks:

- `hardhat`: Local development network
- `local`: Local network (http://127.0.0.1:8545)
- Additional networks can be configured in `hardhat.config.ts`

To deploy to a specific network:

```bash
npm run deploy:<network>
```

## Verification

Contract verification is configured for supported networks. To verify:

```bash
npx hardhat verify --network <network-name> <contract-address> [constructor-arguments]
```

## Best Practices

1. Always write tests for new contracts
2. Use proper error handling and events
3. Follow Solidity style guide
4. Document your code using NatSpec
5. Use TypeScript for tasks and tests
6. Keep dependencies updated
7. Use proper access control mechanisms

## Security

- Never commit private keys or sensitive data
- Always use `.env` for sensitive configuration
- Run security analysis tools before deployment
- Consider getting audits for production contracts

## Contributing

1. Fork the repository
2. Create your feature branch
3. Commit your changes
4. Push to the branch
5. Create a new Pull Request

## License

MIT

## Support

For support and questions, please open an issue in the repository.
