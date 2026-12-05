package AggregateIsTableWithUuidv7 {
    private import Anima::*;
    private import Traceability::*;

    requirement aggregateIsTableWithUuidv7 {
        doc /* An aggregate shall be one table whose column id is of type uuid with the default uuidv7. */
        @FitnessFunction { trigger = Trigger::review; }
        @Source { kind = SourceKind::decision; decision = "unknown"; }
        @Characteristics { type = RequirementType::'constraint'; rationale = "Provisional, to be reviewed by the founder: the form of an aggregate is to be designed with the founder; time-ordered identities keep indexes compact."; }
        subject sys : System;
    }

    satisfy aggregateIsTableWithUuidv7 by anima;

    verification def test_aggregate_is_table_with_uuidv7 {
        subject sys : System;
        objective { verify aggregateIsTableWithUuidv7; }
    }
}
