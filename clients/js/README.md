# JavaScript client

A generated JavaScript library for the System program.

## Getting started

The JS client tests use [LiteSVM](https://github.com/LiteSVM/litesvm) in-process, so no local validator is needed. From the root of the repository:

```sh
make test-js-clients-js
```

This installs dependencies, builds the client, and runs the test suite.

## Available client scripts

Alternatively, you can go into the client directory and run the scripts directly.

```sh
cd clients/js
pnpm install
pnpm build
pnpm test
```

You may also use the following scripts to lint and/or format your JavaScript client.

```sh
pnpm lint
pnpm lint:fix
pnpm format
pnpm format:fix
```

Equivalent `make` targets from the repo root are `make lint-js-clients-js` and `make format-check-js-clients-js`.

## Build an instruction from JSON addresses

If an API receives base58 strings and a wallet will sign later, validate each address with `address()`. For a required signer, wrap the address in `createNoopSigner()`. This preserves the signer requirement without providing a signature.

```ts
import { address, createNoopSigner } from '@solana/kit';
import { getTransferSolInstruction } from '@solana-program/system';

function buildTransfer(input: { source: string; destination: string; lamports: string }) {
    return getTransferSolInstruction({
        source: createNoopSigner(address(input.source)),
        destination: address(input.destination),
        amount: BigInt(input.lamports),
    });
}
```

The source is a writable signer and the destination is writable. For `getCreateAccountInstruction`, both `payer` and `newAccount` require signers. The wallet or signing service must still sign the transaction for each required address before submission.
