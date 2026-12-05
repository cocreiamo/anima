package ContextSchemasArePrivate {
    private import Anima::*;
    private import Traceability::*;

    requirement contextSchemasArePrivate {
        doc /* A role outside a context shall hold no privilege on the schema of that context. */
        @FitnessFunction { trigger = Trigger::review; }
        @Source { kind = SourceKind::decision; decision = "unknown"; }
        @Characteristics { type = RequirementType::'constraint'; rationale = "Only what a context publishes is the interface of that context."; }
        subject sys : System;
    }

    satisfy contextSchemasArePrivate by anima;

    verification def test_context_schemas_are_private {
        subject sys : System;
        objective { verify contextSchemasArePrivate; }
    }
}
