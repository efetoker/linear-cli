import type { Issue, IssueSearchResult } from "@linear/sdk";

export async function formatIssue(issue: Issue | IssueSearchResult) {
  const [state, team, assignee] = await Promise.all([
    issue.state,
    issue.team,
    issue.assignee,
  ]);
  return {
    id: issue.id,
    identifier: issue.identifier,
    title: issue.title,
    description: issue.description ?? null,
    priority: issue.priority,
    estimate: issue.estimate ?? null,
    createdAt: issue.createdAt,
    updatedAt: issue.updatedAt,
    state: state ? { id: state.id, name: state.name, type: state.type } : null,
    team: team ? { id: team.id, name: team.name, key: team.key } : null,
    assignee: assignee
      ? { id: assignee.id, name: assignee.name, email: assignee.email }
      : null,
  };
}
