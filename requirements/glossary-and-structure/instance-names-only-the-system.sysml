package InstanceNamesOnlyTheSystem {
    private import Anima::*;
    private import Traceability::*;

    requirement instanceNamesOnlyTheSystem {
        doc /* The text of the system's repository folder shall use the word instance only for a run of the system's image with its data. */
        @FitnessFunction { trigger = Trigger::review; }
        @Source { kind = SourceKind::decision; decision = "unknown"; }
        @Characteristics { type = RequirementType::'constraint'; rationale = "The word instance has other meanings in the organization, so here it names one thing."; }
        subject sys : System;
    }

    satisfy instanceNamesOnlyTheSystem by anima;

    verification def test_instance_names_only_the_system {
        subject sys : System;
        objective { verify instanceNamesOnlyTheSystem; }
    }
}
