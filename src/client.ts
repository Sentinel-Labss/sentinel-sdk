/**
 * SentinelClient — TypeScript client for the Sentinel Labs Soroban contract.
 */
import {
  Contract,
  rpc as SorobanRpc,
  TransactionBuilder,
  BASE_FEE,
  nativeToScVal,
  scValToNative,
  xdr,
} from "@stellar/stellar-sdk";
import { signTransaction } from "./wallet.js";
import type {
  AcceptBountyParams,
  Bounty,
  BountyStatus,
  ContractStatus,
  Incident,
  LogIncidentParams,
  MonitoredContract,
  RegisterContractParams,
  Severity,
  SubmitBountyParams,
} from "./types.js";

export interface SentinelClientConfig {
  rpcUrl: string;
  networkPassphrase: string;
  contractId: string;
}

export class SentinelClient {
  private server: SorobanRpc.Server;
  private contract: Contract;
  private config: SentinelClientConfig;

  constructor(config: SentinelClientConfig) {
    this.config = config;
    this.server = new SorobanRpc.Server(config.rpcUrl, {
      allowHttp: config.rpcUrl.startsWith("http://"),
    });
    this.contract = new Contract(config.contractId);
  }

  /** Register a contract for monitoring. */
  async registerContract(params: RegisterContractParams): Promise<{ txHash: string }> {
    const op = this.contract.call(
      "register_contract",
      nativeToScVal(params.owner, { type: "address" }),
      nativeToScVal(params.contractId, { type: "address" }),
      nativeToScVal(params.name, { type: "string" })
    );
    const { txHash } = await this._submitTx(params.owner, op);
    return { txHash };
  }

  /** Log a security incident against a registered contract. */
  async logIncident(params: LogIncidentParams): Promise<{ incidentId: string; txHash: string }> {
    const op = this.contract.call(
      "log_incident",
      nativeToScVal(params.reporter, { type: "address" }),
      nativeToScVal(params.contractId, { type: "address" }),
      nativeToScVal(params.description, { type: "string" }),
      nativeToScVal(params.severity, { type: "symbol" })
    );
    const { txHash, returnValue } = await this._submitTx(params.reporter, op);
    return { incidentId: scValToNative(returnValue).toString(), txHash };
  }

  /** Submit a bug bounty finding. */
  async submitBounty(params: SubmitBountyParams): Promise<{ bountyId: string; txHash: string }> {
    const op = this.contract.call(
      "submit_bounty",
      nativeToScVal(params.whitehat, { type: "address" }),
      nativeToScVal(params.contractId, { type: "address" }),
      nativeToScVal(params.description, { type: "string" }),
      nativeToScVal(params.severity, { type: "symbol" }),
      nativeToScVal(params.token, { type: "address" })
    );
    const { txHash, returnValue } = await this._submitTx(params.whitehat, op);
    return { bountyId: scValToNative(returnValue).toString(), txHash };
  }

  /** Accept a bounty and pay the whitehat. */
  async acceptAndPayBounty(params: AcceptBountyParams): Promise<{ txHash: string }> {
    const op = this.contract.call(
      "accept_and_pay_bounty",
      nativeToScVal(params.caller, { type: "address" }),
      nativeToScVal(BigInt(params.bountyId), { type: "u64" }),
      nativeToScVal(params.reward, { type: "i128" })
    );
    const { txHash } = await this._submitTx(params.caller, op);
    return { txHash };
  }

  /** Reject a pending bounty. */
  async rejectBounty(caller: string, bountyId: string): Promise<{ txHash: string }> {
    const op = this.contract.call(
      "reject_bounty",
      nativeToScVal(caller, { type: "address" }),
      nativeToScVal(BigInt(bountyId), { type: "u64" })
    );
    const { txHash } = await this._submitTx(caller, op);
    return { txHash };
  }

  /** Fetch a monitored contract by its address. */
  async getContract(contractId: string): Promise<MonitoredContract> {
    const raw = await this._simulate("get_contract", [
      nativeToScVal(contractId, { type: "address" }),
    ]);
    return this._parseContract(scValToNative(raw));
  }

