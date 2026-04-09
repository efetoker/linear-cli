export type SuccessEnvelope<T> = {
  ok: true;
  data: T;
  meta: { command: string };
};

export type DryRunEnvelope = {
  ok: true;
  dryRun: true;
  data: {
    operation: string;
    target: Record<string, unknown>;
    input: Record<string, unknown>;
  };
};
