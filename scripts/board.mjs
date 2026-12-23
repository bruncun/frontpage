// Reads or moves the board card of an issue.
// Usage: pnpm board <issue-number> [status]
// Needs GH_PROJECT_TOKEN (a token with only the `project` scope).

const PROJECT = 16;
// "Ready" and "Done" are not here: only the user sets them.
const MOVES = ['Refinement', 'In progress', 'In review', 'QA'];

const token = process.env.GH_PROJECT_TOKEN;

const graphql = async (query, variables) => {
  const response = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { authorization: `Bearer ${token}` },
    body: JSON.stringify({ query, variables }),
  });
  const { data, errors, message } = await response.json();
  if (errors !== undefined || data === undefined) {
    throw new Error(errors?.map((error) => error.message).join('; ') ?? message);
  }
  return data;
};

const findCard = async (issue) => {
  const data = await graphql(
    `
      query ($issue: Int!) {
        repository(owner: "bruncun", name: "frontpage") {
          issue(number: $issue) {
            projectItems(first: 10) {
              nodes {
                id
                project {
                  id
                  number
                  field(name: "Status") {
                    ... on ProjectV2SingleSelectField {
                      id
                      options {
                        id
                        name
                      }
                    }
                  }
                }
                fieldValueByName(name: "Status") {
                  ... on ProjectV2ItemFieldSingleSelectValue {
                    name
                  }
                }
              }
            }
          }
        }
      }
    `,
    { issue },
  );
  const card = data.repository.issue.projectItems.nodes.find(
    (node) => node.project.number === PROJECT,
  );
  if (card === undefined) throw new Error(`Issue ${String(issue)} is not on the board.`);
  return card;
};

const move = async (card, status) => {
  const { field, id } = card.project;
  await graphql(
    `
      mutation ($project: ID!, $item: ID!, $field: ID!, $option: String!) {
        updateProjectV2ItemFieldValue(
          input: {
            projectId: $project
            itemId: $item
            fieldId: $field
            value: { singleSelectOptionId: $option }
          }
        ) {
          clientMutationId
        }
      }
    `,
    {
      project: id,
      item: card.id,
      field: field.id,
      option: field.options.find((option) => option.name === status).id,
    },
  );
};

const [issue, status] = process.argv.slice(2);

if (token === undefined || !/^\d+$/.test(issue ?? '')) {
  console.error('Usage: pnpm board <issue-number> [status]. GH_PROJECT_TOKEN must be set.');
  process.exit(1);
}
if (status !== undefined && !MOVES.includes(status)) {
  console.error(`Status must be one of: ${MOVES.join(', ')}.`);
  process.exit(1);
}

const card = await findCard(Number(issue));
if (status !== undefined) await move(card, status);
console.log(status ?? card.fieldValueByName?.name ?? 'No status');
