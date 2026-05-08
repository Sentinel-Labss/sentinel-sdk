/** Severity level of a security incident or bounty. */
export type Severity = "Low" | "Medium" | "High" | "Critical";

/** Monitoring status of a registered contract. */
export type ContractStatus = "Active" | "Paused" | "Deregistered";

/** Status of a bug bounty submission. */
export type BountyStatus = "Pending" | "Accepted" | "Rejected" | "Paid";

/** A contract registered for monitoring on Sentinel Labs. */
export interface MonitoredContract {
  contractId: string;
  owner: string;
  name: string;
  status: ContractStatus;
  incidentCount: number;
  registeredAt: number;
}

/** An on-chain security incident report. */
export interface Incident {
  id: string;
  contractId: string;
  reporter: string;
  description: string;
  severity: Severity;
  loggedAt: number;
}

/** A bug bounty submission from a whitehat researcher. */
export interface Bounty {
  id: string;
  contractId: string;
  whitehat: string;
  description: string;
  severity: Severity;
  reward: bigint;
  token: string;
  status: BountyStatus;
}

/** Parameters for registering a contract. */
export interface RegisterContractParams {
  owner: string;
  contractId: string;
  name: string;
}

/** Parameters for logging an incident. */
export interface LogIncidentParams {
  reporter: string;
  contractId: string;
  description: string;
  severity: Severity;
}

/** Parameters for submitting a bounty. */
export interface SubmitBountyParams {
  whitehat: string;
  contractId: string;
  description: string;
  severity: Severity;
  token: string;
}

/** Parameters for accepting and paying a bounty. */
export interface AcceptBountyParams {
  caller: string;
  bountyId: string;
  reward: bigint;
}
