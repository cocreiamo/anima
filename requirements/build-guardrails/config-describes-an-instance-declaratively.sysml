package ConfigDescribesAnInstanceDeclaratively {
    private import Anima::*;
    private import Traceability::*;

    requirement configDescribesAnInstanceDeclaratively {
        doc /* The directory config/ shall describe an instance declaratively. */
        @FitnessFunction { trigger = Trigger::review; }
        @Source { kind = SourceKind::decision; decision = "unknown"; }
        @Characteristics { type = RequirementType::'functional'; rationale = "A description of what an instance is, and not of the steps to make it, can be read and compared."; }
        subject sys : System;
    }

    satisfy configDescribesAnInstanceDeclaratively by anima;

    verification def test_config_describes_an_instance_declaratively {
        subject sys : System;
        objective { verify configDescribesAnInstanceDeclaratively; }
    }
}
