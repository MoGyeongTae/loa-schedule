// Shared PR label logic, used by:
//   - .github/workflows/pr-label.yml     (adds the label to the PR)
//   - .github/workflows/gemini-dispatch.yml (decides whether to skip the
//     automatic Gemini review, without waiting for the label workflow)
// Keep this file dependency-free (plain CommonJS) so actions/github-script
// can `require` it directly.

// Labels managed by the auto-labeler. If a PR already has one of these,
// nothing is changed (a label chosen by a person is never overwritten).
const MANAGED_LABELS = ['feat', 'fix', 'chore', 'docs', 'ci', 'release'];

// Labels that skip the automatic Gemini review.
const SKIP_REVIEW_LABELS = ['chore', 'release'];

// Conventional Commits types that map to their own label.
const DIRECT_TYPES = ['feat', 'fix', 'chore', 'docs', 'ci'];

// Other Conventional Commits types; these map to `chore`.
const OTHER_TYPES = ['refactor', 'test', 'build', 'perf', 'style', 'revert'];

// `type:`, `type(scope):`, `type!:`, `type(scope)!:` at the start of the title.
const TITLE_PATTERN = /^\s*([a-z]+)(?:\([^)]*\))?!?:/i;

const lower = (value) => String(value || '').toLowerCase();

/**
 * Compute the label for a PR from its base/head branches and title.
 * Rules are checked in order and the first match wins.
 *
 * @param {{ title?: string, baseRef?: string, headRef?: string }} pr
 * @returns {{ label: string | null, reason: string }}
 */
function computeLabel({ title, baseRef, headRef }) {
  // 1. dev -> main release PR
  if (lower(baseRef) === 'main' && lower(headRef) === 'dev') {
    return { label: 'release', reason: 'base is main and head is dev' };
  }

  // 2. Conventional Commits prefix in the title
  const match = TITLE_PATTERN.exec(String(title || ''));
  if (match) {
    const type = lower(match[1]);
    if (DIRECT_TYPES.includes(type)) {
      return { label: type, reason: `title prefix "${type}"` };
    }
    if (OTHER_TYPES.includes(type)) {
      return { label: 'chore', reason: `title prefix "${type}"` };
    }
  }

  // 3. Branch prefix
  const head = lower(headRef);
  for (const type of DIRECT_TYPES) {
    if (head.startsWith(`${type}/`)) {
      return { label: type, reason: `branch prefix "${type}/"` };
    }
  }

  // 4. No match
  return { label: null, reason: 'no rule matched' };
}

/** Managed labels among the given label names (lower-cased). */
function managedLabelsIn(names) {
  return (names || []).map(lower).filter((name) => MANAGED_LABELS.includes(name));
}

/**
 * The label the PR ends up with: its existing managed label(s) if any,
 * otherwise the computed one.
 *
 * @param {string[]} currentNames label names currently on the PR
 * @param {{ title?: string, baseRef?: string, headRef?: string }} pr
 * @returns {string[]}
 */
function effectiveLabels(currentNames, pr) {
  const existing = managedLabelsIn(currentNames);
  if (existing.length > 0) return existing;
  const { label } = computeLabel(pr);
  return label ? [label] : [];
}

/** Build the `pr` argument from a pull_request payload object. */
function prFromPayload(pullRequest) {
  return {
    title: pullRequest.title,
    baseRef: pullRequest.base && pullRequest.base.ref,
    headRef: pullRequest.head && pullRequest.head.ref,
  };
}

module.exports = {
  MANAGED_LABELS,
  SKIP_REVIEW_LABELS,
  computeLabel,
  managedLabelsIn,
  effectiveLabels,
  prFromPayload,
};
