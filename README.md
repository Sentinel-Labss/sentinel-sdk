# @sentinel-labs/sdk

![npm](https://img.shields.io/npm/v/@sentinel-labs/sdk)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)
![License](https://img.shields.io/badge/license-MIT-green)

TypeScript SDK for **Sentinel Labs** — on-chain smart contract security & bug bounty on Stellar Soroban.

## Install

```bash
npm install @sentinel-labs/sdk
```

## Quick Start

```typescript
import { SentinelClient, connectWallet } from "@sentinel-labs/sdk";

const publicKey = await connectWallet();

const client = new SentinelClient({
  rpcUrl: "https://soroban-testnet.stellar.org",
  networkPassphrase: "Test SDF Network ; September 2015",
  contractId: "YOUR_CONTRACT_ID",
});

// Register a contract for monitoring
await client.registerContract({
  owner: publicKey,
  contractId: "CABC...TARGET",
  name: "My DeFi Protocol",
});

// Log a security incident
const { incidentId } = await client.logIncident({
  reporter: publicKey,
  contractId: "CABC...TARGET",
  description: "Unusual transfer volume detected",
  severity: "High",
});

// Submit a bug bounty
const { bountyId } = await client.submitBounty({
  whitehat: publicKey,
  contractId: "CABC...TARGET",
  description: "Integer overflow in swap function",
  severity: "Critical",
  token: "USDC_CONTRACT_ADDRESS",
});
```

## API Reference

| Method | Description |
|--------|-------------|
| `registerContract(params)` | Register a contract for monitoring |
| `logIncident(params)` | Log an immutable security incident |
| `submitBounty(params)` | Submit a bug bounty finding |
| `acceptAndPayBounty(params)` | Accept bounty and pay USDC to whitehat |
| `rejectBounty(caller, bountyId)` | Reject a pending bounty |
| `getContract(contractId)` | Fetch a monitored contract |
| `getIncident(id)` | Fetch an incident by ID |
| `getBounty(id)` | Fetch a bounty by ID |

## Run Tests

```bash
npm test
```

## Contributing via Drips Wave

This project participates in the [Drips Wave Program](https://drips.network/wave). See [CONTRIBUTING.md](./CONTRIBUTING.md). **Do not start coding until assigned.**
