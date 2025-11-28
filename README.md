# WCT Demo Token - ERC-20 Smart Contract

An ERC-20 token implementation with role-based access control and pausable functionality, built using OpenZeppelin contracts and deployed on Sepolia testnet.

## Overview

WCT Demo Token (WCTDemo) is a standard ERC-20 token with the following features:

- Full ERC-20 compliance using OpenZeppelin's battle-tested implementation
- Role-based access control with MINTER_ROLE and PAUSER_ROLE
- Pausable functionality to halt all token transfers in emergency situations
- Comprehensive unit test coverage

## Features

### Token Details

- **Name**: WCT Demo Token
- **Symbol**: WCTDemo
- **Decimals**: 18 (standard ERC-20)
- **Initial Supply**: 0 (tokens must be minted)

### Access Control Roles

1. **DEFAULT_ADMIN_ROLE**: Can grant and revoke other roles
2. **MINTER_ROLE**: Can mint new tokens to any address
3. **PAUSER_ROLE**: Can pause and unpause all token transfers

### Core Functionality

- **Minting**: Authorized minters can create new tokens
- **Pausable**: Emergency pause mechanism to halt all transfers
- **Standard ERC-20**: Transfer, approve, transferFrom, balanceOf, etc.

## Prerequisites

- Node.js (v16.x or later)
- npm or yarn
- Git
- MetaMask or another Web3 wallet with Sepolia ETH

## Setup Instructions

### 1. Clone the Repository

```bash
git clone git@github.com:balajipachai/wct-token.git
cd wct-token
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

```bash
cp .env.example .env
```

Update the `.env` file with your configuration:

```env
# Your private key (with or without 0x prefix)
ACCOUNT_PRIVATE_KEY="your-private-key-here"

# Sepolia RPC URL (get from Alchemy, Infura, or use public RPC)
SEPOLIA_RPC_URL="https://eth-sepolia.g.alchemy.com/v2/YOUR-API-KEY"

# Etherscan API Key for contract verification
ETHERSCAN_API_KEY="your-etherscan-api-key"
```

**Security Note**: Never commit your `.env` file or expose your private keys!

### 4. Compile the Contract

```bash
npm run compile
```

## Running Tests

The project includes comprehensive unit tests covering all functionality:

```bash
npm test
```

### Test Coverage

Run tests with coverage report:

```bash
npm run coverage
```

### Test Categories

The test suite covers:

- **Deployment**: Initial state, role assignments, token details
- **Minting**: Authorized minting, unauthorized attempts, pause restrictions
- **Pausable**: Pause/unpause functionality, access control
- **Transfers**: Standard transfers, pause restrictions
- **Access Control**: Role granting/revoking, permission checks
- **ERC-20 Compliance**: Standard token operations, events

## Deployment

### Deploy to Sepolia Testnet

1. Ensure you have Sepolia ETH in your deployment account

   - Get testnet ETH from [Sepolia Faucet](https://sepoliafaucet.com/)

2. Deploy using Hardhat Ignition:

```bash
npx hardhat ignition deploy ./ignition/modules/WCT.ts --network sepolia --parameters ignition/parameters.json
```

Or create a parameters file (`ignition/parameters.json`):

```json
{
  "WCTModule": {
    "defaultAdmin": "0xYourAdminAddress",
    "pauser": "0xYourPauserAddress",
    "minter": "0xYourMinterAddress"
  }
}
```

**Note**: You can use the same address for all three roles during initial deployment.

### Verify the Contract on Etherscan

After deployment, verify the contract using Etherscan V2 API:

```bash
npx hardhat verify --network sepolia <CONTRACT_ADDRESS> "<ADMIN_ADDRESS>" "<PAUSER_ADDRESS>" "<MINTER_ADDRESS>"
```

Replace `<CONTRACT_ADDRESS>`, `<ADMIN_ADDRESS>`, `<PAUSER_ADDRESS>`, and `<MINTER_ADDRESS>` with actual addresses from your deployment.

**Example:**
```bash
npx hardhat verify --network sepolia 0x1234567890123456789012345678901234567890 "0xAdmin..." "0xPauser..." "0xMinter..."
```

## Design Decisions

### Architecture Choices

1. **OpenZeppelin Contracts**

   - Used OpenZeppelin's audited and battle-tested implementations
   - Ensures security and standard compliance
   - Reduces development risk and audit costs

2. **Role-Based Access Control**

   - Implemented using OpenZeppelin's AccessControl contract
   - Provides flexible permission management
   - Separates concerns: admin, minting, and pausing roles
   - Allows for future role expansion if needed

3. **Pausable Pattern**

   - Integrated ERC20Pausable for emergency stop mechanism
   - Protects against exploits or bugs discovered post-deployment
   - Only affects transfers, not role management (admin can still grant/revoke roles when paused)

4. **No Initial Supply**

   - Token starts with zero supply
   - Supply is controlled through minting with MINTER_ROLE
   - Provides flexibility for controlled token distribution

5. **Non-Upgradeable Contract**
   - Contract does not implement upgradeability patterns (UUPS or Transparent Proxy)
   - Code is immutable once deployed - no functions can be added or modified post-deployment
   - Simplifies the contract and reduces attack surface
   - Any future enhancements would require deploying a new contract version

### Implementation Details

1. **Multiple Override Pattern**

   - The `_update` function properly overrides both ERC20 and ERC20Pausable
   - Ensures pausable functionality works correctly with token transfers

2. **Constructor Design**

   - Takes three separate addresses for different roles
   - Allows for proper separation of duties from deployment
   - Supports using same address for multiple roles if needed

3. **Security Considerations**
   - No external calls to untrusted contracts
   - All state-changing functions protected by access control
   - Follows checks-effects-interactions pattern
   - Uses latest Solidity version (0.8.27) with built-in overflow protection

## Assumptions

1. **Role Assignment**

   - Assumes deployer will provide valid addresses for all three roles
   - Roles can be the same address or different addresses based on use case

2. **No Burning Mechanism**

   - Token includes minting but not burning functionality
   - Contract is non-upgradeable, so burning cannot be added post-deployment
   - A new contract would need to be deployed if burning functionality is required

3. **No Maximum Supply**

   - No cap on total supply
   - Minters have unlimited minting capability (controlled by role)

4. **Standard Decimals**

   - Uses 18 decimals (standard for most ERC-20 tokens)
   - Compatible with most wallets and exchanges

5. **Network Deployment**
   - Designed for Ethereum and EVM-compatible networks
   - Gas optimizations follow standard patterns

## Contract Structure

```solidity
contracts/
└── WCT.sol                 # Main WCTDemoToken contract

