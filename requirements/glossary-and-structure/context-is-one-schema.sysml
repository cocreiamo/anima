package ContextIsOneSchema {
    private import Anima::*;
    private import Traceability::*;

    requirement contextIsOneSchema {
        doc /* A context shall be exactly one schema of a database. */
        @FitnessFunction { trigger = Trigger::review; }
        @Source { kind = SourceKind::decision; decision = "unknown"; }
        @Characteristics { type = RequirementType::'constraint'; rationale = "The boundary of a bounded context is then a boundary the database itself knows."; }
        subject sys : System;
    }

    satisfy contextIsOneSchema by anima;

    verification def test_context_is_one_schema {
        subject sys : System;
        objective { verify contextIsOneSchema; }
    }
}
