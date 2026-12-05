package EntityIsPrefixedTable {
    private import Anima::*;
    private import Traceability::*;

    requirement entityIsPrefixedTable {
        doc /* An entity shall be one table named <aggregate>_<name> with a foreign key column <aggregate>_id that references its aggregate. */
        @FitnessFunction { trigger = Trigger::review; }
        @Source { kind = SourceKind::decision; decision = "unknown"; }
        @Characteristics { type = RequirementType::'constraint'; rationale = "Provisional, to be reviewed by the founder: the form of an entity is to be designed with the founder; the prefix shows to which aggregate it belongs."; }
        subject sys : System;
    }

    satisfy entityIsPrefixedTable by anima;

    verification def test_entity_is_prefixed_table {
        subject sys : System;
        objective { verify entityIsPrefixedTable; }
    }
}
