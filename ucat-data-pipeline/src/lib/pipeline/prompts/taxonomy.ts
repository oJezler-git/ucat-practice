import {
  UCAT_TAXONOMY,
  SUBJECT_SCOPE_MODULES,
  SubjectScope,
} from "../../taxonomy";

interface TaxonomyTopic {
  module: string;
  topic: string;
  definition: string;
}

function getTaxonomyTopics(): TaxonomyTopic[] {
  return Object.entries(UCAT_TAXONOMY).flatMap(([moduleName, moduleTopics]) =>
    Object.entries(moduleTopics).map(([topic, definition]) => ({
      module: moduleName,
      topic,
      definition,
    })),
  );
}

const TAXONOMY_TOPICS = getTaxonomyTopics();

export const UCAT_TOPIC_NAMES = TAXONOMY_TOPICS.map((entry) => entry.topic);

/**
 * Flattens the taxonomy into a stable plain-text block for prompts.
 * Keeping this deterministic helps diff prompt traces across runs.
 * Only includes modules relevant to the active subject scope so, e.g., a
 * chem/bio-only run never sees maths/physics topics (and vice versa).
 *
 * @param {SubjectScope} scope Active subject scope for the current run.
 * @returns {string} Prompt-ready taxonomy list.
 */
export function serialiseTaxonomy(scope: SubjectScope): string {
  const allowedModules = new Set<string>(SUBJECT_SCOPE_MODULES[scope]);

  return TAXONOMY_TOPICS.filter((entry) => allowedModules.has(entry.module))
    .map((entry) => `- [${entry.module}] ${entry.topic}: ${entry.definition}`)
    .join("\n");
}
