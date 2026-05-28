import { Connection, Keypair, PublicKey, clusterApiUrl, Transaction } from "@solana/web3.js";
import { 
    getOrCreateAssociatedTokenAccount, 
    createTransferCheckedInstruction, 
    TOKEN_2022_PROGRAM_ID 
} from "@solana/spl-token";
import * as fs from "fs";

interface Recipient {
    address: string;
    amount: number;
}

async function main() {
    // 1. Setup Connection to Mainnet
    const connection = new Connection(clusterApiUrl("mainnet-beta"), "confirmed");

    // 2. Load Sender Keypair (id.json)
    const secretKeyStr = fs.readFileSync("id.json", "utf-8");
    const secretKey = JSON.parse(secretKeyStr);
    const senderKeypair = Keypair.fromSecretKey(Uint8Array.from(secretKey));
    
    console.log(`Sender Wallet Address: ${senderKeypair.publicKey.toBase58()}`);

    // 3. Define Token Configuration (use environment variables)
    const mintAddress = new PublicKey(process.env.TOKEN_MINT_ADDRESS || "");
    const decimals = 9;

    if (!process.env.TOKEN_MINT_ADDRESS) {
        console.error("❌ Error: TOKEN_MINT_ADDRESS must be set in .env");
        process.exit(1);
    } 

    // 4. Load Distribution List
    if (!fs.existsSync("recipients.json")) {
        console.error("❌ Error: recipients.json file not found! Create it first.");
        return;
    }
    const recipients: Recipient[] = JSON.parse(fs.readFileSync("recipients.json", "utf-8"));
    console.log(`Loaded ${recipients.length} recipients from distribution list.\n`);

    // 5. Get or Create Sender's Token Account
    console.log("Fetching sender token vault account...");
    const senderTokenAccount = await getOrCreateAssociatedTokenAccount(
        connection,
        senderKeypair,          // Transaction payer
        mintAddress,            // Token Mint
        senderKeypair.publicKey,// Vault Owner
        false,                  // Allow owner off-curve
        "confirmed",
        undefined,
        TOKEN_2022_PROGRAM_ID   // Explicitly target Token-2022
    );
    console.log(`Sender Vault ATA: ${senderTokenAccount.address.toBase58()}\n`);

    // 6. Loop and Distribute
    for (const recipient of recipients) {
        try {
            console.log(`--------------------------------------------------`);
            console.log(`Processing: ${recipient.address}`);
            const recipientPublicKey = new PublicKey(recipient.address);

            // Calculate exact amount matching token decimals (amount * 10^9)
            const rawAmount = recipient.amount * Math.pow(10, decimals);

            // Get or create the Associated Token Account for the recipient
            console.log("Resolving recipient token account...");
            const recipientTokenAccount = await getOrCreateAssociatedTokenAccount(
                connection,
                senderKeypair,         // Pays rent if account needs to be created
                mintAddress,
                recipientPublicKey,
                false,
                "confirmed",
                undefined,
                TOKEN_2022_PROGRAM_ID  // Explicitly target Token-2022
            );
            console.log(`Recipient ATA: ${recipientTokenAccount.address.toBase58()}`);

            // Build Transfer Checked Instruction (Required / Best Practice for Token-2022)
            const transferInstruction = createTransferCheckedInstruction(
                senderTokenAccount.address,    // Source
                mintAddress,                   // Mint
                recipientTokenAccount.address, // Destination
                senderKeypair.publicKey,       // Authority
                rawAmount,                     // Raw Amount
                decimals,                      // Decimals
                [],                            // Signers
                TOKEN_2022_PROGRAM_ID          // Program ID
            );

            // Create and send transaction
            const { blockhash, lastValidBlockHeight } = await connection.getLatestBlockhash();
            const transaction = new Transaction().add(transferInstruction);
            transaction.feePayer = senderKeypair.publicKey;
            transaction.recentBlockhash = blockhash;

            console.log("Sending tokens...");
            const signature = await connection.sendTransaction(transaction, [senderKeypair]);
            await connection.confirmTransaction({ signature, blockhash, lastValidBlockHeight });

            console.log(`✅ Success! Transferred ${recipient.amount} TBT.`);
            console.log(`🔗 https://solscan.io/tx/${signature}\n`);

        } catch (error) {
            console.error(`❌ Failed to transfer to ${recipient.address}:`, error);
        }
    }

    console.log("==================================================");
    console.log("🎉 Batch distribution complete!");
}

main().catch(console.error);