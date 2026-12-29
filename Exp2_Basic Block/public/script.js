/*
========================================================
BLOCKCHAIN BLOCK VALIDATION
========================================================
*/


let blockchain = [];


/*
========================================================
SHA-256 FUNCTION
Uses browser Web Crypto API
========================================================
*/

async function calculateHash(block) {

    const blockString =
        block.index +
        block.timestamp +
        block.data +
        block.sender +
        block.receiver +
        block.amount +
        block.nonce +
        block.previousHash;

    const encodedData =
        new TextEncoder().encode(blockString);

    const hashBuffer =
        await crypto.subtle.digest(
            "SHA-256",
            encodedData
        );

    const hashArray =
        Array.from(
            new Uint8Array(hashBuffer)
        );

    const hashHex =
        hashArray
            .map(byte =>
                byte
                    .toString(16)
                    .padStart(2, "0")
            )
            .join("");

    return hashHex;
}


/*
========================================================
CREATE GENESIS BLOCK
========================================================
*/

async function createGenesisBlock() {

    const genesisBlock = {

        index: 0,

        timestamp:
            new Date().toLocaleString(),

        data:
            "Genesis Block",

        sender:
            "System",

        receiver:
            "System",

        amount: 0,

        nonce: 0,

        previousHash:
            "0".repeat(64),

        hash: ""
    };


    genesisBlock.hash =
        await calculateHash(genesisBlock);


    blockchain.push(genesisBlock);


    updateForm();

    displayBlockchain();
}


/*
========================================================
CHECK WHETHER ALL REQUIRED BLOCK INFORMATION EXISTS
========================================================
*/

function validateRequiredFields(block) {

    const requiredFields = [

        "index",
        "timestamp",
        "data",
        "sender",
        "receiver",
        "amount",
        "nonce",
        "previousHash",
        "hash"
    ];


    for (const field of requiredFields) {

        if (
            block[field] === undefined ||
            block[field] === null ||
            block[field] === ""
        ) {

            return {
                valid: false,
                message:
                    `Missing required block information: ${field}`
            };
        }
    }


    if (
        typeof block.index !== "number" ||
        block.index < 0
    ) {

        return {
            valid: false,
            message:
                "Block index must be a valid non-negative number."
        };
    }


    if (
        block.data.trim() === ""
    ) {

        return {
            valid: false,
            message:
                "Block data is required."
        };
    }


    if (
        block.sender.trim() === ""
    ) {

        return {
            valid: false,
            message:
                "Sender information is required."
        };
    }


    if (
        block.receiver.trim() === ""
    ) {

        return {
            valid: false,
            message:
                "Receiver information is required."
        };
    }


    if (
        isNaN(block.amount) ||
        block.amount < 0
    ) {

        return {
            valid: false,
            message:
                "Amount must be a valid number."
        };
    }


    if (
        isNaN(block.nonce) ||
        block.nonce < 0
    ) {

        return {
            valid: false,
            message:
                "Nonce must be a valid non-negative number."
        };
    }


    if (
        block.previousHash.length !== 64
    ) {

        return {
            valid: false,
            message:
                "Previous hash must contain 64 hexadecimal characters."
        };
    }


    if (
        block.hash.length !== 64
    ) {

        return {
            valid: false,
            message:
                "Block hash must contain 64 hexadecimal characters."
        };
    }


    return {
        valid: true,
        message:
            "All required block information is present."
    };
}


/*
========================================================
ADD NEW BLOCK
========================================================
*/

async function addBlock() {

    const data =
        document
            .getElementById("blockData")
            .value
            .trim();

    const sender =
        document
            .getElementById("sender")
            .value
            .trim();

    const receiver =
        document
            .getElementById("receiver")
            .value
            .trim();

    const amountInput =
        document
            .getElementById("amount")
            .value;

    const nonceInput =
        document
            .getElementById("nonce")
            .value;


    /*
    ----------------------------------------
    Check mandatory input values
    ----------------------------------------
    */

    if (
        data === "" ||
        sender === "" ||
        receiver === "" ||
        amountInput === "" ||
        nonceInput === ""
    ) {

        showMessage(
            "All block information must be entered.",
            false
        );

        return;
    }


    const previousBlock =
        blockchain[
            blockchain.length - 1
        ];


    /*
    ----------------------------------------
    Create block
    ----------------------------------------
    */

    const newBlock = {

        index:
            previousBlock.index + 1,

        timestamp:
            new Date().toLocaleString(),

        data:
            data,

        sender:
            sender,

        receiver:
            receiver,

        amount:
            Number(amountInput),

        nonce:
            Number(nonceInput),

        previousHash:
            previousBlock.hash,

        hash:
            ""
    };


    /*
    ----------------------------------------
    Calculate block hash
    ----------------------------------------
    */

    newBlock.hash =
        await calculateHash(newBlock);


    /*
    ----------------------------------------
    Verify required block information
    ----------------------------------------
    */

    const fieldValidation =
        validateRequiredFields(newBlock);


    if (!fieldValidation.valid) {

        showMessage(
            fieldValidation.message,
            false
        );

        return;
    }


    /*
    ----------------------------------------
    Validate previous block reference
    ----------------------------------------
    */

    if (
        newBlock.previousHash !==
        previousBlock.hash
    ) {

        showMessage(
            "Block rejected: Previous hash does not match the previous block.",
            false
        );

        return;
    }


    /*
    ----------------------------------------
    Validate block index
    ----------------------------------------
    */

    if (
        newBlock.index !==
        previousBlock.index + 1
    ) {

        showMessage(
            "Block rejected: Invalid block index.",
            false
        );

        return;
    }


    /*
    ----------------------------------------
    Add valid block
    ----------------------------------------
    */

    blockchain.push(newBlock);


    showMessage(
        "Block added successfully. Previous hash reference is valid.",
        true
    );


    clearInputs();

    updateForm();

    displayBlockchain();
}


