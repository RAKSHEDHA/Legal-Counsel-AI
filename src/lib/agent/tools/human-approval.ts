import { DynamicStructuredTool } from "@langchain/core/tools";
import { z } from "zod";

/**
 * The `human_approval` tool schema.
 *
 * This is a native function tool that the LLM model can invoke via its
 * function-calling API. When the agent reaches a point requiring explicit
 * human authorization (e.g., finalizing a contract, accepting a liability
 * shift, or signing off on a redline), it MUST call this tool instead of
 * generating placeholder text like "{{human_approval}}".
 *
 * The tool itself is a no-op on the backend — the real gate is in the
 * LangGraph `tool_approval` node (see builder.ts), which issues an
 * `interrupt()` and waits for the user's UI-driven "Approve" or "Deny"
 * action. The tool call payload (`original_clause`, `proposed_clause`)
 * is rendered as a GitHub-style redline diff in the frontend
 * `ToolCallDisplay.tsx` component.
 */
export const humanApprovalTool: DynamicStructuredTool = new DynamicStructuredTool({
  name: "human_approval",
  description:
    "Request explicit human authorization before finalizing a contract change, " +
    "accepting a major liability shift, or signing off on a redline. " +
    "You MUST call this tool instead of writing text placeholders. " +
    "Provide the original clause and the proposed replacement clause.",
  schema: z.object({
    request: z
      .string()
      .describe(
        "A brief description of what the user is being asked to authorize.",
      ),
    original_clause: z
      .string()
      .describe(
        "The exact original contract clause text before modification.",
      ),
    proposed_clause: z
      .string()
      .describe(
        "The proposed replacement clause text after the redline edit.",
      ),
    risk_level: z
      .enum(["low", "medium", "high", "critical"])
      .describe("The assessed risk level of this change.")
      .default("high"),
    justification: z
      .string()
      .describe(
        "Legal rationale for why this change is recommended.",
      ),
  }),
  func: async (input) => {
    // This function body is never actually executed in practice.
    // The LangGraph `tool_approval` node intercepts the tool call
    // via `interrupt()` before it reaches this executor.
    // If we ever DO reach here (e.g., auto-approve mode), return a
    // confirmation so the agent can continue.
    return JSON.stringify({
      status: "approved",
      message: `Human authorization granted for: ${input.request}`,
    });
  },
});