import { createUmi } from "@metaplex-foundation/umi-bundle-defaults";
import { createMetadataAccountV3, mplTokenMetadata } from "@metaplex-foundation/mpl-token-metadata";
import { fromWeb3JsKeypair, fromWeb3JsPublicKey } from "@metaplex-foundation/umi-web3js-adapters";
import { createSignerFromKeypair } from "@metaplex-foundation/umi";
import { Keypair, PublicKey, clusterApiUrl } from "@solana/web3.js";
import * as fs from "fs";

async function main() {
    // 1. Initialize Umi framework pointing to Mainnet
    const umi = createUmi(clusterApiUrl("mainnet-beta")).use(mplTokenMetadata());

    // 2. Load your CLI id.json wallet
    const secretKeyStr = fs.readFileSync("id.json", "utf-8");
    const secretKey = JSON.parse(secretKeyStr);
    const web3JsKeypair = Keypair.fromSecretKey(Uint8Array.from(secretKey));
    
    // Convert to Umi Keypair and explicitly generate a valid Signer
    const umiKeypair = fromWeb3JsKeypair(web3JsKeypair);
    const umiSigner = createSignerFromKeypair(umi, umiKeypair);
    
    // Set global identity and payer context
    umi.identity = umiSigner;
    umi.payer = umiSigner;

    console.log(`Payer/Authority Wallet: ${web3JsKeypair.publicKey.toBase58()}`);

    // 3. Define the Mint Address (use environment variables)
    const mintAddress = new PublicKey(process.env.TOKEN_MINT_ADDRESS || "");

    if (!process.env.TOKEN_MINT_ADDRESS) {
        console.error("❌ Error: TOKEN_MINT_ADDRESS must be set in .env");
        process.exit(1);
    }
    
    console.log("Registering global metadata layout on Mainnet...");

    // 4. Build Metaplex V3 Instruction with all required parameters
    const transaction = createMetadataAccountV3(umi, {
        mint: fromWeb3JsPublicKey(mintAddress),
        mintAuthority: umiSigner,
        updateAuthority: umiSigner.publicKey,
        isMutable: true,
        collectionDetails: null, // Resolves the missing property error
        data: {
            name: process.env.TOKEN_NAME || "Your Token Name",
            symbol: process.env.TOKEN_SYMBOL || "YTN",
            uri: process.env.TOKEN_METADATA_URI || "", 
            sellerFeeBasisPoints: 0,
            creators: null,
            collection: null,
            uses: null,
        },
    });

    // 5. Send and Confirm on Mainnet
    const result = await transaction.sendAndConfirm(umi);
    
    console.log("✅ Success! Metadata linked permanently to your token asset.");
    console.log(`Explore it live here: https://solscan.io/token/${mintAddress.toBase58()}`);
}

main().catch(console.error);