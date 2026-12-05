package GatewaySpeaksOData {
    private import Anima::*;
    private import Traceability::*;

    requirement gatewaySpeaksOData {
        doc /* The API gateway shall expose its objects over the OData protocol. */
        @FitnessFunction { trigger = Trigger::review; }
        @Source { kind = SourceKind::decision; decision = "unknown"; }
        @Characteristics { type = RequirementType::'interface'; rationale = "One open protocol lets every App and every tool read the same interface."; }
        subject sys : System;
    }

    satisfy gatewaySpeaksOData by anima;

    verification def test_gateway_speaks_o_data {
        subject sys : System;
        objective { verify gatewaySpeaksOData; }
    }
}
