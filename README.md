# Solana Wallet Token Manager

A TypeScript project for managing Solana Token-2022 operations including minting, metadata management, and token transfers.

## Features

- **Token Minting**: Create and mint tokens using Solana Token-2022 program
- **Metadata Management**: Handle token metadata with Metaplex standard
- **Token Transfers**: Manage token distribution to recipients
- **Wallet Integration**: Connect to Solana wallets and manage accounts

## Prerequisites

- Node.js 16+
- npm or yarn
- Solana CLI (optional, for wallet management)
- A Solana wallet with SOL for transaction fees

## Installation

```bash
npm install
```

## Configuration

1. Create a `.env` file based on `.env.example`:

```bash
cp .env.example .env
```

2. Update `.env` with your Solana wallet and network configuration

3. **IMPORTANT**: Add your private key `id.json` (do not commit this file):
   - Export your Solana keypair as a JSON array of bytes
   - The file should contain your secret key array

## Usage

### Mint Tokens

```bash
npm run mint
```

### Create Token Metadata

```bash
npm run metadata
```

### Transfer Tokens

```bash
npm run transfer
```

## Project Structure

- `mint.ts` - Token minting operations
- `metadata.ts` - Token metadata management (v1)
- `metadata_v2.ts` - Token metadata management (v2)
- `transfer.ts` - Token transfer operations
- `recipients.json` - List of recipient addresses and amounts
- `tsconfig.json` - TypeScript configuration

## Security

⚠️ **IMPORTANT**: Never commit the following files to version control:

- `id.json` (contains private keys)
- `.env` (contains sensitive configuration)
- Any files containing private keys or secrets

These files are listed in `.gitignore` for your protection.

## Dependencies

- `@solana/web3.js` - Solana Web3 library
- `@solana/spl-token` - SPL Token program
- `@metaplex-foundation/*` - Metaplex token metadata libraries
- `firebase` - Firebase integration

## Development

The project uses ES Modules (`"type": "module"` in package.json).

## License

ISC

## Support

For Solana documentation, visit: https://docs.solana.com
For SPL Token documentation, visit: https://spl.solana.com
