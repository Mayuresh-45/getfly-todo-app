/**
 * Strict ObjectId format check: exactly 24 hexadecimal characters.
 * Rejects 12-byte strings that mongoose.Types.ObjectId.isValid() accepts.
 */
export function isValidObjectId(value) {
  return typeof value === 'string' && /^[0-9a-fA-F]{24}$/.test(value);
}

export default isValidObjectId;