  /** Fetch an incident by ID. */
  async getIncident(incidentId: string): Promise<Incident> {
    const raw = await this._simulate("get_incident", [
      nativeToScVal(BigInt(incidentId), { type: "u64" }),
    ]);
    return this._parseIncident(incidentId, scValToNative(raw));
  }

  /** Fetch a bounty by ID. */
  async getBounty(bountyId: string): Promise<Bounty> {
    const raw = await this._simulate("get_bounty", [
      nativeToScVal(BigInt(bountyId), { type: "u64" }),
    ]);
    return this._parseBounty(bountyId, scValToNative(raw));
  }

  // ---------------------------------------------------------------------------
  // Internal helpers
  // ---------------------------------------------------------------------------

  private async _simulate(method: string, args: xdr.ScVal[]): Promise<xdr.ScVal> {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const fakeAccount: any = {
      accountId: () => this.config.contractId,
      sequenceNumber: () => "0",
      incrementSequenceNumber: () => {},
    };
    const tx = new TransactionBuilder(fakeAccount, {
      fee: BASE_FEE,
      networkPassphrase: this.config.networkPassphrase,
    })
      .addOperation(this.contract.call(method, ...args))
      .setTimeout(30)
      .build();

    const sim = await this.server.simulateTransaction(tx);
    if (SorobanRpc.Api.isSimulationError(sim)) throw new Error(sim.error);
    const retval = (sim as SorobanRpc.Api.SimulateTransactionSuccessResponse).result?.retval;
    if (!retval) throw new Error(`No return value from ${method}`);
    return retval;
  }

  private async _submitTx(
    source: string,
    op: xdr.Operation
  ): Promise<{ txHash: string; returnValue: xdr.ScVal }> {
    const account = await this.server.getAccount(source);
    const tx = new TransactionBuilder(account, {
      fee: BASE_FEE,
      networkPassphrase: this.config.networkPassphrase,
    })
      .addOperation(op)
      .setTimeout(30)
      .build();

    const sim = await this.server.simulateTransaction(tx);
    if (SorobanRpc.Api.isSimulationError(sim)) throw new Error(sim.error);

    const prepared = SorobanRpc.assembleTransaction(tx, sim).build();
    const signed = await signTransaction(prepared.toXDR(), this.config.networkPassphrase);
    const send = await this.server.sendTransaction(
      TransactionBuilder.fromXDR(signed, this.config.networkPassphrase)
    );
    if (send.status === "ERROR") throw new Error(JSON.stringify(send.errorResult));

    let result = await this.server.getTransaction(send.hash);
    let attempts = 0;
    while (result.status === SorobanRpc.Api.GetTransactionStatus.NOT_FOUND && attempts < 20) {
      await new Promise((r) => setTimeout(r, 1500));
      result = await this.server.getTransaction(send.hash);
      attempts++;
    }
    if (result.status !== SorobanRpc.Api.GetTransactionStatus.SUCCESS)
      throw new Error(`Transaction not confirmed: ${result.status}`);

    const returnValue =
      (result as SorobanRpc.Api.GetSuccessfulTransactionResponse).returnValue ??
      xdr.ScVal.scvVoid();
    return { txHash: send.hash, returnValue };
  }

  private _parseContract(r: Record<string, unknown>): MonitoredContract {
    return {
      contractId: r.contract_id as string,
      owner: r.owner as string,
      name: r.name as string,
      status: r.status as ContractStatus,
      incidentCount: Number(r.incident_count),
      registeredAt: Number(r.registered_at),
    };
  }

  private _parseIncident(id: string, r: Record<string, unknown>): Incident {
    return {
      id,
      contractId: r.contract_id as string,
      reporter: r.reporter as string,
      description: r.description as string,
      severity: r.severity as Severity,
      loggedAt: Number(r.logged_at),
    };
  }

  private _parseBounty(id: string, r: Record<string, unknown>): Bounty {
    return {
      id,
      contractId: r.contract_id as string,
      whitehat: r.whitehat as string,
      description: r.description as string,
      severity: r.severity as Severity,
      reward: BigInt(r.reward as string | number),
      token: r.token as string,
      status: r.status as BountyStatus,
    };
  }
}
