// In textbook order. IDs identify the interactive demonstrations, independent of chapter order.
export const levels = [
  {
    name: 'Ledger Island',
    ids: [20, 21],
    book: '3–4',
    summary: 'The bank decides which updates count. Independent computers need a way to agree.',
    detail:
      'The bank records both changes together. If it crashes halfway, neither balance should change. Computers without a central administrator can see different message orders. Bitcoin combines hashes, signatures, unspent outputs and proof of work to agree on a history.',
    bridge: [
      'Alice has $70. Can she spend the same $70 twice?',
      'Yes',
      'No',
      1,
      'The second payment would use money Alice already spent.',
    ],
  },
  {
    name: 'Hash Harbor',
    ids: [8, 9],
    book: '5–6',
    summary: 'Hashes help us spot edits. We still need to know who approved a message.',
    detail:
      'SHA-256 is deterministic. Different messages can in principle collide, but finding such a pair should be infeasible. A hash cannot prove who wrote a message. Bitcoin uses two SHA-256 passes for block headers and legacy transaction IDs. SegWit separates the witness from the transaction ID serialization.',
    bridge: [
      'What if you hash the same message again?',
      'A new hash',
      'The same hash',
      1,
      'SHA-256 always maps the same bytes to the same digest.',
    ],
  },
  {
    name: 'Signature Vault',
    ids: [4, 5],
    book: '7–8',
    summary: 'A signature proves authorization. It can’t tell us what Alice has left.',
    detail:
      'The signature covers a digest defined by a signature-hash mode. Taproot key spends use Schnorr signatures on secp256k1. Other common scripts use ECDSA. This demo signs a simplified message with a temporary Schnorr key. Real wallets use protocol-specific serialization and sighash rules.',
    bridge: [
      'Which key can Alice safely share?',
      'Private key',
      'Public key',
      1,
      'Keep the signing key private. Anyone may see the verification key.',
    ],
  },
  {
    name: 'Wallet Gardens',
    ids: [0, 2],
    book: '9–12',
    summary: 'An unspent output funds a payment. Change is a new output back to Alice.',
    detail:
      'A satoshi (sat) is one hundred-millionth of a bitcoin. A wallet scans for outputs whose spending conditions it can satisfy. A full node derives the unspent set by applying valid transactions in order. The history remains even after an output is spent. An input names a previous transaction ID and an output index. Together they identify an outpoint. Each output records an integer number of sats and a locking script. Fees are implicit. A transaction may combine several inputs, and usually sends change to a fresh address.',
    bridge: [
      'Who receives the 3,800 sats of change?',
      'Alice',
      'Bob',
      0,
      'Bob receives the payment. Alice keeps the change.',
    ],
  },
  {
    name: 'Double Spend Pass',
    ids: [3, 7],
    book: '12–13',
    summary: 'Two valid signatures can conflict. Miners propose an order by grouping payments into blocks.',
    detail:
      'A fee is the input total minus the output total. Fees encourage miners to include transactions. A higher fee can make a competing transaction more attractive, but no fee allows the same output to be spent twice.',
    bridge: [
      'Two payments spend the same output. How many can a valid block include?',
      'At most one',
      'Both',
      0,
      'Using the same output twice is a double spend.',
    ],
  },
  {
    name: 'Mining Core',
    ids: [12, 13],
    book: '14–16',
    summary: 'Proof of work is costly to find and easy to check. Several miners might still win at once.',
    detail:
      'The 80-byte header contains version, previous block hash, Merkle root, time, compact target and nonce. Each trial independently succeeds with probability (target + 1) / 2²⁵⁶. Miners also vary coinbase data to change the root when nonce space runs out. Mainnet retargets every 2,016 blocks toward ten minutes per block on average.',
    bridge: [
      'In this toy example the target is 50. Which wins?',
      'Hash = 51',
      'Hash = 50',
      1,
      'A proof must be at or below the target. Equality counts.',
    ],
  },
  {
    name: 'Fork Ridge',
    ids: [16, 17],
    book: '17–19',
    summary: 'Bob’s payment is on the active branch.',
    detail:
      'Approximate work per block is 2²⁵⁶ divided by target + 1, rounded down. Nodes sum work along valid branches. Ties can persist until one side pulls ahead. A reorganization disconnects old blocks and applies the preferred branch. Disconnected payments can return to mempools if still acceptable.',
    bridge: [
      'Which branch should a node reject before comparing work?',
      'Fewer blocks',
      'Invalid spend',
      1,
      'Block count alone cannot decide. Invalid spends always disqualify a branch.',
    ],
  },
  {
    name: 'Reward Heights',
    ids: [14, 15],
    book: '20',
    summary: 'Full nodes check every rule before counting work.',
    detail:
      'The coinbase transaction may claim the subsidy plus transaction fees. Subsidy starts at 50 BTC and halves every 210,000 blocks, rounded down to whole sats. Total possible issuance is just under 21 million BTC. Coinbase outputs have a 100-block maturity rule. Miners cannot override these checks with more work.',
    bridge: [
      'Which part of the reward creates new bitcoin?',
      'Subsidy',
      'Fees',
      0,
      'Fees transfer existing sats. Only the subsidy creates new ones.',
    ],
  },
  {
    name: 'Merkle Canopy',
    ids: [10, 11],
    book: '21–22',
    summary: 'A short path connects Bob’s payment to the block header.',
    detail:
      'A Merkle tree pairs ordered transaction IDs. Each parent double-hashes its two child digests. Bitcoin duplicates the last hash at an odd level until only the root remains. A 4,096-leaf balanced tree needs 12 sibling hashes for one path. A separate coinbase commitment covers witness data.',
    bridge: [
      'Which goes in the block header?',
      'Merkle root',
      'All payments',
      0,
      'One 32-byte digest commits to the ordered transaction IDs.',
    ],
  },
  {
    name: 'Relay Junction',
    ids: [6, 18],
    book: '23–24',
    summary: 'Relaying a payment is different from confirming it. Confirmation begins in a block.',
    detail:
      'Mempools belong to individual nodes. Each uses its own admission, replacement and eviction policy. A payment can be valid in a block even if a node declined to relay it. An unconfirmed payment may never confirm. Reusing addresses can also link activity in the public ledger.',
    bridge: [
      'A payment is only in mempools. How many confirmations?',
      'Zero',
      'Three',
      0,
      'Only inclusion in the active chain gives a confirmation.',
    ],
  },
  {
    name: 'Script Sanctuary',
    ids: [22, 23],
    book: '25–26',
    summary: 'Each output sets its own conditions for spending.',
    detail:
      'A witness supplies data to satisfy the spending conditions. A Taproot output commits to an internal key and optionally a tree of scripts. A key-path spend uses a Schnorr signature for the tweaked output key.',
    bridge: [
      'A two-of-three rule needs how many different signers?',
      'One',
      'Two',
      1,
      'Two distinct authorized keys must sign.',
    ],
  },
  {
    name: 'Lightning Lagoon',
    ids: [24, 25],
    book: '27',
    summary: 'A payment channel lets two people update a balance between on-chain transactions.',
    detail:
      'A channel opens with an on-chain funding output. Signed commitment transactions allow either party to close. Timelocks and revocation mechanisms discourage publishing stale states. Routed payments use conditional transfers across multiple channels.',
    bridge: [
      'Which action needs an on-chain transaction?',
      'Opening a channel',
      'A normal channel update',
      0,
      'The channel’s funding output must exist on the blockchain.',
    ],
  },
  {
    name: 'Security Summit',
    ids: [26, 19],
    book: '28–29',
    summary: 'Bob controls a new output. His next payment starts the cycle again.',
    detail:
      'A known deficit of z equal-work blocks gives catch-up probability (q / (1 − q))ᶻ in a simple independent model with minority hash share q. This is not the probability after observing z confirmations. Hidden work, propagation and tie behavior matter. Lightning moves repeated payments to signed channel updates and relies on on-chain enforcement.',
    bridge: [
      'Four confirmations make reversal…',
      'Less likely',
      'Impossible',
      0,
      'More work raises the cost. Under minority competition, risk falls but remains.',
    ],
  },
]
export const missions = [
  [
    'Which payment can Alice spend?',
    'One bitcoin is 100 million units called satoshis, or sats. Each payment creates a new piece of value called an output. Choose one Alice owns and hasn’t spent.',
    ['12,000 sats · Alice · already spent', '10,000 sats · Alice · unspent', '8,000 sats · Carol · unspent'],
    1,
    [
      'Alice used that output already. The old record stays visible forever.',
      '',
      'Carol controls that output. Alice cannot authorize its use.',
    ],
    'You found a UTXO, short for unspent transaction output. Alice can spend this piece once.',
  ],
  [
    'Pack the wallet',
    'The record lives on many computers. Alice needs a way to authorize a payment without asking a bank. What should stay secret inside her wallet?',
    ['A copy of the blockchain', 'Bob’s receiving address', 'Alice’s private key'],
    2,
    [
      'The blockchain is public. Copying it gives you no spending rights.',
      'Bob can share his address to get paid. It gives no one his spending key.',
      '',
    ],
    'The wallet manages keys. The balance it shows adds up outputs Alice can spend.',
  ],
  [
    'Pay Bob 6,000 sats',
    'Alice spends her whole 10,000-sat output. Start by setting aside Bob’s share.',
    'split',
    'The old output will be consumed. The new ones can be spent separately. The fee is the difference between input and outputs.',
  ],
  [
    'Price the space',
    'Transactions take up limited room. A fee rate measures sats paid per virtual byte (vB). Our payment uses 100 vB. Its fee is 200 sats. Which rate does that buy?',
    ['2 sats/vB', '20 sats/vB', '200 sats/vB'],
    0,
    ['', 'Divide the 200-sat fee by 100 vB.', 'That is the total fee. Divide by the space used.'],
    '200 ÷ 100 = 2 sats/vB. Miners often favor higher rates. The payment amount alone says little about the fee.',
  ],
  [
    'Sign a message',
    'Alice wants to send 6,000 sats, tiny units of bitcoin. Her private key signs the message. Anyone can check that signature with her public key.',
    'sign',
    'The public key verifies Alice’s signature. Only her private key can make it. This is a real Schnorr signature on a practice message.',
  ],
  [
    'Spot the switch',
    'Eve tries to replace Bob’s name on the signed message. Test whether the signature still works.',
    'edit',
    'Changing Bob to Eve invalidated the signature. The original message passes. Next we need to know what Alice can actually spend.',
  ],
  [
    'Send a message',
    'A node keeps pending transactions in a waiting room called a mempool. Relay Alice’s 2 sats/vB payment to each node.',
    'relay',
    'Node 3 wants a higher fee rate. Each node sets its own relay policy. Our payment still needs a block for its first confirmation.',
  ],
  [
    'One payment or two?',
    'Alice signs two payments that spend the same output. One goes to Bob, one to Carol. What can a valid history contain?',
    [
      'Both, because both signatures pass',
      'At most one of the payments',
      'Whichever reached my computer first',
    ],
    1,
    [
      'That would spend the same input twice.',
      '',
      'Your first arrival may be someone else’s second. There is no universal network clock.',
    ],
    'Only one spend can survive in a valid history. We still need a way to agree on the order.',
  ],
  [
    'Make a fingerprint',
    'SHA-256 turns any message into a fixed-size fingerprint called a hash. Change the last digit below and watch the hash.',
    'hash',
    'A tiny edit changes many bits unpredictably. Restoring the message restores every bit of its hash.',
  ],
  [
    'Count the bits',
    'We usually show the hash as hexadecimal digits, 0 through 9 and a through f. Each digit encodes four bits. How many digits represent SHA-256’s 256 bits?',
    ['32 digits', '256 digits', '64 digits'],
    2,
    [
      'There are 32 bytes. Each byte needs two hexadecimal digits.',
      'A hex digit holds four bits, so divide by four.',
      '',
    ],
    'A hash of a sentence and a hash of a whole book each take 64 hex digits. A hash alone cannot tell you who signed a payment.',
  ],
  [
    'Find Bob’s neighbor',
    'The leaves A, B, C and D stand for transaction IDs. Hashing neighboring pairs builds a tree. Bob’s payment is B. Which leaf pairs with B?',
    'tree',
    'You combined B with A, then AB with CD. Two sibling hashes connected B to the root. Bitcoin hashes each pair twice with SHA-256.',
  ],
  [
    'Check the proof',
    'Your root matches the summary in the block header. What did the path prove?',
    [
      'B is included under that root',
      'Every signature in the block passes',
      'That block must be the active tip',
    ],
    0,
    [
      '',
      'A Merkle path does not execute the spending rules.',
      'Another branch may have more work. You checked one commitment.',
    ],
    'A proof shows inclusion relative to a root. A full node still checks every payment and the block itself.',
  ],
  [
    'Find a winning hash',
    'Miners bundle payments into a block. Its summary, the header, links to the last block. Change a counter called the nonce until the header’s double SHA-256 hash is at or below the target.',
    'mine',
    'Finding a proof can take many trials. A peer can verify it by hashing the header twice and comparing once.',
  ],
  [
    'Tune the difficulty',
    'Treat each hash as a draw from a huge range. In the puzzle, 1 in 256 results wins on average. If only half as many results now qualify, what changes?',
    ['Every win takes exactly 512 tries', 'The average rises to 512 tries', 'The average falls to 128 tries'],
    1,
    [
      'Each attempt is independent. A win could still happen on the first try.',
      '',
      'Fewer eligible results mean the target got harder.',
    ],
    'A smaller target requires more work on average. Bitcoin adjusts difficulty every 2,016 blocks to aim for about ten minutes per block.',
  ],
  [
    'Halve the subsidy',
    'A miner can claim new bitcoin called a subsidy. It starts at 50 BTC and halves every 210,000 blocks. Apply the four halvings up to block 840,000.',
    'reward',
    'The coinbase is the first transaction in a block. It can claim up to the subsidy plus fees. Here that is 3.1252 BTC.',
  ],
  [
    'A tempting shortcut',
    'A block has excellent proof of work. It contains both conflicting payments from Alice, spending the same output twice. What should your full node do?',
    [
      'Keep the block and remove one payment',
      'Accept it because mining was costly',
      'Reject the entire block',
    ],
    2,
    [
      'Removing a payment changes the Merkle root and invalidates the original commitment.',
      'Work cannot override a double spend.',
      '',
    ],
    'Validity comes first. Nodes compare cumulative work only among branches that obey the rules.',
  ],
  [
    'Which branch wins?',
    'Two miners can build on the same block. Each full node checks all the rules first, then follows the valid branch with the most total work.',
    'fork',
    'Branch B carries 36 units of work. A carries 30. C is invalid. Your node disconnects A and applies B. This switch is called a reorganization.',
  ],
  [
    'Break a link',
    'Every block header names its parent by hash. Edit A to see what happens to the link stored in B.',
    'chain',
    'Recomputing links is cheap. A competing history must also redo the proof of work and catch up with the active chain.',
  ],
  [
    'Count confirmations',
    'Bob’s payment made it into a block. That counts as one confirmation. Each block on top adds one. Extend the chain to reach four.',
    'depth',
    'The containing block counts as one. More work generally makes reversal less likely under minority competition. No depth gives an absolute guarantee.',
  ],
  [
    'Run a full node',
    'A full node checks the payments before comparing valid branches. It then applies the winning branch and counts confirmations. Select the first step.',
    'audit',
    'The old 10,000-sat output is spent. Bob controls a new 6,000-sat output. He can now start another payment by satisfying its lock.',
  ],
  [
    'Alice pays Bob',
    'Alice wants to send Bob $30 through their bank.',
    'bank',
    'The bank changed two balances in its ledger, the record of who has what. Together they still have $120.',
  ],
  [
    'Take away the bank',
    'Alice has $70 left. She tries to send those same $70 to both Bob and Carol. Two computers, called nodes, each keep a copy of the record.',
    'copies',
    'Both nodes saw the same requests in different orders. Copies alone can’t settle which payment counts. Bitcoin needs shared rules.',
  ],
  [
    'Read the spending rule',
    'A Bitcoin output has a short program called a script. This one needs two different signatures from Alice, Bob and Carol. Who can unlock it?',
    ['Alice alone', 'Bob and Carol', 'Carol twice'],
    1,
    ['One signature is short of two.', '', 'The signatures must come from distinct keys.'],
    'A node runs the spending rule. Two authorized keys satisfy this two-of-three policy.',
  ],
  [
    'Open a Taproot output',
    'Taproot can hide alternative spending rules behind one public key. A cooperative spend uses a signature for that key. What is revealed about the unused script paths?',
    ['Every possible rule', 'No unused rules'],
    1,
    ['A key-path spend never needs to reveal the script tree.', ''],
    'A script-path spend instead reveals the chosen script and a proof linking it to the output. The other scripts stay hidden.',
  ],
  [
    'Fund a channel',
    'Alice locks 8,000 sats and Bob locks 2,000 in a Lightning channel. How much can they hold together without adding funds?',
    ['8,000 sats', '10,000 sats', '20,000 sats'],
    1,
    ['Include Bob’s contribution.', '', 'A channel can’t double its funding.'],
    'Both parties sign updates to divide this capacity. Funding and final settlement happen on the blockchain.',
  ],
  [
    'Update the channel',
    'Alice pays Bob 3,000 sats inside the channel. Ignore fees and reserves.',
    'channel',
    'Their signed update reallocates the same 10,000 sats. A unilateral close uses an enforceable transaction on the blockchain.',
  ],
  [
    'Protect the recovery words',
    'A wallet backup can recreate spending keys. Which item can Alice safely give a customer who needs to pay her?',
    ['Her recovery words', 'A fresh receiving address'],
    1,
    ['The recovery words can give someone control of her funds.', ''],
    'An address tells someone where to pay. Keep the backup private. A new address also limits easy links between payments.',
  ],
]

