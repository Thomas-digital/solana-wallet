import { createUmi } from "@metaplex-foundation/umi-bundle-defaults";
import {
    updateV1,
    mplTokenMetadata,
    collectionToggle,
    usesToggle,
    fetchMetadataFromSeeds,
} from "@metaplex-foundation/mpl-token-metadata";
import { fromWeb3JsKeypair, fromWeb3JsPublicKey } from "@metaplex-foundation/umi-web3js-adapters";
import { createSignerFromKeypair } from "@metaplex-foundation/umi";
import { Keypair, PublicKey, clusterApiUrl } from "@solana/web3.js";
import * as fs from "fs";

async function main() {
    const umi = createUmi(clusterApiUrl("mainnet-beta")).use(mplTokenMetadata());

    const secretKeyStr = fs.readFileSync("id.json", "utf-8");
    const secretKey = JSON.parse(secretKeyStr);
    const web3JsKeypair = Keypair.fromSecretKey(Uint8Array.from(secretKey));

    const umiKeypair = fromWeb3JsKeypair(web3JsKeypair);
    const umiSigner = createSignerFromKeypair(umi, umiKeypair);

    umi.identity = umiSigner;
    umi.payer = umiSigner;

    console.log(`Authority Wallet: ${web3JsKeypair.publicKey.toBase58()}`);

    const mintAddressEnv = process.env.TOKEN_MINT_ADDRESS || "";
    if (!mintAddressEnv) {
        console.error("❌ Error: TOKEN_MINT_ADDRESS must be set in .env");
        process.exit(1);
    }
    
    const mintPublicKey = fromWeb3JsPublicKey(
        new PublicKey(mintAddressEnv)
    );

    // Fetch existing on-chain metadata
    console.log("Fetching existing on-chain metadata...");
    const existingMetadata = await fetchMetadataFromSeeds(umi, { mint: mintPublicKey });

    console.log("Existing creators:", existingMetadata.creators); // ✅ no .data
    console.log("Updating metadata URI on Mainnet...");

    const transaction = updateV1(umi, {
        mint: mintPublicKey,
        authority: umiSigner,
        collection: collectionToggle("None"),
        uses: usesToggle("None"),
        data: {
            name: process.env.TOKEN_NAME || "Your Token Name",
            symbol: process.env.TOKEN_SYMBOL || "YTN",
            uri: process.env.TOKEN_METADATA_URI || "",
            sellerFeeBasisPoints: 0,
            creators: existingMetadata.creators, // ✅ no .data
        },
    });

    console.log("Broadcasting metadata update transaction...");
    await transaction.sendAndConfirm(umi);

    console.log("==========================================");
    console.log("✅ Success! Metadata URI updated.");
    console.log(`🔍 Track: https://solscan.io/token/Gp1xxrbrpZsoVTSvfF1VaPh9ha95XgCdap1s1WGNNhyB`);
}

main().catch(console.error);