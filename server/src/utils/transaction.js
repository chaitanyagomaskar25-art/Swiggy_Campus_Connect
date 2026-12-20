import mongoose from 'mongoose';

const isStandaloneTransactionError = (err) => {
  const msg = err?.message || '';
  return (
    msg.includes('Transaction numbers are only allowed on a replica set') ||
    msg.includes('Transactions are not supported')
  );
};

/**
 * Executes `work(session)` inside a MongoDB ACID transaction when connected to
 * a replica set / Atlas, and falls back to non-transactional execution on
 * standalone local MongoDB instances.
 */
export const runInTransaction = async (work) => {
  const session = await mongoose.startSession();
  try {
    let result;
    await session.withTransaction(async () => {
      result = await work(session);
    });
    return result;
  } catch (err) {
    if (isStandaloneTransactionError(err)) {
      return await work(null);
    }
    throw err;
  } finally {
    await session.endSession();
  }
};
