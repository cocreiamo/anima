package OneServerPerInstance {
    private import Anima::*;
    private import Traceability::*;

    requirement oneServerPerInstance {
        doc /* Each instance of the system shall run exactly one PostgreSQL server. */
        @FitnessFunction { trigger = Trigger::review; }
        @Source { kind = SourceKind::decision; decision = "unknown"; }
        @Characteristics { type = RequirementType::'constraint'; rationale = "An instance is one run of the product, so its data lives behind one server and never a cluster."; }
        subject sys : System;
    }

    satisfy oneServerPerInstance by anima;

    verification def test_one_server_per_instance {
        subject sys : System;
        objective { verify oneServerPerInstance; }
    }
}
