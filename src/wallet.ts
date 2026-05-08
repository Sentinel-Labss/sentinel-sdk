/**
 * Freighter wallet adapter for Sentinel Labs SDK.
 */
import {
  isConnected,
  getAddress,
  signTransaction as freighterSign,
  requestAccess,
} from "@stellar/freighter-api";

/** Connect Freighter and return the user's public key. */
export async function connectWallet(): Promise<string> {
  const { isConnected: connected } = await isConnected();
  if (!connected) throw new Error("Freighter not installed. Visit https://freighter.app");
  await requestAccess();
  const { address } = await getAddress();
  return address;
}

/** Get the connected wallet's public key without prompting. */
export async function getPublicKey(): Promise<string> {
  const { isConnected: connected } = await isConnected();
  if (!connected) throw new Error("Freighter wallet is not connected.");
  const { address } = await getAddress();
  return address;
}

/** Sign a transaction XDR with Freighter. */
export async function signTransaction(xdr: string, network: string): Promise<string> {
  const result = await freighterSign(xdr, { networkPassphrase: network });
  if (typeof result === "string") return result;
  return (result as { signedTxXdr: string }).signedTxXdr;
}
