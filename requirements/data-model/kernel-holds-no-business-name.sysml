package KernelHoldsNoBusinessName {
    private import Anima::*;
    private import Traceability::*;

    requirement kernelHoldsNoBusinessName {
        doc /* A shared schema named kernel shall hold versioning, history, publication and errors with no business name. */
        @FitnessFunction { trigger = Trigger::review; }
        @Source { kind = SourceKind::decision; decision = "unknown"; }
        @Characteristics { type = RequirementType::'constraint'; rationale = "What every context shares is written once, and a business word in it would couple the contexts."; }
        subject sys : System;
    }

    satisfy kernelHoldsNoBusinessName by anima;

    verification def test_kernel_holds_no_business_name {
        subject sys : System;
        objective { verify kernelHoldsNoBusinessName; }
    }
}
