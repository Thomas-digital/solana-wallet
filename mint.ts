import { Connection, Keypair, PublicKey } from "@solana/web3.js";
import { mintTo, TOKEN_2022_PROGRAM_ID } from "@solana/spl-token";
import * as fs from "fs";

async function main() {
    // 1. Connect to Devnet
    const connection = new Connection("https://api.devnet.solana.com", "confirmed");

    // 2. Load your Authority Keypair (id.json)
    const secretKeyStr = fs.readFileSync("id.json", "utf-8");
    const secretKey = JSON.parse(secretKeyStr);
    const authorityKeypair = Keypair.fromSecretKey(Uint8Array.from(secretKey));

    // 3. Define Token Assets (use environment variables)
    const mintAddress = new PublicKey(process.env.TOKEN_MINT_ADDRESS || "");
    const destinationVault = new PublicKey(process.env.TOKEN_VAULT_ADDRESS || "");

    if (!process.env.TOKEN_MINT_ADDRESS || !process.env.TOKEN_VAULT_ADDRESS) {
        console.error("❌ Error: TOKEN_MINT_ADDRESS and TOKEN_VAULT_ADDRESS must be set in .env");
        process.exit(1);
    }

    // 20,000,000 tokens * 10^9 for decimals
    const amountToMint = 20000000 * Math.pow(10, 9); 

    console.log("Minting 20,000,000 TBT tokens...");

    const signature = await mintTo(
        connection,
        authorityKeypair,       // Transaction payer
        mintAddress,            // Mint account
        destinationVault,       // Destination account
        authorityKeypair,       // Mint authority
        amountToMint,
        [],
        undefined,
        TOKEN_2022_PROGRAM_ID
    );

    console.log(`✅ Success! Minted 20,000,000 TBT.`);
    console.log(`🔗 Tx: https://solscan.io/tx/${signature}?cluster=devnet`);
}

main().catch(console.error);