/*
========================================================
VALIDATE COMPLETE BLOCKCHAIN
========================================================
*/

async function validateBlockchain() {

    if (blockchain.length === 0) {

        showMessage(
            "Blockchain is empty.",
            false
        );

        return;
    }


    /*
    ----------------------------------------
    Validate Genesis Block
    ----------------------------------------
    */

    const genesisBlock =
        blockchain[0];


    const genesisFieldCheck =
        validateRequiredFields(
            genesisBlock
        );


    if (!genesisFieldCheck.valid) {

        showMessage(
            `Genesis Block Invalid: ${genesisFieldCheck.message}`,
            false
        );

        return;
    }


    const genesisHash =
        await calculateHash(
            genesisBlock
        );


    if (
        genesisHash !==
        genesisBlock.hash
    ) {

        showMessage(
            "Blockchain invalid: Genesis block has been modified.",
            false
        );

        return;
    }


    /*
    ----------------------------------------
    Validate remaining blocks
    ----------------------------------------
    */

    for (
        let i = 1;
        i < blockchain.length;
        i++
    ) {

        const currentBlock =
            blockchain[i];

        const previousBlock =
            blockchain[i - 1];


        /*
        Check all mandatory information
        */

        const fieldCheck =
            validateRequiredFields(
                currentBlock
            );


        if (!fieldCheck.valid) {

            showMessage(
                `Block ${i} invalid: ${fieldCheck.message}`,
                false
            );

            return;
        }


        /*
        Check block index
        */

        if (
            currentBlock.index !==
            previousBlock.index + 1
        ) {

            showMessage(
                `Block ${i} invalid: Incorrect block index.`,
                false
            );

            return;
        }


        /*
        Check previous hash reference
        */

        if (
            currentBlock.previousHash !==
            previousBlock.hash
        ) {

            showMessage(
                `Block ${i} invalid: Previous hash does not match Block ${i - 1}.`,
                false
            );

            return;
        }


        /*
        Recalculate current block hash
        */

        const recalculatedHash =
            await calculateHash(
                currentBlock
            );


        /*
        Compare recalculated hash
        */

        if (
            recalculatedHash !==
            currentBlock.hash
        ) {

            showMessage(
                `Block ${i} invalid: Block data has been modified.`,
                false
            );

            return;
        }
    }


    /*
    ----------------------------------------
    Entire blockchain valid
    ----------------------------------------
    */

    showMessage(
        "Blockchain is VALID. All blocks correctly reference their previous block hashes.",
        true
    );
}


/*
========================================================
DISPLAY BLOCKCHAIN
========================================================
*/

function displayBlockchain() {

    const blockchainDiv =
        document.getElementById(
            "blockchain"
        );


    blockchainDiv.innerHTML = "";


    blockchain.forEach(
        (block) => {

            const blockDiv =
                document.createElement(
                    "div"
                );


            blockDiv.className =
                "block";


            blockDiv.innerHTML = `

                <h3>
                    Block ${block.index}
                </h3>

                <p>
                    <strong>Index:</strong>
                    ${block.index}
                </p>

                <p>
                    <strong>Timestamp:</strong>
                    ${block.timestamp}
                </p>

                <p>
                    <strong>Block Data:</strong>
                    ${block.data}
                </p>

                <p>
                    <strong>Sender:</strong>
                    ${block.sender}
                </p>

                <p>
                    <strong>Receiver:</strong>
                    ${block.receiver}
                </p>

                <p>
                    <strong>Amount:</strong>
                    ${block.amount}
                </p>

                <p>
                    <strong>Nonce:</strong>
                    ${block.nonce}
                </p>

                <p>
                    <strong>
                        Previous Hash:
                    </strong>
                </p>

                <p class="hash">
                    ${block.previousHash}
                </p>

                <p>
                    <strong>
                        Current Block Hash:
                    </strong>
                </p>

                <p class="hash">
                    ${block.hash}
                </p>
            `;


            blockchainDiv.appendChild(
                blockDiv
            );
        }
    );
}


/*
========================================================
UPDATE FORM INFORMATION
========================================================
*/

function updateForm() {

    const previousBlock =
        blockchain[
            blockchain.length - 1
        ];


    document.getElementById(
        "blockIndex"
    ).value =
        previousBlock.index + 1;


    document.getElementById(
        "timestamp"
    ).value =
        new Date().toLocaleString();


    document.getElementById(
        "previousHash"
    ).value =
        previousBlock.hash;
}


/*
========================================================
CLEAR FORM
========================================================
*/

function clearInputs() {

    document.getElementById(
        "blockData"
    ).value = "";


    document.getElementById(
        "sender"
    ).value = "";


    document.getElementById(
        "receiver"
    ).value = "";


    document.getElementById(
        "amount"
    ).value = "";


    document.getElementById(
        "nonce"
    ).value = "0";
}


/*
========================================================
DISPLAY MESSAGE
========================================================
*/

function showMessage(
    message,
    success
) {

    const messageDiv =
        document.getElementById(
            "message"
        );


    messageDiv.innerText =
        message;


    if (success) {

        messageDiv.className =
            "success";

    } else {

        messageDiv.className =
            "error";
    }
}


/*
========================================================
START BLOCKCHAIN
========================================================
*/

createGenesisBlock();