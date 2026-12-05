package TableWithoutHistoryFailsTheBuild {
    private import Anima::*;
    private import Traceability::*;

    requirement tableWithoutHistoryFailsTheBuild {
        doc /* The build shall fail when a table lacks history. */
        @FitnessFunction { trigger = Trigger::review; }
        @Source { kind = SourceKind::decision; decision = "unknown"; }
        @Characteristics { type = RequirementType::'constraint'; rationale = "Every change of a row must be recoverable, and a table without history cannot answer who changed what."; }
        subject sys : System;
    }

    satisfy tableWithoutHistoryFailsTheBuild by anima;

    verification def test_table_without_history_fails_the_build {
        subject sys : System;
        objective { verify tableWithoutHistoryFailsTheBuild; }
    }
}
