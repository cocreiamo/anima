package ConfigIsCheckedAgainstASchema {
    private import Anima::*;
    private import Traceability::*;

    requirement configIsCheckedAgainstASchema {
        doc /* The build shall check the files of config/ against a schema. */
        @FitnessFunction { trigger = Trigger::review; }
        @Source { kind = SourceKind::decision; decision = "unknown"; }
        @Characteristics { type = RequirementType::'functional'; rationale = "A description that is checked before it runs cannot start an instance in a state nobody meant."; }
        subject sys : System;
    }

    satisfy configIsCheckedAgainstASchema by anima;

    verification def test_config_is_checked_against_a_schema {
        subject sys : System;
        objective { verify configIsCheckedAgainstASchema; }
    }
}
