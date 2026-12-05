package NoGrantOnAnotherContextsTable {
    private import Anima::*;
    private import Traceability::*;

    requirement noGrantOnAnotherContextsTable {
        doc /* A context shall hold no grant on a table of another context. */
        @FitnessFunction { trigger = Trigger::review; }
        @Source { kind = SourceKind::decision; decision = "unknown"; }
        @Characteristics { type = RequirementType::'constraint'; rationale = "A context that reads the tables of another cannot be changed without breaking its reader."; }
        subject sys : System;
    }

    satisfy noGrantOnAnotherContextsTable by anima;

    verification def test_no_grant_on_another_contexts_table {
        subject sys : System;
        objective { verify noGrantOnAnotherContextsTable; }
    }
}
