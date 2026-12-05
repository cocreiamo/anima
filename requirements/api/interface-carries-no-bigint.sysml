package InterfaceCarriesNoBigint {
    private import Anima::*;
    private import Traceability::*;

    requirement interfaceCarriesNoBigint {
        doc /* The API gateway shall carry no value of type bigint. */
        @FitnessFunction { trigger = Trigger::review; }
        @Source { kind = SourceKind::decision; decision = "unknown"; }
        @Characteristics { type = RequirementType::'interface'; rationale = "A bigint exceeds what a browser number holds exactly, so it must not cross the wire."; }
        subject sys : System;
    }

    satisfy interfaceCarriesNoBigint by anima;

    verification def test_interface_carries_no_bigint {
        subject sys : System;
        objective { verify interfaceCarriesNoBigint; }
    }
}