// On the way to the second terminal the player carries a record across two
// pads. The short labels are inscribed on the pads in the scene.
export const paths = [
  [],
  [
    ['Message', 'Start with the message “Pay Bob 6000”.'],
    ['SHA-256', 'The fingerprint is always 256 bits long.'],
  ],
  [
    ['Sign', 'Alice signs privately. Her key stays in the wallet.'],
    ['Verify', 'Bob checks the signature with her public key.'],
  ],
  [
    ['10,000 in', 'Spend the entire 10,000-sat output.'],
    ['New outputs', 'The payment and change become separate outputs.'],
  ],
  [
    ['Pay Bob', 'One request spends Alice’s output to pay Bob.'],
    ['Pay Carol', 'Another request tries to spend the very same output.'],
  ],
  [
    ['Nonce', 'A new counter value changes the header.'],
    ['Hash', 'Compare its double hash with the target.'],
  ],
  [
    ['Block A', 'The first block has its own fingerprint.'],
    ['Block B', 'B stores A’s fingerprint in its header.'],
  ],
  [
    ['Subsidy', 'Newly issued bitcoin supplies the subsidy.'],
    ['Fees', 'Transaction fees come from existing bitcoin.'],
  ],
  [
    ['A + B', 'Hash the neighboring IDs together to make AB.'],
    ['AB + CD', 'Hash the two branches together to get the root.'],
  ],
  [
    ['Pending', 'A peer can keep a valid payment in its mempool.'],
    ['In a block', 'A block on the active chain gives one confirmation.'],
  ],
  [
    ['Policy', 'The output says which conditions must hold.'],
    ['Witness', 'The spender supplies data to satisfy them.'],
  ],
  [
    ['Fund', 'An on-chain output locks funds for the channel.'],
    ['Update', 'Both parties sign a new division of the balance.'],
  ],
  [
    ['Check', 'Reject invalid blocks, however much work they show.'],
    ['Compare', 'Compare cumulative work across the valid histories.'],
  ],
]
