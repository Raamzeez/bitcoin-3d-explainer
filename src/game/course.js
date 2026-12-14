// Each row is a physical encounter. The four fields are the approach, the
// markings on the landing(s), Luma's cue, and the readout produced on landing.
// A star marks a valid branch. Routes are laid out in physics.js.
export const chapters = [
  'Ledger Gardens',
  'Fingerprint Falls',
  'The Key Observatory',
  'Coin Orchard',
  'Split Signal',
  'The Furnace',
  'Skyline Divide',
  'Halving Heights',
  'The Glass Canopy',
  'Relay City',
  'Script Sanctum',
  'Lightning Strait',
  'Beacon Summit',
  'The Workshop',
]
export const pages = []
export const beats = []
function page(ch, title, ...rows) {
  const number = pages.length + 3
  pages.push({ title, ch, number, start: beats.length, length: rows.length })
  rows.forEach(([route, mark, cue, board, why], j) => {
    const labels = mark.split('|')
    beats.push({
      id: beats.length,
      ch,
      title,
      page: number,
      j,
      route,
      cue,
      board,
      why,
      correct: Math.max(
        0,
        labels.findIndex((x) => x.startsWith('*')),
      ),
      labels: labels.map((x) => x.replace('*', '')),
    })
  })
}
page(
  1,
  'Money is a ledger',
  [
    '',
    'Pay $30',
    'Pip! Alice wants to pay Bob $30. Run onto the gold switch to tell the bank.',
    'Bank ledger|Alice $70|Bob $50|Total $120',
  ],
  [
    'br',
    'Both balances',
    'The bank changed its ledger, the record of who has what. Alice paid $30 and Bob received $30. Cross the bridge to check both balances.',
    'One update|Alice −$30|Bob +$30|Net $0',
  ],
  [
    'll',
    '*$120|$150',
    'The bank checks permission and puts payments in order. How much money do Alice and Bob have together now?',
    'Total unchanged|$70 + $50|$120',
    'Bob received the very same $30 Alice paid. Add $70 and $50.',
  ],
)
page(
  1,
  'Remove the trusted administrator',
  [
    'crr',
    '4 copies',
    'The Beacon went dark! Without the bank, each island needs its own copy of the ledger. Jump onto all four side islands to wake their computers.',
    'Four nodes|A • B|C • D|Online',
  ],
  [
    'lml',
    'Node A',
    'Alice tries to pay her last $70 twice. A node is a computer on the network. Race the first request to node A.',
    'Node A saw|Bob first|Carol second',
  ],
  [
    'rr',
    'Node B',
    'Carry the other request to node B. Messages take different routes, so they can arrive in a different order.',
    'Node B saw|Carol first|Bob second',
  ],
  [
    'bb',
    '*Orders differ|Orders agree',
    'A saw Bob first. B saw Carol first. Compare their records. Did the requests arrive in the same order?',
    'No shared order|A → Bob|B → Carol',
    'Each node saw a different request first. Copying a ledger can’t resolve a conflict.',
  ],
)
page(
  2,
  'Hashes • digital fingerprints',
  [
    'lbrrmu',
    'hello',
    'Four lights power the Beacon. The first detects edits. Feed “hello” into SHA-256 to make a fingerprint, called a hash.',
    'SHA-256 · hello|@hello',
  ],
  [
    'rml',
    'Hello',
    'Now change just h to H. Watch the fingerprint. SHA-256 always returns 256 bits, written as 64 hexadecimal digits.',
    'SHA-256 · Hello|@Hello',
  ],
  [
    'mrl',
    'hello',
    'That tiny edit changed the hash dramatically. Put the lowercase h back. Identical bytes always produce the same hash.',
    'Original restored|@hello',
  ],
)
page(
  2,
  'Hash-linked history',
  [
    'uu',
    'Block 0',
    'A block groups transactions. Start a chain with a payment of 1 BTC. Each new block will save the previous block’s hash.',
    'Block 0|1 BTC|@block',
  ],
  [
    'brr',
    'Block 1',
    'Carry that fingerprint to the next block. Its stored reference lets us detect later edits.',
    'Block 1|Parent matches|Link ✓',
  ],
  [
    'mcclvcc',
    'Edit to 10 BTC',
    'Change the old record from 1 BTC to 10 BTC. Watch what happens to the link from block 1.',
    'Parent mismatch|@edited|Broken link',
  ],
  [
    'lr',
    '*Detect edits|Prevent edits',
    'Someone could still recompute every hash. What does the link alone let us do?',
    'Beacon 1 / 4|Edits visible|Hash light ✓',
    'Rebuilding hash links is cheap. They reveal an edit when compared with a trusted reference.',
  ],
)
page(
  3,
  'Private keys and public keys',
  [
    'r^l',
    'Sign',
    'Light two checks who approved a payment. A hash alone can’t tell us that. At Alice’s wallet, use a secret private key to sign a practice message.',
    'Signed locally|@signature',
  ],
  [
    'mmb',
    'Public key',
    'The wallet manages keys. A public key is derived from the private one. Carry only the public key and signature to the verifier.',
    'Pay Bob|@verify',
  ],
  [
    'lrh',
    'Change recipient',
    'Replace Bob with Eve after signing. The verifier will check the changed message with the same public key.',
    'Pay Eve|@tamper',
  ],
  [
    'ccl',
    'Private key|*Address',
    'The changed message failed. Alice wants Bob to pay her next. Which detail can she safely give him?',
    'Payment address|Share destination|Keep key secret',
    'An address describes where to pay. A private key lets someone authorize a spend.',
  ],
)
page(
  3,
  'Elliptic curve mathematics',
  [
    'raupkkmu',
    'Generator G',
    'The public key is a point on secp256k1. Its coordinates wrap around a prime number p. Start at the standard point G.',
    'Finite field|y² = x³ + 7 mod p',
  ],
  [
    'slr',
    'P = dG',
    'Repeated point addition gives public point P from secret number d. Reversing it is the elliptic curve discrete logarithm problem.',
    'Beacon 2 / 4|Authority ✓|P = dG',
  ],
)
page(
  4,
  'Unspent transaction outputs',
  [
    'rrb',
    'Alice · 0.5',
    'Light three tracks funds. A signature alone can’t tell us how much we can spend. Gather three earlier payments. Each unspent transaction output is called a UTXO.',
    'Wallet|0.5 BTC|1 output',
  ],
  [
    'l',
    'Bob · 0.3',
    'Every output has an amount and a spending rule. Its transaction ID and position together identify it.',
    'Wallet|0.8 BTC|2 outputs',
  ],
  [
    'm',
    'Charlie · 0.2',
    'Pick up the third output. A wallet adds the pieces it can spend. One BTC equals 100 million satoshis, or sats.',
    'Wallet|1 BTC|3 outputs',
  ],
  [
    'bh',
    '1 output|*3 outputs',
    'Your wallet displays one bitcoin. How many separate pieces are available?',
    'Spendable now|0.5 + 0.3 + 0.2|1 BTC',
    'Adding three amounts doesn’t merge the outputs that created them.',
  ],
)
page(
  4,
  'Spending one UTXO',
  [
    'lmu',
    'Spend 1 BTC',
    'Try a separate wallet holding a single 1 BTC output. To pay Bob 0.4 BTC you must consume the entire piece, like handing over a banknote.',
    'Input consumed|1 BTC in|0 left in old output',
  ],
  [
    'rrc',
    'Bob · 0.4',
    'Create a new 0.4 BTC output locked to Bob’s spending rule. Bob needs no signature to receive it.',
    'New output 0|Bob 0.4|0.6 left',
  ],
  [
    'll',
    '0.6 BTC|*0.59999 BTC',
    'Leave 1,000 sats, or 0.00001 BTC, for the miner. How much change goes to your new output?',
    'New output 1|0.59999 BTC|Fee 1,000 sats',
    'Subtract 0.00001 from 0.6. The difference between inputs and outputs is the fee.',
  ],
)
page(
  4,
  'Coin selection',
  [
    'svrr',
    '0.5 + 0.3',
    'Back to the three pieces. David needs 0.7 BTC. Combine the 0.5 and 0.3 outputs. Leave the 0.2 alone.',
    'Inputs|0.8 BTC|Untouched 0.2',
  ],
  [
    'mlc',
    'David · 0.7',
    'Pay David and allow 1,000 sats for the fee. The difference becomes a new change output.',
    'David 0.7|Change 0.09999|Fee 0.00001',
  ],
  [
    'rl',
    '*0.29999|0.09999',
    'Add your untouched 0.2 BTC to your new change. What is your wallet total?',
    'Your outputs|0.2 + 0.09999|0.29999 BTC',
    'The 0.2 BTC piece was never an input. It stays in the wallet.',
  ],
)
page(
  4,
  'From history to current state',
  [
    'hhb',
    'Remove A + B',
    'Every full node keeps a fast index of spendable outputs. Remove the two inputs from this index. Their creation still exists in history.',
    'UTXO index|A:0 spent|B:1 spent|C:0 live',
  ],
  [
    'r^m',
    'Insert D',
    'Insert David’s output and your change as D:0 and D:1. Replaying the same valid history produces the same index.',
    'Beacon 3 / 4|C:0 • D:0 • D:1|Value ✓',
  ],
)
page(
  5,
  'Authorization is not ordering',
  [
    'lmbt',
    'X:0 · 1 BTC',
    'The last Beacon light needs one agreed history. Sign two conflicting payments with the same 1 BTC output, ignoring fees.',
    'X:0 unspent|Alice ✓|Bob ✓',
  ],
  [
    'rcc',
    'Pay Alice',
    'Both signatures pass. One computer kept Alice’s request first, another kept Bob’s. Try a history that includes Alice’s payment first.',
    'Alice paid|X:0 spent|Bob pending',
  ],
  [
    'lh',
    'Pay again|*Reject Bob',
    'Bob’s signature is still genuine. What must a node do with his payment in this history?',
    'Double spend|No X:0 left|Rejected',
    'Bob’s payment needs X:0. Alice’s payment has already consumed it.',
  ],
)
page(
  6,
  'Proof of work',
  [
    'smmfhh',
    'Start search',
    'Who proposes the order? Miners compete to find a rare hash. Run the book’s toy search for SHA-256 of “Bitcoin:” plus a changing counter.',
    'Toy search|@mine',
  ],
  [
    'uhr',
    'Verify once',
    'Four leading zeros take 65,536 trials on average. Check the winning counter with one hash. Each extra zero makes the search 16 times harder.',
    'Check winner|@proof',
  ],
)
page(
  6,
  'The real target',
  [
    'ccrb',
    'Hash header',
    'Bitcoin hashes a binary block header twice with SHA-256. Read the result as a number. It must be at or below a target T.',
    'Sample header|@header',
  ],
  [
    'mhl',
    '51|*50',
    'Try a tiny target of 50. Which result passes the real comparison rule?',
    'Hash ≤ T|50 ≤ 50 ✓',
    'The target itself is allowed. Higher numbers fail.',
  ],
  [
    'rs',
    'Double speed',
    'Mining machines called ASICs try independent hashes. Double the rate with the same target and the average wait halves. No attempt is ever due.',
    'Fixed target|10 min → 5 min|Rate ×2',
  ],
)
page(
  6,
  'Difficulty and block construction',
  [
    'l^r',
    '*Lower target|Raise target',
    'After 2,016 blocks averaging five minutes, the network wants ten minutes again. Which adjustment makes winning harder?',
    'Retarget|Target ×0.5|Difficulty ×2',
    'Lowering the target leaves fewer winning numbers.',
  ],
  [
    'cchmtc',
    'Extra nonce',
    'The four-byte nonce can run out. Varying extra data in the miner’s reward transaction changes the transaction summary and gives a fresh header.',
    'New search space|Coinbase → root|New header',
  ],
)
page(
  7,
  'When two miners win',
  [
    'rmb',
    'Block 100',
    'Two miners have built on block 100 almost simultaneously. Check their branches. A full node checks all the rules before comparing work.',
    'Common parent|101A valid|101B valid',
  ],
  [
    'spltma',
    '102 on A',
    'Both branches have equal work. Carry a new valid block to A. Nodes can now agree when they learn about it.',
    'A • 101 → 102|B • 101 stale',
  ],
  [
    'lrh',
    '5 × 10|*4 × 20',
    'Another race! Both histories are valid. Choose the one with more total work, even if it has fewer blocks.',
    'Reorganization|Undo 50|Apply 80',
    'Five blocks of ten give 50. Four of twenty give 80. Reverse old state changes before applying the winner.',
  ],
)
page(
  7,
  'Confirmations and finality',
  [
    'llm',
    'Include payment',
    'The block containing a payment gives it one confirmation. Build on top to make reversal more expensive.',
    'Confirmation 1|Payment included',
  ],
  [
    'u',
    'Add a block',
    'Blocks above the payment add work. A competing branch must catch up to replace this history.',
    'Confirmation 2|One successor',
  ],
  [
    'u',
    'Add another',
    'No fixed depth guarantees finality. If a rival is known to be three equal-work blocks behind with 10% of hash power, the chance of ever tying is small.',
    'Known gap 3| (0.1 / 0.9)³|≈ 0.137%',
  ],
)
page(7, 'Limits of mining power', [
  'chhm',
  '*Reject|Accept',
  'A miner with immense work claims one million new BTC. Can a full node accept a block that breaks the issuance rule?',
  'Beacon 4 / 4|Invalid block ✕|Order ✓',
  'Hash power can delay or reorder transactions. It can’t make nodes accept a forbidden reward.',
])
page(
  8,
  'Where new bitcoin comes from',
  [
    'sru',
    '50 BTC',
    'All four lights are ready. Now bring them to the summit. First, power the lift. A block’s first transaction, the coinbase, can claim a subsidy plus fees.',
    'Block 0|Subsidy 50 BTC',
  ],
  [
    'u',
    '210,000',
    'New bitcoin comes from the subsidy. Jump up 210,000 blocks to halve it. Block height triggers each change.',
    'Block 210,000|25 BTC',
  ],
  [
    'r',
    '420,000',
    'The next halving reduces new issuance again. Existing balances stay the same.',
    'Block 420,000|12.5 BTC',
  ],
  [
    'l',
    '630,000',
    'Subsidies are computed in whole sats. Rounding brings the possible sum just below 21 million BTC.',
    'Block 630,000|6.25 BTC',
  ],
  [
    'u',
    '840,000',
    'Reach the 2024 halving. Miners still collect fees. Coinbase outputs must mature for 100 blocks before spending.',
    'Block 840,000|3.125 BTC + fees',
  ],
)
page(
  9,
  'Merkle trees and inclusion',
  [
    'bmlukmt',
    '*H1|H3',
    'To prove that transaction H0 is in a block, build a Merkle tree. Pair neighbors and double-hash them. Which leaf goes next to H0?',
    'H0 + H1|@pair',
    'The bottom row is H0, H1, H2, H3. Pair H0 with H1 first.',
  ],
  [
    'rp',
    'H2|*H23',
    'You have H01. Which hash represents the entire other half? Preserve left-to-right order to reconstruct the root.',
    'H01 + H23|@root',
    'H2 alone leaves out H3. H23 represents both leaves.',
  ],
  [
    '^m',
    'Compare roots',
    'The roots match. This proves inclusion under that root. Validating every spending rule is a separate job. A tree of 4,096 leaves needs just 12 siblings.',
    'Merkle proof|12 × 32 bytes|384 bytes',
  ],
)
page(
  9,
  'The 80-byte header',
  [
    'rs',
    '4 + 32 + 32',
    'Pack the version, parent hash and Merkle root. The root commits to transaction IDs, so the miner can work on a compact summary.',
    'Header|4 + 32 + 32|68 bytes',
  ],
  [
    'lmh',
    '4 + 4 + 4',
    'Add time, compact target and nonce. Hash exactly these serialized bytes twice. Hash displays usually reverse the byte order.',
    '80 bytes|@header',
  ],
  [
    'cu',
    'Witness',
    'The transaction ID excludes witness data. The wtxid includes it. A separate commitment in the coinbase binds witness data.',
    'Base → txid|With witness → wtxid',
  ],
)
page(
  10,
  'From wallet to confirmation',
  [
    'mrr',
    'Relay',
    'A wallet signs and sends a payment. Peers check it before relaying. Their local waiting rooms, called mempools, can differ.',
    'Local policy|A accepts|B declines',
  ],
  [
    'hh',
    '*1,400 sats|140 sats',
    'Fees buy block space. A miner considers a 140 virtual byte transaction at 10 sats per virtual byte. What is the fee?',
    '140 vB × 10|1,400 sats',
    'Multiply virtual size by the rate per virtual byte.',
  ],
  [
    'scl',
    'Connect',
    'Miners select transactions, find a proof and broadcast a block. A payment confirms when a full node connects the valid block to its active chain.',
    'Relayed → mined|Confirmed ✓',
  ],
)
page(
  10,
  'Replicated state',
  [
    'mr^l',
    'Apply block',
    'Each node checks scripts and amounts against its current UTXO set. Apply a valid block to remove inputs and create new outputs.',
    'State S|Spend X|Create Y',
  ],
  [
    'lc',
    'Keep Y|*Restore X',
    'The active branch changes. Undo this block before applying its replacement. What should reappear?',
    'Rollback|Remove Y|Restore X',
    'Undo the new outputs and restore the inputs this block spent.',
  ],
)
page(
  11,
  'Bitcoin Script',
  [
    'clmth',
    'OP_DUP',
    'A spending rule is a small program. Start with a signature and public key on a stack. Duplicate the top item.',
    'Stack|Signature|Key|Key',
  ],
  [
    'r',
    'OP_HASH160',
    'Hash the top key with SHA-256, then RIPEMD-160. Bring in the expected key hash from the output.',
    'Stack|Sig • key|Hash • expected',
  ],
  [
    'l',
    'EQUALVERIFY',
    'Compare the two hashes. If they differ, the script stops. If equal, remove both from the stack.',
    'Match ✓|Signature|Key',
  ],
  [
    'hh',
    'CHECKSIG',
    'Now verify that this key signed the relevant transaction data. The stack must finish with a true result.',
    'Script result|@verify',
  ],
)
page(
  11,
  'SegWit, Schnorr and Taproot',
  [
    'mrp',
    'Weigh block',
    'SegWit separates the witness and still validates it. Weight equals three times base size plus total size. Divide by four and round up for virtual bytes.',
    'Block limit|4,000,000 WU',
  ],
  [
    'rcc',
    'Schnorr',
    'Taproot uses Schnorr signatures. A verifier compares two ways to compute the same point, using a public key P and a challenge e.',
    'Schnorr|sG = R + eP',
  ],
  [
    'b^',
    'Key path',
    'A Taproot output can commit to several scripts. A key-path spend reveals a signature. A script-path spend reveals the chosen rule and a proof.',
    'Key path ✓|Unused scripts hidden',
  ],
)
page(
  12,
  'Lightning channels',
  [
    'sml',
    'Fund 1 BTC',
    'Take the fast route to the Beacon. Alice and Bob lock 1 BTC on-chain. They can now sign new ways to divide it off-chain.',
    'Channel open|Alice 0.7|Bob 0.3',
  ],
  [
    'rh',
    'Send 0.2',
    'Alice pays Bob 0.2 BTC by signing a new state with him. No new block is required for this update. Ignore fees and reserves.',
    'Channel update|Alice 0.5|Bob 0.5',
  ],
  [
    'lmcfh',
    'Return 0.1',
    'Bob pays 0.1 BTC back. The total stays at one. On-chain enforcement and timelocks help protect against obsolete states.',
    'Channel update|Alice 0.6|Bob 0.4',
  ],
  [
    'sfmss',
    'Route to Carol',
    'Conditional payments can cross multiple channels. Bob can forward a payment to Carol if the route has enough liquidity.',
    'Alice → Bob → Carol|Route ready',
  ],
)
page(
  13,
  'Threats and incentives',
  [
    'lch',
    '*Diverse peers|One peer',
    'The Beacon is isolated. A node whose entire network view is controlled can be misled. Which connection plan limits that risk?',
    'Network restored|Independent views',
    'Different peers reduce dependence on any one source of history.',
  ],
  [
    'm^r',
    'New address',
    'Bitcoin’s ledger is public. Fresh change addresses make links less obvious, but spending patterns can still identify people. Protect wallet backups.',
    'Privacy|Pseudonymous',
  ],
  [
    'hclm',
    'Power the lamp',
    'Mining earns fees and subsidy but consumes hardware and electricity. These incentives affect participation without guaranteeing honest behavior.',
    'Mining revenue|Subsidy + fees',
  ],
)
page(
  13,
  'When a blockchain helps',
  [
    'rrphmt',
    '*Database|Bitcoin',
    'The bank asks how to track its own office supplies. It controls all writers and servers. Which system avoids needless duplicated checks?',
    'One trusted writer|Database ✓',
    'A trusted operator can use a database efficiently. Independent validation matters when there is no agreed operator.',
  ],
  [
    '^slumkpuuh',
    'Light the Beacon',
    'Our islands have no shared administrator. Bring the four lights together. Hashes commit, keys authorize, outputs track value and valid work orders history.',
    'Beacon online|4 lights restored|Pip + Luma',
  ],
)
page(
  14,
  'Lab 1 • rebuild the chain',
  [
    'br',
    'Edit block 1',
    'One last test in the lighthouse workshop. This toy chain uses sorted JSON and three leading zeros. Change the middle record.',
    'Toy chain|@editLab',
  ],
  [
    'm',
    'Re-mine 1',
    'Re-mine just the changed block. Its successor still stores the old parent hash.',
    'New proof|@partialLab',
  ],
  [
    'r',
    'Re-mine 2',
    'Now rebuild the successor. The chain needs both valid links and valid proofs.',
    'Chain checked|@fixedLab',
  ],
)
page(
  14,
  'Lab 2 • apply a spend',
  [
    'llb',
    'Spend funding',
    'Run the accounting lab in integer sats. Spend 100,000,000 sats into 40,000,000 and 59,999,000 sats. Check the fee.',
    'UTXO update|@applyLab',
  ],
  [
    'h',
    'Repeat input',
    'Try the same funding output again. The validator checks that it still exists before changing anything.',
    'Input check|@repeatLab',
  ],
)
export const beatForPage = (n) => beats[pages[n - 3].start]

// Interactive detours. Each pedestal represents a separate part of the
// current operation. Land on the raised pieces, then return to the path.
export const assemblies = {
  3: ['Wake the four nodes', ['Node A', 'Node B', 'Node C', 'Node D']],
  27: ['Choose the two inputs', ['0.5 BTC', '0.3 BTC']],
  42: ['Check both branches', ['101 A', '101 B']],
  57: ['Assemble the first 68 bytes', ['Version 4', 'Parent 32', 'Root 32']],
  60: ['Pass the payment to peers', ['Peer A', 'Peer B', 'Peer C']],
  80: ['Reunite the four lights', ['Hashes', 'Keys', 'UTXOs', 'Work']],
}
