import { AccountRole, address, createNoopSigner, fetchEncodedAccount, generateKeyPairSigner } from '@solana/kit';
import { expect, it } from 'vitest';

import { getCreateAccountInstruction, SYSTEM_PROGRAM_ADDRESS } from '../src';
import { createTestClient } from './_setup';

it('creates a new empty account', async () => {
    // Given a new keypair and the computed rent for 42 bytes of space.
    const client = await createTestClient();
    const space = 42n;
    const [newAccount, lamports] = await Promise.all([
        generateKeyPairSigner(),
        client.rpc.getMinimumBalanceForRentExemption(space).send(),
    ]);

    // When we create a new 42-byte account with this keypair as the address.
    await client.system.instructions
        .createAccount({ newAccount, space, lamports, programAddress: SYSTEM_PROGRAM_ADDRESS })
        .sendTransaction();

    // Then we expect the following account data.
    const fetchedAccount = await fetchEncodedAccount(client.rpc, newAccount.address);
    expect(fetchedAccount).toStrictEqual({
        executable: false,
        lamports,
        programAddress: SYSTEM_PROGRAM_ADDRESS,
        address: newAccount.address,
        data: new Uint8Array(Array.from({ length: Number(space) }, () => 0)),
        exists: true,
        space,
    });
});

it('requires both addresses to sign account creation with noop signers', () => {
    const payer = address('9aE3e5LQT2qKDpnoYytMVNFq7ZtbBFCpTyvKUJUx5MkX');
    const recipient = address('HgnzqSaAXxcw3acG33VRMMjsuDSCVr6oT56iyY9BWmzH');
    const { accounts } = getCreateAccountInstruction({
        payer: createNoopSigner(payer),
        newAccount: createNoopSigner(recipient),
        space: 0n,
        lamports: 1n,
        programAddress: SYSTEM_PROGRAM_ADDRESS,
    });

    expect(accounts[0]).toMatchObject({ address: payer, role: AccountRole.WRITABLE_SIGNER });
    expect(accounts[1]).toMatchObject({ address: recipient, role: AccountRole.WRITABLE_SIGNER });
});
