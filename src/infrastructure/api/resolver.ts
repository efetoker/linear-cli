import type {
  Issue,
  IssueLabel,
  LinearClient,
  Project,
  Team,
  User,
  WorkflowState,
} from "@linear/sdk";
import { ErrorCode } from "../../contracts/error-codes.js";
import { debugLog } from "../logging/debug.js";
import { emitError } from "../output/error.js";

export async function resolveTeam(
  client: LinearClient,
  nameOrKey: string,
  opts: { debug?: boolean } = {},
): Promise<Team> {
  debugLog(`resolving team: ${nameOrKey}`, undefined, opts);
  const conn = await client.teams({ first: 250 });
  const all = conn.nodes;
  const lower = nameOrKey.toLowerCase();
  const matches = all.filter(
    (t) => t.name.toLowerCase() === lower || t.key.toLowerCase() === lower,
  );
  if (matches.length === 0) {
    emitError(ErrorCode.NOT_FOUND, `Team not found: "${nameOrKey}"`);
  }
  if (matches.length > 1) {
    emitError(ErrorCode.AMBIGUOUS_MATCH, `Ambiguous team "${nameOrKey}"`, {
      candidates: matches.map((t) => ({ id: t.id, name: t.name, key: t.key })),
    });
  }
  // biome-ignore lint/style/noNonNullAssertion: emitError above guarantees matches.length >= 1
  return matches[0]!;
}

export async function resolveUser(
  client: LinearClient,
  emailOrName: string,
  opts: { debug?: boolean } = {},
): Promise<User> {
  debugLog(`resolving user: ${emailOrName}`, undefined, opts);
  const conn = await client.users({ first: 250 });
  const all = conn.nodes;
  const lower = emailOrName.toLowerCase();
  const matches = all.filter(
    (u) => u.email.toLowerCase() === lower || u.name.toLowerCase() === lower,
  );
  if (matches.length === 0) {
    emitError(ErrorCode.NOT_FOUND, `User not found: "${emailOrName}"`);
  }
  if (matches.length > 1) {
    emitError(ErrorCode.AMBIGUOUS_MATCH, `Ambiguous user "${emailOrName}"`, {
      candidates: matches.map((u) => ({
        id: u.id,
        name: u.name,
        email: u.email,
      })),
    });
  }
  // biome-ignore lint/style/noNonNullAssertion: emitError above guarantees matches.length >= 1
  return matches[0]!;
}

export async function resolveState(
  client: LinearClient,
  name: string,
  teamId: string,
  opts: { debug?: boolean } = {},
): Promise<WorkflowState> {
  debugLog(`resolving state: ${name} in team ${teamId}`, undefined, opts);
  const team = await client.team(teamId);
  const conn = await team.states({ first: 250 });
  const all = conn.nodes;
  const lower = name.toLowerCase();
  const matches = all.filter((s) => s.name.toLowerCase() === lower);
  if (matches.length === 0) {
    emitError(ErrorCode.NOT_FOUND, `State not found: "${name}" in team`);
  }
  if (matches.length > 1) {
    emitError(ErrorCode.AMBIGUOUS_MATCH, `Ambiguous state "${name}"`, {
      candidates: matches.map((s) => ({ id: s.id, name: s.name })),
    });
  }
  // biome-ignore lint/style/noNonNullAssertion: emitError above guarantees matches.length >= 1
  return matches[0]!;
}

export async function resolveLabel(
  client: LinearClient,
  name: string,
  opts: { debug?: boolean } = {},
): Promise<IssueLabel> {
  debugLog(`resolving label: ${name}`, undefined, opts);
  const conn = await client.issueLabels({ first: 250 });
  const all = conn.nodes;
  const lower = name.toLowerCase();
  const matches = all.filter((l) => l.name.toLowerCase() === lower);
  if (matches.length === 0) {
    emitError(ErrorCode.NOT_FOUND, `Label not found: "${name}"`);
  }
  if (matches.length > 1) {
    emitError(ErrorCode.AMBIGUOUS_MATCH, `Ambiguous label "${name}"`, {
      candidates: matches.map((l) => ({ id: l.id, name: l.name })),
    });
  }
  // biome-ignore lint/style/noNonNullAssertion: emitError above guarantees matches.length >= 1
  return matches[0]!;
}

export async function resolveProject(
  client: LinearClient,
  nameOrId: string,
  opts: { debug?: boolean } = {},
): Promise<Project> {
  debugLog(`resolving project: ${nameOrId}`, undefined, opts);
  const isUuid =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      nameOrId,
    );
  if (isUuid) {
    const project = await client.project(nameOrId);
    if (!project) {
      emitError(ErrorCode.NOT_FOUND, `Project not found: "${nameOrId}"`);
    }
    // biome-ignore lint/style/noNonNullAssertion: emitError above guarantees project exists
    return project!;
  }
  const conn = await client.projects({ first: 250 });
  const all = conn.nodes;
  const lower = nameOrId.toLowerCase();
  const matches = all.filter((p) => p.name.toLowerCase() === lower);
  if (matches.length === 0) {
    emitError(ErrorCode.NOT_FOUND, `Project not found: "${nameOrId}"`);
  }
  if (matches.length > 1) {
    emitError(ErrorCode.AMBIGUOUS_MATCH, `Ambiguous project "${nameOrId}"`, {
      candidates: matches.map((p) => ({ id: p.id, name: p.name })),
    });
  }
  // biome-ignore lint/style/noNonNullAssertion: emitError above guarantees matches.length >= 1
  return matches[0]!;
}

export async function resolveIssueId(
  client: LinearClient,
  identifier: string,
  opts: { debug?: boolean } = {},
): Promise<Issue> {
  debugLog(`resolving issue: ${identifier}`, undefined, opts);
  try {
    const issue = await client.issue(identifier);
    if (!issue) {
      emitError(ErrorCode.NOT_FOUND, `Issue not found: "${identifier}"`);
    }
    // biome-ignore lint/style/noNonNullAssertion: emitError above guarantees issue exists
    return issue!;
  } catch {
    emitError(ErrorCode.NOT_FOUND, `Issue not found: "${identifier}"`);
  }
}
