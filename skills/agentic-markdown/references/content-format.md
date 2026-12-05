# Content Format

Use this reference only for content that you write, or for existing content when the user asks you to rewrite or improve it. Existing body text that you move (split) or check (repair) keeps its current format.

Pick the simplest format that makes the content easier to scan, compare, or reuse.

| Need | Use | Good for | Avoid when |
|---|---|---|---|
| Explain one idea or give context | Prose paragraph | Overview, rationale, caveats | The content has many parallel items |
| Show a small set of related points | Bullet list | Rules, examples, properties, options | Order matters |
| Show ordered steps | Numbered list | Procedures, algorithms, setup steps | Steps are independent |
| Show pass/fail items | Checklist | Validation, review, completion criteria | Items need explanation or comparison |
| Compare things across the same fields | Table | Options, tradeoffs, decision matrices with meaningful cell values | Cells become long paragraphs or most cells are empty/unknown |
| Define terms | Definition list or table | Glossaries, field meanings, concepts | Definitions are long enough to need sections |
| Show hierarchy | Tree or nested list | File structure, ownership, parent/child relations | Relationships are not hierarchical |
| Show flow over time | Flowchart | Workflows, traversal, decision paths | The sequence is simple enough for a numbered list |
| Show states and transitions | State diagram | Lifecycle, statuses, process states | States are informal or few |
| Show many-to-many relationships | Graph diagram | Dependencies, references, system links | The graph is too dense to read |
| Show exact syntax | Code block | Templates, examples, commands, frontmatter | The content is conceptual, not literal |
| Highlight a rule or warning | Callout / short note | Constraints, exceptions, safety rules | Everything is becoming a callout |
| Present rich or sortable data | Markdown table (add a `mermaid` diagram if the shape matters) | Dashboards, large or scannable datasets, reports | A sentence conveys it |

Rules:

- **Absent data is not a table.** When a comparison or dataset is named but its values are absent, write prose plus a clearly labeled data gap or measurement stub. Do not create a table skeleton with blank, `—`, `TBD`, `N/A`, or "not provided" cells, and do not invent figures.
- For a short linear sequence, a numbered list is enough; add a diagram only when it helps (branches, loops, many steps).
- Use ASCII for simple diagrams. Prefer a `mermaid` code block for complex ones. A diagram is a view of facts that the text states: keep the facts in the text, and do not add facts that appear only in the diagram.
- Do not use HTML.