Contract Inheritance:
WCTDemoToken
├── ERC20                   # Standard token functionality
├── ERC20Pausable          # Pause mechanism
└── AccessControl          # Role-based permissions
```

## Project Structure

```
.
├── contracts/
│   └── WCT.sol            # WCTDemoToken contract
├── test/
│   └── WCT.test.ts        # Comprehensive unit tests
├── ignition/
│   └── modules/
│       └── WCT.ts         # Deployment module
├── hardhat.config.ts      # Hardhat configuration
├── package.json           # Dependencies
├── .env.example          # Environment template
└── README.md             # This file
```

## Interacting with the Contract

### Using Etherscan

Once verified, you can interact with the contract directly on Etherscan:

1. Go to `https://sepolia.etherscan.io/address/YOUR_CONTRACT_ADDRESS`
2. Navigate to "Contract" → "Write Contract"
3. Connect your wallet
4. Execute functions based on your role permissions

## Dependencies

### Core Dependencies

- **@openzeppelin/contracts**: ^5.4.0 - Standard contract implementations
- **hardhat**: ^2.22.15 - Development environment
- **@nomicfoundation/hardhat-toolbox**: ^5.0.0 - Essential Hardhat plugins
- **dotenv**: ^16.4.5 - Environment variable management

## Development Commands

```bash
# Lint contracts
npm run lint-contracts

# Compile contracts
npm run compile

# Run tests
npm run test

# Generate coverage report
npm run coverage

# Run local Hardhat node
npx hardhat node
```

## Security Considerations

1. **Access Control**: All privileged functions are protected by role checks
2. **Pausability**: Emergency stop mechanism for critical situations
3. **Standard Compliance**: Uses OpenZeppelin's audited implementations
4. **No Reentrancy**: No external calls that could lead to reentrancy attacks
5. **Integer Overflow**: Solidity 0.8.x has built-in overflow protection

## Future Enhancements

Since the contract is non-upgradeable, the following enhancements would require deploying a new version of the contract:

- Add burning mechanism with BURNER_ROLE
- Implement maximum supply cap
- Add vesting schedules for controlled token distribution
- Implement snapshot functionality for governance
- Add permit functionality (ERC-2612) for gasless approvals
- Implement upgradeability pattern (UUPS or Transparent Proxy) for future modifications

## License

MIT

## Resources

- [OpenZeppelin Contracts](https://docs.openzeppelin.com/contracts/)
- [Hardhat Documentation](https://hardhat.org/docs)
- [ERC-20 Standard](https://eips.ethereum.org/EIPS/eip-20)
- [Sepolia Testnet](https://sepolia.dev/)
- [Sepolia Faucet](https://sepoliafaucet.com/)

## Support

For questions or issues, please open an issue in the GitHub repository.
